import React from "react";
import {
  AbsoluteFill,
  Easing,
  Sequence,
  interpolate,
  useCurrentFrame,
} from "remotion";
import { DeckSlide, FORMATS, SLIDE_H, SLIDE_W } from "./DeckSlide";
import { CheckBadge, FONT, PayoffScene, overshoot, settle } from "./shared";

// Variant: no app chrome at all. The slide itself splits into three
// tilted copies — one per format — and each earns a checkmark.

const START = { x: 960, y: 540 };
const CARDS = [
  { tx: 420, rot: -6, delay: 46 },
  { tx: 960, rot: 0, delay: 40 },
  { tx: 1500, rot: 6, delay: 46 },
];
const END_Y = 470;
const END_W = 420;

const mildOvershoot = Easing.bezier(0.3, 1.15, 0.4, 1);

const SplitScene: React.FC = () => {
  const frame = useCurrentFrame();

  const enter = interpolate(frame, [0, 22], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: settle,
  });
  const chartProgress = interpolate(frame, [8, 36], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: settle,
  });
  const sceneOut = interpolate(frame, [186, 202], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.quad),
  });

  return (
    <AbsoluteFill style={{ opacity: sceneOut, fontFamily: FONT }}>
      {CARDS.map((card, i) => {
        const p = interpolate(frame, [card.delay, card.delay + 36], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: mildOvershoot,
        });
        const width = interpolate(p, [0, 1], [SLIDE_W, END_W]);
        const height = width * (SLIDE_H / SLIDE_W);
        const cx = interpolate(p, [0, 1], [START.x, card.tx]);
        const cy = interpolate(p, [0, 1], [START.y, END_Y]);

        const badgeIn = interpolate(
          frame,
          [86 + i * 6, 98 + i * 6],
          [0, 1],
          {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: overshoot,
          },
        );
        const checkPop = interpolate(
          frame,
          [118 + i * 8, 130 + i * 8],
          [0, 1],
          {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: overshoot,
          },
        );
        const checkDraw = interpolate(
          frame,
          [122 + i * 8, 136 + i * 8],
          [0, 1],
          {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: settle,
          },
        );

        return (
          <div
            key={FORMATS[i].label}
            style={{
              position: "absolute",
              left: cx - width / 2,
              top: cy - height / 2,
              rotate: `${card.rot * p}deg`,
              opacity: enter,
              scale: String(0.96 + enter * 0.04),
              filter: "drop-shadow(0 18px 44px rgba(15,15,15,0.16))",
            }}
          >
            <DeckSlide width={width} chartProgress={chartProgress} />
            {/* Format badge */}
            <div
              style={{
                position: "absolute",
                top: -32,
                left: 20,
                scale: String(badgeIn),
                transformOrigin: "left center",
                background: FORMATS[i].color,
                color: "#fff",
                fontSize: 25,
                fontWeight: 700,
                letterSpacing: "0.02em",
                padding: "9px 22px",
                borderRadius: 11,
                whiteSpace: "nowrap",
                opacity: badgeIn,
              }}
            >
              {FORMATS[i].label}
            </div>
            {/* Checkmark */}
            <div style={{ position: "absolute", top: -20, right: -20 }}>
              <CheckBadge pop={checkPop} draw={checkDraw} size={56} />
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

export const ExportSplit: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(1200px 700px at 50% 38%, #ffffff 0%, #f4f4f2 100%)",
      }}
    >
      <Sequence durationInFrames={204}>
        <SplitScene />
      </Sequence>
      <Sequence from={196}>
        <PayoffScene />
      </Sequence>
    </AbsoluteFill>
  );
};
