import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { loadFont } from "@remotion/google-fonts/Inter";
import { overshoot, settle } from "../ExportStory/shared";

const { fontFamily: INTER } = loadFont("normal", {
  weights: ["400", "500", "600"],
  subsets: ["latin"],
  ignoreTooManyRequestsWarning: true,
});

// Analytics — Figma spec build (Product Illustrations / Analytic section).
// Storyboard: icon pops → users burst out and slowly circle it → users
// align into the top selector while the icon flips into the watch-time
// card → yellow gets the dashed selection → cursor hovers the bars →
// dock-zoom hover to pink → click swaps every value → close, loop.
// All geometry in the original 456×456 frame space, scaled to 1080.

const F = 456;
const SCALE = 1080 / F;

const asset = (name: string) => staticFile(`figma-analytic/${name}`);

// Figma tokens
const TEXT_TERTIARY = "#a3a3a3";
const TEXT_PRIMARY = "#171717";
const BG_INVERTED = "#0b0f14";
const YELLOW_300 = "#fde047";
const BAR_COLOR = "rgba(0,0,0,0.2)";
const GLASS = "rgba(255,255,255,0.4)";
const DROP =
  "0px 0.42px 0.841px rgba(11,15,20,0.09), 0px 1.682px 2.523px rgba(11,15,20,0.09), 0px 9.6px 16.82px rgba(11,15,20,0.09), 0px 10.092px 16.82px rgba(11,15,20,0.02)";
const CARD_DROP =
  "0px 1px 1px rgba(11,15,20,0.09), 0px 4px 3px rgba(11,15,20,0.09), 0px 24px 20px rgba(11,15,20,0.09)";

const PEOPLE = [
  { color: "#fca5a5", img: "memoji-red.png" },
  { color: "#fde047", img: "memoji-yellow.png" },
  { color: "#d8b4fe", img: "memoji-purple.png" },
  { color: "#a5b4fc", img: "memoji-indigo.png" },
  { color: "#f9a8d4", img: "memoji-pink.png" },
];

// Orbit (frame-3) — container centers + resting tilts
const ORBIT = [
  { x: 112.5, y: 343.5, rot: -12.19 },
  { x: 73.0, y: 180.0, rot: 4.85 },
  { x: 227.9, y: 100.9, rot: -5.92 },
  { x: 341.1, y: 351.1, rot: 6.23 },
  { x: 365.0, y: 196.0, rot: 10.87 },
];
const ICON_C = { x: 228, y: 228 };

// Selector (frame-4/5): white pill at (164,28) 128×32, avatar centers:
const SEL_X = [180, 204, 228, 252, 276];
const SEL_Y = 44;

// Card (frame-4): inner 300×334 at (78,78)
const CARD = { x: 78, y: 78, w: 300, h: 334 };
const H1 = [
  18, 40, 42, 45, 46, 52, 69, 81, 94, 106, 119, 127, 127, 127, 130, 130, 133,
  130, 124, 113, 97, 86, 69, 60, 50, 50, 47, 45, 28, 24,
];
// Pink's profile: attention peaks early (slide 7), tapers with a small rebound.
const H2 = [
  22, 38, 60, 85, 105, 124, 133, 127, 112, 95, 80, 66, 55, 47, 42, 50, 58, 52,
  44, 38, 50, 62, 55, 44, 36, 30, 26, 22, 18, 14,
];
const BAR_STEP = 9.1724;
const barLeft = (i: number) => 16 + i * BAR_STEP; // card-local
const BASELINE = 246; // card-local bottom of bars
const secOf = (h: number) => Math.round((h * 62) / 69);
const fmtSec = (s: number) =>
  s >= 60 ? `${Math.floor(s / 60)}min ${s % 60}sec` : `${s}sec`;

