import { runMultiAgentPipeline } from "./langchainAgent.js";

/**
 * Executes the Multi-Agent Blog Generation Pipeline
 * (Search Agent -> Reader Agent -> Research Writer)
 * @param {string} topic
 * @returns {Promise<{success: boolean, content: string}>}
 */
async function main(topic) {
  return await runMultiAgentPipeline(topic);
}

export default main;