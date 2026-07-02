import React from "react";
import {
  AbsoluteFill,
  Easing,
  Sequence,
  interpolate,
  useCurrentFrame,
} from "remotion";
import { ACCENT, BORDER, DeckSlide, INK, MUTED } from "../ExportStory/DeckSlide";
import { FONT, PayoffScene, Sparkle, overshoot, settle } from "../ExportStory/shared";
import { BasicSlide } from "./BasicSlide";

// Topic 02, variant — the in-place upgrade. One flat slide, one toggle
// flip, and a light sweep rebuilds it into something that makes you go
// "whoa" — same slide, same words, different brain.

const GREEN = "#1EA95C";
const YELLOW = "#F4B400";

const SLIDE_W = 880;
const SLIDE_H = SLIDE_W * (495 / 880);
const SLIDE_X = 960 - SLIDE_W / 2;
const SLIDE_Y = 470 - SLIDE_H / 2;

const FLIP = 64; // toggle flips
const SWEEP_START = 84;
const SWEEP_END = 176;

const TransformScene: React.FC = () => {
  const frame = useCurrentFrame();

  const enter = interpolate(frame, [0, 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: settle,
  });
  const basicBuild = interpolate(frame, [6, 34], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const flip = interpolate(frame, [FLIP, FLIP + 12], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: settle,
  });
  const sweep = interpolate(frame, [SWEEP_START, SWEEP_END], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.45, 0, 0.3, 1),
  });
  const chartProgress = interpolate(frame, [SWEEP_START + 40, SWEEP_END + 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: settle,
  });
  const whoa = interpolate(frame, [SWEEP_END + 8, SWEEP_END + 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: overshoot,
  });
  const sceneOut = interpolate(frame, [252, 268], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.quad),
  });

  const beamX = SLIDE_X + sweep * SLIDE_W;

  return (
    <AbsoluteFill style={{ opacity: sceneOut, fontFamily: FONT }}>
      {/* The slide: flat version below, rich version revealed by the sweep */}
      <div
        style={{
          position: "absolute",
          left: SLIDE_X,
          top: SLIDE_Y,
          opacity: enter,
          scale: String((0.96 + enter * 0.04) * (1 + 0.025 * Math.sin(whoa * Math.PI))),
          filter: `drop-shadow(0 18px 48px rgba(35,131,226,${0.10 + sweep * 0.16}))`,
        }}
      >
        <BasicSlide width={SLIDE_W} progress={basicBuild} />
        <div
          style={{
            position: "absolute",
            inset: 0,
            clipPath: `inset(0 ${(1 - sweep) * 100}% 0 0)`,
          }}
        >
          <DeckSlide width={SLIDE_W} chartProgress={chartProgress} />
        </div>
        {/* Sparkles on the finished upgrade */}
        <div style={{ position: "absolute", top: -26, right: -26 }}>
          <Sparkle pop={whoa} size={62} />
        </div>
        <div style={{ position: "absolute", bottom: -14, left: -30 }}>
          <Sparkle
            pop={interpolate(frame, [SWEEP_END + 14, SWEEP_END + 26], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: overshoot,
            })}
            size={42}
            color={ACCENT}
          />
        </div>
      </div>

      {/* Light beam riding the reveal edge */}
      {sweep > 0 && sweep < 1 && (
        <div
          style={{
            position: "absolute",
            left: beamX - 22,
            top: SLIDE_Y - 24,
            width: 44,
            height: SLIDE_H + 48,
            borderRadius: 22,
            background:
              "linear-gradient(90deg, rgba(35,131,226,0) 0%, rgba(35,131,226,0.45) 50%, rgba(35,131,226,0) 100%)",
            filter: "blur(2px)",
          }}
        />
      )}

      {/* Model toggle */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: SLIDE_Y + SLIDE_H + 64,
          display: "flex",
          justifyContent: "center",
          opacity: enter,
        }}
      >
        <div
          style={{
            position: "relative",
            display: "flex",
            background: "#ffffff",
            border: `1px solid ${BORDER}`,
            borderRadius: 999,
            padding: 7,
            boxShadow: "0 14px 38px rgba(15,15,15,0.10)",
          }}
        >
          {/* Sliding knob */}
          <div
            style={{
              position: "absolute",
              top: 7,
              left: 7 + flip * 232,
              width: 232,
              height: 58,
              borderRadius: 999,
              background: flip > 0.5 ? ACCENT : "#f0f0ee",
            }}
          />
          {["Standard", "Advanced"].map((label, i) => (
            <div
              key={label}
              style={{
                position: "relative",
                width: 232,
                height: 58,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 9,
                fontSize: 25,
                fontWeight: 600,
                color:
                  i === 0
                    ? flip > 0.5
                      ? MUTED
                      : INK
                    : flip > 0.5
                      ? "#ffffff"
                      : MUTED,
              }}
            >
              {i === 1 && (
                <svg width={20} height={20} viewBox="0 0 24 24">
                  <path
                    d="M12 2C12.8 8 16 11.2 22 12C16 12.8 12.8 16 12 22C11.2 16 8 12.8 2 12C8 11.2 11.2 8 12 2Z"
                    fill={flip > 0.5 ? "#ffffff" : YELLOW}
                  />
                </svg>
              )}
              {label}
            </div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const AIModelsTransform: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(1200px 700px at 50% 38%, #ffffff 0%, #f4f4f2 100%)",
      }}
    >
      <Sequence durationInFrames={270}>
        <TransformScene />
      </Sequence>
      <Sequence from={260}>
        <PayoffScene
          lines={["Same words.", "Dramatically better decks."]}
          chips={[
            { label: "Same prompt", color: ACCENT },
            { label: "Better design", color: GREEN },
            { label: "Sharper copy", color: YELLOW },
          ]}
        />
      </Sequence>
    </AbsoluteFill>
  );
};
