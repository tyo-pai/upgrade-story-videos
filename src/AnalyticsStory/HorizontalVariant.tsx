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

// Analytics — horizontal (16:9), built from the "Analytics horizontal"
// Figma storyboard. Slide artwork, avatar photos and striped backgrounds
// are exported straight from the file; the analytics card, selector and
// cursors are live DOM so they can animate.
//
// Beats: dark bg → editor slides in from the right and pans onto the
// Market Position slide → match cut to the isolated slide, ellipses
// slide away (shimmer) → people chips + cursors pop and hover → chips
// align into the selector while the slide flips into the watch-time
// card → yellow selected, cursor rides the bars → dock-zoom to the last
// user, click swaps every value → close back to the dark bg. Loops.

const F = { w: 816, h: 456 };
const SCALE = 1920 / F.w;
const asset = (n: string) => staticFile(`analytics-h/${n}`);

const TEXT_TERTIARY = "#a3a3a3";
const TEXT_PRIMARY = "#171717";
const BG_INVERTED = "#0b0f14";
const BAR_COLOR = "rgba(0,0,0,0.2)";
const GLASS = "rgba(255,255,255,0.4)";
const WRAP_SHADOW =
  "0px 0.42px 0.84px rgba(11,15,20,0.09), 0px 1.68px 2.52px rgba(11,15,20,0.09), 0px 9.6px 16.82px rgba(11,15,20,0.09), 0px 10.09px 16.82px rgba(11,15,20,0.02), inset 0 0 0 0.75px rgba(255,255,255,0.3)";
const CARD_SHADOW =
  "0px 1px 1px rgba(11,15,20,0.09), 0px 4px 3px rgba(11,15,20,0.09), 0px 24px 20px rgba(11,15,20,0.09)";
const SLIDE_RING =
  "0 0 0 1.59px rgba(0,0,0,0.10), inset 0 0 0 0.79px rgba(255,255,255,0.2), inset 0 0.79px 0 0 rgba(255,255,255,0.4)";

// ————— cast (selector order; yellow starts selected, green is the target) —————
const USERS = [
  { img: "chip-red.png", color: "#fca5a5", orbit: { x: 665.6, y: 388.7 }, cursor: { x: 613, y: 332 } },
  { img: "chip-yellow.png", color: "#fde047", orbit: { x: 731.9, y: 136.1 }, cursor: { x: 681, y: 80 } },
  { img: "chip-purple.png", color: "#d8b4fe", orbit: { x: 420, y: 94 }, cursor: { x: 371, y: 35 } },
  { img: "chip-blue.png", color: "#5fc7ff", orbit: { x: 89.7, y: 158.7 }, cursor: { x: 44, y: 102 } },
  { img: "chip-green.png", color: "#1b7d61", orbit: { x: 103.8, y: 384.7 }, cursor: { x: 54, y: 326 } },
];
const SEL_X = [360, 384, 408, 432, 456];
const SEL_Y = 48;
const SELECTED = 1;
const TARGET = 4;
// chip png geometry (measured from alpha): circle = 0.706 of image,
// center at (0.500, 0.411)
const chipImgSize = (circle: number) => circle / 0.706;
const chipImgOff = { x: 0.5, y: 0.411 };
const SEL_SCALE = 1.3;

// ————— slide / editor geometry (816×456 design space) —————
const SLIDE = { w: 523.8, h: 294.64, cx: 408.1, cy: 227.5, pad: 7.2, r: 8.29, wrapR: 14.4 };
// editor: rail thumbs (299 incl glass) + big cover
const RAIL_X = 288;
const THUMB = { w: 291, h: 163.69, pad: 4 };
const THUMB_YS = [-61, 134.7, 330.4];
const COVER = { x: 599, y: -68.5, w: 980, h: 551.25, pad: 13.44, r: 15.5, wrapR: 26.9 };
// pan: thumb-2 center → slide position at 1.8×
const THUMB2_C = { x: RAIL_X + 4 + 145.5, y: THUMB_YS[1] + 4 + 81.85 };
const PAN_SCALE = SLIDE.w / THUMB.w; // 1.80

