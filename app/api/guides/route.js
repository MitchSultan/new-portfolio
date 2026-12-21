import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "../../../lib/server-supabase";

const GUIDE_FILENAME = "The 2027 Search & AI Visibility Playbook (1).pdf";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });
}

export async function POST(request) {
  let payload;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Please submit a valid form." }, { status: 400 });
  }

  const name =
    payload && typeof payload.name === "string" ? payload.name.trim() : "";
  const email =
    payload && typeof payload.email === "string" ? payload.email.trim() : "";

  if (!name || name.length > 100 || !EMAIL_PATTERN.test(email) || email.length > 254) {
    return NextResponse.json(
      { error: "Enter a valid name and email address." },
      { status: 400 },
    );
  }

  const apiKey = process.env.RESEND_API_KEY;
  const sender = process.env.GUIDE_SENDER_EMAIL;
  if (!apiKey || !sender) {
    console.error("Guide delivery is not configured. Set RESEND_API_KEY and GUIDE_SENDER_EMAIL.");
    return NextResponse.json(
      { error: "Guide delivery is temporarily unavailable. Please try again later." },
      { status: 503 },
    );
  }

  let guide;
  try {
    guide = await readFile(join(process.cwd(), "public", "guides", GUIDE_FILENAME));
  } catch (error) {
    console.error("Unable to read the guide PDF:", error);
    return NextResponse.json(
      { error: "The guide could not be loaded. Please try again later." },
      { status: 500 },
    );
  }

  let supabase;
  try {
    supabase = createServerSupabaseClient();
  } catch (error) {
    console.error("Guide subscriber storage is not configured:", error);
    return NextResponse.json(
      { error: "Guide requests are temporarily unavailable. Please try again later." },
      { status: 503 },
    );
  }

  try {
    const { error } = await supabase.from("guide_subscribers").upsert(
      {
        name,
        email: email.toLowerCase(),
        updated_at: new Date().toISOString(),
      },
      { onConflict: "email" },
    );

    if (error) throw error;
  } catch (error) {
    console.error("Failed to store guide subscriber:", error);
    return NextResponse.json(
      { error: "We couldn't record your guide request. Please try again." },
      { status: 503 },
    );
  }

  let response;
  try {
    response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: sender,
        to: [email.toLowerCase()],
        subject: "Your Search & AI Visibility Playbook",
        html: `<p>Hi ${escapeHtml(name)},</p><p>Thanks for requesting the 2027 Search &amp; AI Visibility Playbook. You can find your copy attached to this email.</p><p>Best,<br>Mitch</p>`,
        attachments: [
          {
            filename: GUIDE_FILENAME,
            content: guide.toString("base64"),
          },
        ],
      }),
    });
  } catch (error) {
    console.error("Unable to reach the email delivery service:", error);
    return NextResponse.json(
      { error: "We couldn't send the guide right now. Please try again." },
      { status: 502 },
    );
  }

  if (!response.ok) {
    console.error("Resend rejected the guide email with status", response.status);
    return NextResponse.json(
      { error: "We couldn't send the guide right now. Please try again." },
      { status: 502 },
    );
  }

  return NextResponse.json({ success: true });
}
