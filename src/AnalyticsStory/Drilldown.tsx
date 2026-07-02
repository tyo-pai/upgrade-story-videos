import React from "react";
import {
  AbsoluteFill,
  Easing,
  Sequence,
  interpolate,
  useCurrentFrame,
} from "remotion";
import {
  ACCENT,
  BORDER,
  DeckSlide,
  INK,
  MUTED,
} from "../ExportStory/DeckSlide";
import { FONT, PayoffScene, overshoot, settle } from "../ExportStory/shared";

// Analytics v2 — the drill-down. Three questions, each more specific:
// how many viewed → who, for how long → which slides held them.
// Maya: 5:30 total, and 2:35 of it on Pricing. That's the follow-up email.

const GREEN = "#1EA95C";
const YELLOW = "#F4B400";

const fmt = (sec: number) =>
  `${Math.floor(sec / 60)}:${String(Math.round(sec) % 60).padStart(2, "0")}`;

// ————— Beat A: share the link, pings come back —————

const RECIPIENTS = [
  { name: "Philip", initial: "P", color: ACCENT, ping: "Opened", live: false },
  { name: "Maya", initial: "M", color: INK, ping: "Viewing now", live: true },
  { name: "Sam", initial: "S", color: "#9b9a97", ping: "Opened", live: false },
];

const SLIDE_CENTER = { x: 480, y: 470 };
const AVATAR_X = 1450;
const AVATAR_YS = [270, 540, 810];
const CLICK = 30;
const FLY_START = 36;
const FLY_DUR = 30;

