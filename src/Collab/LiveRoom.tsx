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
  FONT,
  PayoffScene,
  TrafficLights,
  caretOn,
  overshoot,
  settle,
  typeText,
} from "../ExportStory/shared";
import { CollabSlide, ImageBlock, LabeledCursor, PEOPLE } from "./pieces";

// Topic 05 — Invite team members. No before/after: the magic IS the live
// simultaneity. One slide, three people acting on it at once, each action
// given ~1s to breathe so the eye can follow who did what.

const GREEN = "#1EA95C";

const APP = { x: 260, y: 130, w: 1400, h: 820 };
const SLIDE_W = 1000;
const SLIDE_X = APP.x + (APP.w - SLIDE_W) / 2;
const SLIDE_Y = APP.y + 72 + 42;

// Timeline: drag (30–95), retype (85–170), comment (150) → 👍 (195) → restyle (215)
const DRAG = { start: 30, end: 95 };
const RETYPE = { select: 85, clear: 112, typeStart: 118 };
const COMMENT = { in: 150, thumb: 195, restyle: 215 };
const NEW_HEADLINE = "Q3: Record Growth";

const RoomScene: React.FC = () => {
  const frame = useCurrentFrame();

  const enter = interpolate(frame, [0, 16], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: settle,
  });
  const sceneOut = interpolate(frame, [296, 312], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.quad),
  });

  // — Sarah drags the image in from the side panel —
  const drag = interpolate(frame, [DRAG.start, DRAG.end], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.45, 0, 0.25, 1),
  });
  const imgStart = { x: 1780, y: 880 };
  const imgTarget = { x: SLIDE_X + 620, y: SLIDE_Y + 200 };
  const dragX = interpolate(drag, [0, 1], [imgStart.x, imgTarget.x]);
  const dragY = interpolate(drag, [0, 1], [imgStart.y, imgTarget.y]);
  const dropped = frame >= DRAG.end;
  const imageP = interpolate(frame, [DRAG.end - 2, DRAG.end + 8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: settle,
  });

  // — You retype the headline —
  const selectP = interpolate(frame, [RETYPE.select, RETYPE.select + 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: settle,
  });
  const cleared = frame >= RETYPE.clear;
  const typedNew = typeText(NEW_HEADLINE, frame, RETYPE.typeStart, 0.55);
  const headline = cleared ? (
    <>
      {typedNew}
      {typedNew.length < NEW_HEADLINE.length && caretOn(frame) && (
        <span
          style={{
            display: "inline-block",
            width: 4,
            height: 42,
            background: ACCENT,
            marginLeft: 2,
            verticalAlign: "middle",
          }}
        />
      )}
    </>
  ) : (
    "Q3 Growth Review"
  );

  // — Diego comments on the chart, you react, the chart restyles —
  const commentIn = interpolate(frame, [COMMENT.in, COMMENT.in + 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: overshoot,
  });
  const thumbIn = interpolate(frame, [COMMENT.thumb, COMMENT.thumb + 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: overshoot,
  });
  const restyle = interpolate(frame, [COMMENT.restyle, COMMENT.restyle + 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: settle,
  });

  // — Cursors —
  const sarahX = dragX + 150;
  const sarahY = dragY + 90;
  const youTravel = interpolate(frame, [60, RETYPE.select], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: settle,
  });
  const youX = interpolate(youTravel, [0, 1], [700, SLIDE_X + 300]);
  const youY = interpolate(youTravel, [0, 1], [1000, SLIDE_Y + 70]);
  const diegoTravel = interpolate(frame, [110, COMMENT.in], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: settle,
  });
  const diegoX = interpolate(diegoTravel, [0, 1], [300, SLIDE_X + 250]);
  const diegoY = interpolate(diegoTravel, [0, 1], [200, SLIDE_Y + 420]);

  const presencePulse = (i: number) => 1 + 0.06 * Math.sin(frame * 0.18 + i * 2);

  return (
    <AbsoluteFill style={{ opacity: sceneOut * enter, fontFamily: FONT }}>
      {/* App window */}
      <div
        style={{
          position: "absolute",
          left: APP.x,
          top: APP.y,
          width: APP.w,
          height: APP.h,
          borderRadius: 18,
          background: "#ffffff",
          border: `1px solid ${BORDER}`,
          boxShadow: "0 24px 70px rgba(15,15,15,0.12)",
          translate: `0px ${(1 - enter) * 24}px`,
        }}
      >
        {/* Top bar with presence */}
        <div
          style={{
            height: 72,
            display: "flex",
            alignItems: "center",
            padding: "0 28px",
            borderBottom: "1px solid #f0f0ee",
            gap: 20,
          }}
        >
          <TrafficLights />
          <div style={{ fontSize: 20, color: MUTED }}>Q3 Growth Review</div>
          <div
            style={{
              marginLeft: "auto",
              display: "flex",
              alignItems: "center",
              gap: 16,
            }}
          >
            <div style={{ display: "flex" }}>
              {PEOPLE.map((p, i) => (
                <div
                  key={p.name}
                  style={{
                    width: 46,
                    height: 46,
                    borderRadius: 23,
                    background: p.color,
                    border: "3px solid #fff",
                    marginLeft: i === 0 ? 0 : -12,
                    color: "#fff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 18,
                    fontWeight: 700,
                    scale: String(presencePulse(i)),
                  }}
                >
                  {p.initial}
                </div>
              ))}
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 9,
                fontSize: 20,
                fontWeight: 600,
                color: INK,
              }}
            >
              <div
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: 6,
                  background: GREEN,
                  scale: String(1 + 0.25 * Math.sin(frame * 0.3)),
                }}
              />
              3 editing now
            </div>
          </div>
        </div>

        {/* The one slide everyone is in */}
        <div
          style={{
            position: "absolute",
            left: SLIDE_X - APP.x,
            top: SLIDE_Y - APP.y,
            filter: "drop-shadow(0 10px 30px rgba(15,15,15,0.08))",
          }}
        >
          <CollabSlide
            headline={headline}
            headlineHighlight={cleared ? 0 : selectP}
            imageP={imageP}
            imageGhost={!dropped && drag > 0.15}
            chartBold={restyle}
          />
        </div>
      </div>

      {/* Sarah's image mid-drag */}
      {!dropped && drag > 0 && (
        <div
          style={{
            position: "absolute",
            left: dragX,
            top: dragY,
            width: 300,
            height: 190,
            borderRadius: 14,
            overflow: "hidden",
            boxShadow: "0 20px 50px rgba(15,15,15,0.25)",
            rotate: `${(1 - drag) * 5}deg`,
            opacity: 0.95,
          }}
        >
          <ImageBlock />
        </div>
      )}

      {/* Diego's comment → 👍 → change */}
      <div
        style={{
          position: "absolute",
          left: SLIDE_X + 60,
          top: SLIDE_Y + 470,
          background: "#ffffff",
          border: `1px solid ${BORDER}`,
          borderRadius: "16px 16px 16px 4px",
          padding: "14px 22px",
          boxShadow: "0 16px 44px rgba(15,15,15,0.16)",
          opacity: commentIn,
          scale: String(0.85 + commentIn * 0.15),
          display: "flex",
          alignItems: "center",
          gap: 13,
        }}
      >
        <div
          style={{
            width: 40,
            height: 40,
            borderRadius: 20,
            background: PEOPLE[1].color,
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 16,
            fontWeight: 700,
            flex: "none",
          }}
        >
          D
        </div>
        <div style={{ fontSize: 22, color: INK }}>Can we make this bolder?</div>
        <div
          style={{
            fontSize: 24,
            background: "rgba(35,131,226,0.10)",
            border: `1px solid rgba(35,131,226,0.3)`,
            borderRadius: 999,
            padding: "4px 14px",
            opacity: thumbIn,
            scale: String(thumbIn),
          }}
        >
          👍
        </div>
      </div>

      {/* Cursors — everyone at once */}
      <LabeledCursor x={sarahX} y={sarahY} person={PEOPLE[0]} opacity={enter} />
      <LabeledCursor x={diegoX} y={diegoY} person={PEOPLE[1]} opacity={diegoTravel > 0 ? 1 : 0.85} />
      <LabeledCursor x={youX} y={youY} person={PEOPLE[2]} opacity={1} />
    </AbsoluteFill>
  );
};

export const CollabLiveRoom: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(1200px 700px at 50% 38%, #ffffff 0%, #f4f4f2 100%)",
      }}
    >
      <Sequence durationInFrames={314}>
        <RoomScene />
      </Sequence>
      <Sequence from={304}>
        <PayoffScene
          lines={["Everyone in the same deck,", "at the same time."]}
          chips={[
            { label: "Live cursors", color: "#E4572E" },
            { label: "Comments & reactions", color: "#F4B400" },
            { label: "Instant changes", color: ACCENT },
          ]}
        />
      </Sequence>
    </AbsoluteFill>
  );
};
