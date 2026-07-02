import React from "react";
import {
  AbsoluteFill,
  Easing,
  Sequence,
  interpolate,
  useCurrentFrame,
} from "remotion";
import { BORDER, DeckSlide, FORMATS, INK, MUTED, SLIDE_H, SLIDE_W } from "./DeckSlide";
import { CheckBadge, FONT, PayoffScene, overshoot, settle } from "./shared";

// Variant: the slide shrinks into a file card, which deals out into
// three named documents — one per format — each stamped with a check.

const CARD_W = 380;
const CARD_PAD = 28;
const THUMB_W = CARD_W - CARD_PAD * 2; // 324
const THUMB_H = THUMB_W * (SLIDE_H / SLIDE_W); // ~182
const META_H = 74; // marginTop 18 + row 56
const CARD_H = CARD_PAD * 2 + THUMB_H + META_H; // ~312

const ROW_Y = 520; // card center y
const CENTERS = [460, 960, 1460];

const FILES = [
  { name: "Q3-Growth-Review.pptx", sub: "PowerPoint" },
  { name: "Q3-Growth-Review.pdf", sub: "PDF document" },
  { name: "Q3 Growth Review", sub: "Google Slides" },
];

const SHRINK_START = 30;
const SHRINK_END = 58;
const DEAL_START = 66;

const DocCard: React.FC<{
  index: number;
  checkPop: number;
  checkDraw: number;
  showThumb: boolean;
}> = ({ index, checkPop, checkDraw, showThumb }) => (
  <div
    style={{
      width: CARD_W,
      height: CARD_H,
      borderRadius: 16,
      background: "#ffffff",
      border: `1px solid ${BORDER}`,
      padding: CARD_PAD,
      position: "relative",
      fontFamily: FONT,
    }}
  >
    <div style={{ opacity: showThumb ? 1 : 0 }}>
      <DeckSlide width={THUMB_W} />
    </div>
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        marginTop: 18,
        height: 56,
      }}
    >
      <div
        style={{
          background: FORMATS[index].color,
          color: "#fff",
          fontSize: 17,
          fontWeight: 700,
          letterSpacing: "0.03em",
          padding: "7px 13px",
          borderRadius: 8,
          whiteSpace: "nowrap",
        }}
      >
        {FORMATS[index].label}
      </div>
      <div style={{ minWidth: 0 }}>
        <div
          style={{
            fontSize: 19,
            fontWeight: 600,
            color: INK,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {FILES[index].name}
        </div>
        <div style={{ fontSize: 15, color: MUTED, marginTop: 2 }}>
          {FILES[index].sub}
        </div>
      </div>
    </div>
    <div style={{ position: "absolute", top: -18, right: -18 }}>
      <CheckBadge pop={checkPop} draw={checkDraw} size={52} />
    </div>
  </div>
);

const DocsScene: React.FC = () => {
  const frame = useCurrentFrame();

  const enter = interpolate(frame, [0, 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: settle,
  });
  const chartProgress = interpolate(frame, [6, 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: settle,
  });

  // The full-size slide shrinks into the center card's thumbnail slot.
  const shrink = interpolate(frame, [SHRINK_START, SHRINK_END], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: settle,
  });
  const slideW = interpolate(shrink, [0, 1], [SLIDE_W, THUMB_W]);
  const slideH = slideW * (SLIDE_H / SLIDE_W);
  const thumbCx = CENTERS[1];
  const thumbCy = ROW_Y - CARD_H / 2 + CARD_PAD + THUMB_H / 2;
  const slideCx = interpolate(shrink, [0, 1], [960, thumbCx]);
  const slideCy = interpolate(shrink, [0, 1], [500, thumbCy]);

  const cardFrameIn = interpolate(frame, [SHRINK_END - 10, SHRINK_END + 6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: settle,
  });
  const swapped = frame >= SHRINK_END + 6;

  const sceneOut = interpolate(frame, [196, 212], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.quad),
  });

  return (
    <AbsoluteFill style={{ opacity: sceneOut, fontFamily: FONT }}>
      {/* The three document cards */}
      {CENTERS.map((cx, i) => {
        const isCenter = i === 1;
        const dealP = interpolate(
          frame,
          [DEAL_START + (isCenter ? 0 : i === 0 ? 4 : 10), DEAL_START + 40 + (isCenter ? 0 : 6)],
          [0, 1],
          {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: overshoot,
          },
        );
        if (!isCenter && dealP === 0) {
          return null;
        }
        const x = isCenter ? cx : interpolate(dealP, [0, 1], [CENTERS[1], cx]);
        const rot = isCenter ? 0 : interpolate(dealP, [0, 1], [0, i === 0 ? -3 : 3]);
        const checkPop = interpolate(frame, [126 + i * 9, 138 + i * 9], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: overshoot,
        });
        const checkDraw = interpolate(frame, [130 + i * 9, 144 + i * 9], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: settle,
        });
        return (
          <div
            key={FORMATS[i].label}
            style={{
              position: "absolute",
              left: x - CARD_W / 2,
              top: ROW_Y - CARD_H / 2,
              rotate: `${rot}deg`,
              opacity: isCenter ? cardFrameIn : 1,
              filter: "drop-shadow(0 16px 40px rgba(15,15,15,0.14))",
              zIndex: isCenter ? 2 : 1,
            }}
          >
            <DocCard
              index={i}
              checkPop={checkPop}
              checkDraw={checkDraw}
              showThumb={!isCenter || swapped}
            />
          </div>
        );
      })}

      {/* Free-flying slide until it docks into the center card */}
      {!swapped && (
        <div
          style={{
            position: "absolute",
            left: slideCx - slideW / 2,
            top: slideCy - slideH / 2,
            opacity: enter,
            scale: String(0.96 + enter * 0.04),
            filter: "drop-shadow(0 14px 36px rgba(15,15,15,0.13))",
            zIndex: 3,
          }}
        >
          <DeckSlide width={slideW} chartProgress={chartProgress} />
        </div>
      )}
    </AbsoluteFill>
  );
};

export const ExportDocs: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(1200px 700px at 50% 38%, #ffffff 0%, #f4f4f2 100%)",
      }}
    >
      <Sequence durationInFrames={214}>
        <DocsScene />
      </Sequence>
      <Sequence from={206}>
        <PayoffScene />
      </Sequence>
    </AbsoluteFill>
  );
};
