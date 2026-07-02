import React from "react";
import {
  AbsoluteFill,
  Easing,
  Sequence,
  interpolate,
  useCurrentFrame,
} from "remotion";
import { ACCENT, BORDER, INK, MUTED } from "../ExportStory/DeckSlide";
import {
  CheckBadge,
  FONT,
  PayoffScene,
  caretOn,
  overshoot,
  settle,
  typeText,
} from "../ExportStory/shared";
import { SlideThumb, ThumbKind } from "../AnalyticsStory/SlideThumb";

// Topic 06, variant — "find any deck in seconds". Type three letters
// into search and the right deck rises out of the clutter, with its
// project label attached. No more hunting through untitled files.

const GREEN = "#1EA95C";
const YELLOW = "#F4B400";

const QUERY = "pricing";
const TYPE_START = 40;
const FOUND = 92;

const THUMB_W = 250;
const THUMB_H = THUMB_W * (158 / 280);

const SCATTER: { x: number; y: number; rot: number; kind: ThumbKind }[] = [
  { x: 330, y: 380, rot: -10, kind: "title" },
  { x: 740, y: 300, rot: 7, kind: "chart" },
  { x: 1210, y: 350, rot: -5, kind: "content" },
  { x: 1610, y: 420, rot: 11, kind: "grid" },
  { x: 470, y: 740, rot: 6, kind: "list" },
  { x: 940, y: 800, rot: -9, kind: "content" },
  { x: 1400, y: 760, rot: 4, kind: "chart" },
  { x: 1690, y: 880, rot: -7, kind: "title" },
];
// The one they're looking for starts buried in the pile.
const TARGET_START = { x: 1060, y: 560, rot: -13 };

const FindScene: React.FC = () => {
  const frame = useCurrentFrame();

  const enter = interpolate(frame, [0, 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: settle,
  });
  const typed = typeText(QUERY, frame, TYPE_START, 0.35);
  const typeP = typed.length / QUERY.length;
  const found = interpolate(frame, [FOUND, FOUND + 26], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: settle,
  });
  const labelIn = interpolate(frame, [FOUND + 28, FOUND + 40], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: overshoot,
  });
  const checkPop = interpolate(frame, [FOUND + 48, FOUND + 60], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: overshoot,
  });
  const checkDraw = interpolate(frame, [FOUND + 54, FOUND + 68], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: settle,
  });
  const sceneOut = interpolate(frame, [206, 222], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.quad),
  });

  // Clutter dims as you type; the target rises to center.
  const clutterDim = 1 - typeP * 0.72 - found * 0.15;
  const targetW = interpolate(found, [0, 1], [THUMB_W, 560]);
  const targetX = interpolate(found, [0, 1], [TARGET_START.x, 960]);
  const targetY = interpolate(found, [0, 1], [TARGET_START.y, 520]);
  const targetRot = interpolate(found, [0, 1], [TARGET_START.rot, 0]);

  return (
    <AbsoluteFill style={{ opacity: sceneOut, fontFamily: FONT }}>
      {/* The clutter */}
      {SCATTER.map((c, i) => {
        const thumbIn = interpolate(frame, [2 + i * 2, 16 + i * 2], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: settle,
        });
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: c.x - THUMB_W / 2,
              top: c.y - THUMB_H / 2,
              rotate: `${c.rot}deg`,
              opacity: thumbIn * clutterDim,
              filter: "drop-shadow(0 10px 26px rgba(15,15,15,0.10))",
            }}
          >
            <SlideThumb kind={c.kind} width={THUMB_W} />
          </div>
        );
      })}

      {/* The deck you were hunting for */}
      <div
        style={{
          position: "absolute",
          left: targetX - targetW / 2,
          top: targetY - (targetW * 158) / 280 / 2,
          rotate: `${targetRot}deg`,
          opacity: enter,
          zIndex: 10,
          filter: `drop-shadow(0 ${14 + found * 16}px ${36 + found * 24}px rgba(35,131,226,${0.10 + found * 0.22}))`,
        }}
      >
        <div
          style={{
            borderRadius: 12,
            boxShadow: found > 0 ? `0 0 0 ${3 * found}px ${ACCENT}` : "none",
          }}
        >
          <SlideThumb kind="pricing" width={targetW} />
        </div>
        {/* Name + project breadcrumb */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: (targetW * 158) / 280 + 24,
            display: "flex",
            justifyContent: "center",
            gap: 16,
            opacity: labelIn,
            translate: `0px ${(1 - labelIn) * 16}px`,
          }}
        >
          <div
            style={{
              background: "#ffffff",
              border: `1px solid ${BORDER}`,
              borderRadius: 999,
              padding: "12px 26px",
              fontSize: 26,
              fontWeight: 700,
              color: INK,
              boxShadow: "0 12px 32px rgba(15,15,15,0.12)",
              whiteSpace: "nowrap",
            }}
          >
            Pricing deck
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              background: "rgba(30,169,92,0.10)",
              border: "1px solid rgba(30,169,92,0.4)",
              borderRadius: 999,
              padding: "12px 24px",
              fontSize: 23,
              fontWeight: 600,
              color: GREEN,
              whiteSpace: "nowrap",
            }}
          >
            <svg width={22} height={22} viewBox="0 0 24 24">
              <path
                d="M3 7a2 2 0 0 1 2-2h4l2.2 2.5H19a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"
                fill={GREEN}
              />
            </svg>
            Q3 Launch
          </div>
        </div>
        {/* Found in seconds */}
        <div style={{ position: "absolute", top: -22, right: -22 }}>
          <CheckBadge pop={checkPop} draw={checkDraw} size={56} />
        </div>
      </div>

      {/* Search bar */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 88,
          display: "flex",
          justifyContent: "center",
          opacity: enter,
          zIndex: 20,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 18,
            width: 760,
            background: "#ffffff",
            border: `2px solid ${typeP > 0 ? ACCENT : BORDER}`,
            borderRadius: 999,
            padding: "20px 32px",
            boxShadow: "0 18px 50px rgba(15,15,15,0.12)",
            fontSize: 30,
            color: INK,
          }}
        >
          <svg width={28} height={28} viewBox="0 0 24 24">
            <circle cx={10.5} cy={10.5} r={6.5} stroke={MUTED} strokeWidth={2.4} fill="none" />
            <path d="M15.5 15.5L21 21" stroke={MUTED} strokeWidth={2.4} strokeLinecap="round" />
          </svg>
          <div>
            {typed.length === 0 && <span style={{ color: MUTED }}>Search decks…</span>}
            {typed}
            {caretOn(frame) && frame >= TYPE_START - 12 && typed.length < QUERY.length && (
              <span
                style={{
                  display: "inline-block",
                  width: 3,
                  height: 32,
                  background: INK,
                  marginLeft: 2,
                  verticalAlign: "middle",
                }}
              />
            )}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const ProjectsFind: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(1200px 700px at 50% 38%, #ffffff 0%, #f4f4f2 100%)",
      }}
    >
      <Sequence durationInFrames={224}>
        <FindScene />
      </Sequence>
      <Sequence from={214}>
        <PayoffScene
          lines={["All your work,", "finally in order."]}
          chips={[
            { label: "Labeled projects", color: ACCENT },
            { label: "No more untitled", color: GREEN },
            { label: "Found in seconds", color: YELLOW },
          ]}
        />
      </Sequence>
    </AbsoluteFill>
  );
};
