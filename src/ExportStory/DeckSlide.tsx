import React from "react";

export const SLIDE_W = 880;
export const SLIDE_H = 495;

export const INK = "#37352f";
export const MUTED = "rgba(55,53,47,0.5)";
export const ACCENT = "#2383e2";
export const BORDER = "#e9e9e7";

const BAR_HEIGHTS = [120, 158, 196, 248];
const BAR_COLORS = ["#a5c9f2", "#7db1ec", "#4f97e6", "#2383e2"];

// The one slide used everywhere — in the app, on the fan-out cards, and
// inside PowerPoint. Reusing it is the "pixel-perfect" argument made visual.
export const DeckSlide: React.FC<{
  width?: number;
  chartProgress?: number;
}> = ({ width = SLIDE_W, chartProgress = 1 }) => {
  const s = width / SLIDE_W;

  return (
    <div
      style={{
        width,
        height: SLIDE_H * s,
        borderRadius: 12 * s,
        background: "#ffffff",
        border: `1px solid ${BORDER}`,
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: SLIDE_W,
          height: SLIDE_H,
          transform: `scale(${s})`,
          transformOrigin: "top left",
          padding: "52px 56px",
          fontFamily:
            'ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif',
          color: INK,
        }}
      >
        <div style={{ fontSize: 40, fontWeight: 700, letterSpacing: "-0.02em" }}>
          Q3 Growth Review
        </div>
        <div
          style={{
            width: 56,
            height: 6,
            borderRadius: 3,
            background: ACCENT,
            marginTop: 14,
          }}
        />

        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            marginTop: 44,
          }}
        >
          <div>
            <div
              style={{
                fontSize: 86,
                fontWeight: 700,
                letterSpacing: "-0.03em",
                lineHeight: 1,
              }}
            >
              +32%
            </div>
            <div style={{ fontSize: 21, color: MUTED, marginTop: 12 }}>
              Revenue growth, year over year
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                marginTop: 40,
              }}
            >
              <div
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: 4,
                  background: ACCENT,
                }}
              />
              <div style={{ fontSize: 15, color: MUTED }}>presentations.ai</div>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              gap: 22,
              height: 248,
            }}
          >
            {BAR_HEIGHTS.map((h, i) => (
              <div
                key={i}
                style={{
                  width: 58,
                  height: Math.max(4, h * chartProgress),
                  borderRadius: "6px 6px 2px 2px",
                  background: BAR_COLORS[i],
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export const FORMATS = [
  { label: "PPTX", color: "#C43E1C" },
  { label: "PDF", color: "#D93025" },
  { label: "Google Slides", color: "#F4B400" },
] as const;

// A mini copy of the slide wearing a format badge — used in the fan-out beat.
export const FormatCard: React.FC<{
  format: (typeof FORMATS)[number];
  badgeScale?: number;
  width?: number;
}> = ({ format, badgeScale = 1, width = 420 }) => {
  const bs = Math.max(0.7, width / 420);
  return (
    <div style={{ position: "relative", filter: "drop-shadow(0 18px 40px rgba(15,15,15,0.18))" }}>
      <DeckSlide width={width} />
      <div
        style={{
          position: "absolute",
          top: -26 * bs,
          left: 20 * bs,
          scale: String(badgeScale),
          transformOrigin: "left center",
          background: format.color,
          color: "#fff",
          fontFamily:
            'ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif',
          fontSize: Math.round(24 * bs),
          fontWeight: 700,
          letterSpacing: "0.02em",
          padding: `${8 * bs}px ${20 * bs}px`,
          borderRadius: 10 * bs,
          whiteSpace: "nowrap",
        }}
      >
        {format.label}
      </div>
    </div>
  );
};

export const Cursor: React.FC<{ x: number; y: number; pressed?: boolean }> = ({
  x,
  y,
  pressed = false,
}) => {
  return (
    <svg
      width={40}
      height={44}
      viewBox="0 0 20 22"
      style={{
        position: "absolute",
        left: x,
        top: y,
        scale: pressed ? "0.88" : "1",
        transformOrigin: "4px 2px",
        filter: "drop-shadow(0 2px 5px rgba(0,0,0,0.3))",
      }}
    >
      <polygon
        points="4,2 4,18.5 8.5,14.5 11,20.5 13.8,19.3 11.2,13.5 17,13.5"
        fill="#1a1a1a"
        stroke="#ffffff"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
};
