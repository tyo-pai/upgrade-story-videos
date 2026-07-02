import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { BORDER, FORMATS, INK } from "./DeckSlide";

export const FONT =
  'ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif';

export const settle = Easing.bezier(0.16, 1, 0.3, 1);
export const overshoot = Easing.bezier(0.34, 1.35, 0.64, 1);

export const TrafficLights: React.FC = () => (
  <div style={{ display: "flex", gap: 10 }}>
    {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
      <div
        key={c}
        style={{ width: 14, height: 14, borderRadius: 7, background: c }}
      />
    ))}
  </div>
);

// Frame-driven typewriter: how much of `text` is visible at `frame`.
export const typeText = (
  text: string,
  frame: number,
  start: number,
  charsPerFrame = 0.8,
) => {
  const n = Math.max(0, Math.floor((frame - start) * charsPerFrame));
  return text.slice(0, Math.min(text.length, n));
};

export const caretOn = (frame: number) => Math.floor(frame / 9) % 2 === 0;

// Four-point sparkle for "magic just happened" moments.
export const Sparkle: React.FC<{
  size?: number;
  color?: string;
  pop: number;
}> = ({ size = 40, color = "#F4B400", pop }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    style={{ opacity: pop, scale: String(pop), rotate: `${pop * 90}deg` }}
  >
    <path
      d="M12 2C12.8 8 16 11.2 22 12C16 12.8 12.8 16 12 22C11.2 16 8 12.8 2 12C8 11.2 11.2 8 12 2Z"
      fill={color}
    />
  </svg>
);

// Green circle with a drawing checkmark. `pop` scales it in, `draw` strokes the check.
export const CheckBadge: React.FC<{
  pop: number;
  draw: number;
  size?: number;
}> = ({ pop, draw, size = 48 }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: size / 2,
      background: "#1EA95C",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      boxShadow: "0 6px 18px rgba(30,169,92,0.4)",
      opacity: pop,
      scale: String(0.5 + pop * 0.5),
    }}
  >
    <svg width={size * 0.55} height={size * 0.55} viewBox="0 0 24 24">
      <path
        d="M5 12.5L10 17.5L19 7.5"
        stroke="#fff"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
        strokeDasharray={22}
        strokeDashoffset={22 * (1 - draw)}
      />
    </svg>
  </div>
);

export const PayoffScene: React.FC<{
  compact?: boolean;
  lines?: [string, string];
  chips?: { label: string; color: string }[];
}> = ({
  compact = false,
  lines = ["Your deck, everywhere", "you need it."],
  chips = FORMATS.map((f) => ({ label: f.label, color: f.color })),
}) => {
  const frame = useCurrentFrame();

  const bgIn = interpolate(frame, [0, 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const titleIn = interpolate(frame, [4, 26], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: settle,
  });

  return (
    <AbsoluteFill
      style={{
        background: "#fbfbfa",
        opacity: bgIn,
        alignItems: "center",
        justifyContent: "center",
        fontFamily: FONT,
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: compact ? 40 : 56,
          padding: compact ? "0 60px" : "0 120px",
        }}
      >
        <div
          style={{
            fontSize: compact ? 64 : 96,
            fontWeight: 700,
            letterSpacing: "-0.025em",
            color: INK,
            textAlign: "center",
            lineHeight: 1.1,
            opacity: titleIn,
            translate: `0px ${(1 - titleIn) * 30}px`,
          }}
        >
          {lines[0]}
          <br />
          {lines[1]}
        </div>
        <div style={{ display: "flex", gap: compact ? 18 : 28 }}>
          {chips.map((f, i) => {
            const chipIn = interpolate(
              frame,
              [18 + i * 6, 34 + i * 6],
              [0, 1],
              {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: overshoot,
              },
            );
            return (
              <div
                key={f.label}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  background: "#ffffff",
                  border: `1px solid ${BORDER}`,
                  borderRadius: 999,
                  padding: compact ? "11px 24px" : "14px 30px",
                  fontSize: compact ? 24 : 30,
                  fontWeight: 600,
                  color: INK,
                  opacity: chipIn,
                  scale: String(0.8 + chipIn * 0.2),
                  translate: `0px ${(1 - chipIn) * 20}px`,
                }}
              >
                <div
                  style={{
                    width: compact ? 13 : 16,
                    height: compact ? 13 : 16,
                    borderRadius: 8,
                    background: f.color,
                  }}
                />
                {f.label}
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
