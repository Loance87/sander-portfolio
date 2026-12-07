import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Sander Defoer — AI-Builder & Creative Technologist";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 84px",
          background: "radial-gradient(circle at 75% 35%, #161E31 0%, #090C14 60%, #05070C 100%)",
          color: "#F2EFE9",
          fontFamily: "Georgia, serif",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 18,
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            color: "#D9A76A",
            fontFamily: "sans-serif",
          }}
        >
          <span>Sander Defoer</span>
          <span style={{ color: "#9A958C" }}>AI-Builder &amp; Creative Technologist</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20, maxWidth: 880 }}>
          <div style={{ fontSize: 78, lineHeight: 0.96, letterSpacing: "-0.02em" }}>
            Ik spreek de taal van de business én bouw de technologie.
          </div>
          <div
            style={{
              width: 72,
              height: 2,
              backgroundColor: "#D9A76A",
              marginTop: 8,
            }}
          />
        </div>

        <div
          style={{
            display: "flex",
            gap: 28,
            fontSize: 16,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            color: "#9A958C",
            fontFamily: "sans-serif",
          }}
        >
          <span>AetherGrid</span>
          <span>·</span>
          <span>DNR Recherche</span>
          <span>·</span>
          <span>DeckGuard</span>
          <span>·</span>
          <span>SEO / GEO Optimizer</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
