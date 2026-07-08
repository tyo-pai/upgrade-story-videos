import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { loadFont } from "@remotion/google-fonts/Inter";
import { overshoot, settle } from "../ExportStory/shared";

const { fontFamily: INTER } = loadFont("normal", {
  weights: ["400", "500", "600"],
  subsets: ["latin"],
  ignoreTooManyRequestsWarning: true,
});

// "Share" storyboard → video. Invite a collaborator via the share modal
// (pan-zoom, typewriter email, highlight, invite click), match cut into a
// dark presentation slide, and three named cursors edit it live: Sally
// swaps the area chart for a scatter plot (with a shimmer), John retypes
// the title, the black cursor deletes the funnel card and the DAU card
// grows to fill the column. Then everyone leaves and it loops.

const F = { w: 816, h: 456 };
const SCALE = 1920 / F.w;
const asset = (n: string) => staticFile(`share/${n}`);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const BLUE = "#014ce4";
const GLASS = "rgba(255,255,255,0.4)";
const WRAP_SHADOW =
  "0px 0.42px 0.84px rgba(11,15,20,0.09), 0px 1.68px 2.52px rgba(11,15,20,0.09), 0px 9.6px 16.82px rgba(11,15,20,0.09), 0px 10.09px 16.82px rgba(11,15,20,0.02), inset 0 0 0 0.75px rgba(255,255,255,0.3)";

// ————— modal geometry (modal-local, 525×274) —————
const MODAL = { x: 145, y: 91, w: 525, h: 274 };
// clean export (button + placeholder hidden). Mapping measured from the
// input-box border in the png: scale 2.395 png-px per local-px, shadows
// symmetric in x, y origin at 25.6.
const MODAL_PNG = { w: 1400 / 2.395, off: { x: -9.7, y: -2.0 } };
const INPUT = { x: 161.2, y: 72.8, w: 288, h: 28.6 };
const BTN = { x: 457, y: 72.8, w: 50, h: 28.6 };
const ZOOM_ORIGIN = { x: 643, y: 28 };
const EMAIL = "john@acme.com";
const CHAR_W = 4.55; // Inter 9.1px approx

// ————— slide geometry —————
// big (match cut): wrapper at (-154,129) 840×482 · window: (139,73) 537×309
const SLIDE_BIG = { x: -154, y: 129, w: 840 };
const SLIDE_WIN = { x: 139, y: 73, w: 537 };
const SLIDE_BASE = { w: 817, h: 460 };
// slide-local rects
const TITLE_POS = { x: 37, y: 41 };
const AREA = { x: 34, y: 107, w: 525, h: 312 };
const DAU = { x: 579, y: 107, w: 204, h: 149 };
const FUNNEL = { x: 579, y: 270, w: 204, h: 149 };
const DAU_TALL = { x: 579, y: 107, w: 204.6, h: 310.9 };

// ————— timeline (30fps · 560f) —————
const MODAL_IN = 28;
const ZOOM = 72;
const CUR1_IN = 96; // click cursor pops
const CLICK_INPUT = 112;
const TYPE_START = 118; // 13 chars × 4f → done ~170
const HILITE = 186;
const BTN_ACTIVE = 190;
const CLICK_INVITE = 218;
const CUT = 232; // match cut modal → slide
const SHRINK = 244; // big slide → window
const CURSORS = 268; // John / Sally / black pop
const COMMENT = 288;
const SALLY_EDIT = 320; // shimmer → scatter
const SCATTER_IN = 348;
const JOHN_EDIT = 326; // backspace 13 × 2f → 352, type 19 × 2.5f → 356..404
const DEL_FUNNEL = 355;
const GROW_DAU = 362;
const SETTLE = 430; // white blur drifts
const EXIT = 470; // cursors leave
const CLOSE = 505; // slide out, bg → dark
export const SHARE_DUR = 560;

const blink = (f: number) => Math.floor(f / 9) % 2 === 0;

