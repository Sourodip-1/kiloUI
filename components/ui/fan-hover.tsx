"use client";

import * as React from "react";

export type FanHoverPreset = "library" | "gallery";

export interface FanDeckItem {
  id: string;
  count: string;
  title: string;
  subtitle: string;
  images: string[];
}

export interface FanHoverProps {
  preset?: FanHoverPreset;
  items?: FanDeckItem[];
  /** Total angular spread in degrees when fanned open. */
  spread?: number;
  /** Upward lift in px when hovered. */
  lift?: number;
  /** Number of stacked backing card layers (2..7). */
  layers?: number;
  /** Vertical offset step in px between resting layers. */
  layerStep?: number;
  /** Opacity of non-hovered sibling decks (0.1..1). */
  dimOpacity?: number;
  /** Blur in px applied to non-hovered sibling decks. */
  blur?: number;
  /** Card corner radius in px. */
  radius?: number;
  /** Show numeric counts below each deck. */
  showCounts?: boolean;
  /** Show titles and subtitles below each deck. */
  showCaptions?: boolean;
  className?: string;
}

const LIBRARY_ITEMS: FanDeckItem[] = [
  {
    id: "components",
    count: "220+",
    title: "Components",
    subtitle: "9 categories",
    images: [
      "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1558591710-4b4a1ae0f04d?auto=format&fit=crop&w=600&q=80",
    ],
  },
  {
    id: "shaders",
    count: "48",
    title: "Shaders & 3D",
    subtitle: "WebGL2 & physics",
    images: [
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=600&q=80",
    ],
  },
  {
    id: "heroes",
    count: "32",
    title: "Hero Sections",
    subtitle: "Interactive landings",
    images: [
      "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=600&q=80",
    ],
  },
  {
    id: "icons",
    count: "152",
    title: "Vector Icons",
    subtitle: "Animated loaders & UI",
    images: [
      "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1511447333015-45b65e60f6d5?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&w=600&q=80",
    ],
  },
  {
    id: "agentic",
    count: "14",
    title: "Agent Kit",
    subtitle: "Swarms, diffs, prompts",
    images: [
      "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1526498460520-4c246339dccb?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1504639725590-34d0984388bd?auto=format&fit=crop&w=600&q=80",
    ],
  },
];

const GALLERY_ITEMS: FanDeckItem[] = [
  {
    id: "citrus",
    count: "01",
    title: "Color Stories",
    subtitle: "Editorial portraits",
    images: [
      "https://cdn.21st.dev/assets/mirror/3b/3bb078492f3e6b7b2e411adcb66efb67de1d868a71023567df7e49770caf2759.webp",
      "https://cdn.21st.dev/assets/mirror/3c/3cbe946fb0d67e3ea99ee0c861b1f9a4257f181200234bd461298577e3902b20.webp",
      "https://cdn.21st.dev/assets/mirror/5e/5eea8fe53aa88dd9aba2e1cbcce10d5cb3b74462d4bc28d75f714c265cafbabf.webp",
    ],
  },
  {
    id: "motion",
    count: "02",
    title: "Motion Studies",
    subtitle: "Long exposure blur",
    images: [
      "https://cdn.21st.dev/assets/mirror/96/96534974eb49bb0e5a352f251a69da6a4b11a6c691eaa20df96e8c21b665e569.webp",
      "https://cdn.21st.dev/assets/mirror/0a/0aabcb5a22e5bc67dcb561d7b544bd52d518d3040b2f6a45e348d2c77b7e92a0.webp",
      "https://cdn.21st.dev/assets/mirror/a6/a692ef8f461284b6a292a85bb4c5c284d3cbb7cab8134417e9aeb3f31abf4cee.webp",
    ],
  },
  {
    id: "tailor",
    count: "03",
    title: "Tailoring",
    subtitle: "Autumn silhouettes",
    images: [
      "https://cdn.21st.dev/assets/mirror/b2/b20736eb1c9511339d0a6dd78b1688b28479e964e741044a08c3dfa5aa7a7cb9.webp",
      "https://cdn.21st.dev/assets/mirror/a9/a9a19a4c073cd0d7098c51866a2a1e0f4caf67c042c38c4f47101b2d9e215568.webp",
      "https://cdn.21st.dev/assets/mirror/3e/3e9a39eb7c2d9ec200ae5c009a2556580e4447f25212ee08985792e6626ecb59.webp",
    ],
  },
  {
    id: "stage",
    count: "04",
    title: "Night Stage",
    subtitle: "Chromatic trails",
    images: [
      "https://cdn.21st.dev/assets/mirror/a4/a46338d079106c75d677588e79e0c89dd6ed83bb1cef4e891d7d0f90eba522f6.webp",
      "https://cdn.21st.dev/assets/mirror/f7/f7855a5859c4f254cec2a6a8ce3313196276bd1996b50cdb011c137abc5e6774.webp",
      "https://cdn.21st.dev/assets/mirror/56/568de028f92375c3a70e1ec1a3755c218f95e2a7813d5bd5580195da66bebea6.webp",
    ],
  },
  {
    id: "summer",
    count: "05",
    title: "Summer Issue",
    subtitle: "Coastal daylight",
    images: [
      "https://cdn.21st.dev/assets/mirror/88/8817490ab1af62dc8becfbc2c122b30c678b995f1e1e6fc1011538899d2f64bf.webp",
      "https://cdn.21st.dev/assets/mirror/da/da1c0eb311d45b394f85d1629b83535cacb1386044c497a9bc24d83544b7fadb.webp",
      "https://cdn.21st.dev/assets/mirror/b2/b2ac414c4abb2616d3e6aa5648bfd128dd69032ba412259a0ec170b792f7187f.webp",
    ],
  },
];

