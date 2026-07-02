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
  caretOn,
  overshoot,
  settle,
  typeText,
} from "../ExportStory/shared";
import { CollabSlide, LabeledCursor, PEOPLE } from "./pieces";

// Topic 05, variant — the invite moment. Type two emails, hit Invite,
// and watch the deck turn from a document into a room: avatars pop into
// the presence row and cursors come alive on the slide.

const GREEN = "#1EA95C";

const EMAILS = ["sarah@acme.com", "diego@acme.com"];
const TYPE1 = 24;
const CHIP1 = 62;
const TYPE2 = 70;
const CHIP2 = 108;
const INVITE = 122; // button click
const MODAL_OUT = 138; // modal hands off to the deck

const InviteScene: React.FC = () => {
  const frame = useCurrentFrame();

  const enter = interpolate(frame, [0, 16], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: settle,
  });
  const typed1 = typeText(EMAILS[0], frame, TYPE1, 0.5);
  const chip1 = interpolate(frame, [CHIP1, CHIP1 + 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: overshoot,
  });
  const typed2 = typeText(EMAILS[1], frame, TYPE2, 0.5);
  const chip2 = interpolate(frame, [CHIP2, CHIP2 + 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: overshoot,
  });
  const btnDip = interpolate(frame, [INVITE - 2, INVITE + 1, INVITE + 7], [1, 0.93, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const modalOut = interpolate(frame, [MODAL_OUT, MODAL_OUT + 16], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.quad),
  });

  // The deck behind, coming alive.
  const deckAlive = interpolate(frame, [MODAL_OUT + 8, MODAL_OUT + 26], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: settle,
  });
  const avatarPop = (i: number) =>
    interpolate(frame, [MODAL_OUT + 14 + i * 8, MODAL_OUT + 26 + i * 8], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: overshoot,
    });
  // Cursors sweep in and wander (deterministic little orbits).
  const cursorIn = (i: number) =>
    interpolate(frame, [MODAL_OUT + 30 + i * 10, MODAL_OUT + 48 + i * 10], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: settle,
    });
  const wander = (i: number, r: number) => ({
    dx: Math.sin(frame * 0.045 + i * 2.4) * r,
    dy: Math.cos(frame * 0.06 + i * 1.7) * r * 0.6,
  });
  const commentIn = interpolate(frame, [MODAL_OUT + 90, MODAL_OUT + 104], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: overshoot,
  });
  const sceneOut = interpolate(frame, [286, 302], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.quad),
  });

  const SLIDE_W = 1060;
  const SLIDE_X = 960 - SLIDE_W / 2;
  const SLIDE_Y = 300;

  const cursorBase = [
    { x: SLIDE_X + 260, y: SLIDE_Y + 150 },
    { x: SLIDE_X + 700, y: SLIDE_Y + 380 },
  ];

  return (
    <AbsoluteFill style={{ opacity: sceneOut, fontFamily: FONT }}>
      {/* The deck, waiting behind the modal */}
      <div
        style={{
          position: "absolute",
          left: SLIDE_X,
          top: SLIDE_Y,
          opacity: enter * (0.35 + deckAlive * 0.65),
          scale: String(0.97 + deckAlive * 0.03),
          filter: `drop-shadow(0 18px 48px rgba(15,15,15,${0.08 + deckAlive * 0.06})) ${deckAlive < 1 ? `blur(${(1 - deckAlive) * 5}px)` : ""}`,
        }}
      >
        <CollabSlide width={SLIDE_W} headline="Q3 Growth Review" imageP={1} chartBold={0} />
      </div>

      {/* Presence row above the deck */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 180,
          display: "flex",
          justifyContent: "center",
          opacity: deckAlive,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            background: "#ffffff",
            border: `1px solid ${BORDER}`,
            borderRadius: 999,
            padding: "12px 28px 12px 14px",
            boxShadow: "0 14px 38px rgba(15,15,15,0.10)",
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
                  opacity: i === 2 ? 1 : avatarPop(i),
                  scale: String(i === 2 ? 1 : avatarPop(i)),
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
              fontSize: 21,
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

      {/* Cursors arriving */}
      {[0, 1].map((i) => {
        const cin = cursorIn(i);
        if (cin === 0) {
          return null;
        }
        const w = wander(i, 60);
        const fromX = i === 0 ? -80 : 2000;
        const x = interpolate(cin, [0, 1], [fromX, cursorBase[i].x]) + w.dx * cin;
        const y = interpolate(cin, [0, 1], [i === 0 ? 300 : 700, cursorBase[i].y]) + w.dy * cin;
        return <LabeledCursor key={i} x={x} y={y} person={PEOPLE[i]} />;
      })}

      {/* First comment lands */}
      <div
        style={{
          position: "absolute",
          left: SLIDE_X + 640,
          top: SLIDE_Y + 440,
          background: "#ffffff",
          border: `1px solid ${BORDER}`,
          borderRadius: "16px 16px 16px 4px",
          padding: "13px 20px",
          boxShadow: "0 16px 44px rgba(15,15,15,0.16)",
          opacity: commentIn,
          scale: String(0.85 + commentIn * 0.15),
          display: "flex",
          alignItems: "center",
          gap: 12,
          fontSize: 21,
          color: INK,
        }}
      >
        <div
          style={{
            width: 38,
            height: 38,
            borderRadius: 19,
            background: PEOPLE[0].color,
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 15,
            fontWeight: 700,
            flex: "none",
          }}
        >
          S
        </div>
        Love this — shipping it 🚀
      </div>

      {/* Invite modal */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 0,
          bottom: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          opacity: enter * (1 - modalOut),
        }}
      >
        <div
          style={{
            width: 720,
            background: "#ffffff",
            border: `1px solid ${BORDER}`,
            borderRadius: 22,
            padding: 44,
            boxShadow: "0 30px 90px rgba(15,15,15,0.20)",
            scale: String((0.96 + enter * 0.04) * (1 - modalOut * 0.06)),
            translate: `0px ${modalOut * -30}px`,
          }}
        >
          <div style={{ fontSize: 32, fontWeight: 700, color: INK }}>
            Invite your team
          </div>
          <div style={{ fontSize: 20, color: MUTED, marginTop: 8 }}>
            Everyone edits the same deck, live.
          </div>
          {/* Email field with chips */}
          <div
            style={{
              marginTop: 28,
              minHeight: 72,
              border: `2px solid ${BORDER}`,
              borderRadius: 14,
              padding: "12px 16px",
              display: "flex",
              alignItems: "center",
              gap: 10,
              flexWrap: "wrap",
              fontSize: 22,
              color: INK,
            }}
          >
            {chip1 > 0 && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  background: "rgba(228,87,46,0.10)",
                  border: "1px solid rgba(228,87,46,0.35)",
                  borderRadius: 999,
                  padding: "6px 16px 6px 8px",
                  scale: String(chip1),
                }}
              >
                <div
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 14,
                    background: PEOPLE[0].color,
                    color: "#fff",
                    fontSize: 13,
                    fontWeight: 700,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  S
                </div>
                {EMAILS[0]}
              </div>
            )}
            {chip2 > 0 && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  background: "rgba(244,180,0,0.12)",
                  border: "1px solid rgba(244,180,0,0.4)",
                  borderRadius: 999,
                  padding: "6px 16px 6px 8px",
                  scale: String(chip2),
                }}
              >
                <div
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 14,
                    background: PEOPLE[1].color,
                    color: "#fff",
                    fontSize: 13,
                    fontWeight: 700,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  D
                </div>
                {EMAILS[1]}
              </div>
            )}
            {/* Active typing */}
            {chip1 === 0 && (
              <span>
                {typed1}
                {caretOn(frame) && frame >= TYPE1 && (
                  <span
                    style={{
                      display: "inline-block",
                      width: 3,
                      height: 26,
                      background: INK,
                      marginLeft: 2,
                      verticalAlign: "middle",
                    }}
                  />
                )}
              </span>
            )}
            {chip1 > 0 && chip2 === 0 && (
              <span>
                {typed2}
                {caretOn(frame) && frame >= TYPE2 && (
                  <span
                    style={{
                      display: "inline-block",
                      width: 3,
                      height: 26,
                      background: INK,
                      marginLeft: 2,
                      verticalAlign: "middle",
                    }}
                  />
                )}
              </span>
            )}
          </div>
          <div
            style={{
              marginTop: 26,
              display: "flex",
              justifyContent: "flex-end",
            }}
          >
            <div
              style={{
                background: ACCENT,
                color: "#fff",
                fontSize: 23,
                fontWeight: 600,
                padding: "14px 40px",
                borderRadius: 12,
                scale: String(btnDip),
                boxShadow: "0 10px 28px rgba(35,131,226,0.35)",
              }}
            >
              Invite
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const CollabInvite: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(1200px 700px at 50% 38%, #ffffff 0%, #f4f4f2 100%)",
      }}
    >
      <Sequence durationInFrames={304}>
        <InviteScene />
      </Sequence>
      <Sequence from={294}>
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