const CursorArrow: React.FC<{
  x: number;
  y: number;
  color?: string;
  opacity?: number;
  dip?: number;
  size?: number;
}> = ({ x, y, color = "#17181b", opacity = 1, dip = 1, size = 17 }) => (
  <svg
    width={size}
    height={size * 1.1}
    viewBox="0 0 20 22"
    style={{
      position: "absolute",
      left: x,
      top: y,
      opacity,
      scale: String(dip),
      transformOrigin: "4px 2px",
      zIndex: 40,
      filter: "drop-shadow(0 1px 2.5px rgba(11,15,20,0.35))",
    }}
  >
    <polygon
      points="4,2 4,18.5 8.5,14.5 11,20.5 13.8,19.3 11.2,13.5 17,13.5"
      fill={color}
      stroke="#ffffff"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
  </svg>
);

// slide title text through John's edit
const titleAt = (f: number) => {
  const BASE = "Feature Adoption ";
  const OLD = "Expectations";
  const NEW = "Predictive Analysis";
  if (f < JOHN_EDIT) return BASE + OLD;
  const back = Math.min(OLD.length, Math.floor((f - JOHN_EDIT) / 2));
  if (back < OLD.length) return BASE + OLD.slice(0, OLD.length - back);
  const typeFrom = JOHN_EDIT + OLD.length * 2 + 4;
  if (f < typeFrom) return BASE;
  const n = Math.min(NEW.length, Math.floor((f - typeFrom) / 2.5));
  return BASE + NEW.slice(0, n);
};

