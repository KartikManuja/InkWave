import OpenAI from 'openai';
import * as cheerio from 'cheerio';
import { marked } from 'marked';

const DEFAULT_GROQ_MODEL = 'openai/gpt-oss-120b';
const DEFAULT_OPENAI_MODEL = 'gpt-4o-mini';
const DEFAULT_WRITER_MAX_TOKENS = 2800;
const AGENT_MAX_TOKENS = 600;

/**
 * Retries an async LLM call on HTTP 429 rate-limit errors using the server's suggested wait time.
 */
async function callWithRateLimitRetry(fn, maxAttempts = 4) {
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
            return await fn();
        } catch (err) {
            const isRateLimit = err?.status === 429 || err?.code === 'rate_limit_exceeded';
            if (!isRateLimit || attempt === maxAttempts) {
                throw err;
            }
            const match = String(err?.message || '').match(/try again in\s*([\d.]+)\s*s/i);
            const waitMs = match ? Math.ceil(parseFloat(match[1]) * 1000) + 500 : 2500 * attempt;
            console.log(`[Multi-Agent] Rate limit hit, waiting ${waitMs}ms before retry ${attempt}/${maxAttempts}...`);
            await new Promise((resolve) => setTimeout(resolve, waitMs));
        }
    }
}

/**
 * Resolves the LLM client and model configuration (supports Groq & OpenAI with automatic fallback),
 * matching the provider selection logic from Multi_Agent/agents.py.
 */
