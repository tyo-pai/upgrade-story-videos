import React from "react";
import {
  AbsoluteFill,
  Easing,
  Sequence,
  interpolate,
  useCurrentFrame,
} from "remotion";
import { ACCENT, BORDER, INK, MUTED } from "../ExportStory/DeckSlide";
import { FONT, PayoffScene, overshoot, settle } from "../ExportStory/shared";
import { SlideThumb, ThumbKind } from "./SlideThumb";

// Analytics variant — "Maya's session". Instead of a dashboard, you watch
// attention happen: her avatar hops across the filmstrip, a timer ticking
// on each slide, until she stalls on Pricing and the clock just keeps going.

const GREEN = "#1EA95C";
const YELLOW = "#F4B400";

const fmt = (sec: number) =>
  `${Math.floor(sec / 60)}:${String(Math.round(sec) % 60).padStart(2, "0")}`;

const THUMB_W = 300;
const THUMB_H = THUMB_W * (158 / 280); // ~169
const STRIP_Y = 480;
const CENTERS = [288, 624, 960, 1296, 1632];

const SLIDES: { name: string; kind: ThumbKind; secs: number }[] = [
  { name: "Intro", kind: "title", secs: 20 },
  { name: "Product", kind: "content", secs: 70 },
  { name: "Pricing", kind: "pricing", secs: 155 },
  { name: "Team", kind: "grid", secs: 40 },
  { name: "Next steps", kind: "list", secs: 45 },
];

// When Maya is on each slide (video-time is compressed; Pricing gets the drama).
const DWELLS = [
  { start: 30, end: 58 },
  { start: 64, end: 100 },
  { start: 106, end: 190 },
  { start: 196, end: 214 },
  { start: 220, end: 238 },
];
const PRICING = 2;
const SUMMARY = 246;

