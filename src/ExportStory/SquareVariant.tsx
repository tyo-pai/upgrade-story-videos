import React from "react";
import {
  AbsoluteFill,
  Easing,
  Sequence,
  interpolate,
  useCurrentFrame,
} from "remotion";
import {
  ACCENT,
  BORDER,
  Cursor,
  DeckSlide,
  FORMATS,
  FormatCard,
  MUTED,
  SLIDE_H,
  SLIDE_W,
} from "./DeckSlide";
import { CheckBadge, FONT, PayoffScene, TrafficLights, overshoot, settle } from "./shared";

// Variant: 1080×1080 square, sized for the upgrade modal itself.
// Same story, compressed: app on top, formats drop into a row below.

const APP = { x: 90, y: 90, w: 900, h: 523 };
const SLIDE_APP_W = 760;
const SLIDE_APP_H = SLIDE_APP_W * (SLIDE_H / SLIDE_W); // ~427
const SLIDE_POS = {
  x: APP.x + (APP.w - SLIDE_APP_W) / 2,
  y: APP.y + 56 + (APP.h - 56 - SLIDE_APP_H) / 2,
};
const EXPORT_BTN = { w: 132, h: 38 };
const BTN_CENTER = {
  x: APP.x + APP.w - 24 - EXPORT_BTN.w / 2,
  y: APP.y + 28,
};

const CLICK_FRAME = 50;
const FAN_START = 58;

const MINI_W = 272;
const MINI_H = MINI_W * (SLIDE_H / SLIDE_W);
const ROW = [
  { x: 200, rot: -4 },
  { x: 540, rot: 0 },
  { x: 880, rot: 4 },
];
const ROW_Y = 810;

const SquareScene: React.FC = () => {
  const frame = useCurrentFrame();

  const windowIn = interpolate(frame, [0, 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: settle,
  });
  const chartProgress = interpolate(frame, [8, 38], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: settle,
  });

  const travel = interpolate(frame, [16, CLICK_FRAME - 3], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 0.2, 1),
  });
  const cursorX = interpolate(travel, [0, 1], [620, BTN_CENTER.x - 6]);
  const cursorY = interpolate(travel, [0, 1], [980, BTN_CENTER.y - 4]);
  const pressed = frame >= CLICK_FRAME - 1 && frame <= CLICK_FRAME + 4;
  const cursorFade = interpolate(
    frame,
    [CLICK_FRAME + 8, CLICK_FRAME + 20],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const btnDip = interpolate(
    frame,
    [CLICK_FRAME - 2, CLICK_FRAME + 1, CLICK_FRAME + 7],
    [1, 0.93, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const ripple = interpolate(frame, [CLICK_FRAME, CLICK_FRAME + 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.quad),
  });

  const appDim = interpolate(frame, [FAN_START, FAN_START + 28], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: settle,
  });
  const sceneOut = interpolate(frame, [168, 184], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.quad),
  });

  return (
    <AbsoluteFill style={{ opacity: sceneOut, fontFamily: FONT }}>
      {/* App card */}
      <div
        style={{
          position: "absolute",
          left: APP.x,
          top: APP.y,
          width: APP.w,
          height: APP.h,
          borderRadius: 16,
          background: "#ffffff",
          border: `1px solid ${BORDER}`,
          boxShadow: "0 18px 50px rgba(15,15,15,0.12)",
          opacity: windowIn * (1 - appDim * 0.5),
          scale: String((0.97 + windowIn * 0.03) * (1 - appDim * 0.03)),
          translate: `0px ${(1 - windowIn) * 20 + appDim * 20}px`,
        }}
      >
        <div
          style={{
            height: 56,
            display: "flex",
            alignItems: "center",
            padding: "0 22px",
            borderBottom: "1px solid #f0f0ee",
          }}
        >
          <TrafficLights />
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              textAlign: "center",
              fontSize: 16,
              color: MUTED,
              pointerEvents: "none",
            }}
          >
            presentations.ai
          </div>
          <div
            style={{
              marginLeft: "auto",
              width: EXPORT_BTN.w,
              height: EXPORT_BTN.h,
              borderRadius: 9,
              background: ACCENT,
              color: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              fontSize: 18,
              fontWeight: 600,
              scale: String(btnDip),
            }}
          >
            <svg width={16} height={16} viewBox="0 0 16 16">
              <path
                d="M8 11V2.5M8 2.5L4.5 6M8 2.5L11.5 6M2.5 13.5h11"
                stroke="#fff"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
            </svg>
            Export
          </div>
        </div>
        <div
          style={{
            position: "absolute",
            left: SLIDE_POS.x - APP.x,
            top: SLIDE_POS.y - APP.y,
            filter: "drop-shadow(0 8px 22px rgba(15,15,15,0.10))",
          }}
        >
          <DeckSlide width={SLIDE_APP_W} chartProgress={chartProgress} />
        </div>
      </div>

      {/* Click ripple */}
      {ripple > 0 && ripple < 1 && (
        <div
          style={{
            position: "absolute",
            left: BTN_CENTER.x - 45,
            top: BTN_CENTER.y - 45,
            width: 90,
            height: 90,
            borderRadius: "50%",
            border: `3px solid ${ACCENT}`,
            opacity: 1 - ripple,
            scale: String(0.35 + ripple * 0.85),
          }}
        />
      )}

      {/* Formats drop into a row below the app */}
      {ROW.map((target, i) => {
        const d = FAN_START + i * 7;
        const p = interpolate(frame, [d, d + 34], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: overshoot,
        });
        if (p === 0) {
          return null;
        }
        const startX = SLIDE_POS.x + SLIDE_APP_W / 2;
        const startY = SLIDE_POS.y + SLIDE_APP_H / 2;
        const x = interpolate(p, [0, 1], [startX, target.x]);
        const y = interpolate(p, [0, 1], [startY, ROW_Y]);
        const scale = interpolate(p, [0, 1], [0.4, 1]);
        const badgeScale = interpolate(frame, [d + 24, d + 34], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: overshoot,
        });
        const checkPop = interpolate(frame, [112 + i * 7, 124 + i * 7], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: overshoot,
        });
        const checkDraw = interpolate(frame, [116 + i * 7, 130 + i * 7], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: settle,
        });
        return (
          <div
            key={FORMATS[i].label}
            style={{
              position: "absolute",
              left: x - MINI_W / 2,
              top: y - MINI_H / 2,
              opacity: Math.min(1, p * 2),
              scale: String(scale),
              rotate: `${target.rot * p}deg`,
            }}
          >
            <FormatCard format={FORMATS[i]} width={MINI_W} badgeScale={badgeScale} />
            <div style={{ position: "absolute", top: -16, right: -16 }}>
              <CheckBadge pop={checkPop} draw={checkDraw} size={44} />
            </div>
          </div>
        );
      })}

      <div style={{ position: "absolute", inset: 0, opacity: cursorFade }}>
        <Cursor x={cursorX} y={cursorY} pressed={pressed} />
      </div>
    </AbsoluteFill>
  );
};

export const ExportSquare: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(800px 800px at 50% 42%, #ffffff 0%, #f4f4f2 100%)",
      }}
    >
      <Sequence durationInFrames={186}>
        <SquareScene />
      </Sequence>
      <Sequence from={178}>
        <PayoffScene compact />
      </Sequence>
    </AbsoluteFill>
  );
};
