require("dotenv").config();
const Anthropic = require("@anthropic-ai/sdk");
const nodeFetch = require("node-fetch");
const { HttpsProxyAgent } = require("https-proxy-agent");

const requiredEnvVars = ["API_KEY", "BASE_URL"];
for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    console.error(`Error: ${envVar} is not set. Check your .env file.`);
    process.exit(1);
  }
}

const proxyUrl = process.env.HTTPS_PROXY || process.env.https_proxy;
const proxyAgent = proxyUrl ? new HttpsProxyAgent(proxyUrl) : undefined;

const customFetch = proxyAgent
  ? (url, init) => nodeFetch(url, { ...init, agent: proxyAgent })
  : undefined;

const client = new Anthropic({
  apiKey: process.env.API_KEY,
  baseURL: process.env.BASE_URL,
  fetch: customFetch,
});

async function testChatGeneration() {
  const model = process.env.MODEL || "claude-sonnet-4-5-20250929";

  console.log("Testing chat generation...");
  console.log(`Base URL: ${process.env.BASE_URL}`);
  console.log(`Model: ${model}\n`);

  try {
    const response = await client.messages.create({
      model,
      max_tokens: 256,
      messages: [
        { role: "user", content: "Say hello and tell me a short fun fact." },
      ],
    });

    const text = response.content
      .filter((block) => block.type === "text")
      .map((block) => block.text)
      .join("\n");

    console.log("--- Response ---");
    console.log(`Role: ${response.role}`);
    console.log(`Content: ${text}`);
    console.log(`\n--- Usage ---`);
    console.log(`Input tokens: ${response.usage.input_tokens}`);
    console.log(`Output tokens: ${response.usage.output_tokens}`);
    console.log(`Stop reason: ${response.stop_reason}`);
    console.log("\nChat generation test passed!");
  } catch (error) {
    console.error("Chat generation test failed:");
    console.error(`Status: ${error.status || "N/A"}`);
    console.error(`Message: ${error.message}`);
    process.exit(1);
  }
}

testChatGeneration();