// ————— analytics card (identical data to the square Figma build) —————
const CARD = { w: 300, h: 334, cx: 408, cy: 249 };
const H1 = [
  18, 40, 42, 45, 46, 52, 69, 81, 94, 106, 119, 127, 127, 127, 130, 130, 133,
  130, 124, 113, 97, 86, 69, 60, 50, 50, 47, 45, 28, 24,
];
const H2 = [
  22, 38, 60, 85, 105, 124, 133, 127, 112, 95, 80, 66, 55, 47, 42, 50, 58, 52,
  44, 38, 50, 62, 55, 44, 36, 30, 26, 22, 18, 14,
];
const BAR_STEP = 9.1724;
const barLeft = (i: number) => 16 + i * BAR_STEP;
const BASELINE = 246;
const TIP_H = 47;
const secOf = (h: number) => Math.round((h * 62) / 69);
const fmtSec = (s: number) =>
  s >= 60 ? `${Math.floor(s / 60)}min ${s % 60}sec` : `${s}sec`;
const fmtWatch = (secs: number) =>
  `${Math.floor(secs / 60)}m ${String(secs % 60).padStart(2, "0")}s`;
const hAt = (x: number, arr: number[]) => {
  const i0 = Math.max(0, Math.min(29, Math.floor(x)));
  const i1 = Math.min(29, i0 + 1);
  return arr[i0] * (1 - (x - i0)) + arr[i1] * (x - i0);
};

// ————— timeline (30fps, 480 frames) —————
const EDITOR_IN = 36;
const PAN = 96; // zoom toward market thumb
const CUT = 128; // match cut to isolated slide
const SHIMMER = 134; // ellipses slide away
const CHIPS = 172; // people pop
const MORPH = 218; // chips → selector, slide → card
const SELECT = 256;
const BARS_IN = 258;
const HOVER_IN = 284;
const HOVER_REST = 330;
const FLY = 344;
const CLICK = 386;
const SWAP = 396;
const CLOSE = 446;
export const HORIZONTAL_DUR = 480;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const Roll: React.FC<{
  frame: number;
  at: number;
  from: string;
  to: string;
  height: number;
  style: React.CSSProperties;
  center?: boolean;
}> = ({ frame, at, from, to, height, style, center = false }) => {
  const p = interpolate(frame, [at, at + 20], [0, 1], { ...clamp, easing: settle });
  const line: React.CSSProperties = {
    position: "absolute",
    left: 0,
    right: 0,
    textAlign: center ? "center" : "left",
    whiteSpace: "nowrap",
  };
  return (
    <div style={{ position: "relative", height, ...style }}>
      <div style={{ ...line, opacity: Math.max(0, 1 - p * 2.2), translate: `0px ${-p * 10}px` }}>
        {from}
      </div>
      <div style={{ ...line, opacity: Math.max(0, (p - 0.45) / 0.55), translate: `0px ${(1 - p) * 10}px` }}>
        {to}
      </div>
    </div>
  );
};

