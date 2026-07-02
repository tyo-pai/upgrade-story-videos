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

// Analytics variant — the heatmap. The whole deck laid out as a grid,
// and combined attention pours onto it as heat. Pricing burns hottest,
// then zooms up to show everyone's time on it.

const GREEN = "#1EA95C";

const fmt = (sec: number) =>
  `${Math.floor(sec / 60)}:${String(Math.round(sec) % 60).padStart(2, "0")}`;

const THUMB_W = 440;

const GRID: { name: string; kind: ThumbKind; secs: number; x: number; y: number }[] = [
  { name: "Intro", kind: "title", secs: 45, x: 400, y: 400 },
  { name: "Problem", kind: "content", secs: 80, x: 960, y: 400 },
  { name: "Product", kind: "chart", secs: 160, x: 1520, y: 400 },
  { name: "Pricing", kind: "pricing", secs: 492, x: 400, y: 740 },
  { name: "Team", kind: "grid", secs: 55, x: 960, y: 740 },
  { name: "Next steps", kind: "list", secs: 90, x: 1520, y: 740 },
];
const MAX_SECS = 492;
const PRICING = 3;

// Everyone stopped on Pricing — these sum to 8:12.
const VIEWER_TIMES = [
  { name: "Philip", initial: "P", color: ACCENT, secs: 200 },
  { name: "Maya", initial: "M", color: INK, secs: 155 },
  { name: "Sam", initial: "S", color: "#9b9a97", secs: 137 },
];

const HEAT_START = 40;
const FOCUS = 128;

