import React from "react";
import {
  AbsoluteFill,
  Easing,
  Sequence,
  interpolate,
  useCurrentFrame,
} from "remotion";
import { FONT, overshoot, settle } from "../ExportStory/shared";

// Analytics variant — "watch time", styled after the blue-gradient
// reference: pastel avatar bubbles orbit the analytics icon, collapse
// into a picker pill, and a soft white card scrubs through per-slide
// watch time. 1080×1080, gradient background throughout.

const GRADIENT =
  "linear-gradient(180deg, #3E8DF7 0%, #7FB3F9 42%, #EAF3FE 88%, #F7FAFF 100%)";
const CARD_BG = "#ffffff";
const LABEL = "#AEB4BD";
const VALUE = "#141519";
const BAR = "#D9DCE1";
const CURSOR_BLUE = "#2E6BE6";
const SELECT_YELLOW = "#F8D64E";

const AVATARS = [
  { initial: "J", bg: "#C9A5F2" },
  { initial: "M", bg: "#F8D64E" },
  { initial: "P", bg: "#F6A7C8" },
  { initial: "S", bg: "#F09B8F" },
  { initial: "A", bg: "#9FA8EE" },
];
const SELECTED = 1;

// Beat 1 orbit positions (around the icon at 540,470)
const ORBIT = [
  { x: 540, y: 185 },
  { x: 185, y: 360 },
  { x: 890, y: 395 },
  { x: 255, y: 765 },
  { x: 815, y: 780 },
];
// Beat 2 pill slots
const PILL_Y = 148;
const pillX = (i: number) => 540 + (i - 2) * 70;

const MORPH = 74; // orbit → pill
const CARD_IN = 92;
const SELECT = 118;
const COUNT = 124;
const BARS = 134;
const SCRUB_START = 186;
const SCRUB_END = 240;
const STATS = 246;

// Histogram: 27 slides, bell-shaped watch time. Slide 7 is the scrub stop.
const N_BARS = 27;
const barSecs = (i: number) =>
  i === 6
    ? 62
    : Math.max(
        8,
        Math.round(18 + 78 * Math.exp(-((i - 14) ** 2) / 34) + 9 * Math.sin(i * 2.7)),
      );
const MAX_SECS = Math.max(...Array.from({ length: N_BARS }, (_, i) => barSecs(i)));

const CARD = { x: 180, y: 246, w: 720, h: 752, pad: 52 };
const HIST = { x: 52, top: 250, bottom: 552 }; // card-local
const HIST_W = CARD.w - HIST.x * 2;
const barX = (i: number) => HIST.x + (i / (N_BARS - 1)) * HIST_W;

const fmtLong = (sec: number) =>
  `${Math.floor(sec / 60)}m ${String(Math.round(sec) % 60).padStart(2, "0")}s`;
const fmtTip = (sec: number) =>
  sec >= 60 ? `${Math.floor(sec / 60)}min ${sec % 60}sec` : `${sec}sec`;

const ChartIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 48 48">
    <defs>
      <linearGradient id="wt-stroke" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#2E6BE6" />
        <stop offset="100%" stopColor="#1246C7" />
      </linearGradient>
    </defs>
    <path
      d="M10 12v26h30"
      stroke="url(#wt-stroke)"
      strokeWidth="4.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    <path
      d="M12 30l9-10 7 6 11-13"
      stroke="url(#wt-stroke)"
      strokeWidth="4.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  </svg>
);

