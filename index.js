require("dotenv").config();
const OpenAI = require("openai");

const requiredEnvVars = ["OPENAI_API_KEY", "OPENAI_BASE_URL"];
for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    console.error(`Error: ${envVar} is not set. Check your .env file.`);
    process.exit(1);
  }
}

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: process.env.OPENAI_BASE_URL,
});

async function testChatCompletion() {
  console.log("Testing chat completion...");
  console.log(`Base URL: ${process.env.OPENAI_BASE_URL}`);
  console.log(`Model: ${process.env.OPENAI_MODEL || "gpt-3.5-turbo"}\n`);

  try {
    const response = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-3.5-turbo",
      messages: [
        { role: "system", content: "You are a helpful assistant." },
        { role: "user", content: "Say hello and tell me a short fun fact." },
      ],
      max_tokens: 150,
    });

    const message = response.choices[0].message;

    console.log("--- Response ---");
    console.log(`Role: ${message.role}`);
    console.log(`Content: ${message.content}`);
    console.log("\n--- Usage ---");
    console.log(`Prompt tokens: ${response.usage.prompt_tokens}`);
    console.log(`Completion tokens: ${response.usage.completion_tokens}`);
    console.log(`Total tokens: ${response.usage.total_tokens}`);
    console.log("\nChat completion test passed!");
  } catch (error) {
    console.error("Chat completion test failed:");
    console.error(`Status: ${error.status || "N/A"}`);
    console.error(`Message: ${error.message}`);
    process.exit(1);
  }
}

testChatCompletion();
