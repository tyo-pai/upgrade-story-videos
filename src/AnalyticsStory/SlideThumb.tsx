import React from "react";
import { ACCENT, BORDER } from "../ExportStory/DeckSlide";

// Skeleton slide thumbnails — enough shape to read as "different slides"
// without competing with the analytics UI on top of them.

export type ThumbKind =
  | "title"
  | "content"
  | "chart"
  | "pricing"
  | "grid"
  | "list";

const BASE_W = 280;
const BASE_H = 158;

const Bar: React.FC<{ w: number; dark?: boolean; h?: number }> = ({
  w,
  dark = false,
  h = 10,
}) => (
  <div
    style={{
      width: w,
      height: h,
      borderRadius: h / 2,
      background: dark ? "#c9c8c4" : "#e9e9e7",
    }}
  />
);

export const SlideThumb: React.FC<{ kind: ThumbKind; width?: number }> = ({
  kind,
  width = BASE_W,
}) => {
  const s = width / BASE_W;
  return (
    <div
      style={{
        width,
        height: BASE_H * s,
        borderRadius: 10 * s,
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
          padding: 20,
          display: "flex",
          flexDirection: "column",
          gap: 10,
        }}
      >
        {kind === "title" && (
          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 10,
            }}
          >
            <Bar w={150} dark h={14} />
            <Bar w={90} />
          </div>
        )}
        {kind === "content" && (
          <>
            <Bar w={110} dark />
            <div style={{ display: "flex", gap: 14, flex: 1 }}>
              <div
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  gap: 9,
                  justifyContent: "center",
                }}
              >
                <Bar w={110} />
                <Bar w={95} />
                <Bar w={104} />
              </div>
              <div
                style={{
                  width: 74,
                  borderRadius: 8,
                  background: "#e9e9e7",
                }}
              />
            </div>
          </>
        )}
        {kind === "chart" && (
          <>
            <Bar w={110} dark />
            <div
              style={{
                display: "flex",
                gap: 12,
                flex: 1,
                alignItems: "flex-end",
                padding: "0 30px",
              }}
            >
              {[34, 48, 62, 82].map((h, i) => (
                <div
                  key={i}
                  style={{
                    flex: 1,
                    height: h,
                    borderRadius: 4,
                    background: i === 3 ? "#a5c9f2" : "#e9e9e7",
                  }}
                />
              ))}
            </div>
          </>
        )}
        {kind === "pricing" && (
          <>
            <Bar w={80} dark />
            <div style={{ display: "flex", gap: 12, flex: 1 }}>
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  style={{
                    flex: 1,
                    borderRadius: 8,
                    background: i === 1 ? "rgba(35,131,226,0.18)" : "#f0f0ee",
                    border: i === 1 ? `2px solid ${ACCENT}` : "2px solid transparent",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 7,
                  }}
                >
                  <Bar w={36} dark h={8} />
                  <Bar w={26} h={7} />
                </div>
              ))}
            </div>
          </>
        )}
        {kind === "grid" && (
          <>
            <Bar w={80} dark />
            <div
              style={{
                display: "flex",
                gap: 18,
                flex: 1,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 7,
                  }}
                >
                  <div
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 16,
                      background: "#d9d8d4",
                    }}
                  />
                  <Bar w={34} h={7} />
                </div>
              ))}
            </div>
          </>
        )}
        {kind === "list" && (
          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              gap: 13,
              justifyContent: "center",
            }}
          >
            {[150, 120, 136, 104].map((w, i) => (
              <div
                key={i}
                style={{ display: "flex", gap: 10, alignItems: "center" }}
              >
                <div
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: 4,
                    background: "#c9c8c4",
                    flex: "none",
                  }}
                />
                <Bar w={w} h={9} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