// glass wrapper + framed image (slide artwork)
const GlassSlide: React.FC<{
  src: string;
  w: number;
  h: number;
  pad: number;
  r: number;
  wrapR: number;
}> = ({ src, w, h, pad, r, wrapR }) => (
  <div
    style={{
      width: w + pad * 2,
      height: h + pad * 2,
      borderRadius: wrapR,
      background: GLASS,
      backdropFilter: "blur(3.36px)",
      boxShadow: WRAP_SHADOW,
      padding: pad,
    }}
  >
    <div style={{ width: w, height: h, borderRadius: r, overflow: "hidden", boxShadow: SLIDE_RING }}>
      <Img src={asset(src)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </div>
  </div>
);

const CursorArrow: React.FC<{ x: number; y: number; color: string; opacity?: number; dip?: number }> = ({
  x,
  y,
  color,
  opacity = 1,
  dip = 1,
}) => (
  <svg
    width={17}
    height={19}
    viewBox="0 0 20 22"
    style={{
      position: "absolute",
      left: x,
      top: y,
      opacity,
      scale: String(dip),
      transformOrigin: "4px 2px",
      zIndex: 30,
      filter: "drop-shadow(0 1px 2.5px rgba(11,15,20,0.3))",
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

const Scene: React.FC = () => {
  const frame = useCurrentFrame();

  // — backgrounds —
  const lightIn = interpolate(frame, [EDITOR_IN + 4, EDITOR_IN + 34], [0, 1], {
    ...clamp,
    easing: settle,
  });
  const darkBack = interpolate(frame, [CLOSE + 8, CLOSE + 30], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.quad),
  });
  const bgLight = lightIn * (1 - darkBack);

  // — beat 2: editor —
  const editorIn = interpolate(frame, [EDITOR_IN, EDITOR_IN + 30], [0, 1], {
    ...clamp,
    easing: settle,
  });
  const pan = interpolate(frame, [PAN, CUT + 6], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const editorVisible = frame < CUT + 8;
  const editorX = (1 - editorIn) * F.w;
  const panScale = 1 + (PAN_SCALE - 1) * pan;
  const panTx = (SLIDE.cx - THUMB2_C.x) * pan;
  const panTy = (SLIDE.cy - THUMB2_C.y) * pan;
  const editorFade = interpolate(frame, [CUT, CUT + 8], [1, 0], clamp);

  // — beat 3: isolated slide + shimmer —
  const slideIn = interpolate(frame, [CUT, CUT + 6], [0, 1], clamp);
  const e33Y = interpolate(frame, [SHIMMER, SHIMMER + 34], [203, 273], {
    ...clamp,
    easing: Easing.inOut(Easing.quad),
  });
  const e32Y = interpolate(frame, [SHIMMER, SHIMMER + 34], [173, 346], {
    ...clamp,
    easing: Easing.inOut(Easing.quad),
  });
  const shimmerGlow = Math.sin(
    Math.PI *
      interpolate(frame, [SHIMMER, SHIMMER + 34], [0, 1], clamp),
  );

  // — beat 5/6: morph into card —
  const morphA = interpolate(frame, [MORPH + 4, MORPH + 18], [0, 1], {
    ...clamp,
    easing: Easing.in(Easing.quad),
  });
  const morphB = interpolate(frame, [MORPH + 18, MORPH + 34], [0, 1], {
    ...clamp,
    easing: settle,
  });
  const closeA = interpolate(frame, [CLOSE, CLOSE + 14], [0, 1], {
    ...clamp,
    easing: Easing.in(Easing.quad),
  });
  const showCard = frame >= MORPH + 18 && frame < CLOSE + 14;
  const openT = ((morphA + morphB) / 2) * (1 - closeA);
  const boxW = interpolate(openT, [0, 1], [SLIDE.w + SLIDE.pad * 2, CARD.w + 8]);
  const boxH = interpolate(openT, [0, 1], [SLIDE.h + SLIDE.pad * 2, CARD.h + 8]);
  const boxCy = interpolate(openT, [0, 1], [SLIDE.cy, CARD.cy]);
  const rotY =
    frame < MORPH + 18 ? morphA * 90 : showCard ? -90 + morphB * 90 + closeA * 90 : 0;
  const slideVisible = frame >= CUT && frame < MORPH + 18;
  const cardOut = interpolate(frame, [CLOSE, CLOSE + 20], [1, 0], {
    ...clamp,
    easing: Easing.in(Easing.quad),
  });

  // — beat 4: chips —
  const chipIn = (i: number) =>
    interpolate(frame, [CHIPS + i * 5, CHIPS + 14 + i * 5], [0, 1], {
      ...clamp,
      easing: overshoot,
    });
  const toSelector = (i: number) =>
    interpolate(frame, [MORPH + i * 2, MORPH + 22 + i * 2], [0, 1], {
      ...clamp,
      easing: settle,
    });

  // — selection —
  const ySel = interpolate(frame, [SELECT, SELECT + 10], [0, 1], {
    ...clamp,
    easing: overshoot,
  });
  const yOff = interpolate(frame, [CLICK, CLICK + 8], [0, 1], clamp);
  const gSel = interpolate(frame, [CLICK + 2, CLICK + 12], [0, 1], {
    ...clamp,
    easing: overshoot,
  });
  const ringDrawY = interpolate(frame, [SELECT + 2, SELECT + 16], [0, 1], {
    ...clamp,
    easing: settle,
  });
  const ringDrawG = interpolate(frame, [CLICK + 4, CLICK + 18], [0, 1], {
    ...clamp,
    easing: settle,
  });
  const ringSpin = frame * 0.5;

  // — card content —
  const contentIn = interpolate(frame, [MORPH + 34, MORPH + 44], [0, 1], clamp);
  const watch1 = Math.round(
    interpolate(frame, [MORPH + 36, MORPH + 60], [0, 1529], {
      ...clamp,
      easing: Easing.out(Easing.cubic),
    }),
  );
  const completion = Math.round(
    interpolate(frame, [MORPH + 38, MORPH + 60, SWAP + 8, SWAP + 32], [0, 100, 100, 92], {
      ...clamp,
      easing: Easing.inOut(Easing.quad),
    }),
  );
  const barIn = (i: number) =>
    interpolate(frame, [BARS_IN + i, BARS_IN + 16 + i], [0, 1], {
      ...clamp,
      easing: settle,
    });
  const swapP = (d: number) =>
    interpolate(frame, [SWAP + d, SWAP + d + 26], [0, 1], { ...clamp, easing: settle });
  const barH = (i: number) =>
    interpolate(swapP(i * 0.4), [0, 1], [H1[i], H2[i]]) * barIn(i);

  // — cursor over bars (rides bar tops) —
  const hoverFloat = interpolate(frame, [HOVER_IN + 4, 316, HOVER_REST], [3, 16, 6], {
    ...clamp,
    easing: Easing.inOut(Easing.quad),
  });
  const hoverIdx = Math.round(hoverFloat);
  const hovering = frame >= HOVER_IN + 4 && frame < FLY;
  const mainCursorIn = interpolate(frame, [HOVER_IN, HOVER_IN + 8], [0, 1], clamp);
  const contH = hovering ? hAt(hoverFloat, H1) : barH(6);
  const tipIdx = hovering ? hoverIdx : 6;
  const tipTop = Math.max(80, BASELINE - contH - TIP_H - 3);
  const tipX = Math.min(Math.max(barLeft(hovering ? hoverFloat : 6) - 53.5, 4), 300 - 113);
  const tipVisible = frame >= HOVER_IN + 10 ? 1 : 0;
  const cardX = CARD.cx - CARD.w / 2;
  const cardY = () => boxCy - CARD.h / 2;
  const barTipY = cardY() + BASELINE - contH + 8;

  let curX: number;
  let curY: number;
  if (frame < FLY) {
    curX = cardX + barLeft(hoverFloat) + 4;
    curY = barTipY + (hovering ? Math.sin(frame * 0.55) * 1.6 : 0);
  } else {
    const rise = interpolate(frame, [FLY, FLY + 16], [0, 1], {
      ...clamp,
      easing: Easing.inOut(Easing.quad),
    });
    const across = interpolate(frame, [FLY + 16, FLY + 40], [0, 1], {
      ...clamp,
      easing: Easing.inOut(Easing.cubic),
    });
    const drift = interpolate(frame, [SWAP + 10, SWAP + 30], [0, 1], {
      ...clamp,
      easing: settle,
    });
    curX = interpolate(rise + across, [0, 1, 2], [cardX + barLeft(6) + 4, SEL_X[SELECTED] + 3, SEL_X[TARGET] + 4]);
    curY = interpolate(rise, [0, 1], [barTipY, SEL_Y + 12]);
    curX += drift * 26;
    curY += drift * 22;
  }
  const closeExit = interpolate(frame, [CLOSE - 4, CLOSE + 10], [0, 1], {
    ...clamp,
    easing: Easing.in(Easing.quad),
  });
  curX += closeExit * 140;
  curY -= closeExit * 90;
  const clickDip = interpolate(frame, [CLICK - 2, CLICK + 1, CLICK + 6], [1, 0.85, 1], clamp);

  const dockBump = (i: number) => {
    if (frame < FLY + 10 || frame > SWAP + 12) return 0;
    const nearY = interpolate(curY, [SEL_Y, SEL_Y + 34, SEL_Y + 70], [1, 1, 0], clamp);
    const d = Math.abs(curX - 3 - SEL_X[i]);
    return Math.exp(-(d * d) / (2 * 16 * 16)) * 0.5 * nearY;
  };

  const pillIn = interpolate(frame, [MORPH + 10, MORPH + 22], [0, 1], clamp);
  const pillOut = interpolate(frame, [CLOSE + 2, CLOSE + 14], [0, 1], {
    ...clamp,
    easing: Easing.in(Easing.quad),
  });

  const values = {
    watch: frame < SWAP ? fmtWatch(watch1) : "25m 29s",
    tipFrom: frame < SWAP + 4 ? fmtSec(secOf(H1[tipIdx])) : fmtSec(secOf(H1[6])),
  };

  return (
    <AbsoluteFill style={{ fontFamily: INTER, background: "#04060f" }}>
      {/* dark striped bg (loop endpoints) */}
      <Img
        src={asset("bg-f2a.png")}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
      />
      {/* light striped bg */}
      <Img
        src={asset("bg-f3.png")}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          opacity: bgLight,
        }}
      />

      {/* shimmer ellipses (design space) */}
      <div style={{ position: "absolute", inset: 0, opacity: bgLight }}>
        <div
          style={{
            position: "absolute",
            left: (F.w / 2 + 32.5 - 1310.5 / 2 - 1310.5 * 0.0913) * SCALE,
            top: (e32Y - 695 * 0.1723) * SCALE,
            width: 1310.5 * 1.1826 * SCALE,
            height: 695 * 1.3446 * SCALE,
            scale: "1 -1",
            opacity: 0.85 + shimmerGlow * 0.15,
          }}
        >
          <Img src={asset("ellipse32.svg")} style={{ width: "100%", height: "100%" }} />
        </div>
        <div
          style={{
            position: "absolute",
            left: (F.w / 2 - 890 / 2 - 890 * 0.3371) * SCALE,
            top: (e33Y - 363 * 0.8264) * SCALE,
            width: 890 * 1.6742 * SCALE,
            height: 363 * 2.6528 * SCALE,
            scale: "1 -1",
            opacity: 0.9 + shimmerGlow * 0.1,
          }}
        >
          <Img src={asset("ellipse33.svg")} style={{ width: "100%", height: "100%" }} />
        </div>
      </div>

      {/* design-space layer */}
      <div
        style={{
          position: "absolute",
          width: F.w,
          height: F.h,
          scale: String(SCALE),
          transformOrigin: "top left",
        }}
      >
        {/* — editor (beat 2) — */}
        {editorVisible && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              opacity: editorIn * editorFade,
              translate: `${editorX}px 0px`,
              transform: `translate(${panTx}px, ${panTy}px) scale(${panScale})`,
              transformOrigin: `${THUMB2_C.x}px ${THUMB2_C.y}px`,
            }}
          >
            {["cover.png", "slide.png", "venn.png"].map((src, i) => (
              <div key={src} style={{ position: "absolute", left: RAIL_X, top: THUMB_YS[i] }}>
                <GlassSlide src={src} w={THUMB.w} h={THUMB.h} pad={THUMB.pad} r={4.6} wrapR={8} />
              </div>
            ))}
            <div style={{ position: "absolute", left: COVER.x, top: COVER.y }}>
              <GlassSlide src="cover.png" w={COVER.w} h={COVER.h} pad={COVER.pad} r={COVER.r} wrapR={COVER.wrapR} />
            </div>
          </div>
        )}

        {/* — isolated slide (beat 3) → flips at morph — */}
        {slideVisible && (
          <div
            style={{
              position: "absolute",
              left: SLIDE.cx - (SLIDE.w + SLIDE.pad * 2) / 2,
              top: SLIDE.cy - (SLIDE.h + SLIDE.pad * 2) / 2,
              opacity: slideIn,
              transform: `perspective(1400px) rotateY(${rotY}deg)`,
            }}
          >
            <GlassSlide src="slide.png" w={SLIDE.w} h={SLIDE.h} pad={SLIDE.pad} r={SLIDE.r} wrapR={SLIDE.wrapR} />
          </div>
        )}

        {/* — people chips + their cursors (beat 4) — */}
        {USERS.map((u, i) => {
          const cin = chipIn(i);
          const m = toSelector(i);
          const wob = {
            x: Math.sin(frame * 0.06 + i * 2.1) * 5 * (1 - m),
            y: Math.cos(frame * 0.075 + i * 1.6) * 4 * (1 - m),
          };
          const cx = interpolate(m, [0, 1], [u.orbit.x + wob.x, SEL_X[i]]);
          const cy = interpolate(m, [0, 1], [u.orbit.y + wob.y, SEL_Y]);
          const isSel = i === SELECTED ? ySel * (1 - yOff) : i === TARGET ? gSel : 0;
          const circle =
            interpolate(m, [0, 1], [64.8, 28]) *
            (1 + dockBump(i)) *
            (1 + (SEL_SCALE - 1) * isSel);
          const S = chipImgSize(circle);
          const curOp = (1 - m) * cin;
          return (
            <React.Fragment key={u.img}>
              <div
                style={{
                  position: "absolute",
                  left: cx - S * chipImgOff.x,
                  top: cy - S * chipImgOff.y,
                  width: S,
                  height: S,
                  opacity: cin * cardOut,
                  scale: String(Math.max(0.001, cin)),
                  zIndex: isSel > 0 ? 13 : 10,
                }}
              >
                <Img src={asset(u.img)} style={{ width: "100%", height: "100%" }} />
              </div>
              {curOp > 0.01 && (
                <CursorArrow
                  x={u.cursor.x + wob.x * 1.3}
                  y={u.cursor.y + wob.y * 1.3}
                  color={u.color}
                  opacity={curOp * cardOut}
                />
              )}
            </React.Fragment>
          );
        })}

        {/* — selector pill — */}
        <div
          style={{
            position: "absolute",
            left: 408 - 68,
            top: 28,
            width: 136,
            height: 40,
            borderRadius: 48,
            background: GLASS,
            backdropFilter: "blur(1.87px)",
            boxShadow: WRAP_SHADOW,
            padding: 4,
            zIndex: 9,
            opacity: pillIn * (1 - pillOut),
            scale: String(1 - pillOut * 0.2),
            translate: `0px ${pillOut * 20}px`,
          }}
        >
          <div
            style={{
              width: 128,
              height: 32,
              borderRadius: 9999,
              background: "#ffffff",
              boxShadow: CARD_SHADOW,
            }}
          />
        </div>

        {/* — selection rings (dash draw → spin) — */}
        <div style={{ position: "absolute", inset: 0, zIndex: 14, opacity: cardOut }}>
          {[
            { i: SELECTED, draw: ringDrawY * (1 - yOff) },
            { i: TARGET, draw: ringDrawG },
          ].map(({ i, draw }) => (
            <svg
              key={i}
              width={52}
              height={52}
              viewBox="0 0 52 52"
              style={{
                position: "absolute",
                left: SEL_X[i] - 26,
                top: SEL_Y - 26,
                rotate: `${ringSpin}deg`,
                opacity: draw > 0 ? 1 : 0,
              }}
            >
              <circle
                cx={26}
                cy={26}
                r={22}
                fill="none"
                stroke={USERS[i].color}
                strokeWidth={2.4}
                strokeDasharray="5 4"
                pathLength={100}
                strokeDashoffset={100 * (1 - draw)}
                strokeLinecap="round"
              />
            </svg>
          ))}
        </div>

        {/* — watch-time card (flips in where the slide was) — */}
        {showCard && (
          <div
            style={{
              position: "absolute",
              left: 408 - boxW / 2,
              top: boxCy - boxH / 2,
              width: boxW,
              height: boxH,
              zIndex: 15,
              opacity: cardOut,
              transform: `perspective(1400px) rotateY(${rotY}deg)`,
              borderRadius: 8,
              background: GLASS,
              backdropFilter: "blur(1.87px)",
              boxShadow: WRAP_SHADOW,
              padding: 4,
            }}
          >
            <div
              style={{
                width: CARD.w,
                height: CARD.h,
                borderRadius: 4,
                background: "#ffffff",
                boxShadow: CARD_SHADOW,
                position: "relative",
                overflow: "hidden",
              }}
            >
              <div style={{ opacity: contentIn }}>
                <div
                  style={{
                    position: "absolute",
                    left: 16,
                    top: 12,
                    fontSize: 24,
                    fontWeight: 500,
                    letterSpacing: -0.24,
                    lineHeight: 1.3,
                    color: TEXT_TERTIARY,
                    whiteSpace: "nowrap",
                  }}
                >
                  Total watch time
                </div>
                <Roll
                  frame={frame}
                  at={SWAP}
                  from={values.watch}
                  to="18m 12s"
                  height={31.2}
                  style={{
                    position: "absolute",
                    left: 16,
                    top: 43,
                    fontSize: 24,
                    fontWeight: 500,
                    letterSpacing: -0.24,
                    lineHeight: 1.3,
                    color: TEXT_PRIMARY,
                    width: 200,
                  }}
                />
                {H1.map((_, i) => {
                  const h = barH(i);
                  const hot = i === tipIdx && tipVisible > 0;
                  return (
                    <div
                      key={i}
                      style={{
                        position: "absolute",
                        left: barLeft(i) - (hot ? 1 : 0),
                        top: BASELINE - h,
                        width: hot ? 4 : 2,
                        height: h,
                        background: hot ? "#000000" : BAR_COLOR,
                      }}
                    />
                  );
                })}
                <div
                  style={{
                    position: "absolute",
                    left: tipX,
                    top: tipTop,
                    background: BG_INVERTED,
                    borderRadius: 36,
                    padding: "6px 16px",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    opacity: tipVisible,
                    whiteSpace: "nowrap",
                  }}
                >
                  <div
                    style={{
                      fontSize: 10,
                      fontWeight: 600,
                      letterSpacing: 0.3,
                      textTransform: "uppercase",
                      lineHeight: 1.33,
                      marginBottom: -2,
                      color: TEXT_TERTIARY,
                    }}
                  >
                    SLIDE {tipIdx + 1}
                  </div>
                  <Roll
                    frame={frame}
                    at={SWAP + 4}
                    from={values.tipFrom}
                    to={fmtSec(secOf(H2[6]))}
                    height={24}
                    center
                    style={{ fontSize: 16, fontWeight: 500, lineHeight: 1.5, color: "#ffffff", width: 84 }}
                  />
                </div>
                <div
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    top: 262,
                    height: 1,
                    background: "rgba(11,15,20,0.08)",
                  }}
                />
                <div style={{ position: "absolute", left: 16, top: 274 }}>
                  <div style={{ fontSize: 14, lineHeight: 1.43, color: TEXT_TERTIARY }}>Completion</div>
                  <div
                    style={{
                      fontSize: 16,
                      fontWeight: 500,
                      lineHeight: 1.5,
                      color: TEXT_PRIMARY,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {completion}%
                  </div>
                </div>
                <div style={{ position: "absolute", left: 158, top: 274 }}>
                  <div style={{ fontSize: 14, lineHeight: 1.43, color: TEXT_TERTIARY }}>Location</div>
                  <Roll
                    frame={frame}
                    at={SWAP + 12}
                    from="United Kingdom"
                    to="Singapore"
                    height={24}
                    style={{ fontSize: 16, fontWeight: 500, lineHeight: 1.5, color: TEXT_PRIMARY, width: 130 }}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* — main cursor (dark) — */}
        {frame >= HOVER_IN && (
          <CursorArrow
            x={curX}
            y={curY}
            color="#17181b"
            opacity={mainCursorIn * (1 - closeExit)}
            dip={clickDip}
          />
        )}
      </div>
    </AbsoluteFill>
  );
};

export const AnalyticsHorizontal: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: "#04060f" }}>
      <Scene />
    </AbsoluteFill>
  );
};
