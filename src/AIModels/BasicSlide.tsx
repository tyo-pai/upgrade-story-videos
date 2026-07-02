import React from "react";
import { BORDER } from "../ExportStory/DeckSlide";

// What the standard model gives you: correct, complete… and flat.
// Plain text, no hierarchy, no color. The foil for the advanced build.

const BASE_W = 880;
const BASE_H = 495;

export const BasicSlide: React.FC<{
  width?: number;
  progress?: number; // reveals title + bullets one by one
}> = ({ width = BASE_W, progress = 1 }) => {
  const s = width / BASE_W;
  const show = (i: number) => progress >= (i + 1) / 4;
  return (
    <div
      style={{
        width,
        height: BASE_H * s,
        borderRadius: 12 * s,
        background: "#ffffff",
        border: `1px solid ${BORDER}`,
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: BASE_W,
          height: BASE_H,
          transform: `scale(${s})`,
          transformOrigin: "top left",
          padding: "60px 64px",
          fontFamily: "Arial, Helvetica, sans-serif",
          color: "#444444",
        }}
      >
        <div
          style={{
            fontSize: 34,
            fontWeight: 700,
            color: "#333333",
            opacity: show(0) ? 1 : 0,
          }}
        >
          Q3 Revenue Update
        </div>
        <div
          style={{
            width: 752,
            height: 2,
            background: "#dddddd",
            margin: "22px 0 34px",
            opacity: show(0) ? 1 : 0,
          }}
        />
        {[
          "Revenue grew this quarter",
          "Up 32% compared to last year",
          "Outlook for Q4 remains positive",
        ].map((line, i) => (
          <div
            key={line}
            style={{
              fontSize: 24,
              lineHeight: 2.1,
              opacity: show(i + 1) ? 1 : 0,
            }}
          >
            {"•"} {line}
          </div>
        ))}
      </div>
    </div>
  );
};
