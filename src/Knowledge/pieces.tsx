import React from "react";
import { ACCENT, BORDER, INK, MUTED } from "../ExportStory/DeckSlide";

// Pieces for topic 04 — the knowledge-base story.

export const FILES = [
  { name: "Company_Overview.pdf", label: "PDF", color: "#D93025" },
  { name: "Growth_Strategy_Revenue.xlsx", label: "XLSX", color: "#1EA95C" },
  { name: "Market_Segmentation.ppt", label: "PPT", color: "#C43E1C" },
];

export const FileCard: React.FC<{ index: number; width?: number }> = ({
  index,
  width = 420,
}) => {
  const f = FILES[index];
  const s = width / 420;
  return (
    <div
      style={{
        width,
        display: "flex",
        alignItems: "center",
        gap: 16 * s,
        background: "#ffffff",
        border: `1px solid ${BORDER}`,
        borderRadius: 14 * s,
        padding: 16 * s,
        boxShadow: "0 12px 32px rgba(15,15,15,0.10)",
        fontFamily:
          'ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif',
      }}
    >
      <div
        style={{
          width: 56 * s,
          height: 56 * s,
          borderRadius: 12 * s,
          background: f.color,
          color: "#fff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 16 * s,
          fontWeight: 700,
          flex: "none",
        }}
      >
        {f.label}
      </div>
      <div
        style={{
          fontSize: 21 * s,
          fontWeight: 600,
          color: INK,
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
        }}
      >
        {f.name}
      </div>
    </div>
  );
};

// The generated deck: an investor slide whose hero number is real,
// lifted straight from the uploaded spreadsheet.
const BASE_W = 880;
const BASE_H = 495;

export const InvestorSlide: React.FC<{
  width?: number;
  build?: number; // 0..1 staged reveal
  arr?: number; // 0..1 → $0.0M..$4.2M
  highlight?: number; // 0..1 ring around the number
}> = ({ width = BASE_W, build = 1, arr = 1, highlight = 0 }) => {
  const s = width / BASE_W;
  const show = (t: number) => build >= t;
  const arrValue = (4.2 * arr).toFixed(1);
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
          padding: "52px 56px",
          fontFamily:
            'ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif',
          color: INK,
        }}
      >
        <div
          style={{
            fontSize: 40,
            fontWeight: 700,
            letterSpacing: "-0.02em",
            opacity: show(0.15) ? 1 : 0,
          }}
        >
          Q3 Investor Update
        </div>
        <div
          style={{
            width: 56,
            height: 6,
            borderRadius: 3,
            background: ACCENT,
            marginTop: 14,
            opacity: show(0.25) ? 1 : 0,
          }}
        />
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            marginTop: 44,
          }}
        >
          <div style={{ opacity: show(0.45) ? 1 : 0 }}>
            <div
              style={{
                display: "inline-block",
                position: "relative",
                borderRadius: 16,
                padding: "6px 14px",
                margin: "-6px -14px",
                boxShadow:
                  highlight > 0
                    ? `0 0 0 ${3 * highlight}px ${ACCENT}, 0 0 ${34 * highlight}px rgba(35,131,226,${0.35 * highlight})`
                    : "none",
              }}
            >
              <div
                style={{
                  fontSize: 86,
                  fontWeight: 700,
                  letterSpacing: "-0.03em",
                  lineHeight: 1,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                ${arrValue}M
              </div>
            </div>
            <div style={{ fontSize: 21, color: MUTED, marginTop: 14 }}>
              Annual recurring revenue
            </div>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              gap: 22,
              height: 248,
              opacity: show(0.7) ? 1 : 0,
            }}
          >
            {[110, 150, 190, 248].map((h, i) => (
              <div
                key={i}
                style={{
                  width: 58,
                  height: h * (show(0.85) ? 1 : 0.5),
                  borderRadius: "6px 6px 2px 2px",
                  background: ["#a5c9f2", "#7db1ec", "#4f97e6", "#2383e2"][i],
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
