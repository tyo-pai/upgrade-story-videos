import React from "react";
import {
  AbsoluteFill,
  Easing,
  Sequence,
  interpolate,
  useCurrentFrame,
} from "remotion";
import { ACCENT, BORDER, INK } from "../ExportStory/DeckSlide";
import {
  FONT,
  PayoffScene,
  caretOn,
  overshoot,
  settle,
  typeText,
} from "../ExportStory/shared";
import { FILES, FileCard, InvestorSlide } from "./pieces";

// Topic 04 — Shared knowledge base. Upload your real docs once,
// they flow into a shared core, and every deck after that is grounded
// in your actual numbers.

const GREEN = "#1EA95C";

const CORE = { x: 960, y: 600 };
const PROMPT = "Build our Q3 investor update";
const PROMPT_START = 96;
const GEN = 158; // deck starts generating
const CITE = 232; // citation chip pops

const CoreScene: React.FC = () => {
  const frame = useCurrentFrame();

  const enter = interpolate(frame, [0, 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: settle,
  });
  // Files drop into the core one by one.
  const drops = FILES.map((_, i) =>
    interpolate(frame, [16 + i * 22, 44 + i * 22], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.5, 0, 0.6, 1),
    }),
  );
  const coreLevel = drops.filter((d) => d >= 1).length;
  const corePulse = drops.reduce((acc, d) => {
    // brief pulse as each file lands
    const p = d >= 1 ? 0 : d > 0.85 ? (d - 0.85) / 0.15 : 0;
    return Math.max(acc, p);
  }, 0);

  const typed = typeText(PROMPT, frame, PROMPT_START, 0.7);
  const promptIn = interpolate(frame, [PROMPT_START - 10, PROMPT_START + 4], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: settle,
  });

  // Core hands off to the deck.
  const gen = interpolate(frame, [GEN, GEN + 24], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: settle,
  });
  const build = interpolate(frame, [GEN + 8, GEN + 56], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const arr = interpolate(frame, [GEN + 30, GEN + 62], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.quad),
  });
  const highlight = interpolate(frame, [CITE - 6, CITE + 6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const cite = interpolate(frame, [CITE, CITE + 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: overshoot,
  });
  const sceneOut = interpolate(frame, [292, 308], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.quad),
  });

  const glow = 0.25 + coreLevel * 0.2 + corePulse * 0.4;
  const coreR = 92 + coreLevel * 10;

  const slideW = 840;
  const slideH = slideW * (495 / 880);
  const slideY = interpolate(gen, [0, 1], [1160, 470 - slideH / 2 + 40]);

  return (
    <AbsoluteFill style={{ opacity: sceneOut, fontFamily: FONT }}>
      {/* Label */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 108,
          textAlign: "center",
          fontSize: 34,
          fontWeight: 700,
          letterSpacing: "-0.01em",
          color: INK,
          opacity: enter * (1 - promptIn),
        }}
      >
        Add your company knowledge — once
      </div>

      {/* Files falling into the core */}
      {FILES.map((f, i) => {
        const d = drops[i];
        if (d >= 1) {
          return null;
        }
        const startY = 240;
        const startX = 480 + i * 480;
        const x = interpolate(d, [0, 1], [startX, CORE.x]);
        const y = interpolate(d, [0, 1], [startY, CORE.y - 20]);
        return (
          <div
            key={f.name}
            style={{
              position: "absolute",
              left: x - 210,
              top: y,
              opacity: enter * interpolate(d, [0, 0.08, 0.55, 0.8], [0, 1, 1, 0]),
              scale: String(1 - d * 0.7),
            }}
          >
            <FileCard index={i} />
          </div>
        );
      })}

      {/* The shared knowledge core */}
      <div
        style={{
          position: "absolute",
          left: CORE.x - coreR,
          top: interpolate(gen, [0, 1], [CORE.y - coreR, 940 - coreR]),
          width: coreR * 2,
          height: coreR * 2,
          borderRadius: "50%",
          background: `radial-gradient(circle, rgba(35,131,226,${0.28 + corePulse * 0.25}) 0%, rgba(35,131,226,0.08) 70%)`,
          border: `3px solid rgba(35,131,226,${0.5 + corePulse * 0.5})`,
          boxShadow: `0 0 ${40 * glow}px rgba(35,131,226,${glow * 0.6})`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          opacity: enter * (1 - gen * 0.35),
          scale: String((1 + corePulse * 0.08) * (1 - gen * 0.45)),
        }}
      >
        <div
          style={{
            fontSize: 23,
            fontWeight: 700,
            color: ACCENT,
            textAlign: "center",
            lineHeight: 1.3,
          }}
        >
          Project
          <br />
          knowledge
        </div>
      </div>

      {/* Prompt bar */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 96,
          display: "flex",
          justifyContent: "center",
          opacity: promptIn,
          translate: `0px ${(1 - promptIn) * 24}px`,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            width: 860,
            background: "#ffffff",
            border: `1px solid ${BORDER}`,
            borderRadius: 18,
            padding: "24px 30px",
            boxShadow: "0 16px 44px rgba(15,15,15,0.10)",
            fontSize: 29,
            color: INK,
          }}
        >
          <svg width={26} height={26} viewBox="0 0 24 24">
            <path
              d="M12 2C12.8 8 16 11.2 22 12C16 12.8 12.8 16 12 22C11.2 16 8 12.8 2 12C8 11.2 11.2 8 12 2Z"
              fill={ACCENT}
            />
          </svg>
          <div>
            {typed}
            {typed.length > 0 && typed.length < PROMPT.length && (
              <span
                style={{
                  display: "inline-block",
                  width: 3,
                  height: 30,
                  background: INK,
                  marginLeft: 2,
                  verticalAlign: "middle",
                  opacity: caretOn(frame) ? 1 : 0,
                }}
              />
            )}
          </div>
        </div>
      </div>

      {/* The generated deck */}
      <div
        style={{
          position: "absolute",
          left: 960 - slideW / 2,
          top: slideY,
          opacity: gen,
          filter: "drop-shadow(0 18px 48px rgba(15,15,15,0.14))",
        }}
      >
        <InvestorSlide width={slideW} build={build} arr={arr} highlight={highlight} />
        {/* Citation: the number came from YOUR file */}
        <div
          style={{
            position: "absolute",
            left: 40,
            bottom: -34,
            display: "flex",
            alignItems: "center",
            gap: 12,
            background: "#ffffff",
            border: `2px solid ${GREEN}`,
            borderRadius: 999,
            padding: "10px 24px 10px 12px",
            boxShadow: "0 14px 38px rgba(15,15,15,0.16)",
            opacity: cite,
            scale: String(0.8 + cite * 0.2),
          }}
        >
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 9,
              background: GREEN,
              color: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 13,
              fontWeight: 700,
            }}
          >
            XLSX
          </div>
          <div style={{ fontSize: 22, fontWeight: 600, color: INK }}>
            $4.2M ARR · from Growth_Strategy_Revenue.xlsx
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const KnowledgeCore: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(1200px 700px at 50% 38%, #ffffff 0%, #f4f4f2 100%)",
      }}
    >
      <Sequence durationInFrames={310}>
        <CoreScene />
      </Sequence>
      <Sequence from={300}>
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
