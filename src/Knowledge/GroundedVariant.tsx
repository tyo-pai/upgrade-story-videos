import React from "react";
import {
  AbsoluteFill,
  Easing,
  Sequence,
  interpolate,
  useCurrentFrame,
} from "remotion";
import { ACCENT, BORDER, INK, MUTED } from "../ExportStory/DeckSlide";
import { CheckBadge, FONT, PayoffScene, overshoot, settle } from "../ExportStory/shared";
import { FileCard, InvestorSlide } from "./pieces";

// Topic 04, variant — the trust moment, isolated. A deck generates with a
// real number; a leader line draws from that number to the exact file it
// came from. Grounded, not guessed.

const GREEN = "#1EA95C";

const SLIDE_W = 840;
const SLIDE_X = 960 - SLIDE_W / 2;
const SLIDE_Y = 150;

// The "$4.2M" number sits here (matches InvestorSlide layout, scaled).
const NUM = {
  x: SLIDE_X + 56 * (SLIDE_W / 880) + 130,
  y: SLIDE_Y + (52 + 40 + 14 + 44 + 43) * (SLIDE_W / 880) + 40,
};
const FILE_POS = { x: 640, y: 830 };

const REVEAL = 90; // highlight + leader line
const LINE_END = 128;

const GroundedScene: React.FC = () => {
  const frame = useCurrentFrame();

  const enter = interpolate(frame, [0, 16], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: settle,
  });
  const build = interpolate(frame, [4, 46], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const arr = interpolate(frame, [26, 62], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.quad),
  });
  const highlight = interpolate(frame, [REVEAL - 8, REVEAL + 6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const line = interpolate(frame, [REVEAL + 4, LINE_END], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 0.2, 1),
  });
  const fileIn = interpolate(frame, [LINE_END - 8, LINE_END + 8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: overshoot,
  });
  const checkPop = interpolate(frame, [LINE_END + 16, LINE_END + 28], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: overshoot,
  });
  const checkDraw = interpolate(frame, [LINE_END + 22, LINE_END + 36], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: settle,
  });
  const sceneOut = interpolate(frame, [216, 232], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.quad),
  });

  return (
    <AbsoluteFill style={{ opacity: sceneOut, fontFamily: FONT }}>
      <div
        style={{
          position: "absolute",
          left: SLIDE_X,
          top: SLIDE_Y,
          opacity: enter,
          scale: String(0.97 + enter * 0.03),
          filter: "drop-shadow(0 18px 48px rgba(15,15,15,0.12))",
        }}
      >
        <InvestorSlide width={SLIDE_W} build={build} arr={arr} highlight={highlight} />
      </div>

      {/* Leader line: number → source file */}
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      >
        <path
          d={`M ${NUM.x} ${NUM.y + 60} C ${NUM.x - 60} ${NUM.y + 220}, ${FILE_POS.x + 60} ${FILE_POS.y - 160}, ${FILE_POS.x + 40} ${FILE_POS.y - 12}`}
          stroke={ACCENT}
          strokeWidth={4}
          strokeLinecap="round"
          fill="none"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - line}
          opacity={line > 0 ? 0.7 : 0}
        />
      </svg>

      {/* The source file */}
      <div
        style={{
          position: "absolute",
          left: FILE_POS.x - 230,
          top: FILE_POS.y,
          opacity: fileIn,
          scale: String(0.85 + fileIn * 0.15),
          translate: `0px ${(1 - fileIn) * 22}px`,
        }}
      >
        <FileCard index={1} width={460} />
        <div style={{ fontSize: 19, color: MUTED, marginTop: 12, marginLeft: 6 }}>
          Sheet 2 · “ARR” — uploaded by your team
        </div>
      </div>

      {/* Grounded, not guessed */}
      <div
        style={{
          position: "absolute",
          left: 1030,
          top: FILE_POS.y + 8,
          display: "flex",
          alignItems: "center",
          gap: 16,
          background: "#ffffff",
          border: `1px solid ${BORDER}`,
          borderRadius: 16,
          padding: "16px 28px 16px 16px",
          boxShadow: "0 16px 44px rgba(15,15,15,0.14)",
          opacity: checkPop,
          scale: String(0.8 + checkPop * 0.2),
        }}
      >
        <CheckBadge pop={checkPop} draw={checkDraw} size={48} />
        <div>
          <div style={{ fontSize: 25, fontWeight: 700, color: INK }}>
            From your file — not a guess
          </div>
          <div style={{ fontSize: 19, color: GREEN, fontWeight: 600, marginTop: 3 }}>
            Grounded in your knowledge base
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const KnowledgeGrounded: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(1200px 700px at 50% 38%, #ffffff 0%, #f4f4f2 100%)",
      }}
    >
      <Sequence durationInFrames={234}>
        <GroundedScene />
      </Sequence>
      <Sequence from={224}>
        <PayoffScene
          lines={["Decks that already", "know your company."]}
          chips={[
            { label: "Your real numbers", color: GREEN },
            { label: "One shared source", color: ACCENT },
            { label: "No made-up facts", color: "#E2574C" },
          ]}
        />
      </Sequence>
    </AbsoluteFill>
  );
};
