import React from "react";
import { interpolateColors } from "remotion";
import { BORDER } from "../ExportStory/DeckSlide";

// Topic 07 pieces. The Acme brand, and a slide that can wear it —
// every element (bg, title, chart, logo, voice) upgrades independently.

export const ACME = {
  primary: "#E4572E",
  navy: "#1B2A41",
  teal: "#4C9F70",
  cream: "#FBF4E9",
};

export const AcmeLogo: React.FC<{ size?: number; color?: string }> = ({
  size = 28,
  color = ACME.primary,
}) => (
  <div
    style={{
      display: "flex",
      alignItems: "center",
      gap: size * 0.32,
      fontFamily:
        'ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif',
    }}
  >
    <svg width={size} height={size} viewBox="0 0 24 24">
      <path d="M12 3L22 21H2L12 3Z" fill={color} />
    </svg>
    <span
      style={{
        fontSize: size * 0.86,
        fontWeight: 800,
        letterSpacing: "-0.02em",
        color: ACME.navy,
      }}
    >
      Acme
    </span>
  </div>
);

const BASE_W = 880;
const BASE_H = 495;

const PLAIN_TITLE = "Quarterly results";
const VOICE_TITLE = "Acme keeps climbing.";

// p.* are 0..1 per element. voiceTyped overrides the title text length.
export const BrandSlide: React.FC<{
  width?: number;
  bgP?: number;
  titleP?: number;
  barsP?: number;
  logoP?: number;
  voiceChars?: number; // -1 = keep plain title, else typed chars of brand voice
  caret?: boolean;
}> = ({
  width = BASE_W,
  bgP = 0,
  titleP = 0,
  barsP = 0,
  logoP = 0,
  voiceChars = -1,
  caret = false,
}) => {
  const s = width / BASE_W;
  const bg = interpolateColors(bgP, [0, 1], ["#ffffff", ACME.cream]);
  const titleColor = interpolateColors(titleP, [0, 1], ["#333333", ACME.navy]);
  const barColors = [0, 1, 2, 3].map((i) =>
    interpolateColors(barsP, [0, 1], [
      "#dddddd",
      [ACME.teal, "#d8894f", ACME.primary, ACME.navy][i],
    ]),
  );
  const title =
    voiceChars < 0 ? PLAIN_TITLE : VOICE_TITLE.slice(0, voiceChars);
  return (
    <div
      style={{
        width,
        height: BASE_H * s,
        borderRadius: 12 * s,
        background: bg,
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
          padding: "52px 56px",
          fontFamily:
            'ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif',
        }}
      >
        {/* Logo lands top-right */}
        <div
          style={{
            position: "absolute",
            top: 40,
            right: 48,
            opacity: logoP,
            scale: String(0.6 + logoP * 0.4),
          }}
        >
          <AcmeLogo size={34} />
        </div>

        <div
          style={{
            fontSize: 44,
            fontWeight: titleP > 0.5 ? 800 : 600,
            letterSpacing: titleP > 0.5 ? "-0.025em" : "0em",
            color: titleColor,
            minHeight: 58,
          }}
        >
          {title}
          {caret && (
            <span
              style={{
                display: "inline-block",
                width: 4,
                height: 42,
                background: ACME.primary,
                marginLeft: 3,
                verticalAlign: "middle",
              }}
            />
          )}
        </div>
        <div
          style={{
            width: 60,
            height: 7,
            borderRadius: 4,
            background: interpolateColors(titleP, [0, 1], ["#dddddd", ACME.primary]),
            marginTop: 16,
          }}
        />

        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            marginTop: 40,
          }}
        >
          <div>
            <div
              style={{
                fontSize: 80,
                fontWeight: titleP > 0.5 ? 800 : 700,
                letterSpacing: "-0.03em",
                lineHeight: 1,
                color: titleColor,
              }}
            >
              +32%
            </div>
            <div
              style={{
                fontSize: 21,
                color: interpolateColors(titleP, [0, 1], ["#888888", "#5a6b82"]),
                marginTop: 12,
              }}
            >
              Revenue growth, year over year
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 22, height: 240 }}>
            {[104, 144, 184, 240].map((h, i) => (
              <div
                key={i}
                style={{
                  width: 58,
                  height: h,
                  borderRadius: "6px 6px 2px 2px",
                  background: barColors[i],
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