const WatchTimeScene: React.FC = () => {
  const frame = useCurrentFrame();

  const iconIn = interpolate(frame, [4, 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: overshoot,
  });
  const morph = interpolate(frame, [MORPH, MORPH + 22], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: settle,
  });
  const cardIn = interpolate(frame, [CARD_IN, CARD_IN + 22], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: settle,
  });
  const select = interpolate(frame, [SELECT, SELECT + 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: overshoot,
  });
  const watchSecs = Math.round(
    interpolate(frame, [COUNT, COUNT + 42], [0, 1529], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    }),
  );

  // Scrubber rides the histogram and stops on slide 7.
  const scrubFloat = interpolate(frame, [SCRUB_START, SCRUB_END], [16, 6], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.3, 0, 0.25, 1),
  });
  const scrubIn = interpolate(frame, [SCRUB_START - 8, SCRUB_START + 4], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: settle,
  });
  const activeIdx = Math.round(scrubFloat);
  const tipPop =
    1 +
    0.06 *
      Math.sin(
        Math.PI *
          interpolate(frame, [SCRUB_END, SCRUB_END + 12], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
      );
  const statsIn = interpolate(frame, [STATS, STATS + 16], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: settle,
  });
  const sceneOut = interpolate(frame, [304, 320], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.quad),
  });

  const scrubX = barX(scrubFloat);

  return (
    <AbsoluteFill style={{ fontFamily: FONT, opacity: sceneOut }}>
      {/* Center app icon (beat 1) */}
      <div
        style={{
          position: "absolute",
          left: 540 - 100,
          top: 470 - 100,
          width: 200,
          height: 200,
          borderRadius: 46,
          background: "linear-gradient(180deg, #ffffff 0%, #eef1f5 100%)",
          boxShadow:
            "0 24px 60px rgba(20,55,120,0.25), inset 0 -2px 6px rgba(20,55,120,0.08)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          opacity: iconIn * (1 - morph),
          scale: String(iconIn * (1 - morph * 0.25)),
          translate: `0px ${morph * -50}px`,
        }}
      >
        <ChartIcon size={110} />
      </div>

      {/* Picker pill (beat 2) */}
      <div
        style={{
          position: "absolute",
          left: 540 - 205,
          top: PILL_Y - 45,
          width: 410,
          height: 90,
          borderRadius: 45,
          background: "rgba(255,255,255,0.7)",
          border: "2px solid rgba(255,255,255,0.9)",
          boxShadow: "0 16px 44px rgba(20,55,120,0.18)",
          opacity: morph,
        }}
      />

      {/* Avatars: orbit → pill slots */}
      {AVATARS.map((a, i) => {
        const popIn = interpolate(frame, [12 + i * 6, 26 + i * 6], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: overshoot,
        });
        const bob = Math.sin(frame * 0.08 + i * 1.9) * 9 * (1 - morph);
        const x = interpolate(morph, [0, 1], [ORBIT[i].x, pillX(i)]);
        const y = interpolate(morph, [0, 1], [ORBIT[i].y, PILL_Y]) + bob;
        const size = interpolate(morph, [0, 1], [124, 58]);
        const isSel = i === SELECTED;
        const selGlow = isSel ? select : 0;
        return (
          <div
            key={a.initial}
            style={{
              position: "absolute",
              left: x - size / 2,
              top: y - size / 2,
              width: size,
              height: size,
              borderRadius: size / 2,
              background: a.bg,
              border: `${interpolate(morph, [0, 1], [7, 3])}px solid #ffffff`,
              boxShadow:
                selGlow > 0
                  ? `0 0 0 ${4 * selGlow}px ${SELECT_YELLOW}, 0 0 ${26 * selGlow}px rgba(248,214,78,0.9), 0 12px 30px rgba(20,55,120,0.18)`
                  : "0 12px 30px rgba(20,55,120,0.18)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: size * 0.42,
              fontWeight: 700,
              color: "#3D3A4E",
              opacity: popIn,
              scale: String(popIn * (1 + 0.12 * selGlow * (1 - select * 0.5))),
              zIndex: 5,
            }}
          >
            {a.initial}
          </div>
        );
      })}

      {/* Watch-time card */}
      <div
        style={{
          position: "absolute",
          left: CARD.x,
          top: interpolate(cardIn, [0, 1], [1120, CARD.y]),
          width: CARD.w,
          height: CARD.h,
          borderRadius: 38,
          background: CARD_BG,
          border: "2px solid rgba(255,255,255,0.9)",
          boxShadow: "0 30px 80px rgba(20,55,120,0.22)",
          opacity: cardIn,
          padding: CARD.pad,
        }}
      >
        <div style={{ fontSize: 42, fontWeight: 600, color: LABEL }}>
          Total watch time
        </div>
        <div
          style={{
            fontSize: 58,
            fontWeight: 700,
            color: VALUE,
            marginTop: 6,
            letterSpacing: "-0.01em",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {fmtLong(watchSecs)}
        </div>

        {/* Histogram */}
        {Array.from({ length: N_BARS }, (_, i) => {
          const h =
            (barSecs(i) / MAX_SECS) * (HIST.bottom - HIST.top) *
            interpolate(frame, [BARS + i * 1.6, BARS + 14 + i * 1.6], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: settle,
            });
          const active = scrubIn > 0 && i === activeIdx;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: barX(i) - 3.5,
                top: HIST.bottom - h,
                width: 7,
                height: h,
                borderRadius: 4,
                background: active ? VALUE : BAR,
              }}
            />
          );
        })}

        {/* Scrubber line + tooltip + cursor */}
        <div style={{ opacity: scrubIn }}>
          <div
            style={{
              position: "absolute",
              left: scrubX - 2.5,
              top: HIST.top - 8,
              width: 5,
              height: HIST.bottom - HIST.top + 16,
              borderRadius: 3,
              background: VALUE,
            }}
          />
          <div
            style={{
              position: "absolute",
              left: scrubX - 110,
              top: HIST.top - 46,
              width: 220,
              borderRadius: 26,
              background: "#17181B",
              boxShadow: "0 18px 44px rgba(10,20,40,0.35)",
              padding: "16px 0 18px",
              textAlign: "center",
              scale: String(tipPop),
            }}
          >
            <div
              style={{
                fontSize: 19,
                fontWeight: 700,
                letterSpacing: "0.12em",
                color: "#9BA1AC",
              }}
            >
              SLIDE {activeIdx + 1}
            </div>
            <div
              style={{
                fontSize: 31,
                fontWeight: 700,
                color: "#ffffff",
                marginTop: 4,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {fmtTip(barSecs(activeIdx))}
            </div>
          </div>
          <svg
            width={46}
            height={50}
            viewBox="0 0 20 22"
            style={{
              position: "absolute",
              left: scrubX + 10,
              top: HIST.bottom - 40,
            }}
          >
            <polygon
              points="4,2 4,18.5 8.5,14.5 11,20.5 13.8,19.3 11.2,13.5 17,13.5"
              fill={CURSOR_BLUE}
              stroke="#ffffff"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* Divider + stats */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: HIST.bottom + 62,
            height: 2,
            background: "#EEF0F3",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: CARD.pad,
            right: CARD.pad,
            top: HIST.bottom + 92,
            display: "flex",
            opacity: statsIn,
            translate: `0px ${(1 - statsIn) * 16}px`,
          }}
        >
          <div style={{ width: "46%" }}>
            <div style={{ fontSize: 32, fontWeight: 600, color: LABEL }}>
              Completion
            </div>
            <div style={{ fontSize: 40, fontWeight: 700, color: VALUE, marginTop: 8 }}>
              100%
            </div>
          </div>
          <div>
            <div style={{ fontSize: 32, fontWeight: 600, color: LABEL }}>
              Location
            </div>
            <div style={{ fontSize: 40, fontWeight: 700, color: VALUE, marginTop: 8 }}>
              United Kingdom
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// Payoff restyled for the blue-gradient world: white type, glassy chips.
const WatchTimePayoff: React.FC = () => {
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
        alignItems: "center",
        justifyContent: "center",
        fontFamily: FONT,
        opacity: bgIn,
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 44,
          padding: "0 70px",
        }}
      >
        <div
          style={{
            fontSize: 68,
            fontWeight: 700,
            letterSpacing: "-0.02em",
            color: "#ffffff",
            textAlign: "center",
            lineHeight: 1.12,
            textShadow: "0 6px 30px rgba(20,55,120,0.35)",
            opacity: titleIn,
            translate: `0px ${(1 - titleIn) * 28}px`,
          }}
        >
          Stop guessing.
          <br />
          Know who's interested.
        </div>
        <div style={{ display: "flex", gap: 18 }}>
          {["Watch time", "Per slide", "Per viewer"].map((label, i) => {
            const chipIn = interpolate(frame, [16 + i * 6, 30 + i * 6], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: overshoot,
            });
            return (
              <div
                key={label}
                style={{
                  background: "rgba(255,255,255,0.9)",
                  border: "2px solid rgba(255,255,255,1)",
                  borderRadius: 999,
                  padding: "12px 28px",
                  fontSize: 26,
                  fontWeight: 600,
                  color: CURSOR_BLUE,
                  boxShadow: "0 10px 30px rgba(20,55,120,0.18)",
                  opacity: chipIn,
                  scale: String(0.8 + chipIn * 0.2),
                }}
              >
                {label}
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const AnalyticsWatchTime: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: GRADIENT }}>
      <Sequence durationInFrames={322}>
        <WatchTimeScene />
      </Sequence>
      <Sequence from={312}>
        <WatchTimePayoff />
      </Sequence>
    </AbsoluteFill>
  );
};
