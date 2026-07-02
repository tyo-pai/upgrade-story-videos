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
  INK,
  MUTED,
  SLIDE_H,
  SLIDE_W,
} from "./DeckSlide";

import { FONT, PayoffScene, TrafficLights, overshoot, settle } from "./shared";

// ————— Beat 1 + 2: the app, the Export click, the fan-out —————

const APP = { x: 340, y: 150, w: 1240, h: 780 };
const SLIDE_IN_APP = {
  x: APP.x + (APP.w - SLIDE_W) / 2,
  y: APP.y + 64 + (APP.h - 64 - SLIDE_H) / 2,
};
const EXPORT_BTN = { x: APP.x + APP.w - 190, y: APP.y + 13, w: 158, h: 40 };
const BTN_CENTER = {
  x: EXPORT_BTN.x + EXPORT_BTN.w / 2,
  y: EXPORT_BTN.y + EXPORT_BTN.h / 2,
};

const CLICK_FRAME = 58;
const FAN_START = 66;

// Where each format card lands (center points) and its resting tilt.
const CARD_TARGETS = [
  { x: 420, y: 340, rot: -8 },
  { x: 960, y: 290, rot: 0 },
  { x: 1500, y: 340, rot: 8 },
];
const CARD_W = 420;
const CARD_H = CARD_W * (SLIDE_H / SLIDE_W);

const AppScene: React.FC = () => {
  const frame = useCurrentFrame();

  const windowIn = interpolate(frame, [0, 22], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: settle,
  });
  const chartProgress = interpolate(frame, [10, 42], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: settle,
  });

  // Cursor glides in and clicks Export.
  const travel = interpolate(frame, [20, CLICK_FRAME - 3], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 0.2, 1),
  });
  const cursorX = interpolate(travel, [0, 1], [1040, BTN_CENTER.x - 6]);
  const cursorY = interpolate(travel, [0, 1], [960, BTN_CENTER.y - 4]);
  const pressed = frame >= CLICK_FRAME - 1 && frame <= CLICK_FRAME + 4;
  const btnDip = interpolate(
    frame,
    [CLICK_FRAME - 2, CLICK_FRAME + 1, CLICK_FRAME + 7],
    [1, 0.93, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const ripple = interpolate(frame, [CLICK_FRAME, CLICK_FRAME + 16], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.quad),
  });

  // Once the cards fly, the app steps back.
  const appDim = interpolate(frame, [FAN_START, FAN_START + 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: settle,
  });

  const sceneOut = interpolate(frame, [148, 164], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.quad),
  });

  return (
    <AbsoluteFill style={{ opacity: sceneOut, fontFamily: FONT }}>
      {/* App window */}
      <div
        style={{
          position: "absolute",
          left: APP.x,
          top: APP.y,
          width: APP.w,
          height: APP.h,
          borderRadius: 18,
          background: "#ffffff",
          border: `1px solid ${BORDER}`,
          boxShadow: "0 24px 70px rgba(15,15,15,0.12)",
          opacity: windowIn * (1 - appDim * 0.6),
          scale: String((0.97 + windowIn * 0.03) * (1 - appDim * 0.04)),
          translate: `0px ${(1 - windowIn) * 24 + appDim * 36}px`,
        }}
      >
        {/* Top bar */}
        <div
          style={{
            height: 64,
            display: "flex",
            alignItems: "center",
            padding: "0 24px",
            borderBottom: `1px solid #f0f0ee`,
          }}
        >
          <TrafficLights />
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              textAlign: "center",
              fontSize: 19,
              color: MUTED,
              pointerEvents: "none",
            }}
          >
            Q3 Growth Review — presentations.ai
          </div>
          <div
            style={{
              marginLeft: "auto",
              width: EXPORT_BTN.w,
              height: EXPORT_BTN.h,
              borderRadius: 10,
              background: ACCENT,
              color: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 9,
              fontSize: 20,
              fontWeight: 600,
              scale: String(btnDip),
            }}
          >
            <svg width={18} height={18} viewBox="0 0 16 16">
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

        {/* Slide on the canvas */}
        <div
          style={{
            position: "absolute",
            left: SLIDE_IN_APP.x - APP.x,
            top: SLIDE_IN_APP.y - APP.y,
            filter: "drop-shadow(0 10px 28px rgba(15,15,15,0.10))",
          }}
        >
          <DeckSlide chartProgress={chartProgress} />
        </div>
      </div>

      {/* Click ripple */}
      {ripple > 0 && ripple < 1 && (
        <div
          style={{
            position: "absolute",
            left: BTN_CENTER.x - 55,
            top: BTN_CENTER.y - 55,
            width: 110,
            height: 110,
            borderRadius: "50%",
            border: `3px solid ${ACCENT}`,
            opacity: 1 - ripple,
            scale: String(0.35 + ripple * 0.85),
          }}
        />
      )}

      {/* Fan-out: three copies take flight */}
      {CARD_TARGETS.map((target, i) => {
        const d = FAN_START + i * 8;
        const p = interpolate(frame, [d, d + 38], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: overshoot,
        });
        if (p === 0) {
          return null;
        }
        const startX = SLIDE_IN_APP.x + SLIDE_W / 2;
        const startY = SLIDE_IN_APP.y + SLIDE_H / 2;
        const x = interpolate(p, [0, 1], [startX, target.x]);
        const y = interpolate(p, [0, 1], [startY, target.y]);
        const scale = interpolate(p, [0, 1], [0.4, 1]);
        const badgeScale = interpolate(frame, [d + 26, d + 36], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: overshoot,
        });
        return (
          <div
            key={FORMATS[i].label}
            style={{
              position: "absolute",
              left: x - CARD_W / 2,
              top: y - CARD_H / 2,
              opacity: Math.min(1, p * 2),
              scale: String(scale),
              rotate: `${target.rot * p}deg`,
            }}
          >
            <FormatCard format={FORMATS[i]} badgeScale={badgeScale} />
          </div>
        );
      })}

      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: interpolate(
            frame,
            [CLICK_FRAME + 10, CLICK_FRAME + 22],
            [1, 0],
            {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            },
          ),
        }}
      >
        <Cursor x={cursorX} y={cursorY} pressed={pressed} />
      </div>
    </AbsoluteFill>
  );
};

