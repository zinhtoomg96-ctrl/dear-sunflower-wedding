"use client";

import { weddingConfig } from "@/config/weddingConfig";

export function HeroScene() {
  return (
    <div className="relative h-[100dvh] w-full overflow-hidden bg-[#f6e7c8]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={weddingConfig.assets.hero}
        alt=""
        className="h-[100dvh] w-full object-cover"
      />

      <p
        className="font-padauk pointer-events-none m-0 max-w-[88%] text-center text-[0.78rem] leading-relaxed text-[#7C5828] drop-shadow-[0_1px_8px_rgba(255,252,240,0.95)] sm:text-sm"
        style={{
          position: "absolute",
          top: "31.2%",
          left: "50%",
          transform: "translate(-50%, -50%)",
        }}
      >
        {weddingConfig.event.heroDateLine.my}
      </p>

      <span
        className="font-script pointer-events-none m-0 text-[clamp(2.15rem,10vw,3rem)] leading-none text-[#7C5828] drop-shadow-[0_1px_10px_rgba(255,252,240,0.95)]"
        style={{
          position: "absolute",
          top: "19.8%",
          left: "32%",
          transform: "translate(-50%, -50%)",
        }}
      >
        {weddingConfig.groomName}
      </span>

      <span
        className="font-script pointer-events-none m-0 text-[clamp(2.15rem,10vw,3rem)] leading-none text-[#7C5828] drop-shadow-[0_1px_10px_rgba(255,252,240,0.95)]"
        style={{
          position: "absolute",
          top: "19.8%",
          left: "66.5%",
          transform: "translate(-50%, -50%)",
        }}
      >
        {weddingConfig.brideName}
      </span>

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={weddingConfig.assets.coupleCutout}
        alt={`${weddingConfig.groomName} & ${weddingConfig.brideName}`}
        style={{
          position: "absolute",
          bottom: "0%",
          left: "50%",
          width: "92%",
          transform: "translateX(-50%)",
          pointerEvents: "none",
        }}
      />
    </div>
  );
}
