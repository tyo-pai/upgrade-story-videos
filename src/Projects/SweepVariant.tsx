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
import { SlideThumb, ThumbKind } from "../AnalyticsStory/SlideThumb";

// Topic 06 — Projects. A messy desktop of scattered decks, one sweep,
// and everything lands in clean labeled stacks. Order out of chaos.

const GREEN = "#1EA95C";
const YELLOW = "#F4B400";

const THUMB_W = 240;
const THUMB_H = THUMB_W * (158 / 280);

const STACKS = [
  { label: "Client A", x: 440, color: ACCENT },
  { label: "Q3 Launch", x: 960, color: GREEN },
  { label: "Internal", x: 1480, color: YELLOW },
];
const STACK_Y = 560;

// Scattered chaos → each thumb knows its stack and position in it.
const CHAOS: {
  x: number;
  y: number;
  rot: number;
  kind: ThumbKind;
  stack: number;
  pos: number;
}[] = [
  { x: 320, y: 260, rot: -14, kind: "title", stack: 0, pos: 0 },
  { x: 760, y: 190, rot: 9, kind: "chart", stack: 1, pos: 0 },
  { x: 1240, y: 240, rot: -6, kind: "content", stack: 2, pos: 0 },
  { x: 1620, y: 330, rot: 12, kind: "pricing", stack: 0, pos: 1 },
  { x: 480, y: 620, rot: 7, kind: "list", stack: 1, pos: 1 },
  { x: 1010, y: 540, rot: -11, kind: "grid", stack: 2, pos: 1 },
  { x: 1450, y: 680, rot: 5, kind: "title", stack: 1, pos: 2 },
  { x: 250, y: 840, rot: -8, kind: "chart", stack: 2, pos: 2 },
  { x: 820, y: 870, rot: 13, kind: "content", stack: 0, pos: 2 },
  { x: 1300, y: 900, rot: -5, kind: "pricing", stack: 1, pos: 3 },
  { x: 620, y: 400, rot: -17, kind: "grid", stack: 0, pos: 3 },
  { x: 1700, y: 800, rot: 8, kind: "list", stack: 2, pos: 3 },
];

const SWEEP = 70;

const SweepScene: React.FC = () => {
  const frame = useCurrentFrame();

  const enter = interpolate(frame, [0, 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: settle,
  });
  const btnDip = interpolate(
    frame,
    [SWEEP - 8, SWEEP - 5, SWEEP + 1],
    [1, 0.93, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );
  const sceneOut = interpolate(frame, [256, 272], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.quad),
  });

  return (
    <AbsoluteFill style={{ opacity: sceneOut, fontFamily: FONT }}>
      {/* Scattered decks flying into stacks */}
      {CHAOS.map((c, i) => {
        const p = interpolate(
          frame,
          [
            SWEEP + c.pos * 5 + c.stack * 3,
            SWEEP + 34 + c.pos * 5 + c.stack * 3,
          ],
          [0, 1],
          {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.35, 0, 0.25, 1),
          },
        );
        const thumbIn = interpolate(frame, [2 + i * 2, 16 + i * 2], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: settle,
        });
        const stack = STACKS[c.stack];
        const tx = stack.x;
        const ty = STACK_Y - c.pos * 10;
        const x = interpolate(p, [0, 1], [c.x, tx]);
        const y = interpolate(p, [0, 1], [c.y, ty]);
        const rot = interpolate(
          p,
          [0, 1],
          [c.rot, (c.pos % 2 === 0 ? 1 : -1) * 1.5],
        );
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x - THUMB_W / 2,
              top: y - THUMB_H / 2,
              rotate: `${rot}deg`,
              opacity: thumbIn,
              scale: String(0.95 + thumbIn * 0.05),
              zIndex: 10 + c.pos,
              filter: "drop-shadow(0 10px 26px rgba(15,15,15,0.12))",
            }}
          >
            <SlideThumb kind={c.kind} width={THUMB_W} />
          </div>
        );
      })}

      {/* Folder labels appear under the stacks */}
      {STACKS.map((s, i) => {
        const labelIn = interpolate(
          frame,
          [SWEEP + 44 + i * 6, SWEEP + 56 + i * 6],
          [0, 1],
          {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: overshoot,
          },
        );
        return (
          <div
            key={s.label}
            style={{
              position: "absolute",
              left: s.x - 130,
              top: STACK_Y + THUMB_H / 2 + 36,
              width: 260,
              display: "flex",
              justifyContent: "center",
              opacity: labelIn,
              scale: String(0.8 + labelIn * 0.2),
              translate: `0px ${(1 - labelIn) * 16}px`,
              zIndex: 30,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                background: "#ffffff",
                border: `1px solid ${BORDER}`,
                borderRadius: 999,
                padding: "12px 26px",
                boxShadow: "0 12px 32px rgba(15,15,15,0.12)",
                fontSize: 24,
                fontWeight: 600,
                color: INK,
              }}
            >
              <svg width={26} height={26} viewBox="0 0 24 24">
                <path
                  d="M3 7a2 2 0 0 1 2-2h4l2.2 2.5H19a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"
                  fill={s.color}
                />
              </svg>
              {s.label}
              <span style={{ color: MUTED, fontWeight: 500, fontSize: 20 }}>
                4
              </span>
            </div>
          </div>
        );
      })}

      {/* The "Projects" sweep trigger */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 64,
          display: "flex",
          justifyContent: "center",
          opacity: enter,
          zIndex: 40,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            background: frame >= SWEEP - 6 ? ACCENT : "#ffffff",
            color: frame >= SWEEP - 6 ? "#ffffff" : INK,
            border: `1px solid ${frame >= SWEEP - 6 ? ACCENT : BORDER}`,
            borderRadius: 999,
            padding: "16px 36px",
            fontSize: 27,
            fontWeight: 600,
            boxShadow: "0 14px 40px rgba(15,15,15,0.14)",
            scale: String(btnDip),
          }}
        >
          <svg width={26} height={26} viewBox="0 0 24 24">
            <path
              d="M3 7a2 2 0 0 1 2-2h4l2.2 2.5H19a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"
              fill="none"
              stroke={frame >= SWEEP - 6 ? "#ffffff" : INK}
              strokeWidth={2}
            />
          </svg>
          Organize into Projects
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const ProjectsSweep: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(1200px 700px at 50% 38%, #ffffff 0%, #f4f4f2 100%)",
      }}
    >
      <Sequence durationInFrames={274}>
        <SweepScene />
      </Sequence>
      <Sequence from={264}>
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
