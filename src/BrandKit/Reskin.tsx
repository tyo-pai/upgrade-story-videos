import React from "react";
import {
  AbsoluteFill,
  Easing,
  Sequence,
  interpolate,
  useCurrentFrame,
} from "remotion";
import { BORDER, INK, MUTED } from "../ExportStory/DeckSlide";
import {
  CheckBadge,
  FONT,
  PayoffScene,
  caretOn,
  overshoot,
  settle,
  typeText,
} from "../ExportStory/shared";
import { ACME, AcmeLogo, BrandSlide } from "./BrandSlide";

// Topic 07, variant — the reskin, isolated. A plain deck sits center;
// the brand kit chip fires swatches, font and logo at it; each impact
// repaints an element. Then the copy rewrites itself in the brand voice.

const GREEN = "#1EA95C";

const SLIDE_W = 880;
const SLIDE_H = SLIDE_W * (495 / 880);
const SLIDE_X = 960 - SLIDE_W / 2;
const SLIDE_Y = 330;

const KIT = { x: 960, y: 150 };
const APPLY = 56;

// Each projectile: where it lands on the slide, what it repaints.
const SHOTS = [
  { color: ACME.cream, tx: SLIDE_X + 720, ty: SLIDE_Y + 90, delay: 0, key: "bg" },
  { color: ACME.navy, tx: SLIDE_X + 200, ty: SLIDE_Y + 100, delay: 10, key: "title" },
  { color: ACME.primary, tx: SLIDE_X + 640, ty: SLIDE_Y + 330, delay: 20, key: "bars" },
  { color: ACME.teal, tx: SLIDE_X + 780, ty: SLIDE_Y + 60, delay: 30, key: "logo" },
];
const SHOT_DUR = 20;