const SessionScene: React.FC = () => {
  const frame = useCurrentFrame();

  const enter = interpolate(frame, [0, 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: settle,
  });
  const stripDim = 1 - 0.68 * interpolate(frame, [SUMMARY - 4, SUMMARY + 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const sceneOut = interpolate(frame, [296, 312], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.quad),
  });

  // Avatar hops between thumbs.
  const hopInput: number[] = [];
  const hopOutput: number[] = [];
  DWELLS.forEach((d, i) => {
    hopInput.push(d.start, d.end);
    hopOutput.push(CENTERS[i], CENTERS[i]);
  });
  const avatarX = interpolate(frame, hopInput, hopOutput, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: settle,
  });
  const avatarIn = interpolate(frame, [24, 34], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: overshoot,
  });
  const livePulse = 1 + Math.sin(frame * 0.3) * 0.25;

  const topChip = interpolate(frame, [186, 198], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: overshoot,
  });
  const summaryIn = interpolate(frame, [SUMMARY, SUMMARY + 16], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: overshoot,
  });

  return (
    <AbsoluteFill style={{ opacity: sceneOut, fontFamily: FONT }}>
      {/* Live header */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 130,
          display: "flex",
          justifyContent: "center",
          opacity: enter * stripDim,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            background: "#ffffff",
            border: `1px solid ${BORDER}`,
            borderRadius: 999,
            padding: "12px 28px 12px 14px",
            boxShadow: "0 12px 34px rgba(15,15,15,0.10)",
          }}
        >
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 22,
              background: INK,
              color: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 19,
              fontWeight: 700,
            }}
          >
            M
          </div>
          <div style={{ fontSize: 26, fontWeight: 600, color: INK }}>
            Maya is viewing
          </div>
          <div
            style={{
              width: 13,
              height: 13,
              borderRadius: 7,
              background: GREEN,
              scale: String(livePulse),
            }}
          />
        </div>
      </div>

      {/* Filmstrip */}
      <div style={{ position: "absolute", inset: 0, opacity: stripDim }}>
        {SLIDES.map((s, i) => {
          const d = DWELLS[i];
          const thumbIn = interpolate(frame, [4 + i * 4, 18 + i * 4], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: settle,
          });
          const active = interpolate(
            frame,
            [d.start - 6, d.start, d.end, d.end + 6],
            [0, 1, 1, 0],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
          );
          const secsShown = interpolate(frame, [d.start, d.end], [0, s.secs], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const visited = frame >= d.start;
          const isPricing = i === PRICING;
          const pricingGlow =
            isPricing && active > 0
              ? 0.25 + 0.2 * Math.sin(frame * 0.22)
              : 0;
          return (
            <React.Fragment key={s.name}>
              <div
                style={{
                  position: "absolute",
                  left: CENTERS[i] - THUMB_W / 2,
                  top: STRIP_Y - THUMB_H / 2,
                  opacity: thumbIn * (0.55 + 0.45 * active),
                  scale: String((0.97 + thumbIn * 0.03) * (1 + 0.08 * active)),
                  translate: `0px ${(1 - thumbIn) * 20}px`,
                  borderRadius: 12,
                  boxShadow:
                    active > 0
                      ? `0 0 0 ${3 * active}px ${ACCENT}, 0 18px 44px rgba(35,131,226,${0.18 + pricingGlow})`
                      : "0 10px 28px rgba(15,15,15,0.08)",
                }}
              >
                <SlideThumb kind={s.kind} width={THUMB_W} />
              </div>
              {/* Slide name + time-on-slide */}
              <div
                style={{
                  position: "absolute",
                  left: CENTERS[i] - THUMB_W / 2,
                  width: THUMB_W,
                  top: STRIP_Y + THUMB_H / 2 + 24,
                  textAlign: "center",
                  opacity: thumbIn,
                }}
              >
                <div style={{ fontSize: 23, color: MUTED, fontWeight: 500 }}>
                  {s.name}
                </div>
                {visited && (
                  <div
                    style={{
                      fontSize: active > 0 ? 34 : 28,
                      fontWeight: 700,
                      marginTop: 8,
                      color: active > 0 ? ACCENT : INK,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {fmt(secsShown)}
                  </div>
                )}
              </div>
              {/* Top slide chip on Pricing */}
              {isPricing && (
                <div
                  style={{
                    position: "absolute",
                    left: CENTERS[i] - 62,
                    top: STRIP_Y - THUMB_H / 2 - 54,
                    background: GREEN,
                    color: "#fff",
                    fontSize: 20,
                    fontWeight: 700,
                    padding: "7px 18px",
                    borderRadius: 999,
                    opacity: topChip,
                    scale: String(topChip),
                    boxShadow: "0 8px 22px rgba(30,169,92,0.35)",
                  }}
                >
                  Top slide
                </div>
              )}
            </React.Fragment>
          );
        })}

        {/* Maya's avatar, riding the strip */}
        <div
          style={{
            position: "absolute",
            left: avatarX - 32,
            top: STRIP_Y + THUMB_H / 2 - 52,
            width: 64,
            height: 64,
            borderRadius: 32,
            background: INK,
            border: "4px solid #ffffff",
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 26,
            fontWeight: 700,
            opacity: avatarIn,
            scale: String(avatarIn),
            boxShadow: "0 10px 26px rgba(15,15,15,0.25)",
          }}
        >
          M
        </div>
      </div>

      {/* Session summary */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 400,
          display: "flex",
          justifyContent: "center",
          opacity: summaryIn,
          scale: String(0.85 + summaryIn * 0.15),
          translate: `0px ${(1 - summaryIn) * 26}px`,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 24,
            background: "#ffffff",
            border: `1px solid ${BORDER}`,
            borderRadius: 22,
            padding: "30px 44px 30px 30px",
            boxShadow: "0 28px 80px rgba(15,15,15,0.20)",
          }}
        >
          <div
            style={{
              width: 84,
              height: 84,
              borderRadius: 42,
              background: INK,
              color: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 34,
              fontWeight: 700,
              flex: "none",
            }}
          >
            M
          </div>
          <div>
            <div style={{ fontSize: 34, fontWeight: 700, color: INK }}>
              Maya — 5:30 total
            </div>
            <div
              style={{
                fontSize: 24,
                color: MUTED,
                marginTop: 6,
                display: "flex",
                alignItems: "center",
                gap: 10,
              }}
            >
              <div
                style={{
                  width: 11,
                  height: 11,
                  borderRadius: 6,
                  background: GREEN,
                }}
              />
              Top slide: Pricing · 2:35
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const AnalyticsSession: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(1200px 700px at 50% 38%, #ffffff 0%, #f4f4f2 100%)",
      }}
    >
      <Sequence durationInFrames={314}>
        <SessionScene />
      </Sequence>
      <Sequence from={304}>
        <PayoffScene
          lines={["Watch your deck", "being read."]}
          chips={[
            { label: "Live viewers", color: GREEN },
            { label: "Slide by slide", color: ACCENT },
            { label: "Second by second", color: YELLOW },
          ]}
        />
      </Sequence>
    </AbsoluteFill>
  );
};