const Scene: React.FC = () => {
  const frame = useCurrentFrame();

  // — backgrounds —
  const lightIn = interpolate(frame, [MODAL_IN, MODAL_IN + 26], [0, 1], {
    ...clamp,
    easing: settle,
  });
  const lightOut = interpolate(frame, [CUT - 6, CUT + 12], [1, 0], {
    ...clamp,
    easing: Easing.inOut(Easing.quad),
  });
  const bgLight = lightIn * lightOut;

  // — modal —
  const modalIn = interpolate(frame, [MODAL_IN, MODAL_IN + 28], [0, 1], {
    ...clamp,
    easing: settle,
  });
  const zoom = interpolate(frame, [ZOOM, ZOOM + 26], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const modalVisible = frame < CUT;
  const typedChars = Math.max(
    0,
    Math.min(EMAIL.length, Math.floor((frame - TYPE_START) / 4)),
  );
  const typing = frame >= CLICK_INPUT;
  const textW = typedChars * CHAR_W;
  const hilite = interpolate(frame, [HILITE, HILITE + 10], [0, 1], {
    ...clamp,
    easing: settle,
  });
  const btnActive = interpolate(frame, [BTN_ACTIVE, BTN_ACTIVE + 8], [0.4, 1], clamp);
  const btnDip = interpolate(
    frame,
    [CLICK_INVITE - 2, CLICK_INVITE + 1, CLICK_INVITE + 6],
    [1, 0.9, 1],
    clamp,
  );

  // click cursor (modal beats) — pops, clicks input, moves to Invite
  const cur1In = interpolate(frame, [CUR1_IN, CUR1_IN + 10], [0, 1], {
    ...clamp,
    easing: overshoot,
  });
  const cur1Move = interpolate(frame, [CLICK_INVITE - 16, CLICK_INVITE - 2], [0, 1], {
    ...clamp,
    easing: settle,
  });
  const cur1 = {
    x: interpolate(cur1Move, [0, 1], [INPUT.x + 120, BTN.x + 24]),
    y: interpolate(cur1Move, [0, 1], [INPUT.y + 22, BTN.y + 16]),
  };
  const cur1Dip =
    interpolate(frame, [CLICK_INPUT - 2, CLICK_INPUT + 1, CLICK_INPUT + 5], [1, 0.85, 1], clamp) *
    interpolate(frame, [CLICK_INVITE - 2, CLICK_INVITE + 1, CLICK_INVITE + 5], [1, 0.85, 1], clamp);

  // — slide —
  const slideVisible = frame >= CUT;
  const shrink = interpolate(frame, [SHRINK, SHRINK + 22], [0, 1], {
    ...clamp,
    easing: settle,
  });
  const closeOut = interpolate(frame, [CLOSE, CLOSE + 26], [0, 1], {
    ...clamp,
    easing: Easing.in(Easing.quad),
  });
  const wrapRect = {
    x: interpolate(shrink, [0, 1], [SLIDE_BIG.x, SLIDE_WIN.x]),
    y: interpolate(shrink, [0, 1], [SLIDE_BIG.y, SLIDE_WIN.y]),
    w: interpolate(shrink, [0, 1], [SLIDE_BIG.w, SLIDE_WIN.w]),
  };
  const pad = wrapRect.w * 0.0137;
  const slideScale = (wrapRect.w - pad * 2) / SLIDE_BASE.w;
  const slideOrigin = { x: wrapRect.x + pad, y: wrapRect.y + pad };
  const toFrame = (sx: number, sy: number) => ({
    x: slideOrigin.x + sx * slideScale,
    y: slideOrigin.y + sy * slideScale,
  });

  // in-slide edits
  const shimmer = interpolate(frame, [SALLY_EDIT, SALLY_EDIT + 30], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.quad),
  });
  const scatterIn = interpolate(frame, [SCATTER_IN, SCATTER_IN + 22], [0, 1], {
    ...clamp,
    easing: settle,
  });
  const funnelGone = interpolate(frame, [DEL_FUNNEL, DEL_FUNNEL + 12], [0, 1], {
    ...clamp,
    easing: Easing.in(Easing.quad),
  });
  const dauGrow = interpolate(frame, [GROW_DAU, GROW_DAU + 26], [0, 1], {
    ...clamp,
    easing: settle,
  });
  const titleCaretOn =
    frame >= JOHN_EDIT - 6 && frame <= JOHN_EDIT + 84 && blink(frame);

  // — collab cursors (frame-space, follow slide transform) —
  const curIn = (i: number) =>
    interpolate(frame, [CURSORS + i * 6, CURSORS + 12 + i * 6], [0, 1], {
      ...clamp,
      easing: overshoot,
    });
  const exitP = (i: number) =>
    interpolate(frame, [EXIT + i * 6, EXIT + 22 + i * 6], [0, 1], {
      ...clamp,
      easing: Easing.in(Easing.quad),
    });
  const wob = (i: number, amp: number) => ({
    x: Math.sin(frame * 0.055 + i * 2.2) * amp,
    y: Math.cos(frame * 0.07 + i * 1.7) * amp * 0.7,
  });
  // targets (slide-local): John → title end, Sally → area chart, black → funnel
  const johnMove = interpolate(frame, [305, 322], [0, 1], { ...clamp, easing: settle });
  const sallyMove = interpolate(frame, [300, 318], [0, 1], { ...clamp, easing: settle });
  const blackMove = interpolate(frame, [330, 350], [0, 1], { ...clamp, easing: settle });
  const johnP = toFrame(
    interpolate(johnMove, [0, 1], [620, 380]),
    interpolate(johnMove, [0, 1], [60, 50]),
  );
  const sallyP = toFrame(
    interpolate(sallyMove, [0, 1], [140, 280]),
    interpolate(sallyMove, [0, 1], [400, 250]),
  );
  const blackP = toFrame(
    interpolate(blackMove, [0, 1], [700, 660]),
    interpolate(blackMove, [0, 1], [430, 330]),
  );
  const commentIn = interpolate(frame, [COMMENT, COMMENT + 12], [0, 1], {
    ...clamp,
    easing: overshoot,
  });
  const commentOut = interpolate(frame, [COMMENT + 70, COMMENT + 84], [1, 0], clamp);

  // white blur drifting (settle beat)
  const drift = interpolate(frame, [SETTLE, CLOSE + 30], [0, 1], clamp);

  const email = EMAIL.slice(0, typedChars);

  return (
    <AbsoluteFill style={{ fontFamily: INTER, background: "#04060f" }}>
      <Img
        src={asset("bg-dark.png")}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
      />
      <Img
        src={asset("bg-light.png")}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          opacity: bgLight,
        }}
      />
      {/* slow white blur shape (final beat) */}
      <div
        style={{
          position: "absolute",
          left: `${-30 + drift * 45}%`,
          top: "30%",
          width: "60%",
          height: "55%",
          borderRadius: "50%",
          background: "radial-gradient(ellipse, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0) 70%)",
          opacity: drift > 0 ? 1 : 0,
        }}
      />

      {/* design space */}
      <div
        style={{
          position: "absolute",
          width: F.w,
          height: F.h,
          scale: String(SCALE),
          transformOrigin: "top left",
        }}
      >
        {/* ——— invite modal ——— */}
        {modalVisible && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              transform: `scale(${1 + zoom * 0.6})`,
              transformOrigin: `${ZOOM_ORIGIN.x}px ${ZOOM_ORIGIN.y}px`,
            }}
          >
            <div
              style={{
                position: "absolute",
                left: MODAL.x,
                top: MODAL.y,
                width: MODAL.w,
                height: MODAL.h,
                opacity: modalIn,
                translate: `${(1 - modalIn) * (F.w - MODAL.x)}px 0px`,
              }}
            >
              <Img
                src={asset("modal.png")}
                style={{
                  position: "absolute",
                  left: MODAL_PNG.off.x,
                  top: MODAL_PNG.off.y,
                  width: MODAL_PNG.w,
                }}
              />
              {/* yellow highlight */}
              <div
                style={{
                  position: "absolute",
                  left: INPUT.x + 6,
                  top: INPUT.y + 6.5,
                  width: (textW + 4) * hilite,
                  height: 15.5,
                  background: "#fde047",
                  borderRadius: 2,
                }}
              />
              {typing && (
                <div
                  style={{
                    position: "absolute",
                    left: INPUT.x + 7.8,
                    top: INPUT.y,
                    height: INPUT.h,
                    display: "flex",
                    alignItems: "center",
                    fontSize: 9.1,
                    color: "#171717",
                    whiteSpace: "pre",
                  }}
                >
                  {email}
                </div>
              )}
              {/* blue type caret */}
              {typing && frame < HILITE && blink(frame + 4) && (
                <div
                  style={{
                    position: "absolute",
                    left: INPUT.x + 8.5 + textW,
                    top: INPUT.y + 8,
                    width: 1.2,
                    height: 12.5,
                    background: BLUE,
                  }}
                />
              )}
              {/* Invite button overlay (grey → black active) */}
              <div
                style={{
                  position: "absolute",
                  left: BTN.x,
                  top: BTN.y,
                  width: BTN.w,
                  height: BTN.h,
                  borderRadius: 2.6,
                  background: `rgba(5,5,5,${btnActive})`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 9.1,
                  fontWeight: 500,
                  color: "#ffffff",
                  scale: String(btnDip),
                  boxShadow: "0 0 0 1px rgba(26,26,26,0.06), 0 0.65px 1.3px rgba(26,26,26,0.09)",
                }}
              >
                Invite
              </div>
              {/* click cursor */}
              <CursorArrow
                x={cur1.x}
                y={cur1.y}
                opacity={cur1In}
                dip={cur1Dip * (0.5 + cur1In * 0.5)}
                size={13}
              />
            </div>
          </div>
        )}

        {/* ——— dark slide ——— */}
        {slideVisible && (
          <>
            <div
              style={{
                position: "absolute",
                left: wrapRect.x,
                top: wrapRect.y,
                width: wrapRect.w,
                height: (SLIDE_BASE.h / SLIDE_BASE.w) * (wrapRect.w - pad * 2) + pad * 2,
                borderRadius: 10,
                background: GLASS,
                backdropFilter: "blur(3px)",
                boxShadow: WRAP_SHADOW,
                padding: pad,
                opacity: 1 - closeOut,
                scale: String(1 - closeOut * 0.04),
              }}
            >
              <div
                style={{
                  width: wrapRect.w - pad * 2,
                  height: (SLIDE_BASE.h / SLIDE_BASE.w) * (wrapRect.w - pad * 2),
                  borderRadius: 6,
                  overflow: "hidden",
                  position: "relative",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    width: SLIDE_BASE.w,
                    height: SLIDE_BASE.h,
                    scale: String(slideScale),
                    transformOrigin: "top left",
                  }}
                >
                  <Img
                    src={asset("slide-base.png")}
                    style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
                  />
                  {/* title (John's live edit) */}
                  <div
                    style={{
                      position: "absolute",
                      left: TITLE_POS.x,
                      top: TITLE_POS.y,
                      fontSize: 30.66,
                      fontWeight: 400,
                      color: "#ffffff",
                      lineHeight: "40px",
                      whiteSpace: "pre",
                    }}
                  >
                    {titleAt(frame)}
                    {titleCaretOn && (
                      <span
                        style={{
                          display: "inline-block",
                          width: 2,
                          height: 28,
                          background: "#ffffff",
                          marginLeft: 2,
                          verticalAlign: "-4px",
                        }}
                      />
                    )}
                  </div>
                  {/* area chart → scatter */}
                  <div style={{ position: "absolute", left: AREA.x, top: AREA.y, width: AREA.w, height: AREA.h }}>
                    <Img
                      src={asset("area.png")}
                      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 1 - scatterIn }}
                    />
                    <Img
                      src={asset("scatter.png")}
                      style={{
                        position: "absolute",
                        inset: 0,
                        width: "100%",
                        height: "100%",
                        opacity: scatterIn,
                        scale: String(0.96 + scatterIn * 0.04),
                      }}
                    />
                    {/* shimmer sweep */}
                    {shimmer > 0 && shimmer < 1 && (
                      <div
                        style={{
                          position: "absolute",
                          top: -20,
                          bottom: -20,
                          left: `${-30 + shimmer * 140}%`,
                          width: "35%",
                          background:
                            "linear-gradient(105deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.22) 50%, rgba(255,255,255,0) 100%)",
                        }}
                      />
                    )}
                  </div>
                  {/* right column: DAU grows, funnel deleted */}
                  <div
                    style={{
                      position: "absolute",
                      left: DAU.x,
                      top: DAU.y,
                      width: interpolate(dauGrow, [0, 1], [DAU.w, DAU_TALL.w]),
                      height: interpolate(dauGrow, [0, 1], [DAU.h, DAU_TALL.h]),
                    }}
                  >
                    <Img
                      src={asset("card-dau.png")}
                      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 1 - dauGrow }}
                    />
                    <Img
                      src={asset("card-dau-tall.png")}
                      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: dauGrow }}
                    />
                  </div>
                  <div
                    style={{
                      position: "absolute",
                      left: FUNNEL.x,
                      top: FUNNEL.y,
                      width: FUNNEL.w,
                      height: FUNNEL.h,
                      opacity: 1 - funnelGone,
                      scale: String(1 - funnelGone * 0.12),
                    }}
                  >
                    <Img src={asset("card-funnel.png")} style={{ width: "100%", height: "100%" }} />
                  </div>
                </div>
              </div>
            </div>

            {/* collab cursors + labels (exported art) */}
            {[
              { img: "cur-john.png", p: johnP, i: 0, w: 123.5, off: { x: 24, y: 17 } },
              { img: "cur-sally.png", p: sallyP, i: 1, w: 121.8, off: { x: 24, y: 17 } },
              { img: "cur-black.png", p: blackP, i: 2, w: 71.3, off: { x: 22, y: 16.5 } },
            ].map(({ img, p, i, w, off }) => {
              const inn = curIn(i);
              const ex = exitP(i);
              const wb = wob(i, 4);
              const x = p.x + wb.x + ex * (i === 1 ? -260 : 260);
              const y = p.y + wb.y + ex * (i === 0 ? -160 : 160);
              return (
                <div
                  key={img}
                  style={{
                    position: "absolute",
                    left: x - off.x,
                    top: y - off.y,
                    width: w,
                    opacity: inn * (1 - ex),
                    scale: String(Math.max(0.001, inn)),
                    zIndex: 41,
                  }}
                >
                  <Img src={asset(img)} style={{ width: "100%" }} />
                </div>
              );
            })}

            {/* John Henry comment bubble */}
            <div
              style={{
                position: "absolute",
                left: toFrame(660, 30).x,
                top: toFrame(660, 30).y - 60,
                width: 233,
                opacity: commentIn * commentOut,
                scale: String(0.85 + commentIn * 0.15),
                translate: `0px ${(1 - commentIn) * 12}px`,
                zIndex: 42,
              }}
            >
              <Img src={asset("comment.png")} style={{ width: "100%" }} />
            </div>
          </>
        )}
      </div>
    </AbsoluteFill>
  );
};

export const ShareCollab: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: "#04060f" }}>
      <Scene />
    </AbsoluteFill>
  );
};
