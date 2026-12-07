import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#090C14",
          borderRadius: 6,
          border: "1px solid rgba(217, 167, 106, 0.45)",
          color: "#D9A76A",
          fontSize: 15,
          fontFamily: "Georgia, serif",
          letterSpacing: "-0.04em",
        }}
      >
        SD
      </div>
    ),
    { ...size }
  );
}