// ————— timeline —————
const ICON_POP = 12;
const BURST = 32;
const ORBIT_SPIN_START = 58;
const MORPH = 100; // users → selector, icon → card
const SELECT_Y = 138; // yellow selection
const BARS_IN = 138;
const HOVER_IN = 168;
const HOVER_REST = 214; // settles on bar 7
const FLY = 228; // cursor to selector
const CLICK = 254;
const SWAP = 262;
const CLOSE = 316;
export const FIGMA_DUR = 360;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Vertical roll for a swapping value
const Roll: React.FC<{
  frame: number;
  at: number;
  from: string;
  to: string;
  height: number;
  style: React.CSSProperties;
  center?: boolean;
}> = ({ frame, at, from, to, height, style, center = false }) => {
  const p = interpolate(frame, [at, at + 14], [0, 1], { ...clamp, easing: settle });
  const line: React.CSSProperties = {
    position: "absolute",
    left: 0,
    right: 0,
    textAlign: center ? "center" : "left",
    whiteSpace: "nowrap",
  };
  return (
    <div style={{ position: "relative", height, overflow: "hidden", ...style }}>
      <div style={{ ...line, translate: `0px ${-p * height}px` }}>{from}</div>
      <div style={{ ...line, translate: `0px ${(1 - p) * height}px` }}>{to}</div>
    </div>
  );
};

// The memoji avatar: glass wrapper (orbit) fading out as it shrinks into the selector
const Avatar: React.FC<{
  person: (typeof PEOPLE)[number];
  size: number; // colored circle size
  glass: number; // 0..1 glass wrapper visibility
  rot?: number;
}> = ({ person, size, glass, rot = 0 }) => {
  const pad = 4 * glass;
  return (
    <div
      style={{
        padding: pad,
        borderRadius: 999,
        background: `rgba(255,255,255,${0.4 * glass})`,
        boxShadow: glass > 0.05 ? DROP : "none",
        rotate: `${rot}deg`,
        backdropFilter: glass > 0.05 ? "blur(1.87px)" : undefined,
      }}
    >
      <div
        style={{
          width: size,
          height: size,
          borderRadius: 999,
          background: person.color,
          boxShadow:
            "inset 0 0 0 1px rgba(255,255,255,0.8), 0 1px 2px rgba(11,15,20,0.09), 0 4px 6px rgba(11,15,20,0.09)",
          overflow: "hidden",
          position: "relative",
        }}
      >
        <Img
          src={asset(person.img)}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
      </div>
    </div>
  );
};

const DashRing: React.FC<{ cx: number; cy: number; draw: number; spin: number }> = ({
  cx,
  cy,
  draw,
  spin,
}) => (
  <svg
    width={44}
    height={44}
    viewBox="0 0 44 44"
    style={{
      position: "absolute",
      left: cx - 22,
      top: cy - 22,
      rotate: `${spin}deg`,
      opacity: draw > 0 ? 1 : 0,
    }}
  >
    <circle
      cx={22}
      cy={22}
      r={20}
      fill="none"
      stroke={YELLOW_300}
      strokeWidth={2}
      strokeDasharray="5 4"
      pathLength={100}
      strokeDashoffset={100 * (1 - draw)}
      strokeLinecap="round"
    />
  </svg>
);

