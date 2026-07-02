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
  DeckSlide,
  INK,
  MUTED,
} from "../ExportStory/DeckSlide";
import { FONT, PayoffScene, overshoot, settle } from "../ExportStory/shared";

// Topic 03 — Analytics. Send a deck into silence… and it talks back:
// pings light up, the view graph climbs, and one insight names a buyer.

const GREEN = "#1EA95C";
const YELLOW = "#F4B400";

const RECIPIENTS = [
  { name: "Philip", initial: "P", color: ACCENT, ping: "Opened", live: false },
  { name: "Maya", initial: "M", color: INK, ping: "Opened", live: false },
  { name: "Sam", initial: "S", color: "#9b9a97", ping: "Viewing now", live: true },
];

const SLIDE_CENTER = { x: 480, y: 480 };
const SLIDE_SEND_W = 700;
const AVATAR_X = 1450;
const AVATAR_YS = [270, 540, 810];
const SEND_CLICK = 38;
const FLY_START = 46;
const FLY_DUR = 34;

// ————— Beat 1 + 2: the send moment, then the pings —————

const SendScene: React.FC = () => {
  const frame = useCurrentFrame();

  const enter = interpolate(frame, [0, 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: settle,
  });
  const btnDip = interpolate(
    frame,
    [SEND_CLICK - 2, SEND_CLICK + 1, SEND_CLICK + 7],
    [1, 0.93, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const ripple = interpolate(frame, [SEND_CLICK, SEND_CLICK + 16], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.quad),
  });
  const sceneOut = interpolate(frame, [150, 166], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.quad),
  });

  const slideW = SLIDE_SEND_W;
  const slideH = slideW * (495 / 880);

  return (
    <AbsoluteFill style={{ opacity: sceneOut, fontFamily: FONT }}>
      {/* The deck about to be sent */}
      <div
        style={{
          position: "absolute",
          left: SLIDE_CENTER.x - slideW / 2,
          top: SLIDE_CENTER.y - slideH / 2,
          opacity: enter,
          scale: String(0.96 + enter * 0.04),
          filter: "drop-shadow(0 18px 44px rgba(15,15,15,0.14))",
        }}
      >
        <DeckSlide
          width={slideW}
          chartProgress={interpolate(frame, [6, 32], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: settle,
          })}
        />
      </div>

      {/* Send button */}
      <div
        style={{
          position: "absolute",
          left: SLIDE_CENTER.x - 110,
          top: SLIDE_CENTER.y + slideH / 2 + 44,
          width: 220,
          height: 60,
          borderRadius: 14,
          background: ACCENT,
          color: "#fff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 11,
          fontSize: 25,
          fontWeight: 600,
          opacity: enter,
          scale: String(btnDip),
          boxShadow: "0 10px 28px rgba(35,131,226,0.35)",
        }}
      >
        <svg width={22} height={22} viewBox="0 0 24 24">
          <path
            d="M3 11.5L21 3L14 21L11 13L3 11.5Z"
            stroke="#fff"
            strokeWidth="2"
            strokeLinejoin="round"
            fill="none"
          />
        </svg>
        Send deck
      </div>
      {ripple > 0 && ripple < 1 && (
        <div
          style={{
            position: "absolute",
            left: SLIDE_CENTER.x - 60,
            top: SLIDE_CENTER.y + slideH / 2 + 14,
            width: 120,
            height: 120,
            borderRadius: "50%",
            border: `3px solid ${ACCENT}`,
            opacity: 1 - ripple,
            scale: String(0.4 + ripple * 0.9),
          }}
        />
      )}

      {/* Recipients */}
      {RECIPIENTS.map((r, i) => {
        const avatarIn = interpolate(frame, [8 + i * 5, 22 + i * 5], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: settle,
        });
        const flyStart = FLY_START + i * 7;
        const arriveP = interpolate(
          frame,
          [flyStart + FLY_DUR - 4, flyStart + FLY_DUR + 12],
          [0, 1],
          {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.out(Easing.quad),
          },
        );
        const avatarPop = interpolate(
          frame,
          [flyStart + FLY_DUR - 4, flyStart + FLY_DUR, flyStart + FLY_DUR + 8],
          [1, 1.14, 1],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
        );
        const pingIn = interpolate(frame, [100 + i * 12, 114 + i * 12], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: overshoot,
        });
        const livePulse = r.live ? 1 + Math.sin(frame * 0.32) * 0.3 : 1;
        return (
          <React.Fragment key={r.name}>
            {/* Avatar */}
            <div
              style={{
                position: "absolute",
                left: AVATAR_X - 48,
                top: AVATAR_YS[i] - 48,
                opacity: avatarIn,
                translate: `${(1 - avatarIn) * 30}px 0px`,
                scale: String(avatarPop),
              }}
            >
              <div
                style={{
                  width: 96,
                  height: 96,
                  borderRadius: 48,
                  background: r.color,
                  color: "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 38,
                  fontWeight: 700,
                }}
              >
                {r.initial}
              </div>
              <div
                style={{
                  textAlign: "center",
                  marginTop: 12,
                  fontSize: 23,
                  color: MUTED,
                  fontWeight: 500,
                }}
              >
                {r.name}
              </div>
            </div>
            {/* Absorb ring */}
            {arriveP > 0 && arriveP < 1 && (
              <div
                style={{
                  position: "absolute",
                  left: AVATAR_X - 70,
                  top: AVATAR_YS[i] - 70,
                  width: 140,
                  height: 140,
                  borderRadius: "50%",
                  border: `3px solid ${r.color}`,
                  opacity: 1 - arriveP,
                  scale: String(0.7 + arriveP * 0.7),
                }}
              />
            )}
            {/* Ping pill */}
            <div
              style={{
                position: "absolute",
                left: AVATAR_X - 48 - 24 - 250,
                top: AVATAR_YS[i] - 27,
                width: 250,
                display: "flex",
                justifyContent: "flex-end",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 11,
                  background: "#ffffff",
                  border: `1px solid ${BORDER}`,
                  borderRadius: 999,
                  padding: "12px 24px",
                  fontSize: 24,
                  fontWeight: 600,
                  color: INK,
                  boxShadow: "0 10px 30px rgba(15,15,15,0.10)",
                  opacity: pingIn,
                  scale: String(0.8 + pingIn * 0.2),
                  translate: `${(1 - pingIn) * 24}px 0px`,
                }}
              >
                <div
                  style={{
                    width: 13,
                    height: 13,
                    borderRadius: 7,
                    background: r.live ? GREEN : ACCENT,
                    scale: String(livePulse),
                  }}
                />
                {r.ping}
              </div>
            </div>
          </React.Fragment>
        );
      })}

      {/* Mini decks in flight */}
      {RECIPIENTS.map((r, i) => {
        const flyStart = FLY_START + i * 7;
        const p = interpolate(frame, [flyStart, flyStart + FLY_DUR], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.bezier(0.4, 0, 0.3, 1),
        });
        if (p === 0 || p >= 1) {
          return null;
        }
        const x = interpolate(p, [0, 1], [SLIDE_CENTER.x, AVATAR_X]);
        const y =
          interpolate(p, [0, 1], [SLIDE_CENTER.y, AVATAR_YS[i]]) -
          Math.sin(p * Math.PI) * 70;
        const w = interpolate(p, [0, 1], [240, 70]);
        const h = w * (495 / 880);
        return (
          <div
            key={r.name}
            style={{
              position: "absolute",
              left: x - w / 2,
              top: y - h / 2,
              opacity: interpolate(p, [0, 0.1, 0.88, 1], [0, 1, 1, 0]),
              rotate: `${p * 8}deg`,
              filter: "drop-shadow(0 10px 24px rgba(15,15,15,0.16))",
            }}
          >
            <DeckSlide width={w} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ————— Beat 3: the graph climbs, one insight names a buyer —————

const PANEL = { x: 380, y: 200, w: 1160, h: 640 };
const CHART = { x: 48, y: 230, w: 1064, h: 330 };
const POINTS: [number, number][] = [
  [0, 300],
  [152, 258],
  [304, 272],
  [456, 198],
  [608, 168],
  [760, 118],
  [912, 58],
  [1064, 22],
];
const MARKER = POINTS[6];

const GraphScene: React.FC = () => {
  const frame = useCurrentFrame();

  const panelIn = interpolate(frame, [0, 16], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: settle,
  });
  const lineDraw = interpolate(frame, [10, 52], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 0.2, 1),
  });
  const areaIn = interpolate(frame, [40, 58], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const views = Math.round(
    interpolate(frame, [10, 52], [0, 127], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.4, 0, 0.2, 1),
    }),
  );
  const markerIn = interpolate(frame, [52, 62], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: overshoot,
  });
  const markerPulse = 1 + Math.sin(frame * 0.28) * 0.25;
  const insightIn = interpolate(frame, [60, 74], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: overshoot,
  });
  const sceneOut = interpolate(frame, [80, 94], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.quad),
  });

  const linePath = POINTS.map(
    ([x, y], i) => `${i === 0 ? "M" : "L"} ${x} ${y}`,
  ).join(" ");
  const areaPath = `${linePath} L 1064 ${CHART.h} L 0 ${CHART.h} Z`;

  return (
    <AbsoluteFill style={{ fontFamily: FONT, opacity: panelIn * sceneOut }}>
      <div
        style={{
          position: "absolute",
          left: PANEL.x,
          top: PANEL.y,
          width: PANEL.w,
          height: PANEL.h,
          borderRadius: 20,
          background: "#ffffff",
          border: `1px solid ${BORDER}`,
          boxShadow: "0 24px 70px rgba(15,15,15,0.12)",
          scale: String(0.97 + panelIn * 0.03),
          translate: `0px ${(1 - panelIn) * 24}px`,
          padding: 48,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontSize: 27, fontWeight: 600, color: INK }}>
              Q3 Growth Review
            </div>
            <div style={{ fontSize: 20, color: MUTED, marginTop: 6 }}>
              Sent to 3 people · this week
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div
              style={{
                fontSize: 72,
                fontWeight: 700,
                letterSpacing: "-0.02em",
                color: INK,
                lineHeight: 1,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {views}
            </div>
            <div style={{ fontSize: 20, color: MUTED, marginTop: 6 }}>
              views
            </div>
          </div>
        </div>

        {/* Chart */}
        <svg
          width={CHART.w}
          height={CHART.h}
          viewBox={`0 0 ${CHART.w} ${CHART.h}`}
          style={{ position: "absolute", left: CHART.x, top: CHART.y }}
        >
          <defs>
            <linearGradient id="viewsFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={ACCENT} stopOpacity="0.22" />
              <stop offset="100%" stopColor={ACCENT} stopOpacity="0.02" />
            </linearGradient>
          </defs>
          {[0.25, 0.5, 0.75].map((t) => (
            <line
              key={t}
              x1={0}
              x2={CHART.w}
              y1={CHART.h * t}
              y2={CHART.h * t}
              stroke="#f0f0ee"
              strokeWidth={2}
            />
          ))}
          <path d={areaPath} fill="url(#viewsFill)" opacity={areaIn} />
          <path
            d={linePath}
            stroke={ACCENT}
            strokeWidth={5}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - lineDraw}
          />
          {markerIn > 0 && (
            <>
              <circle
                cx={MARKER[0]}
                cy={MARKER[1]}
                r={22 * markerPulse}
                fill={ACCENT}
                opacity={0.18 * markerIn}
              />
              <circle
                cx={MARKER[0]}
                cy={MARKER[1]}
                r={11 * markerIn}
                fill={ACCENT}
                stroke="#fff"
                strokeWidth={4}
              />
            </>
          )}
        </svg>
      </div>

      {/* The insight that names a buyer */}
      <div
        style={{
          position: "absolute",
          left: 980,
          top: 560,
          display: "flex",
          alignItems: "center",
          gap: 18,
          background: "#ffffff",
          border: `1px solid ${BORDER}`,
          borderRadius: 18,
          padding: "20px 30px 20px 20px",
          boxShadow: "0 20px 54px rgba(15,15,15,0.18)",
          opacity: insightIn,
          scale: String(0.8 + insightIn * 0.2),
          translate: `0px ${(1 - insightIn) * 24}px`,
        }}
      >
        <div
          style={{
            width: 64,
            height: 64,
            borderRadius: 32,
            background: ACCENT,
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 27,
            fontWeight: 700,
            flex: "none",
          }}
        >
          P
        </div>
        <div>
          <div style={{ fontSize: 27, fontWeight: 700, color: INK }}>
            Philip — 4 min on pricing slide
          </div>
          <div
            style={{
              fontSize: 20,
              color: GREEN,
              fontWeight: 600,
              marginTop: 4,
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <div
              style={{
                width: 10,
                height: 10,
                borderRadius: 5,
                background: GREEN,
              }}
            />
            High interest
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ————— Main —————

export const AnalyticsStory: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(1200px 700px at 50% 38%, #ffffff 0%, #f4f4f2 100%)",
      }}
    >
      <Sequence durationInFrames={168}>
        <SendScene />
      </Sequence>
      <Sequence from={158} durationInFrames={94}>
        <GraphScene />
      </Sequence>
      <Sequence from={240}>
        <PayoffScene
          lines={["Stop guessing.", "Know who's interested."]}
          chips={[
            { label: "Who opened", color: ACCENT },
            { label: "How long", color: GREEN },
            { label: "Which slides", color: YELLOW },
          ]}
        />
      </Sequence>
    </AbsoluteFill>
  );
};
