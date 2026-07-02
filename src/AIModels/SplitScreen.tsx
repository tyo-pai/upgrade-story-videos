import React from "react";
import {
  AbsoluteFill,
  Easing,
  Sequence,
  interpolate,
  useCurrentFrame,
} from "remotion";
import { ACCENT, BORDER, DeckSlide, INK, MUTED } from "../ExportStory/DeckSlide";
import {
  FONT,
  PayoffScene,
  Sparkle,
  caretOn,
  overshoot,
  settle,
  typeText,
} from "../ExportStory/shared";
import { BasicSlide } from "./BasicSlide";

// Topic 02 — Advanced AI models. Same prompt, two brains.
// The side-by-side contrast is the whole sell.

const GREEN = "#1EA95C";
const YELLOW = "#F4B400";
const PROMPT = "Create a Q3 revenue update";

const SPLIT = 78; // when the two panels rise
const WINNER = 200; // when the advanced side takes over

const SplitScene: React.FC = () => {
  const frame = useCurrentFrame();

  const enter = interpolate(frame, [0, 16], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: settle,
  });
  const typed = typeText(PROMPT, frame, 14, 0.75);
  const typingDone = typed.length === PROMPT.length;

  // Prompt bar floats up and shrinks once the panels rise.
  const promptUp = interpolate(frame, [SPLIT - 8, SPLIT + 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: settle,
  });
  const panelsIn = interpolate(frame, [SPLIT, SPLIT + 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: settle,
  });
  const basicBuild = interpolate(frame, [SPLIT + 16, SPLIT + 70], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const richIn = interpolate(frame, [SPLIT + 20, SPLIT + 44], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: settle,
  });
  const richChart = interpolate(frame, [SPLIT + 40, SPLIT + 84], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: settle,
  });

  // The takeover: left fades, right scales up to center.
  const win = interpolate(frame, [WINNER, WINNER + 26], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: settle,
  });
  const sparkle = interpolate(frame, [WINNER + 22, WINNER + 34], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: overshoot,
  });
  const sceneOut = interpolate(frame, [276, 292], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.quad),
  });

  const slideW = 700;
  // Advanced panel: from right slot to center on win.
  const richCx = interpolate(win, [0, 1], [1420, 960]);
  const richCy = interpolate(win, [0, 1], [560, 540]);
  const richW = interpolate(win, [0, 1], [slideW, 880]);

  return (
    <AbsoluteFill style={{ opacity: sceneOut, fontFamily: FONT }}>
      {/* Prompt bar */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: interpolate(promptUp, [0, 1], [430, 96]),
          display: "flex",
          justifyContent: "center",
          opacity: enter,
          scale: String((0.97 + enter * 0.03) * (1 - promptUp * 0.25)),
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 18,
            width: 900,
            background: "#ffffff",
            border: `1px solid ${BORDER}`,
            borderRadius: 18,
            padding: "26px 32px",
            boxShadow: "0 18px 50px rgba(15,15,15,0.10)",
            fontSize: 30,
            color: INK,
          }}
        >
          <svg width={28} height={28} viewBox="0 0 24 24">
            <path
              d="M12 2C12.8 8 16 11.2 22 12C16 12.8 12.8 16 12 22C11.2 16 8 12.8 2 12C8 11.2 11.2 8 12 2Z"
              fill={ACCENT}
            />
          </svg>
          <div style={{ fontVariantNumeric: "tabular-nums" }}>
            {typed}
            {(!typingDone || caretOn(frame)) && promptUp < 0.5 && (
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

      {/* Standard model panel */}
      <div
        style={{
          position: "absolute",
          left: 500 - slideW / 2,
          top: 560 - (slideW * 495) / 880 / 2,
          opacity: panelsIn * (1 - win),
          translate: `0px ${(1 - panelsIn) * 40 + win * 30}px`,
          scale: String(0.96 + panelsIn * 0.04 - win * 0.06),
        }}
      >
        <div
          style={{
            marginBottom: 20,
            fontSize: 24,
            fontWeight: 600,
            color: MUTED,
            textAlign: "center",
          }}
        >
          Standard model
        </div>
        <div style={{ filter: "drop-shadow(0 14px 36px rgba(15,15,15,0.10))" }}>
          <BasicSlide width={slideW} progress={basicBuild} />
        </div>
      </div>

      {/* Advanced model panel — same prompt, different brain */}
      <div
        style={{
          position: "absolute",
          left: richCx - richW / 2,
          top: richCy - (richW * 495) / 880 / 2,
          opacity: Math.min(panelsIn, richIn),
          translate: `0px ${(1 - panelsIn) * 40}px`,
        }}
      >
        <div
          style={{
            marginBottom: 20,
            display: "flex",
            justifyContent: "center",
            opacity: 1 - win,
          }}
        >
          <div
            style={{
              fontSize: 24,
              fontWeight: 700,
              color: "#ffffff",
              background: ACCENT,
              padding: "6px 22px",
              borderRadius: 999,
            }}
          >
            Advanced model
          </div>
        </div>
        <div
          style={{
            filter: `drop-shadow(0 18px 48px rgba(35,131,226,${0.16 + win * 0.14}))`,
            scale: String(1 + 0.02 * Math.sin(sparkle * Math.PI)),
          }}
        >
          <DeckSlide width={richW} chartProgress={richChart} />
        </div>
        {/* Model upgraded spark */}
        <div style={{ position: "absolute", top: 26, right: -22 }}>
          <Sparkle pop={sparkle} size={56} />
        </div>
        <div
          style={{
            position: "absolute",
            top: 88,
            right: -14,
            background: "#ffffff",
            border: `1px solid ${BORDER}`,
            borderRadius: 999,
            padding: "8px 20px",
            fontSize: 21,
            fontWeight: 700,
            color: ACCENT,
            boxShadow: "0 10px 28px rgba(15,15,15,0.12)",
            opacity: sparkle,
            scale: String(sparkle),
          }}
        >
          Model upgraded
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const AIModelsSplit: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(1200px 700px at 50% 38%, #ffffff 0%, #f4f4f2 100%)",
      }}
    >
      <Sequence durationInFrames={294}>
        <SplitScene />
      </Sequence>
      <Sequence from={284}>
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