const Scene: React.FC = () => {
  const frame = useCurrentFrame();

  const closeP = interpolate(frame, [CLOSE, CLOSE + 24], [0, 1], {
    ...clamp,
    easing: Easing.in(Easing.quad),
  });
  const ui = 1 - closeP;

  // — icon pop, flip-morph into card —
  const iconPop = interpolate(frame, [ICON_POP, ICON_POP + 16], [0, 1], {
    ...clamp,
    easing: overshoot,
  });
  const morphA = interpolate(frame, [MORPH + 4, MORPH + 18], [0, 1], {
    ...clamp,
    easing: Easing.in(Easing.quad),
  });
  const morphB = interpolate(frame, [MORPH + 18, MORPH + 34], [0, 1], {
    ...clamp,
    easing: settle,
  });
  const showCard = frame >= MORPH + 18;
  const boxW = interpolate(morphA + morphB, [0, 2], [104, CARD.w + 8]);
  const boxH = interpolate(morphA + morphB, [0, 2], [104, CARD.h + 8]);
  const boxCy = interpolate(morphA + morphB, [0, 2], [ICON_C.y, 245]);
  const rotY = showCard ? -90 + morphB * 90 : morphA * 90;

  // — users: burst → orbit spin → selector —
  const spin = interpolate(
    Math.min(frame, MORPH + 6),
    [ORBIT_SPIN_START, MORPH + 6],
    [0, 26],
    clamp,
  );
  const toSelector = (i: number) =>
    interpolate(frame, [MORPH + i * 2, MORPH + 22 + i * 2], [0, 1], {
      ...clamp,
      easing: settle,
    });

  // — selection state —
  const yellowSel = interpolate(frame, [SELECT_Y, SELECT_Y + 10], [0, 1], {
    ...clamp,
    easing: overshoot,
  });
  const yellowOff = interpolate(frame, [CLICK, CLICK + 8], [0, 1], clamp);
  const pinkSel = interpolate(frame, [CLICK + 2, CLICK + 12], [0, 1], {
    ...clamp,
    easing: overshoot,
  });
  const ringDrawY = interpolate(frame, [SELECT_Y + 2, SELECT_Y + 16], [0, 1], {
    ...clamp,
    easing: settle,
  });
  const ringDrawP = interpolate(frame, [CLICK + 4, CLICK + 18], [0, 1], {
    ...clamp,
    easing: settle,
  });
  const ringSpin = frame * 0.5;

  // — card content —
  const contentIn = interpolate(frame, [MORPH + 34, MORPH + 44], [0, 1], clamp);
  const watch1 = Math.round(
    interpolate(frame, [MORPH + 36, MORPH + 60], [0, 1529], {
      ...clamp,
      easing: Easing.out(Easing.cubic),
    }),
  );
  const barIn = (i: number) =>
    interpolate(frame, [BARS_IN + i, BARS_IN + 16 + i], [0, 1], {
      ...clamp,
      easing: settle,
    });
  const swapP = (d: number) =>
    interpolate(frame, [SWAP + d, SWAP + d + 18], [0, 1], { ...clamp, easing: settle });
  const barH = (i: number) =>
    interpolate(swapP(i * 0.4), [0, 1], [H1[i], H2[i]]) * barIn(i);

  // — cursor over bars —
  const hoverFloat = interpolate(
    frame,
    [HOVER_IN + 4, 200, HOVER_REST],
    [3, 16, 6],
    { ...clamp, easing: Easing.inOut(Easing.quad) },
  );
  const hoverIdx = Math.round(hoverFloat);
  const hovering = frame >= HOVER_IN + 4 && frame < FLY;
  const cursorIn = interpolate(frame, [HOVER_IN, HOVER_IN + 8], [0, 1], clamp);

  // cursor absolute position (456 space)
  const restX = CARD.x + barLeft(6) + 8;
  const restY = 279;
  let cursorX: number;
  let cursorY: number;
  if (frame < FLY) {
    cursorX = CARD.x + barLeft(hoverFloat) + 8;
    cursorY = restY + (hovering ? Math.sin(frame * 0.55) * 2.5 : 0);
  } else {
    const rise = interpolate(frame, [FLY, FLY + 12], [0, 1], {
      ...clamp,
      easing: Easing.in(Easing.quad),
    });
    const across = interpolate(frame, [FLY + 12, FLY + 24], [0, 1], {
      ...clamp,
      easing: settle,
    });
    const drift = interpolate(frame, [SWAP + 6, SWAP + 22], [0, 1], {
      ...clamp,
      easing: settle,
    });
    cursorX = interpolate(rise + across, [0, 1, 2], [restX, SEL_X[1] + 4, SEL_X[4] + 6]);
    cursorY = interpolate(rise, [0, 1], [restY, SEL_Y + 16]);
    cursorX += drift * 36;
    cursorY += drift * 30;
  }
  const clickDip = interpolate(frame, [CLICK - 2, CLICK + 1, CLICK + 6], [1, 0.85, 1], clamp);

  // dock-zoom bump while the cursor crosses the selector
  const dockBump = (i: number) => {
    if (frame < FLY + 8 || frame > SWAP + 10) {
      return 0;
    }
    const nearY = interpolate(cursorY, [SEL_Y, SEL_Y + 46, SEL_Y + 90], [1, 1, 0], clamp);
    const d = Math.abs(cursorX - 4 - SEL_X[i]);
    return Math.exp(-(d * d) / (2 * 20 * 20)) * 0.45 * nearY;
  };

  // tooltip
  const tipVisible = frame >= HOVER_IN + 10 ? 1 : 0;
  const tipIdx = hovering ? hoverIdx : 6;
  const tipX = Math.min(Math.max(barLeft(hovering ? hoverFloat : 6) - 53.5, 4), 300 - 113);
  const highlightIdx = tipIdx;

  return (
    <AbsoluteFill style={{ background: "#ffffff", fontFamily: INTER }}>
      {/* Background: blurred image + white glow ellipse (always on = loop point) */}
      <div
        style={{
          position: "absolute",
          left: (F - 822.7) / 2 + 0.35,
          top: 0,
          width: 822.7,
          height: 433,
          overflow: "hidden",
        }}
      >
        <Img
          src={asset("bg.png")}
          style={{
            position: "absolute",
            left: (822.7 - 1130.13) / 2,
            top: -214.34,
            width: 1130.13,
            height: 753.42,
            objectFit: "cover",
            filter: "blur(56.29px)",
          }}
        />
      </div>
      <div
        style={{
          position: "absolute",
          left: -223.51,
          top: 273,
          width: 890.03,
          height: 293,
          scale: "1 -1",
        }}
      >
        <Img
          src={asset("ellipse.svg")}
          style={{
            position: "absolute",
            left: "-13.45%",
            top: "-40.86%",
            width: "126.9%",
            height: "181.7%",
          }}
        />
      </div>

      {/* Icon ⇄ card flip-morph */}
      <div
        style={{
          position: "absolute",
          left: ICON_C.x - boxW / 2,
          top: boxCy - boxH / 2,
          width: boxW,
          height: boxH,
          opacity: iconPop * ui,
          scale: String(0.5 + iconPop * 0.5),
          transform: `perspective(900px) rotateY(${rotY}deg)`,
          borderRadius: 8,
          background: GLASS,
          backdropFilter: "blur(1.87px)",
          boxShadow: DROP,
          padding: 4,
        }}
      >
        {!showCard ? (
          <div
            style={{
              width: "100%",
              height: "100%",
              borderRadius: 4,
              background: "linear-gradient(180deg, #ffffff 0%, #e4e4e4 100%)",
              boxShadow: CARD_DROP,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Img src={asset("chartline.svg")} style={{ width: 64, height: 64 }} />
          </div>
        ) : (
          <div
            style={{
              width: CARD.w,
              height: CARD.h,
              borderRadius: 4,
              background: "#ffffff",
              boxShadow: CARD_DROP,
              position: "relative",
              overflow: "hidden",
            }}
          >
            <div style={{ opacity: contentIn }}>
              {/* Title */}
              <div
                style={{
                  position: "absolute",
                  left: 16,
                  top: 12,
                  fontSize: 24,
                  fontWeight: 500,
                  letterSpacing: -0.24,
                  lineHeight: 1.3,
                  color: TEXT_TERTIARY,
                  whiteSpace: "nowrap",
                }}
              >
                Total watch time
              </div>
              <Roll
                frame={frame}
                at={SWAP}
                from={frame < SWAP ? fmtWatch(watch1) : "25m 29s"}
                to="18m 12s"
                height={31.2}
                style={{
                  position: "absolute",
                  left: 16,
                  top: 43,
                  fontSize: 24,
                  fontWeight: 500,
                  letterSpacing: -0.24,
                  lineHeight: 1.3,
                  color: TEXT_PRIMARY,
                  whiteSpace: "nowrap",
                  width: 200,
                }}
              />

              {/* Bars */}
              {H1.map((_, i) => {
                const h = barH(i);
                const hot = i === highlightIdx && tipVisible > 0;
                return (
                  <div
                    key={i}
                    style={{
                      position: "absolute",
                      left: barLeft(i) - (hot ? 1 : 0),
                      top: BASELINE - h,
                      width: hot ? 4 : 2,
                      height: h,
                      background: hot ? "#000000" : BAR_COLOR,
                    }}
                  />
                );
              })}

              {/* Tooltip */}
              <div
                style={{
                  position: "absolute",
                  left: tipX,
                  top: 127,
                  background: BG_INVERTED,
                  borderRadius: 36,
                  padding: "6px 16px",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  opacity: tipVisible,
                  whiteSpace: "nowrap",
                }}
              >
                <div
                  style={{
                    fontSize: 10,
                    fontWeight: 600,
                    letterSpacing: 0.3,
                    textTransform: "uppercase",
                    lineHeight: 1.33,
                    marginBottom: -2,
                    color: TEXT_TERTIARY,
                  }}
                >
                  SLIDE {tipIdx + 1}
                </div>
                <Roll
                  frame={frame}
                  at={SWAP + 4}
                  from={frame < SWAP + 4 ? fmtSec(secOf(H1[tipIdx])) : fmtSec(secOf(H1[6]))}
                  to={fmtSec(secOf(H2[6]))}
                  height={24}
                  center
                  style={{
                    fontSize: 16,
                    fontWeight: 500,
                    lineHeight: 1.5,
                    color: "#ffffff",
                    width: 78,
                  }}
                />
              </div>

              {/* Divider + stats */}
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  top: 262,
                  height: 1,
                  background: "rgba(11,15,20,0.08)",
                }}
              />
              <div style={{ position: "absolute", left: 16, top: 274 }}>
                <div
                  style={{
                    fontSize: 14,
                    fontWeight: 400,
                    lineHeight: 1.43,
                    color: TEXT_TERTIARY,
                  }}
                >
                  Completion
                </div>
                <Roll
                  frame={frame}
                  at={SWAP + 8}
                  from="100%"
                  to="92%"
                  height={24}
                  style={{
                    fontSize: 16,
                    fontWeight: 500,
                    lineHeight: 1.5,
                    color: TEXT_PRIMARY,
                    width: 126,
                  }}
                />
              </div>
              <div style={{ position: "absolute", left: 158, top: 274 }}>
                <div
                  style={{
                    fontSize: 14,
                    fontWeight: 400,
                    lineHeight: 1.43,
                    color: TEXT_TERTIARY,
                  }}
                >
                  Location
                </div>
                <Roll
                  frame={frame}
                  at={SWAP + 12}
                  from="United Kingdom"
                  to="Singapore"
                  height={24}
                  style={{
                    fontSize: 16,
                    fontWeight: 500,
                    lineHeight: 1.5,
                    color: TEXT_PRIMARY,
                    width: 130,
                  }}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Selector pill behind the avatars */}
      <div
        style={{
          position: "absolute",
          left: 160,
          top: 24,
          width: 136,
          height: 40,
          borderRadius: 48,
          background: GLASS,
          backdropFilter: "blur(1.87px)",
          boxShadow: DROP,
          padding: 4,
          opacity:
            interpolate(frame, [MORPH + 10, MORPH + 22], [0, 1], clamp) * ui,
        }}
      >
        <div
          style={{
            width: 128,
            height: 32,
            borderRadius: 9999,
            background: "#ffffff",
            boxShadow: CARD_DROP,
          }}
        />
      </div>

      {/* Users: burst from icon → orbit → selector slots */}
      {PEOPLE.map((p, i) => {
        const burst = interpolate(frame, [BURST + i * 3, BURST + 20 + i * 3], [0, 1], {
          ...clamp,
          easing: overshoot,
        });
        const m = toSelector(i);

        // orbit position, slowly circling the icon
        const rad = (spin * Math.PI) / 180;
        const dx = ORBIT[i].x - ICON_C.x;
        const dy = ORBIT[i].y - ICON_C.y;
        const ox = ICON_C.x + dx * Math.cos(rad) - dy * Math.sin(rad);
        const oy = ICON_C.y + dx * Math.sin(rad) + dy * Math.cos(rad);
        const bob = Math.sin(frame * 0.09 + i * 1.7) * 2.5 * (1 - m);

        const bx = interpolate(burst, [0, 1], [ICON_C.x, ox]);
        const by = interpolate(burst, [0, 1], [ICON_C.y, oy]);
        const x = interpolate(m, [0, 1], [bx, SEL_X[i]]);
        const y = interpolate(m, [0, 1], [by + bob, SEL_Y]);

        const selScale =
          i === 1
            ? 1 + 0.2 * yellowSel * (1 - yellowOff)
            : i === 4
              ? 1 + 0.2 * pinkSel
              : 1;
        const size = interpolate(m, [0, 1], [72, 28]) * (1 + dockBump(i)) * selScale;
        const glass = 1 - m;
        const rot = ORBIT[i].rot * (1 - m) + Math.sin(frame * 0.07 + i * 2.3) * 2 * (1 - m);

        return (
          <div
            key={p.img}
            style={{
              position: "absolute",
              left: x,
              top: y,
              translate: "-50% -50%",
              opacity: burst * ui,
              scale: String(Math.max(0.001, burst)),
              zIndex: 10,
            }}
          >
            <Avatar person={p} size={size} glass={glass} rot={rot} />
          </div>
        );
      })}

      {/* Dashed selection rings */}
      <div style={{ opacity: ui, zIndex: 11, position: "absolute", inset: 0 }}>
        <DashRing
          cx={SEL_X[1]}
          cy={SEL_Y}
          draw={ringDrawY * (1 - yellowOff)}
          spin={ringSpin}
        />
        <DashRing cx={SEL_X[4]} cy={SEL_Y} draw={ringDrawP} spin={ringSpin} />
      </div>

      {/* Cursor — blue arrow, tip anchored at (cursorX, cursorY) */}
      <svg
        width={30}
        height={33}
        viewBox="0 0 20 22"
        style={{
          position: "absolute",
          left: cursorX,
          top: cursorY,
          opacity: cursorIn * ui,
          scale: String(clickDip),
          transformOrigin: "4px 2px",
          zIndex: 20,
          filter: "drop-shadow(0 2px 4px rgba(11,15,20,0.25))",
        }}
      >
        <polygon
          points="4,2 4,18.5 8.5,14.5 11,20.5 13.8,19.3 11.2,13.5 17,13.5"
          fill="#2c7ef8"
          stroke="#ffffff"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
    </AbsoluteFill>
  );
};

const fmtWatch = (secs: number) =>
  `${Math.floor(secs / 60)}m ${String(secs % 60).padStart(2, "0")}s`;

export const AnalyticsFigma: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: "#ffffff" }}>
      <div
        style={{
          width: F,
          height: F,
          scale: String(SCALE),
          transformOrigin: "top left",
          position: "relative",
        }}
      >
        <Scene />
      </div>
    </AbsoluteFill>
  );
};