// ————— Beat 3: lands in PowerPoint, pixel-perfect —————

const PP = { x: 320, y: 128, w: 1280, h: 824 };

const PowerPointScene: React.FC = () => {
  const frame = useCurrentFrame();

  const sceneIn = interpolate(frame, [0, 16], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: settle,
  });
  const slideLand = interpolate(frame, [6, 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: settle,
  });
  const checkPop = interpolate(frame, [38, 52], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: overshoot,
  });
  const checkDraw = interpolate(frame, [44, 58], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: settle,
  });

  const slideX = PP.x + (PP.w - SLIDE_W) / 2;
  const contentTop = PP.y + 56 + 46;
  const slideY = contentTop + (PP.h - 56 - 46 - SLIDE_H) / 2 - 16;

  return (
    <AbsoluteFill style={{ opacity: sceneIn, fontFamily: FONT }}>
      {/* PowerPoint window */}
      <div
        style={{
          position: "absolute",
          left: PP.x,
          top: PP.y,
          width: PP.w,
          height: PP.h,
          borderRadius: 18,
          overflow: "hidden",
          background: "#e9e8e6",
          boxShadow: "0 24px 70px rgba(15,15,15,0.14)",
          scale: String(0.98 + sceneIn * 0.02),
          translate: `0px ${(1 - sceneIn) * 20}px`,
        }}
      >
        <div
          style={{
            height: 56,
            background: "#B7472A",
            display: "flex",
            alignItems: "center",
            padding: "0 24px",
          }}
        >
          <TrafficLights />
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              textAlign: "center",
              color: "rgba(255,255,255,0.95)",
              fontSize: 19,
              fontWeight: 500,
              pointerEvents: "none",
            }}
          >
            Q3-Growth-Review.pptx — PowerPoint
          </div>
        </div>
        <div
          style={{
            height: 46,
            background: "#f6f5f4",
            borderBottom: `1px solid ${BORDER}`,
            display: "flex",
            alignItems: "center",
            gap: 34,
            padding: "0 32px",
            fontSize: 17,
            color: MUTED,
          }}
        >
          {[
            "Home",
            "Insert",
            "Design",
            "Transitions",
            "Animations",
            "Review",
          ].map((t, i) => (
            <span
              key={t}
              style={{
                color: i === 0 ? INK : MUTED,
                fontWeight: i === 0 ? 600 : 400,
              }}
            >
              {t}
            </span>
          ))}
        </div>
      </div>

      {/* The very same slide, landing */}
      <div
        style={{
          position: "absolute",
          left: slideX,
          top: slideY,
          opacity: slideLand,
          scale: String(1.1 - slideLand * 0.1),
          translate: `0px ${(1 - slideLand) * -26}px`,
          filter: "drop-shadow(0 12px 32px rgba(15,15,15,0.14))",
        }}
      >
        <DeckSlide />
      </div>

      {/* Formatting preserved */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: slideY + SLIDE_H - 28,
          display: "flex",
          justifyContent: "center",
          opacity: checkPop,
          scale: String(0.7 + checkPop * 0.3),
          translate: `0px ${(1 - checkPop) * 18}px`,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            background: "#ffffff",
            border: `1px solid ${BORDER}`,
            borderRadius: 14,
            padding: "14px 26px 14px 16px",
            boxShadow: "0 14px 40px rgba(15,15,15,0.16)",
          }}
        >
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 22,
              background: "#1EA95C",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg width={24} height={24} viewBox="0 0 24 24">
              <path
                d="M5 12.5L10 17.5L19 7.5"
                stroke="#fff"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
                strokeDasharray={22}
                strokeDashoffset={22 * (1 - checkDraw)}
              />
            </svg>
          </div>
          <div style={{ fontSize: 27, fontWeight: 600, color: INK }}>
            Formatting preserved
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ————— Main —————

export const ExportStory: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(1200px 700px at 50% 38%, #ffffff 0%, #f4f4f2 100%)",
      }}
    >
      <Sequence durationInFrames={168}>
        <AppScene />
      </Sequence>
      <Sequence from={156} durationInFrames={104}>
        <PowerPointScene />
      </Sequence>
      <Sequence
        from={248}
        style={{
          translate: "681.3px 31.4px",
        }}
      >
        <PayoffScene />
      </Sequence>
    </AbsoluteFill>
  );
};