const ShareScene: React.FC = () => {
  const frame = useCurrentFrame();

  const enter = interpolate(frame, [0, 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: settle,
  });
  const btnDip = interpolate(frame, [CLICK - 2, CLICK + 1, CLICK + 7], [1, 0.93, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const ripple = interpolate(frame, [CLICK, CLICK + 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.quad),
  });
  const copied = interpolate(frame, [CLICK + 6, CLICK + 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const sceneOut = interpolate(frame, [102, 118], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.quad),
  });

  const slideW = 700;
  const slideH = slideW * (495 / 880);

  return (
    <AbsoluteFill style={{ opacity: sceneOut, fontFamily: FONT }}>
      <div
        style={{
          position: "absolute",
          left: SLIDE_CENTER.x - slideW / 2,
          top: SLIDE_CENTER.y - slideH / 2,
          opacity: enter,
          scale: String(0.96 + enter * 0.04),
          filter: "drop-shadow(0 18px 44px rgba(15,15,15,0.14))",
        }}
      >
        <DeckSlide
          width={slideW}
          chartProgress={interpolate(frame, [4, 26], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: settle,
          })}
        />
      </div>

      {/* Share link button — swaps to "Link copied" on click */}
      <div
        style={{
          position: "absolute",
          left: SLIDE_CENTER.x - 120,
          top: SLIDE_CENTER.y + slideH / 2 + 44,
          width: 240,
          height: 60,
          borderRadius: 14,
          background: copied > 0.5 ? GREEN : ACCENT,
          color: "#fff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 11,
          fontSize: 25,
          fontWeight: 600,
          opacity: enter,
          scale: String(btnDip),
          boxShadow: `0 10px 28px ${copied > 0.5 ? "rgba(30,169,92,0.35)" : "rgba(35,131,226,0.35)"}`,
        }}
      >
        {copied > 0.5 ? (
          <>
            <svg width={20} height={20} viewBox="0 0 24 24">
              <path
                d="M5 12.5L10 17.5L19 7.5"
                stroke="#fff"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
            </svg>
            Link copied
          </>
        ) : (
          <>
            <svg width={20} height={20} viewBox="0 0 24 24">
              <path
                d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"
                stroke="#fff"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
            </svg>
            Share link
          </>
        )}
      </div>
      {ripple > 0 && ripple < 1 && (
        <div
          style={{
            position: "absolute",
            left: SLIDE_CENTER.x - 60,
            top: SLIDE_CENTER.y + slideH / 2 + 14,
            width: 120,
            height: 120,
            borderRadius: "50%",
            border: `3px solid ${ACCENT}`,
            opacity: 1 - ripple,
            scale: String(0.4 + ripple * 0.9),
          }}
        />
      )}

      {/* Recipients + pings */}
      {RECIPIENTS.map((r, i) => {
        const avatarIn = interpolate(frame, [6 + i * 4, 20 + i * 4], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: settle,
        });
        const flyStart = FLY_START + i * 6;
        const arriveP = interpolate(
          frame,
          [flyStart + FLY_DUR - 4, flyStart + FLY_DUR + 10],
          [0, 1],
          {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.out(Easing.quad),
          },
        );
        const avatarPop = interpolate(
          frame,
          [flyStart + FLY_DUR - 4, flyStart + FLY_DUR, flyStart + FLY_DUR + 7],
          [1, 1.14, 1],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
        );
        const pingIn = interpolate(frame, [70 + i * 9, 82 + i * 9], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: overshoot,
        });
        const livePulse = r.live ? 1 + Math.sin(frame * 0.32) * 0.3 : 1;
        return (
          <React.Fragment key={r.name}>
            <div
              style={{
                position: "absolute",
                left: AVATAR_X - 48,
                top: AVATAR_YS[i] - 48,
                opacity: avatarIn,
                translate: `${(1 - avatarIn) * 30}px 0px`,
                scale: String(avatarPop),
              }}
            >
              <div
                style={{
                  width: 96,
                  height: 96,
                  borderRadius: 48,
                  background: r.color,
                  color: "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 38,
                  fontWeight: 700,
                }}
              >
                {r.initial}
              </div>
              <div
                style={{
                  textAlign: "center",
                  marginTop: 12,
                  fontSize: 23,
                  color: MUTED,
                  fontWeight: 500,
                }}
              >
                {r.name}
              </div>
            </div>
            {arriveP > 0 && arriveP < 1 && (
              <div
                style={{
                  position: "absolute",
                  left: AVATAR_X - 70,
                  top: AVATAR_YS[i] - 70,
                  width: 140,
                  height: 140,
                  borderRadius: "50%",
                  border: `3px solid ${r.color}`,
                  opacity: 1 - arriveP,
                  scale: String(0.7 + arriveP * 0.7),
                }}
              />
            )}
            <div
              style={{
                position: "absolute",
                left: AVATAR_X - 48 - 24 - 250,
                top: AVATAR_YS[i] - 27,
                width: 250,
                display: "flex",
                justifyContent: "flex-end",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 11,
                  background: "#ffffff",
                  border: `1px solid ${BORDER}`,
                  borderRadius: 999,
                  padding: "12px 24px",
                  fontSize: 24,
                  fontWeight: 600,
                  color: INK,
                  boxShadow: "0 10px 30px rgba(15,15,15,0.10)",
                  opacity: pingIn,
                  scale: String(0.8 + pingIn * 0.2),
                  translate: `${(1 - pingIn) * 24}px 0px`,
                }}
              >
                <div
                  style={{
                    width: 13,
                    height: 13,
                    borderRadius: 7,
                    background: r.live ? GREEN : ACCENT,
                    scale: String(livePulse),
                  }}
                />
                {r.ping}
              </div>
            </div>
          </React.Fragment>
        );
      })}

      {/* Mini decks in flight */}
      {RECIPIENTS.map((r, i) => {
        const flyStart = FLY_START + i * 6;
        const p = interpolate(frame, [flyStart, flyStart + FLY_DUR], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.bezier(0.4, 0, 0.3, 1),
        });
        if (p === 0 || p >= 1) {
          return null;
        }
        const x = interpolate(p, [0, 1], [SLIDE_CENTER.x, AVATAR_X]);
        const y =
          interpolate(p, [0, 1], [SLIDE_CENTER.y, AVATAR_YS[i]]) -
          Math.sin(p * Math.PI) * 70;
        const w = interpolate(p, [0, 1], [240, 70]);
        return (
          <div
            key={r.name}
            style={{
              position: "absolute",
              left: x - w / 2,
              top: y - (w * (495 / 880)) / 2,
              opacity: interpolate(p, [0, 0.1, 0.88, 1], [0, 1, 1, 0]),
              rotate: `${p * 8}deg`,
              filter: "drop-shadow(0 10px 24px rgba(15,15,15,0.16))",
            }}
          >
            <DeckSlide width={w} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ————— Beat B: viewer list → Maya expands → per-slide bars —————

const PANEL = { x: 380, y: 140, w: 1160, h: 800 };
const PAD = 48;
const ROW_W = PANEL.w - PAD * 2; // 1064
const LIST_TOP = 162; // panel-local
const E = 64; // frame the expansion starts

const VIEWERS = [
  { name: "Maya", initial: "M", color: INK, total: 330 },
  { name: "Philip", initial: "P", color: ACCENT, total: 72 },
  { name: "Sam", initial: "S", color: "#9b9a97", total: 45 },
];

// Maya's per-slide time — sums to exactly 5:30.
const SLIDES = [
  { name: "Intro", secs: 20, kind: "title" },
  { name: "Product", secs: 70, kind: "content" },
  { name: "Pricing", secs: 155, kind: "pricing" },
  { name: "Team", secs: 40, kind: "grid" },
  { name: "Next steps", secs: 45, kind: "list" },
] as const;
const MAX_SECS = 155;
const PRICING = 2;

const MiniThumb: React.FC<{ kind: string }> = ({ kind }) => {
  const bar = (w: number, dark = false) => (
    <div
      style={{
        width: `${w}%`,
        height: 6,
        borderRadius: 3,
        background: dark ? "#c9c8c4" : "#e9e9e7",
      }}
    />
  );
  return (
    <div
      style={{
        width: 92,
        height: 52,
        borderRadius: 6,
        border: `1px solid ${BORDER}`,
        background: "#ffffff",
        padding: 9,
        display: "flex",
        flexDirection: "column",
        gap: 5,
        flex: "none",
      }}
    >
      {kind === "title" && (
        <>
          <div style={{ height: 4 }} />
          {bar(64, true)}
          {bar(38)}
        </>
      )}
      {kind === "content" && (
        <>
          {bar(50, true)}
          <div style={{ display: "flex", gap: 5, flex: 1 }}>
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 4, justifyContent: "center" }}>
              {bar(90)}
              {bar(70)}
            </div>
            <div style={{ width: 26, borderRadius: 4, background: "#e9e9e7" }} />
          </div>
        </>
      )}
      {kind === "pricing" && (
        <>
          {bar(40, true)}
          <div style={{ display: "flex", gap: 6, flex: 1, alignItems: "flex-end" }}>
            {[16, 24, 20].map((h, i) => (
              <div
                key={i}
                style={{
                  flex: 1,
                  height: h,
                  borderRadius: 3,
                  background: i === 1 ? "#a5c9f2" : "#e9e9e7",
                }}
              />
            ))}
          </div>
        </>
      )}
      {kind === "grid" && (
        <>
          {bar(36, true)}
          <div style={{ display: "flex", gap: 6, flex: 1, alignItems: "center" }}>
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                style={{
                  width: 13,
                  height: 13,
                  borderRadius: 7,
                  background: "#d9d8d4",
                }}
              />
            ))}
          </div>
        </>
      )}
      {kind === "list" && (
        <>
          {[70, 55, 62].map((w, i) => (
            <div key={i} style={{ display: "flex", gap: 4, alignItems: "center" }}>
              <div style={{ width: 4, height: 4, borderRadius: 2, background: "#c9c8c4", flex: "none" }} />
              {bar(w)}
            </div>
          ))}
        </>
      )}
    </div>
  );
};

