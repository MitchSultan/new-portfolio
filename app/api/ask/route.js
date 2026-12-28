import { NextResponse } from "next/server";
import { SITE_NAME, SITE_URL } from "../../../lib/seo";

const MAX_PROMPT_LENGTH = 4000;

export async function POST(request) {
  let payload;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Please submit a valid request." }, { status: 400 });
  }

  const prompt = typeof payload?.prompt === "string" ? payload.prompt.trim() : "";
  if (!prompt || prompt.length > MAX_PROMPT_LENGTH) {
    return NextResponse.json(
      { error: `Enter a request between 1 and ${MAX_PROMPT_LENGTH} characters.` },
      { status: 400 },
    );
  }

  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    console.error("OpenRouter is not configured. Set OPENROUTER_API_KEY.");
    return NextResponse.json(
      { error: "The service is temporarily unavailable. Please try again later." },
      { status: 503 },
    );
  }

  let response;
  try {
    response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "HTTP-Referer": SITE_URL,
        "X-Title": SITE_NAME,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "openrouter/free",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 1200,
      }),
      signal: AbortSignal.timeout(60_000),
      cache: "no-store",
    });
  } catch (error) {
    if (error instanceof Error && error.name === "TimeoutError") {
      return NextResponse.json(
        { error: "The response took too long. Please try again." },
        { status: 504 },
      );
    }

    console.error("Unable to reach OpenRouter:", error);
    return NextResponse.json(
      { error: "We couldn't get a response right now. Please try again." },
      { status: 502 },
    );
  }

  if (!response.ok) {
    console.error("OpenRouter rejected a request with status", response.status);
    const status = response.status === 429 ? 429 : 502;
    return NextResponse.json(
      {
        error:
          status === 429
            ? "The service is receiving too many requests. Please try again shortly."
            : "We couldn't get a response right now. Please try again.",
      },
      { status },
    );
  }

  let result;
  try {
    result = await response.json();
  } catch {
    console.error("OpenRouter returned an invalid response.");
    return NextResponse.json(
      { error: "We couldn't read the response. Please try again." },
      { status: 502 },
    );
  }

  const answer = result?.choices?.[0]?.message?.content;
  if (typeof answer !== "string" || !answer.trim()) {
    console.error("OpenRouter response did not contain text.");
    return NextResponse.json(
      { error: "No response was returned. Please try again." },
      { status: 502 },
    );
  }

  return NextResponse.json({ answer: answer.trim() });
}