const HeatmapScene: React.FC = () => {
  const frame = useCurrentFrame();

  const headerIn = interpolate(frame, [0, 16], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: settle,
  });
  const views = Math.round(
    interpolate(frame, [8, 34], [0, 12], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.quad),
    }),
  );
  const focus = interpolate(frame, [FOCUS, FOCUS + 24], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: settle,
  });
  const calloutIn = interpolate(frame, [FOCUS + 26, FOCUS + 38], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: overshoot,
  });
  const sceneOut = interpolate(frame, [228, 244], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.quad),
  });

  return (
    <AbsoluteFill style={{ opacity: sceneOut, fontFamily: FONT }}>
      {/* Header */}
      <div
        style={{
          position: "absolute",
          left: 160,
          right: 160,
          top: 84,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          opacity: headerIn * (1 - focus * 0.6),
        }}
      >
        <div>
          <div style={{ fontSize: 40, fontWeight: 700, letterSpacing: "-0.02em", color: INK }}>
            Q3 Growth Review
          </div>
          <div style={{ fontSize: 23, color: MUTED, marginTop: 8 }}>
            All viewers · this week
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ display: "flex" }}>
            {VIEWER_TIMES.map((v, i) => (
              <div
                key={v.name}
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 24,
                  background: v.color,
                  border: "3px solid #fff",
                  marginLeft: i === 0 ? 0 : -13,
                  color: "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 19,
                  fontWeight: 700,
                }}
              >
                {v.initial}
              </div>
            ))}
          </div>
          <div style={{ textAlign: "right" }}>
            <div
              style={{
                fontSize: 56,
                fontWeight: 700,
                letterSpacing: "-0.02em",
                color: INK,
                lineHeight: 1,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {views}
            </div>
            <div style={{ fontSize: 19, color: MUTED, marginTop: 4 }}>views</div>
          </div>
        </div>
      </div>

      {/* The deck as a grid, heat pouring in */}
      {GRID.map((slide, i) => {
        const isPricing = i === PRICING;
        const t = slide.secs / MAX_SECS;
        const thumbIn = interpolate(frame, [6 + i * 4, 22 + i * 4], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: settle,
        });
        const heat =
          t *
          interpolate(frame, [HEAT_START + i * 8, HEAT_START + 24 + i * 8], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: settle,
          });
        const secsShown =
          slide.secs *
          interpolate(frame, [HEAT_START + i * 8, HEAT_START + 24 + i * 8], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.out(Easing.quad),
          });
        const badgeIn = interpolate(
          frame,
          [HEAT_START + i * 8, HEAT_START + 10 + i * 8],
          [0, 1],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: overshoot },
        );
        const hotPulse =
          isPricing && heat > 0.9 && focus === 0
            ? 0.15 + 0.12 * Math.sin(frame * 0.25)
            : 0;

        // Pricing flies to center on focus; the rest recede.
        const cx = isPricing ? interpolate(focus, [0, 1], [slide.x, 960]) : slide.x;
        const cy = isPricing ? interpolate(focus, [0, 1], [slide.y, 460]) : slide.y;
        const w = isPricing ? interpolate(focus, [0, 1], [THUMB_W, 760]) : THUMB_W;
        const h = w * (158 / 280);
        const dim = isPricing ? 1 : 1 - focus * 0.82;

        const hot = heat > 0.5;
        return (
          <div
            key={slide.name}
            style={{
              position: "absolute",
              left: cx - w / 2,
              top: cy - h / 2,
              opacity: thumbIn * dim,
              translate: `0px ${(1 - thumbIn) * 24}px`,
              scale: String(0.97 + thumbIn * 0.03),
              zIndex: isPricing ? 2 : 1,
            }}
          >
            <div
              style={{
                borderRadius: 12,
                boxShadow: `0 0 0 ${2 + 3 * heat}px rgba(35,131,226,${0.12 + 0.75 * heat + hotPulse}), 0 ${14 + 20 * heat}px ${36 + 30 * heat}px rgba(35,131,226,${0.10 + 0.28 * heat})`,
              }}
            >
              <SlideThumb kind={slide.kind} width={w} />
            </div>
            {/* Name + time badge */}
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: h + 18,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                opacity: 1 - (isPricing ? focus : 0),
              }}
            >
              <div style={{ fontSize: 23, color: MUTED, fontWeight: 500 }}>
                {slide.name}
              </div>
              <div
                style={{
                  background: hot ? ACCENT : `rgba(35,131,226,${0.10 + heat * 0.4})`,
                  color: hot ? "#fff" : INK,
                  fontSize: 22,
                  fontWeight: 700,
                  padding: "6px 16px",
                  borderRadius: 999,
                  fontVariantNumeric: "tabular-nums",
                  opacity: badgeIn,
                  scale: String(badgeIn),
                }}
              >
                {fmt(secsShown)}
              </div>
            </div>
            {/* Focused pricing: callout + per-viewer times */}
            {isPricing && (
              <>
                <div
                  style={{
                    position: "absolute",
                    right: -20,
                    top: -26,
                    background: ACCENT,
                    color: "#fff",
                    fontSize: 25,
                    fontWeight: 700,
                    padding: "10px 24px",
                    borderRadius: 999,
                    boxShadow: "0 12px 32px rgba(35,131,226,0.4)",
                    opacity: calloutIn,
                    scale: String(calloutIn),
                    whiteSpace: "nowrap",
                  }}
                >
                  Top slide · 8:12 combined
                </div>
                <div
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    top: h + 36,
                    display: "flex",
                    justifyContent: "center",
                    gap: 20,
                  }}
                >
                  {VIEWER_TIMES.map((v, vi) => {
                    const chipIn = interpolate(
                      frame,
                      [FOCUS + 34 + vi * 7, FOCUS + 46 + vi * 7],
                      [0, 1],
                      {
                        extrapolateLeft: "clamp",
                        extrapolateRight: "clamp",
                        easing: overshoot,
                      },
                    );
                    return (
                      <div
                        key={v.name}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 12,
                          background: "#ffffff",
                          border: `1px solid ${BORDER}`,
                          borderRadius: 999,
                          padding: "10px 24px 10px 10px",
                          boxShadow: "0 12px 32px rgba(15,15,15,0.12)",
                          opacity: chipIn,
                          scale: String(0.8 + chipIn * 0.2),
                          translate: `0px ${(1 - chipIn) * 18}px`,
                        }}
                      >
                        <div
                          style={{
                            width: 42,
                            height: 42,
                            borderRadius: 21,
                            background: v.color,
                            color: "#fff",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: 17,
                            fontWeight: 700,
                          }}
                        >
                          {v.initial}
                        </div>
                        <div style={{ fontSize: 22, fontWeight: 600, color: INK }}>
                          {v.name}
                        </div>
                        <div
                          style={{
                            fontSize: 22,
                            fontWeight: 700,
                            color: ACCENT,
                            fontVariantNumeric: "tabular-nums",
                          }}
                        >
                          {fmt(v.secs)}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

export const AnalyticsHeatmap: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(1200px 700px at 50% 38%, #ffffff 0%, #f4f4f2 100%)",
      }}
    >
      <Sequence durationInFrames={246}>
        <HeatmapScene />
      </Sequence>
      <Sequence from={236}>
        <PayoffScene
          lines={["See what holds", "attention."]}
          chips={[
            { label: "Heat per slide", color: "#E2574C" },
            { label: "Combined time", color: ACCENT },
            { label: "Every viewer", color: GREEN },
          ]}
        />
      </Sequence>
    </AbsoluteFill>
  );
};
