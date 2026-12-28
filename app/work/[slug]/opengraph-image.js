import { ImageResponse } from "next/og";
import { getPortfolioProject } from "../../../lib/portfolio-projects";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage({ params }) {
  const { slug } = await params;
  const project = getPortfolioProject(slug);
  const title = project?.title || "Selected work";
  const summary = project?.summary || "Case study";

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          alignItems: "flex-end",
          padding: "72px",
          backgroundColor: "#f7f6f3",
          color: "#171717",
          fontFamily: "Arial, sans-serif",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          <div
            style={{
              fontSize: 20,
              letterSpacing: "0.16em",
              textTransform: "uppercase",
              color: "#666666",
            }}
          >
            Made by Mitch · Case study
          </div>
          <div
            style={{
              fontSize: 76,
              fontWeight: 600,
              letterSpacing: "-0.05em",
              lineHeight: 1,
            }}
          >
            {title}
          </div>
          <div style={{ fontSize: 28, color: "#555555" }}>{summary}</div>
        </div>
      </div>
    ),
    size
  );
}
