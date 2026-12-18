"use client";

import * as React from "react";
import { TuckPileFooter, TuckPhoto } from "@/registry/ui/tuck-pile-footer";
import { OrbitalHorizon } from "@/registry/ui/orbital-horizon";
import { CircularGallery } from "@/registry/ui/circular-gallery";
import { SpotlightIrisHero } from "@/registry/ui/spotlight-iris-hero";
import PendulumWipeHero from "@/registry/ui/pendulum-wipe-hero";

const KILO_CARD_META: TuckPhoto[] = [
  { src: "", alt: "Orbital Horizon WebGL2 Shader" },
  { src: "", alt: "Circular Gallery Ring Physics" },
  { src: "", alt: "Spotlight Iris Optical Loupe Hero" },
  { src: "", alt: "Pendulum Wipe Dual-Polarity Hero" },
];

export function KiloTuckFooter({ className }: { className?: string }) {
  const renderPhoto = React.useCallback((_photo: TuckPhoto, index: number) => {
    const label =
      index === 0
        ? "Orbital Horizon"
        : index === 1
        ? "Circular Gallery"
        : index === 2
        ? "Spotlight Iris"
        : "Pendulum Wipe";

    return (
      <div className="relative w-full h-full bg-[#090a0d] overflow-hidden select-none pointer-events-none">
        {index === 0 && (
          <OrbitalHorizon
            preset="Dawn"
            interactive={false}
            autoAurora={true}
            className="w-full h-full"
          />
        )}
        {index === 1 && (
          <div className="w-full h-full bg-[#0d0e11] flex items-center justify-center">
            <CircularGallery
              radiusPercent={32}
              itemWidth={56}
              itemHeight={76}
              borderRadius={6}
              autoSpin={8}
              enableDrag={false}
              enableLightbox={false}
              showNumbers={false}
              className="w-full h-full min-h-0"
            />
          </div>
        )}
        {index === 2 && (
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "250%",
              height: "250%",
              transform: "scale(0.4)",
              transformOrigin: "top left",
            }}
          >
            <SpotlightIrisHero
              height="100%"
              primaryHeadline={"X-RAY\nOPTICS."}
              revealHeadline={"INSPECT\nLAYERS."}
              tagline=""
              lensRadius={90}
              palette="monochrome-xray"
              showNav={false}
              showReticle={false}
            />
          </div>
        )}
        {index === 3 && (
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "250%",
              height: "250%",
              transform: "scale(0.4)",
              transformOrigin: "top left",
            }}
          >
            <PendulumWipeHero
              height="100%"
              tagline=""
              ctaLabel=""
              showNav={false}
            />
          </div>
        )}

        <div className="absolute inset-x-0 bottom-0 pt-5 pb-2 px-2.5 bg-gradient-to-t from-black/90 via-black/55 to-transparent">
          <span className="block font-mono text-[9px] font-semibold tracking-wider uppercase text-white/90 truncate">
            {label}
          </span>
        </div>
      </div>
    );
  }, []);

  return (
    <TuckPileFooter
      className={className}
      photos={KILO_CARD_META}
      renderPhoto={renderPhoto}
      height="620px"
    />
  );
}

export default KiloTuckFooter;