export function FanHover({
  preset = "library",
  items,
  spread = 27,
  lift = 10,
  layers = 6,
  layerStep = 5,
  dimOpacity = 0.4,
  blur = 3,
  radius = 12,
  showCounts = true,
  showCaptions = true,
  className = "",
}: FanHoverProps) {
  const resolvedItems =
    items ?? (preset === "gallery" ? GALLERY_ITEMS : LIBRARY_ITEMS);
  const clampedLayers = Math.max(2, Math.min(7, Math.round(layers)));
  const [hoveredIdx, setHoveredIdx] = React.useState<number | null>(null);
  const [reduced, setReduced] = React.useState<boolean>(false);

  React.useEffect(() => {
    setReduced(
      typeof window !== "undefined" &&
        Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)
    );
  }, []);

  return (
    <div
      className={`w-full px-4 py-10 select-none ${className}`}
      onMouseLeave={() => setHoveredIdx(null)}
    >
      <div className="mx-auto grid max-w-[1040px] grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5">
        {resolvedItems.map((item, deckIdx) => {
          const isHovered = hoveredIdx === deckIdx;
          const isDimmed = hoveredIdx !== null && !isHovered;

          return (
            <div
              key={item.id}
              tabIndex={0}
              onMouseEnter={() => setHoveredIdx(deckIdx)}
              onFocus={() => setHoveredIdx(deckIdx)}
              onBlur={() => setHoveredIdx(null)}
              onClick={() =>
                setHoveredIdx((prev) => (prev === deckIdx ? null : deckIdx))
              }
              className="group relative flex cursor-pointer flex-col outline-none"
              style={{
                opacity: isDimmed ? dimOpacity : 1,
                filter: isDimmed && !reduced ? `blur(${blur}px)` : "blur(0px)",
                transition:
                  "opacity 320ms cubic-bezier(0.22, 1, 0.36, 1), filter 320ms cubic-bezier(0.22, 1, 0.36, 1)",
              }}
            >
              {/* Stacked Card Deck */}
              <div
                className="relative mb-5 aspect-[1.6/1] w-full"
                style={{ perspective: "900px" }}
              >
                {Array.from({ length: clampedLayers }).map((_, layerIdx) => {
                  // layerIdx 0 is deepest back, clampedLayers - 1 is front face
                  const depthFromFront = clampedLayers - 1 - layerIdx;
                  const isFront = depthFromFront === 0;
                  const imgUrl =
                    item.images[depthFromFront % item.images.length] ??
                    item.images[0];

                  // Resting stack offset
                  const restY = -depthFromFront * layerStep;
                  const restScale = 1 - depthFromFront * 0.032;

                  // Fanned hover geometry
                  const norm =
                    clampedLayers > 1
                      ? layerIdx / (clampedLayers - 1) - 0.5
                      : 0;
                  const fanAngle = isHovered && !reduced ? norm * spread : 0;
                  const fanX = isHovered && !reduced ? norm * 32 : 0;
                  const fanY =
                    isHovered && !reduced
                      ? -lift - Math.abs(norm) * 6 - depthFromFront * 2
                      : restY;
                  const fanScale =
                    isHovered && !reduced
                      ? 1 - depthFromFront * 0.02
                      : restScale;

                  const delayMs = isHovered ? layerIdx * 25 : 0;

                  return (
                    <div
                      key={layerIdx}
                      className="absolute inset-0 overflow-hidden border border-white/10 bg-[#1E1E1E] shadow-xl"
                      style={{
                        borderRadius: `${radius}px`,
                        zIndex: layerIdx + 1,
                        transformOrigin: "bottom center",
                        transform: `translate3d(${fanX.toFixed(1)}px, ${fanY.toFixed(
                          1
                        )}px, 0) rotate(${fanAngle.toFixed(2)}deg) scale(${fanScale.toFixed(
                          3
                        )})`,
                        transition: reduced
                          ? "none"
                          : `transform 460ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms, box-shadow 300ms ease`,
                      }}
                    >
                      {(isFront || isHovered) && (
                        <>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={imgUrl}
                            alt={isFront ? item.title : ""}
                            draggable={false}
                            className={`h-full w-full object-cover transition-opacity duration-300 ${
                              isFront
                                ? "opacity-100"
                                : "opacity-65 brightness-75"
                            }`}
                          />
                        </>
                      )}
                      {!isFront && !isHovered && (
                        <div
                          aria-hidden="true"
                          className="h-full w-full bg-gradient-to-b from-white/[0.06] to-transparent"
                        />
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Count & Captions */}
              {showCounts && (
                <div className="text-[28px] leading-none font-semibold tracking-tight text-white tabular-nums">
                  {item.count}
                </div>
              )}

              {showCaptions && (
                <div className={showCounts ? "mt-2" : "mt-0"}>
                  <div className="text-xs font-medium text-white/95">
                    {item.title}
                  </div>
                  <div className="mt-0.5 text-[11px] leading-snug text-white/50">
                    {item.subtitle}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default FanHover;