function getLlmConfig() {
    const provider = (process.env.LLM_PROVIDER || 'auto').toLowerCase();
    const openaiKey = process.env.OPENAI_API_KEY?.replace(/['"]/g, '').trim();
    const groqKey = process.env.GROQ_API_KEY?.replace(/['"]/g, '').trim();

    if (provider === 'groq' || (provider === 'auto' && groqKey)) {
        if (!groqKey) {
            throw new Error('GROQ_API_KEY is not configured.');
        }
        return {
            client: new OpenAI({
                apiKey: groqKey,
                baseURL: 'https://api.groq.com/openai/v1',
                maxRetries: 5,
            }),
            model: process.env.GROQ_MODEL || DEFAULT_GROQ_MODEL,
        };
    }

    if (openaiKey) {
        return {
            client: new OpenAI({ apiKey: openaiKey, maxRetries: 5 }),
            model: process.env.OPENAI_MODEL || DEFAULT_OPENAI_MODEL,
        };
    }

    throw new Error('Neither OPENAI_API_KEY nor GROQ_API_KEY is configured.');
}

/**
 * Searches the web via Tavily for recent, reliable information and source URLs.
 */
async function webSearch({ query }) {
    const apiKey = process.env.TAVILY_API_KEY?.replace(/['"]/g, '').trim();
    if (!apiKey) {
        return 'Web search unavailable: TAVILY_API_KEY is not configured.';
    }

    try {
        const response = await fetch('https://api.tavily.com/search', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                api_key: apiKey,
                query,
                max_results: 5,
            }),
            signal: AbortSignal.timeout(8000),
        });

        if (!response.ok) {
            return `Web search failed with status ${response.status}.`;
        }

        const data = await response.json();
        const results = Array.isArray(data.results) ? data.results : [];
        if (results.length === 0) {
            return 'No web search results found.';
        }

        return results
            .map((r) => `Title: ${r.title}\nURL: ${r.url}\nSnippet: ${(r.content || '').slice(0, 400)}\n`)
            .join('\n----\n');
    } catch (err) {
        return `Web search error: ${err.message}`;
    }
}

/**
 * Fetches and extracts clean body text from a URL for deeper reading.
 */
async function scrapeUrl({ url }) {
    try {
        const response = await fetch(url, {
            headers: { 'User-Agent': 'Mozilla/5.0' },
            signal: AbortSignal.timeout(6000),
        });

        if (!response.ok) {
            return `Could not scrape URL: HTTP ${response.status}`;
        }

        const html = await response.text();
        const $ = cheerio.load(html);
        $('script, style, nav, footer, noscript').remove();
        const text = $('body').text().replace(/\s+/g, ' ').trim();
        return text.slice(0, 3500) || 'No readable text extracted from URL.';
    } catch (err) {
        return `Could not scrape URL: ${err.message}`;
    }
}

const SEARCH_TOOL_DEF = {
    type: 'function',
    function: {
        name: 'web_search',
        description: 'Search the web for recent and reliable information on a topic. Returns titles, URLs, and snippets.',
        parameters: {
            type: 'object',
            properties: {
                query: {
                    type: 'string',
                    description: 'Search query to look up on the web.',
                },
            },
            required: ['query'],
        },
    },
};

const SCRAPE_TOOL_DEF = {
    type: 'function',
    function: {
        name: 'scrape_url',
        description: 'Scrape and return clean text content from a given URL for deeper reading.',
        parameters: {
            type: 'object',
            properties: {
                url: {
                    type: 'string',
                    description: 'The HTTP/HTTPS URL to scrape.',
                },
            },
            required: ['url'],
        },
    },
};

/**
 * Runs a single tool-calling agent loop until it produces a final response or reaches maxSteps.
 */
async function runToolAgent({ client, model, systemPrompt, userPrompt, tools, toolHandlers, maxSteps = 4 }) {
    const messages = [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
    ];
    let rawToolData = '';

    for (let step = 0; step < maxSteps; step++) {
        let completion;
        try {
            completion = await callWithRateLimitRetry(() =>
                client.chat.completions.create({
                    model,
                    messages,
                    tools,
                    tool_choice: 'auto',
                    temperature: 0,
                    max_tokens: AGENT_MAX_TOKENS,
                })
            );
        } catch (err) {
            if (err?.error?.code === 'tool_use_failed' && rawToolData) {
                console.warn('[Multi-Agent] Tool call failed after gathering tool data; continuing with raw tool output.');
                return { finalContent: '', rawToolData };
            }
            throw err;
        }

        const assistantMsg = completion.choices?.[0]?.message;
        if (!assistantMsg) break;

        messages.push(assistantMsg);

        const toolCalls = assistantMsg.tool_calls;
        if (!toolCalls || toolCalls.length === 0) {
            return {
                finalContent: assistantMsg.content || '',
                rawToolData,
            };
        }

        for (const call of toolCalls) {
            const handler = toolHandlers[call.function?.name];
            let output = `Unknown tool: ${call.function?.name}`;
            if (handler) {
                try {
                    const args = call.function?.arguments ? JSON.parse(call.function.arguments) : {};
                    output = await handler(args);
                } catch (err) {
                    output = `Tool execution error: ${err.message}`;
                }
            }
            rawToolData += `${output}\n`;
            messages.push({
                role: 'tool',
                tool_call_id: call.id,
                content: String(output),
            });
        }
    }

    // If we already gathered tool data, return it directly or synthesize cleanly without triggering another tool call
    try {
        const finalCompletion = await callWithRateLimitRetry(() =>
            client.chat.completions.create({
                model,
                messages: [
                    ...messages,
                    {
                        role: 'user',
                        content: 'Summarize the key facts and source URLs from the tool results above in plain text. Do not call any tools.',
                    },
                ],
                temperature: 0,
                max_tokens: AGENT_MAX_TOKENS,
            })
        );

        return {
            finalContent: finalCompletion.choices?.[0]?.message?.content || '',
            rawToolData,
        };
    } catch (err) {
        if (err?.error?.code === 'tool_use_failed' && rawToolData) {
            return { finalContent: '', rawToolData };
        }
        throw err;
    }
}

/**
 * Ensures the generated blog output is clean HTML suitable for the Quill rich-text editor.
 */
function cleanHtml(text) {
    let cleaned = (text || '').trim();
    cleaned = cleaned.replace(/^```(?:html)?\s*/gim, '').replace(/\s*```$/gim, '').trim();

    if (!/<(?:h[1-6]|p|ul|ol|li|div|strong|em|a|table)\b/i.test(cleaned)) {
        cleaned = marked.parse(cleaned);
    }

    // Convert any stray Markdown **bold** leaked inside HTML tags
    cleaned = cleaned.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');

    // Convert HTML <table> elements into <ul> lists so Quill snow editor never strips them
    if (/<table\b/i.test(cleaned)) {
        const $ = cheerio.load(cleaned, { decodeEntities: false }, false);
        $('table').each((_, table) => {
            const headers = $(table)
                .find('thead th, tr:first-child th')
                .map((__, th) => $(th).text().trim())
                .get();

            const items = [];
            $(table)
                .find('tbody tr, tr')
                .each((__, tr) => {
                    const cells = $(tr)
                        .find('td')
                        .map((___, td) => $(td).text().trim())
                        .get();
                    if (cells.length === 0) return;
                    const text =
                        headers.length === cells.length
                            ? cells.map((c, idx) => `${headers[idx]}: ${c}`).join(' — ')
                            : cells.join(' — ');
                    items.push(`<li>${text}</li>`);
                });

            if (items.length > 0) {
                $(table).replaceWith(`<ul>${items.join('')}</ul>`);
            } else {
                $(table).remove();
            }
        });
        cleaned = $.html();
    }

    // Collapse whitespace between HTML tags so Quill does not insert blank lines
    cleaned = cleaned.replace(/>\s+</g, '><');

    return cleaned.trim();
}

/**
 * Executes the 3-step Multi-Agent Research & Blog Writing Pipeline:
 * 1. Search Agent (web_search via Tavily)
 * 2. Reader Agent (scrape_url via fetch + cheerio)
 * 3. Research Writer (long-form semantic HTML blog post)
 *
 * @param {string} topic - Topic or title of the blog post
 * @returns {Promise<{success: boolean, content: string}>}
 */
export async function runMultiAgentPipeline(topic) {
    const { client, model } = getLlmConfig();
    const writerMaxTokens = Math.max(
        parseInt(process.env.MAX_OUTPUT_TOKENS || String(DEFAULT_WRITER_MAX_TOKENS), 10) || DEFAULT_WRITER_MAX_TOKENS,
        1800
    );

    console.log(`[Multi-Agent] Initiating 3-step blog pipeline for topic: "${topic}" (model: ${model})`);

    // Step 1: Search Agent
    let searchFindings = '';
    let searchContext = '';
    try {
        const searchResult = await runToolAgent({
            client,
            model,
            systemPrompt:
                'You are an expert research search specialist. ' +
                'Use only the provided web_search tool once to find recent, reliable, and factual information on the requested topic. ' +
                'Include the source URLs in your findings.',
            userPrompt: `Find recent, reliable, and detailed information about: ${topic}`,
            tools: [SEARCH_TOOL_DEF],
            toolHandlers: { web_search: webSearch },
            maxSteps: 2,
        });
        searchFindings = searchResult.finalContent;
        searchContext = (searchResult.rawToolData || searchFindings).slice(0, 2200);
    } catch (err) {
        console.warn(`[Multi-Agent] Search Agent fallback to direct web_search: ${err.message}`);
        const directSearch = await webSearch({ query: topic });
        searchFindings = directSearch;
        searchContext = directSearch.slice(0, 2200);
    }
    console.log('[Multi-Agent] Step 1 (Search Agent) completed.');

    // Step 2: Reader Agent
    let scrapedContent = '';
    if (searchContext.trim()) {
        try {
            const readerResult = await runToolAgent({
                client,
                model,
                systemPrompt:
                    'You are a web reading and content extraction specialist. ' +
                    'Given search results with URLs, pick the single most authoritative URL, ' +
                    'scrape it once using only the scrape_url tool, and summarize key technical details concisely.',
                userPrompt:
                    `Based on the following search findings and URLs about '${topic}', ` +
                    `pick the most relevant URL, scrape it using scrape_url, and summarize key technical details.\n\n` +
                    `Findings & URLs:\n${searchContext}`,
                tools: [SCRAPE_TOOL_DEF],
                toolHandlers: { scrape_url: scrapeUrl },
                maxSteps: 2,
            });
            scrapedContent = readerResult.finalContent || readerResult.rawToolData;
        } catch (err) {
            console.warn(`[Multi-Agent] Reader Agent fallback to direct scrape_url: ${err.message}`);
            const urlMatch = searchContext.match(/https?:\/\/[^\s"'<>]+/i);
            if (urlMatch) {
                scrapedContent = await scrapeUrl({ url: urlMatch[0] });
            }
        }
    }
    console.log('[Multi-Agent] Step 2 (Reader Agent) completed.');

    // Step 3: Research Writer (long-form blog generation, no scoring/critic step)
    const researchCombined =
        `SEARCH FINDINGS:\n${(searchFindings || searchContext).slice(0, 1500)}\n\n` +
        `DEEP SCRAPED CONTENT:\n${(scrapedContent || '').slice(0, 1800)}`;

    const writerSystemPrompt =
        'You are an expert blog author and research writer. ' +
        'Create an engaging, thorough, and well-structured long-form blog post based on the provided research. ' +
        'Format the output entirely in clean, semantic HTML using <h2>, <h3>, <p>, <ul>, <li>, <strong>, and <a> tags.\n' +
        'Rules:\n' +
        '- Write a substantial, well-developed article of around 800-1200 words with rich detail, real context, and clear explanations (never a short summary).\n' +
        '- Do NOT include Markdown fences (```html) or Markdown **bold**; always use <strong>...</strong>.\n' +
        '- Do NOT use <table>, <tr>, <th>, or <td> tags; present statistics or comparisons using <p> and <ul><li>...</li></ul>.\n' +
        '- Never leave any heading or section empty.\n' +
        '- Start directly with <h2>Introduction</h2> and hook the reader with 2 substantial paragraphs.\n' +
        '- Follow with <h2>Key Insights & Findings</h2> using <h3> subsections, detailed paragraphs, and bullet points.\n' +
        '- Include <h2>In-Depth Analysis</h2> exploring deeper technical, practical, or industry implications.\n' +
        '- Include <h2>Practical Takeaways & What Comes Next</h2> with actionable insights.\n' +
        '- Conclude with <h2>Conclusion</h2>.\n' +
        '- Finish with <h2>Sources & References</h2> listing clean <a href="...">URL</a> links from the research.\n' +
        '- Ensure the article is completely finished with all HTML tags closed properly.';

    const writerCompletion = await callWithRateLimitRetry(() =>
        client.chat.completions.create({
            model,
            messages: [
                { role: 'system', content: writerSystemPrompt },
                {
                    role: 'user',
                    content:
                        `Write a comprehensive, in-depth blog post on the topic below using the gathered research.\n\n` +
                        `Topic: ${topic}\n\n` +
                        `Research Gathered:\n${researchCombined}`,
                },
            ],
            temperature: 0.3,
            max_tokens: writerMaxTokens,
        })
    );

    const rawReport = writerCompletion.choices?.[0]?.message?.content || '';
    const htmlContent = cleanHtml(rawReport);
    console.log('[Multi-Agent] Step 3 (Writer) completed.');

    return {
        success: true,
        content: htmlContent,
    };
}

export default runMultiAgentPipeline;
