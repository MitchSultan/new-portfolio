import { getPublishedPostsForFeed } from "../../lib/seo-data";
import { SITE_NAME, SITE_URL } from "../../lib/seo";

export const revalidate = 3600;

function escapeXml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function formatRssDate(value) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : `<pubDate>${date.toUTCString()}</pubDate>`;
}

export async function GET() {
  const posts = await getPublishedPostsForFeed();
  const items = posts
    .filter((post) => typeof post.slug === "string" && post.slug.trim())
    .map((post) => {
      const url = new URL(`/Blog/${encodeURIComponent(post.slug)}`, SITE_URL);
      const description = post.excerpt
        ? `<description>${escapeXml(post.excerpt)}</description>`
        : "";

      return [
        "<item>",
        `<title>${escapeXml(post.title)}</title>`,
        `<link>${escapeXml(url.toString())}</link>`,
        `<guid isPermaLink="true">${escapeXml(url.toString())}</guid>`,
        description,
        formatRssDate(post.published_at),
        "</item>",
      ].join("");
    })
    .join("");

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0"><channel>',
    `<title>${escapeXml(SITE_NAME)} Blog</title>`,
    `<link>${escapeXml(`${SITE_URL}/Blog`)}</link>`,
    "<description>Web development and digital growth articles.</description>",
    `<language>en</language>${items}`,
    "</channel></rss>",
  ].join("");

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
    },
  });
}
