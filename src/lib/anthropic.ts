import Anthropic from "@anthropic-ai/sdk"

// Singleton client — constructed once, reused across requests.
// API key is read from the server environment only; never sent to the client.
export const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

export const MODEL = "claude-sonnet-4-6"