const DashboardScene: React.FC = () => {
  const frame = useCurrentFrame();

  const panelIn = interpolate(frame, [0, 16], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: settle,
  });
  const views = Math.round(
    interpolate(frame, [8, 32], [0, 12], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.quad),
    }),
  );
  const expand = interpolate(frame, [E, E + 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: settle,
  });
  const mayaGlow = interpolate(frame, [48, 58], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const mayaTotal = Math.round(
    interpolate(frame, [24, 52], [0, 330], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.quad),
    }),
  );
  const sceneOut = interpolate(frame, [196, 212], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.quad),
  });

  const mayaH = interpolate(expand, [0, 1], [96, 556]);

  return (
    <AbsoluteFill style={{ fontFamily: FONT, opacity: panelIn * sceneOut }}>
      <div
        style={{
          position: "absolute",
          left: PANEL.x,
          top: PANEL.y,
          width: PANEL.w,
          height: PANEL.h,
          borderRadius: 20,
          background: "#ffffff",
          border: `1px solid ${BORDER}`,
          boxShadow: "0 24px 70px rgba(15,15,15,0.12)",
          scale: String(0.97 + panelIn * 0.03),
          translate: `0px ${(1 - panelIn) * 24}px`,
        }}
      >
        {/* Header */}
        <div
          style={{
            position: "absolute",
            left: PAD,
            right: PAD,
            top: PAD,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
          }}
        >
          <div>
            <div style={{ fontSize: 28, fontWeight: 600, color: INK }}>
              Q3 Growth Review
            </div>
            <div style={{ fontSize: 20, color: MUTED, marginTop: 6 }}>
              Shared via link · this week
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div style={{ display: "flex" }}>
              {VIEWERS.map((v, i) => (
                <div
                  key={v.name}
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 22,
                    background: v.color,
                    border: "3px solid #fff",
                    marginLeft: i === 0 ? 0 : -12,
                    color: "#fff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 18,
                    fontWeight: 700,
                  }}
                >
                  {v.initial}
                </div>
              ))}
            </div>
            <div style={{ textAlign: "right" }}>
              <div
                style={{
                  fontSize: 52,
                  fontWeight: 700,
                  letterSpacing: "-0.02em",
                  color: INK,
                  lineHeight: 1,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {views}
              </div>
              <div style={{ fontSize: 18, color: MUTED, marginTop: 4 }}>views</div>
            </div>
          </div>
        </div>

        {/* Maya — expands into her per-slide breakdown */}
        {(() => {
          const rowIn = interpolate(frame, [16, 30], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: settle,
          });
          return (
            <div
              style={{
                position: "absolute",
                left: PAD,
                top: LIST_TOP,
                width: ROW_W,
                height: mayaH,
                borderRadius: 16,
                background: `rgba(35,131,226,${0.03 + mayaGlow * 0.03})`,
                border: `2px solid rgba(35,131,226,${mayaGlow * (0.35 - expand * 0.15) + expand * 0.2})`,
                opacity: rowIn,
                translate: `0px ${(1 - rowIn) * 20}px`,
                overflow: "hidden",
              }}
            >
              {/* Row header */}
              <div
                style={{
                  height: 96,
                  display: "flex",
                  alignItems: "center",
                  padding: "0 28px",
                  gap: 20,
                }}
              >
                <div
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: 28,
                    background: INK,
                    color: "#fff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 24,
                    fontWeight: 700,
                  }}
                >
                  M
                </div>
                <div>
                  <div style={{ fontSize: 26, fontWeight: 600, color: INK }}>Maya</div>
                  <div
                    style={{
                      fontSize: 18,
                      color: MUTED,
                      marginTop: 3,
                      opacity: expand,
                    }}
                  >
                    Viewed all 5 slides
                  </div>
                </div>
                <div style={{ marginLeft: "auto", textAlign: "right" }}>
                  <div
                    style={{
                      fontSize: 34,
                      fontWeight: 700,
                      color: INK,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {fmt(mayaTotal)}
                  </div>
                  <div style={{ fontSize: 17, color: MUTED }}>total time</div>
                </div>
              </div>

              {/* Per-slide breakdown */}
              {SLIDES.map((s, i) => {
                const rowP = interpolate(frame, [E + 14 + i * 5, E + 26 + i * 5], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                  easing: settle,
                });
                const isPricing = i === PRICING;
                const barStart = E + 26 + i * 7;
                const barP = interpolate(
                  frame,
                  [barStart, barStart + (isPricing ? 46 : 20)],
                  [0, 1],
                  {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                    easing: Easing.bezier(0.4, 0, 0.2, 1),
                  },
                );
                const shownSecs = s.secs * barP;
                const callout = isPricing
                  ? interpolate(frame, [E + 92, E + 104], [0, 1], {
                      extrapolateLeft: "clamp",
                      extrapolateRight: "clamp",
                      easing: overshoot,
                    })
                  : 0;
                return (
                  <div
                    key={s.name}
                    style={{
                      position: "absolute",
                      left: 20,
                      top: 112 + i * 88,
                      width: ROW_W - 40,
                      height: 78,
                      borderRadius: 12,
                      display: "flex",
                      alignItems: "center",
                      gap: 18,
                      padding: "0 20px",
                      background:
                        callout > 0
                          ? `rgba(35,131,226,${0.07 * callout})`
                          : "transparent",
                      border: `2px solid rgba(35,131,226,${0.3 * callout})`,
                      opacity: rowP,
                      translate: `0px ${(1 - rowP) * 16}px`,
                    }}
                  >
                    <MiniThumb kind={s.kind} />
                    <div
                      style={{
                        width: 180,
                        fontSize: 22,
                        fontWeight: callout > 0 ? 700 : 500,
                        color: INK,
                        flex: "none",
                      }}
                    >
                      {s.name}
                    </div>
                    <div
                      style={{
                        flex: 1,
                        height: 18,
                        borderRadius: 9,
                        background: "#f0f0ee",
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          width: `${(s.secs / MAX_SECS) * 100 * barP}%`,
                          height: "100%",
                          borderRadius: 9,
                          background: isPricing ? ACCENT : "#a5c9f2",
                        }}
                      />
                    </div>
                    <div
                      style={{
                        width: 96,
                        textAlign: "right",
                        fontSize: 24,
                        fontWeight: 700,
                        color: isPricing && barP > 0.99 ? ACCENT : INK,
                        fontVariantNumeric: "tabular-nums",
                        scale: String(1 + callout * 0.12),
                        flex: "none",
                      }}
                    >
                      {fmt(shownSecs)}
                    </div>
                    {isPricing && (
                      <div
                        style={{
                          position: "absolute",
                          right: 130,
                          top: -14,
                          background: GREEN,
                          color: "#fff",
                          fontSize: 17,
                          fontWeight: 700,
                          padding: "5px 14px",
                          borderRadius: 999,
                          opacity: callout,
                          scale: String(callout),
                        }}
                      >
                        Top slide
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          );
        })()}

        {/* Philip + Sam — fade away when Maya expands */}
        {VIEWERS.slice(1).map((v, i) => {
          const rowIn = interpolate(frame, [24 + i * 8, 38 + i * 8], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: settle,
          });
          return (
            <div
              key={v.name}
              style={{
                position: "absolute",
                left: PAD,
                top: LIST_TOP + 110 + i * 110,
                width: ROW_W,
                height: 96,
                borderRadius: 16,
                background: "#fafaf9",
                border: `1px solid ${BORDER}`,
                display: "flex",
                alignItems: "center",
                padding: "0 28px",
                gap: 20,
                opacity: rowIn * (1 - expand),
                translate: `0px ${(1 - rowIn) * 20 + expand * 30}px`,
              }}
            >
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 28,
                  background: v.color,
                  color: "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 24,
                  fontWeight: 700,
                }}
              >
                {v.initial}
              </div>
              <div style={{ fontSize: 26, fontWeight: 600, color: INK }}>{v.name}</div>
              <div
                style={{
                  marginLeft: "auto",
                  fontSize: 30,
                  fontWeight: 700,
                  color: INK,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {fmt(v.total)}
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ————— Main —————

export const AnalyticsDrilldown: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(1200px 700px at 50% 38%, #ffffff 0%, #f4f4f2 100%)",
      }}
    >
      <Sequence durationInFrames={120}>
        <ShareScene />
      </Sequence>
      <Sequence from={110} durationInFrames={214}>
        <DashboardScene />
      </Sequence>
      <Sequence from={312}>
        <PayoffScene
          lines={["Know every viewer.", "Down to the slide."]}
          chips={[
            { label: "Who viewed", color: ACCENT },
            { label: "Total time", color: GREEN },
            { label: "Time per slide", color: YELLOW },
          ]}
        />
      </Sequence>
    </AbsoluteFill>
  );
};
