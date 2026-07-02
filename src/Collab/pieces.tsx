import React from "react";
import { ACCENT, BORDER, INK, MUTED } from "../ExportStory/DeckSlide";

// Pieces for topic 05 — live collaboration.

export const PEOPLE = [
  { name: "Sarah", initial: "S", color: "#E4572E" },
  { name: "Diego", initial: "D", color: "#F4B400" },
  { name: "You", initial: "Y", color: ACCENT },
];

export const LabeledCursor: React.FC<{
  x: number;
  y: number;
  person: (typeof PEOPLE)[number];
  opacity?: number;
}> = ({ x, y, person, opacity = 1 }) => (
  <div style={{ position: "absolute", left: x, top: y, opacity }}>
    <svg width={34} height={38} viewBox="0 0 20 22">
      <polygon
        points="4,2 4,18.5 8.5,14.5 11,20.5 13.8,19.3 11.2,13.5 17,13.5"
        fill={person.color}
        stroke="#ffffff"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
    <div
      style={{
        position: "absolute",
        left: 24,
        top: 26,
        background: person.color,
        color: "#fff",
        fontSize: 17,
        fontWeight: 700,
        padding: "3px 12px",
        borderRadius: 8,
        whiteSpace: "nowrap",
        fontFamily:
          'ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif',
      }}
    >
      {person.name}
    </div>
  </div>
);

// The slide being edited live. Every editable part is a prop.
const BASE_W = 1000;
const BASE_H = 562;

export const CollabSlide: React.FC<{
  width?: number;
  headline: React.ReactNode;
  headlineHighlight?: number; // selection sweep 0..1
  imageP?: number; // dropped image opacity/scale
  imageGhost?: boolean; // dashed target slot while dragging
  chartBold?: number; // 0 = normal, 1 = restyled bolder
}> = ({
  width = BASE_W,
  headline,
  headlineHighlight = 0,
  imageP = 0,
  imageGhost = false,
  chartBold = 0,
}) => {
  const s = width / BASE_W;
  const barColor = (i: number) =>
    chartBold > 0.5 ? ["#4f97e6", "#2383e2", "#1665c0", "#0d4f9e"][i] : ["#d5e5f8", "#a5c9f2", "#7db1ec", "#4f97e6"][i];
  return (
    <div
      style={{
        width,
        height: BASE_H * s,
        borderRadius: 14 * s,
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
          width: BASE_W,
          height: BASE_H,
          transform: `scale(${s})`,
          transformOrigin: "top left",
          padding: "56px 60px",
          fontFamily:
            'ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif',
          color: INK,
        }}
      >
        {/* Headline with selection highlight */}
        <div style={{ position: "relative", display: "inline-block" }}>
          <div
            style={{
              position: "absolute",
              left: -6,
              top: -4,
              bottom: -4,
              width: `calc(${headlineHighlight * 100}% + 12px)`,
              background: "rgba(35,131,226,0.22)",
              borderRadius: 6,
              opacity: headlineHighlight > 0 ? 1 : 0,
            }}
          />
          <div
            style={{
              position: "relative",
              fontSize: 44,
              fontWeight: 700,
              letterSpacing: "-0.02em",
            }}
          >
            {headline}
          </div>
        </div>
        <div
          style={{
            width: 60,
            height: 6,
            borderRadius: 3,
            background: ACCENT,
            marginTop: 14,
          }}
        />

        <div style={{ display: "flex", marginTop: 40, gap: 48 }}>
          {/* Chart */}
          <div>
            <div style={{ fontSize: 19, color: MUTED, marginBottom: 16 }}>
              Revenue by quarter
            </div>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 18, height: 230 }}>
              {[104, 140, 178, 230].map((h, i) => (
                <div
                  key={i}
                  style={{
                    width: 52 + chartBold * 12,
                    height: h,
                    borderRadius: "6px 6px 2px 2px",
                    background: barColor(i),
                  }}
                />
              ))}
            </div>
          </div>

          {/* Image slot */}
          <div style={{ position: "relative", flex: 1, height: 280 }}>
            {imageGhost && (
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  borderRadius: 14,
                  border: `3px dashed rgba(35,131,226,0.5)`,
                  background: "rgba(35,131,226,0.05)",
                }}
              />
            )}
            <div
              style={{
                position: "absolute",
                inset: 0,
                borderRadius: 14,
                overflow: "hidden",
                opacity: imageP,
                scale: String(0.92 + imageP * 0.08),
              }}
            >
              <ImageBlock />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// A stand-in "photo": gradient sky, sun, mountains.
export const ImageBlock: React.FC<{ width?: number; height?: number }> = ({
  width,
  height,
}) => (
  <div
    style={{
      width: width ?? "100%",
      height: height ?? "100%",
      background: "linear-gradient(180deg, #cfe3f7 0%, #eef4fb 70%)",
      position: "relative",
      overflow: "hidden",
      borderRadius: "inherit",
    }}
  >
    <div
      style={{
        position: "absolute",
        top: "14%",
        right: "16%",
        width: "18%",
        aspectRatio: "1",
        borderRadius: "50%",
        background: "#F4B400",
      }}
    />
    <svg
      viewBox="0 0 100 40"
      preserveAspectRatio="none"
      style={{ position: "absolute", bottom: 0, width: "100%", height: "55%" }}
    >
      <polygon points="0,40 22,10 44,40" fill="#7db1ec" />
      <polygon points="30,40 58,4 88,40" fill="#4f97e6" />
      <polygon points="66,40 86,16 106,40" fill="#a5c9f2" />
    </svg>
  </div>
);
