import { readFileSync } from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";

export const alt = "Sander Defoer — AI-Builder & Creative Technologist";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  const bgBuffer = readFileSync(path.join(process.cwd(), "public", "og-bg.jpg"));
  const bgDataUri = `data:image/jpeg;base64,${bgBuffer.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 84px",
          backgroundColor: "#090C14",
          color: "#F2EFE9",
          fontFamily: "Georgia, serif",
          overflow: "hidden",
        }}
      >
        <img
          src={bgDataUri}
          alt=""
          width={1200}
          height={630}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(90deg, rgba(9,12,20,0.92) 0%, rgba(9,12,20,0.68) 54%, rgba(9,12,20,0.16) 100%)",
          }}
        />

        <div
          style={{
            position: "relative",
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

        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            gap: 20,
            maxWidth: 760,
          }}
        >
          <div style={{ fontSize: 74, lineHeight: 0.96, letterSpacing: "-0.02em" }}>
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
            position: "relative",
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
