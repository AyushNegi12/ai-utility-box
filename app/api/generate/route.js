import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function POST(req) {
  try {
    const { toolName, toolDesc, prompt, userInput } = await req.json();

    if (!userInput?.trim()) {
      return Response.json({ error: "No input provided" }, { status: 400 });
    }

    const message = await client.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 1024,
      system: `You are an expert AI assistant specialized as "${toolName}". Your role: ${toolDesc}. Provide high-quality, professional, immediately usable output. Be specific, detailed, and practical. Format your response clearly. No unnecessary preamble — go straight to the result.`,
      messages: [
        {
          role: "user",
          content: `${prompt} for the following:\n\n${userInput}`,
        },
      ],
    });

    const text = message.content.map((b) => b.text || "").join("");
    return Response.json({ result: text });
  } catch (err) {
    console.error(err);
    return Response.json({ error: "AI request failed: " + err.message }, { status: 500 });
  }
}