const ReskinScene: React.FC = () => {
  const frame = useCurrentFrame();

  const enter = interpolate(frame, [0, 16], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: settle,
  });
  const chipIn = interpolate(frame, [14, 28], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: overshoot,
  });
  const chipDip = interpolate(frame, [APPLY - 2, APPLY + 1, APPLY + 7], [1, 0.92, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const shotP = (i: number) =>
    interpolate(frame, [APPLY + SHOTS[i].delay, APPLY + SHOTS[i].delay + SHOT_DUR], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.5, 0, 0.8, 1),
    });
  const landed = (i: number) =>
    interpolate(
      frame,
      [APPLY + SHOTS[i].delay + SHOT_DUR - 2, APPLY + SHOTS[i].delay + SHOT_DUR + 12],
      [0, 1],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: settle },
    );

  const voiceStart = APPLY + 78;
  const voiceTyped = typeText("Acme keeps climbing.", frame, voiceStart, 0.5);
  const voiceChars = frame >= voiceStart ? voiceTyped.length : -1;
  const voiceDone = voiceChars >= 20;

  const checkPop = interpolate(frame, [voiceStart + 56, voiceStart + 68], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: overshoot,
  });
  const checkDraw = interpolate(frame, [voiceStart + 62, voiceStart + 76], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: settle,
  });
  const sceneOut = interpolate(frame, [252, 268], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.quad),
  });

  return (
    <AbsoluteFill style={{ opacity: sceneOut, fontFamily: FONT }}>
      {/* Brand kit chip */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: KIT.y - 36,
          display: "flex",
          justifyContent: "center",
          opacity: chipIn,
          scale: String(chipIn * chipDip),
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 18,
            background: "#ffffff",
            border: `1px solid ${BORDER}`,
            borderRadius: 999,
            padding: "16px 34px 16px 22px",
            boxShadow: "0 16px 44px rgba(15,15,15,0.12)",
          }}
        >
          <AcmeLogo size={32} />
          <div style={{ fontSize: 25, fontWeight: 600, color: INK }}>Brand kit</div>
          <div style={{ display: "flex", gap: 8 }}>
            {[ACME.primary, ACME.navy, ACME.teal].map((c) => (
              <div
                key={c}
                style={{ width: 22, height: 22, borderRadius: 11, background: c }}
              />
            ))}
          </div>
          <div
            style={{
              background: ACME.primary,
              color: "#fff",
              fontSize: 21,
              fontWeight: 700,
              padding: "8px 22px",
              borderRadius: 999,
            }}
          >
            Apply
          </div>
        </div>
      </div>

      {/* Projectiles: swatches flying onto the slide */}
      {SHOTS.map((shot, i) => {
        const p = shotP(i);
        if (p <= 0 || p >= 1) {
          return null;
        }
        const x = interpolate(p, [0, 1], [KIT.x, shot.tx]);
        const y =
          interpolate(p, [0, 1], [KIT.y, shot.ty]) - Math.sin(p * Math.PI) * 90;
        return (
          <div
            key={shot.key}
            style={{
              position: "absolute",
              left: x - 17,
              top: y - 17,
              width: 34,
              height: 34,
              borderRadius: 17,
              background: shot.color,
              border: "3px solid #ffffff",
              boxShadow: "0 8px 22px rgba(15,15,15,0.25)",
              zIndex: 20,
            }}
          />
        );
      })}
      {/* Impact rings */}
      {SHOTS.map((shot, i) => {
        const l = landed(i);
        if (l <= 0 || l >= 1) {
          return null;
        }
        return (
          <div
            key={shot.key}
            style={{
              position: "absolute",
              left: shot.tx - 40,
              top: shot.ty - 40,
              width: 80,
              height: 80,
              borderRadius: "50%",
              border: `3px solid ${shot.color}`,
              opacity: 1 - l,
              scale: String(0.4 + l),
              zIndex: 20,
            }}
          />
        );
      })}

      {/* The slide, repainting element by element */}
      <div
        style={{
          position: "absolute",
          left: SLIDE_X,
          top: SLIDE_Y,
          opacity: enter,
          scale: String(0.97 + enter * 0.03),
          filter: "drop-shadow(0 18px 48px rgba(15,15,15,0.13))",
        }}
      >
        <BrandSlide
          width={SLIDE_W}
          bgP={landed(0)}
          titleP={landed(1)}
          barsP={landed(2)}
          logoP={landed(3)}
          voiceChars={voiceChars}
          caret={voiceChars >= 0 && !voiceDone && caretOn(frame)}
        />
        {/* Voice chip + final check */}
        <div
          style={{
            position: "absolute",
            left: 36,
            bottom: -30,
            background: "#ffffff",
            border: `2px solid ${ACME.primary}`,
            borderRadius: 999,
            padding: "9px 24px",
            fontSize: 21,
            fontWeight: 700,
            color: ACME.primary,
            boxShadow: "0 14px 36px rgba(15,15,15,0.14)",
            opacity: interpolate(frame, [voiceStart, voiceStart + 10], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        >
          Sounds like Acme — not like AI
        </div>
        <div style={{ position: "absolute", top: -22, right: -22 }}>
          <CheckBadge pop={checkPop} draw={checkDraw} size={58} />
        </div>
        <div
          style={{
            position: "absolute",
            top: -14,
            right: 48,
            background: GREEN,
            color: "#fff",
            fontSize: 20,
            fontWeight: 700,
            padding: "7px 18px",
            borderRadius: 999,
            opacity: checkPop,
            scale: String(checkPop),
          }}
        >
          On-brand
        </div>
      </div>

      {/* Caption */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: SLIDE_Y + SLIDE_H + 64,
          textAlign: "center",
          fontSize: 25,
          color: MUTED,
          opacity: enter * (1 - checkPop),
        }}
      >
        One click. Colors, fonts, logo — and voice.
      </div>
    </AbsoluteFill>
  );
};

export const BrandKitReskin: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(1200px 700px at 50% 38%, #ffffff 0%, #f4f4f2 100%)",
      }}
    >
      <Sequence durationInFrames={270}>
        <ReskinScene />
      </Sequence>
      <Sequence from={260}>
        <PayoffScene
          lines={["Paste your URL.", "Instantly on-brand."]}
          chips={[
            { label: "Colors & fonts", color: ACME.primary },
            { label: "Logo", color: ACME.navy },
            { label: "Voice", color: GREEN },
          ]}
        />
      </Sequence>
    </AbsoluteFill>
  );
};
