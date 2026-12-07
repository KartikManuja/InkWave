import { ChatOpenAI } from '@langchain/openai';
import { tool } from '@langchain/core/tools';
import { ChatPromptTemplate } from '@langchain/core/prompts';
import { StringOutputParser } from '@langchain/core/output_parsers';
import { HumanMessage, SystemMessage, ToolMessage } from '@langchain/core/messages';
import { z } from 'zod';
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
 * Builds a LangChain ChatOpenAI instance configured for Groq or OpenAI,
 * mirroring Multi_Agent/agents.py get_llm().
 */
function createLlm({ maxTokens, temperature = 0 }) {
    const provider = (process.env.LLM_PROVIDER || 'auto').toLowerCase();
    const openaiKey = process.env.OPENAI_API_KEY?.replace(/['"]/g, '').trim();
    const groqKey = process.env.GROQ_API_KEY?.replace(/['"]/g, '').trim();

    if (provider === 'groq' || (provider === 'auto' && groqKey)) {
        if (!groqKey) {
            throw new Error('GROQ_API_KEY is not configured.');
        }
        return new ChatOpenAI({
            apiKey: groqKey,
            model: process.env.GROQ_MODEL || DEFAULT_GROQ_MODEL,
            configuration: { baseURL: 'https://api.groq.com/openai/v1' },
            maxTokens,
            temperature,
            maxRetries: 5,
        });
    }

    if (openaiKey) {
        return new ChatOpenAI({
            apiKey: openaiKey,
            model: process.env.OPENAI_MODEL || DEFAULT_OPENAI_MODEL,
            maxTokens,
            temperature,
            maxRetries: 5,
        });
    }

    throw new Error('Neither OPENAI_API_KEY nor GROQ_API_KEY is configured.');
}

/**
 * LangChain tool: Searches the web via Tavily for recent, reliable information and source URLs.
 */
const webSearchTool = tool(
    async ({ query }) => {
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
    },
    {
        name: 'web_search',
        description: 'Search the web for recent and reliable information on a topic. Returns titles, URLs, and snippets.',
        schema: z.object({
            query: z.string().describe('Search query to look up on the web.'),
        }),
    }
);

/**
 * LangChain tool: Scrapes and extracts clean body text from a URL for deeper reading.
 */
const scrapeUrlTool = tool(
    async ({ url }) => {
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
    },
    {
        name: 'scrape_url',
        description: 'Scrape and return clean text content from a given URL for deeper reading.',
        schema: z.object({
            url: z.string().describe('The HTTP/HTTPS URL to scrape.'),
        }),
    }
);

function extractTextContent(content) {
    if (typeof content === 'string') return content;
    if (Array.isArray(content)) {
        return content
            .map((part) => (typeof part === 'string' ? part : part?.text || ''))
            .join('');
    }
    return '';
}

/**
 * Runs a LangChain tool-bound agent loop until it produces a final response or reaches maxSteps.
 */
async function runLangChainToolAgent({ llm, systemPrompt, userPrompt, tools, maxSteps = 2 }) {
    const llmWithTools = llm.bindTools(tools);
    const toolMap = Object.fromEntries(tools.map((t) => [t.name, t]));
    const messages = [new SystemMessage(systemPrompt), new HumanMessage(userPrompt)];
    let rawToolData = '';

    for (let step = 0; step < maxSteps; step++) {
        let aiMessage;
        try {
            aiMessage = await callWithRateLimitRetry(() => llmWithTools.invoke(messages));
        } catch (err) {
            if (err?.error?.code === 'tool_use_failed' && rawToolData) {
                console.warn('[Multi-Agent] Tool call failed after gathering tool data; continuing with raw tool output.');
                return { finalContent: '', rawToolData };
            }
            throw err;
        }

        messages.push(aiMessage);

        const toolCalls = aiMessage.tool_calls;
        if (!toolCalls || toolCalls.length === 0) {
            return {
                finalContent: extractTextContent(aiMessage.content),
                rawToolData,
            };
        }

        for (const call of toolCalls) {
            const targetTool = toolMap[call.name];
            let output = `Unknown tool: ${call.name}`;
            if (targetTool) {
                try {
                    output = await targetTool.invoke(call.args || {});
                } catch (err) {
                    output = `Tool execution error: ${err.message}`;
                }
            }
            rawToolData += `${output}\n`;
            messages.push(
                new ToolMessage({
                    tool_call_id: call.id,
                    content: String(output),
                })
            );
        }
    }

    try {
        const finalMsg = await callWithRateLimitRetry(() =>
            llm.invoke([
                ...messages,
                new HumanMessage('Summarize the key facts and source URLs from the tool results above in plain text. Do not call any tools.'),
            ])
        );
        return {
            finalContent: extractTextContent(finalMsg.content),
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
 * Executes the 3-step LangChain Multi-Agent Research & Blog Writing Pipeline:
 * 1. Search Agent (web_search via Tavily)
 * 2. Reader Agent (scrape_url via fetch + cheerio)
 * 3. Research Writer Chain (ChatPromptTemplate | ChatOpenAI | StringOutputParser)
 *
 * @param {string} topic - Topic or title of the blog post
 * @returns {Promise<{success: boolean, content: string}>}
 */
export async function runMultiAgentPipeline(topic) {
    const writerMaxTokens = Math.max(
        parseInt(process.env.MAX_OUTPUT_TOKENS || String(DEFAULT_WRITER_MAX_TOKENS), 10) || DEFAULT_WRITER_MAX_TOKENS,
        1800
    );

    const agentLlm = createLlm({ maxTokens: AGENT_MAX_TOKENS, temperature: 0 });
    const writerLlm = createLlm({ maxTokens: writerMaxTokens, temperature: 0.3 });

    console.log(`[Multi-Agent] Initiating LangChain 3-step blog pipeline for topic: "${topic}" (model: ${agentLlm.model})`);

    // Step 1: Search Agent
    let searchFindings = '';
    let searchContext = '';
    try {
        const searchResult = await runLangChainToolAgent({
            llm: agentLlm,
            systemPrompt:
                'You are an expert research search specialist. ' +
                'Use only the provided web_search tool once to find recent, reliable, and factual information on the requested topic. ' +
                'Include the source URLs in your findings.',
            userPrompt: `Find recent, reliable, and detailed information about: ${topic}`,
            tools: [webSearchTool],
            maxSteps: 2,
        });
        searchFindings = searchResult.finalContent;
        searchContext = (searchResult.rawToolData || searchFindings).slice(0, 2200);
    } catch (err) {
        console.warn(`[Multi-Agent] Search Agent fallback to direct web_search: ${err.message}`);
        const directSearch = await webSearchTool.invoke({ query: topic });
        searchFindings = directSearch;
        searchContext = String(directSearch).slice(0, 2200);
    }
    console.log('[Multi-Agent] Step 1 (Search Agent) completed.');

    // Step 2: Reader Agent
    let scrapedContent = '';
    if (searchContext.trim()) {
        try {
            const readerResult = await runLangChainToolAgent({
                llm: agentLlm,
                systemPrompt:
                    'You are a web reading and content extraction specialist. ' +
                    'Given search results with URLs, pick the single most authoritative URL, ' +
                    'scrape it once using only the scrape_url tool, and summarize key technical details concisely.',
                userPrompt:
                    `Based on the following search findings and URLs about '${topic}', ` +
                    `pick the most relevant URL, scrape it using scrape_url, and summarize key technical details.\n\n` +
                    `Findings & URLs:\n${searchContext}`,
                tools: [scrapeUrlTool],
                maxSteps: 2,
            });
            scrapedContent = readerResult.finalContent || readerResult.rawToolData;
        } catch (err) {
            console.warn(`[Multi-Agent] Reader Agent fallback to direct scrape_url: ${err.message}`);
            const urlMatch = searchContext.match(/https?:\/\/[^\s"'<>]+/i);
            if (urlMatch) {
                scrapedContent = await scrapeUrlTool.invoke({ url: urlMatch[0] });
            }
        }
    }
    console.log('[Multi-Agent] Step 2 (Reader Agent) completed.');

    // Step 3: Research Writer LCEL Chain (long-form blog generation, no scoring/critic step)
    const researchCombined =
        `SEARCH FINDINGS:\n${(searchFindings || searchContext).slice(0, 1500)}\n\n` +
        `DEEP SCRAPED CONTENT:\n${(scrapedContent || '').slice(0, 1800)}`;

    const writerPrompt = ChatPromptTemplate.fromMessages([
        [
            'system',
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
                '- Ensure the article is completely finished with all HTML tags closed properly.',
        ],
        [
            'human',
            'Write a comprehensive, in-depth blog post on the topic below using the gathered research.\n\n' +
                'Topic: {topic}\n\n' +
                'Research Gathered:\n{research}',
        ],
    ]);

    const writerChain = writerPrompt.pipe(writerLlm).pipe(new StringOutputParser());
    const rawReport = await callWithRateLimitRetry(() =>
        writerChain.invoke({
            topic,
            research: researchCombined,
        })
    );

    const htmlContent = cleanHtml(rawReport);
    console.log('[Multi-Agent] Step 3 (LangChain Writer Chain) completed.');

    return {
        success: true,
        content: htmlContent,
    };
}

export default runMultiAgentPipeline;
