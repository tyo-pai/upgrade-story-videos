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
  FONT,
  PayoffScene,
  Sparkle,
  caretOn,
  overshoot,
  settle,
  typeText,
} from "../ExportStory/shared";
import { ACME, AcmeLogo, BrandSlide } from "./BrandSlide";

// Topic 07 — Brand Kit. Paste a URL, watch a whole brand identity
// assemble itself — colors, font, logo, voice — then see a plain deck
// wear it, right down to how it sounds.

const GREEN = "#1EA95C";

const URL = "acme.com";
const TYPE_START = 18;
const BUILD = 62; // kit starts assembling
const RESKIN = 168; // deck rises and reskins
const SWATCHES = [ACME.primary, ACME.navy, ACME.teal, "#d8894f", ACME.cream];

const UrlScene: React.FC = () => {
  const frame = useCurrentFrame();

  const enter = interpolate(frame, [0, 16], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: settle,
  });
  const typed = typeText(URL, frame, TYPE_START, 0.4);
  const btnDip = interpolate(frame, [BUILD - 8, BUILD - 5, BUILD + 1], [1, 0.93, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const burst = interpolate(frame, [BUILD, BUILD + 12], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: overshoot,
  });

  // Kit pieces fly in staggered.
  const swatchIn = (i: number) =>
    interpolate(frame, [BUILD + 8 + i * 5, BUILD + 20 + i * 5], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: overshoot,
    });
  const cardIn = (i: number) =>
    interpolate(frame, [BUILD + 40 + i * 10, BUILD + 56 + i * 10], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: overshoot,
    });

  // Deck rises; kit rows compress to the top.
  const reskin = interpolate(frame, [RESKIN, RESKIN + 22], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: settle,
  });
  const bgP = interpolate(frame, [RESKIN + 18, RESKIN + 34], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const titleP = interpolate(frame, [RESKIN + 26, RESKIN + 42], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const barsP = interpolate(frame, [RESKIN + 34, RESKIN + 52], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const logoP = interpolate(frame, [RESKIN + 46, RESKIN + 58], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: overshoot,
  });
  const voiceStart = RESKIN + 66;
  const voiceTyped = typeText("Acme keeps climbing.", frame, voiceStart, 0.5);
  const voiceChars = frame >= voiceStart ? voiceTyped.length : -1;
  const sceneOut = interpolate(frame, [312, 328], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.quad),
  });

  const inputY = interpolate(reskin, [0, 1], [150, 66]);
  const kitY = interpolate(reskin, [0, 1], [340, 176]);
  const kitScale = 1 - reskin * 0.22;

  return (
    <AbsoluteFill style={{ opacity: sceneOut, fontFamily: FONT }}>
      {/* URL input */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: inputY,
          display: "flex",
          justifyContent: "center",
          gap: 20,
          opacity: enter * (1 - reskin * 0.5),
          scale: String(1 - reskin * 0.15),
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            width: 620,
            background: "#ffffff",
            border: `2px solid ${typed.length > 0 ? ACME.primary : BORDER}`,
            borderRadius: 16,
            padding: "20px 28px",
            fontSize: 29,
            color: INK,
            boxShadow: "0 16px 44px rgba(15,15,15,0.10)",
          }}
        >
          <svg width={26} height={26} viewBox="0 0 24 24">
            <circle cx={12} cy={12} r={9} stroke={MUTED} strokeWidth={2} fill="none" />
            <path
              d="M3.5 12h17M12 3.5c2.6 2.5 2.6 14.5 0 17M12 3.5c-2.6 2.5-2.6 14.5 0 17"
              stroke={MUTED}
              strokeWidth={1.6}
              fill="none"
            />
          </svg>
          <div>
            {typed.length === 0 && (
              <span style={{ color: MUTED }}>Your company URL…</span>
            )}
            {typed}
            {typed.length > 0 && typed.length < URL.length && caretOn(frame) && (
              <span
                style={{
                  display: "inline-block",
                  width: 3,
                  height: 30,
                  background: INK,
                  marginLeft: 2,
                  verticalAlign: "middle",
                }}
              />
            )}
          </div>
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            background: ACME.primary,
            color: "#fff",
            fontSize: 24,
            fontWeight: 600,
            padding: "0 34px",
            borderRadius: 16,
            scale: String(btnDip),
            boxShadow: "0 12px 32px rgba(228,87,46,0.35)",
          }}
        >
          Build brand kit
        </div>
      </div>

      {/* The kit assembling */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: kitY,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 34,
          scale: String(kitScale),
        }}
      >
        {/* Swatches */}
        <div style={{ display: "flex", gap: 22 }}>
          {SWATCHES.map((c, i) => {
            const p = swatchIn(i);
            return (
              <div
                key={c}
                style={{
                  width: 74,
                  height: 74,
                  borderRadius: 37,
                  background: c,
                  border: `1px solid ${BORDER}`,
                  boxShadow: "0 12px 30px rgba(15,15,15,0.14)",
                  opacity: p,
                  scale: String(p),
                  translate: `0px ${(1 - p) * 30}px`,
                }}
              />
            );
          })}
        </div>
        {/* Logo / font / voice cards */}
        <div style={{ display: "flex", gap: 26 }}>
          {[
            {
              key: "logo",
              content: <AcmeLogo size={40} />,
            },
            {
              key: "font",
              content: (
                <div>
                  <div style={{ fontSize: 34, fontWeight: 800, color: ACME.navy, letterSpacing: "-0.02em" }}>
                    Aa
                  </div>
                  <div style={{ fontSize: 17, color: MUTED, marginTop: 2 }}>
                    Font · Grotesk Bold
                  </div>
                </div>
              ),
            },
            {
              key: "voice",
              content: (
                <div>
                  <div style={{ fontSize: 24, fontWeight: 700, color: ACME.primary }}>
                    “Confident, punchy”
                  </div>
                  <div style={{ fontSize: 17, color: MUTED, marginTop: 2 }}>
                    Voice & tone
                  </div>
                </div>
              ),
            },
          ].map((card, i) => {
            const p = cardIn(i);
            return (
              <div
                key={card.key}
                style={{
                  minWidth: 250,
                  background: "#ffffff",
                  border: `1px solid ${BORDER}`,
                  borderRadius: 18,
                  padding: "22px 30px",
                  boxShadow: "0 14px 38px rgba(15,15,15,0.12)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  opacity: p,
                  scale: String(0.8 + p * 0.2),
                  translate: `0px ${(1 - p) * 24}px`,
                }}
              >
                {card.content}
              </div>
            );
          })}
        </div>
      </div>

      {/* Burst spark at the input on click */}
      <div style={{ position: "absolute", left: 960 - 30, top: 210 }}>
        <Sparkle pop={burst > 0 && burst < 1 ? burst : 0} size={60} color={ACME.primary} />
      </div>

      {/* The plain deck rises and puts the brand on */}
      <div
        style={{
          position: "absolute",
          left: 960 - 410,
          top: interpolate(reskin, [0, 1], [1140, 420]),
          opacity: reskin > 0 ? 1 : 0,
          filter: "drop-shadow(0 20px 52px rgba(15,15,15,0.16))",
        }}
      >
        <BrandSlide
          width={820}
          bgP={bgP}
          titleP={titleP}
          barsP={barsP}
          logoP={logoP}
          voiceChars={voiceChars}
          caret={voiceChars >= 0 && voiceChars < 20 && caretOn(frame)}
        />
        {/* Voice rewrite chip */}
        <div
          style={{
            position: "absolute",
            left: 34,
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
          Rewritten in your brand voice
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const BrandKitUrl: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(1200px 700px at 50% 38%, #ffffff 0%, #f4f4f2 100%)",
      }}
    >
      <Sequence durationInFrames={330}>
        <UrlScene />
      </Sequence>
      <Sequence from={320}>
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
