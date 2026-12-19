"use client";

import { useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { weddingConfig } from "@/config/weddingConfig";

type Phase = "locked" | "revealing" | "open";

function silenceVideo(video: HTMLVideoElement | null) {
  if (!video) return;
  video.muted = true;
  video.defaultMuted = true;
  video.loop = false;
  video.playsInline = true;
  video.setAttribute("playsinline", "true");
  video.setAttribute("webkit-playsinline", "true");
  video.setAttribute("disablepictureinpicture", "true");
  video.removeAttribute("loop");
  video.controls = false;
  video.preload = "auto";
}

export function OpeningGate({
  phase,
  onUnlock,
  onOpen,
}: {
  phase: Phase;
  onUnlock: () => void;
  onOpen: () => void;
}) {
  const FADE_MS = weddingConfig.opening.crossfadeMs;
  const LEAD_S = FADE_MS / 1000;
  const PLAYBACK_RATE = weddingConfig.opening.playbackRate;
  const reduce = useReducedMotion() === true;
  const videoRef = useRef<HTMLVideoElement>(null);
  const hasStartedPlayRef = useRef(false);
  const hasStartedFadeRef = useRef(false);
  const openedRef = useRef(false);
  const videoHasStartedRef = useRef(false);
  const fadeTimerRef = useRef<number | null>(null);

  const [isFadingOut, setIsFadingOut] = useState(false);
  const [isOpeningDone, setIsOpeningDone] = useState(false);
  const [coverVisible, setCoverVisible] = useState(true);
  const [overlayOpacity, setOverlayOpacity] = useState(1);

  useEffect(() => {
    const video = videoRef.current;
    silenceVideo(video);
    return () => {
      if (fadeTimerRef.current !== null) {
        window.clearTimeout(fadeTimerRef.current);
        fadeTimerRef.current = null;
      }
    };
  }, []);

  function finishOpening() {
    if (openedRef.current) return;
    openedRef.current = true;
    setIsOpeningDone(true);
    onOpen();
  }

  function beginHeroDissolve() {
    if (hasStartedFadeRef.current || isOpeningDone) return;
    hasStartedFadeRef.current = true;
    setIsFadingOut(true);
    onOpen();

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setOverlayOpacity(0);
      });
    });

    if (fadeTimerRef.current !== null) window.clearTimeout(fadeTimerRef.current);
    fadeTimerRef.current = window.setTimeout(() => {
      fadeTimerRef.current = null;
      const video = videoRef.current;
      if (video) {
        try {
          video.pause();
        } catch {
          // Ignore.
        }
      }
      finishOpening();
    }, FADE_MS + 50);
  }

  function revealVideoIfReady() {
    const video = videoRef.current;
    if (!video || !videoHasStartedRef.current) return;
    if (video.currentTime > 0.05) {
      setCoverVisible(false);
    }
  }

  function onPlaying() {
    videoHasStartedRef.current = true;
    revealVideoIfReady();
  }

  function onTimeUpdate() {
    revealVideoIfReady();
    if (hasStartedFadeRef.current || !hasStartedPlayRef.current) return;
    const video = videoRef.current;
    if (!video || !(video.duration > 0)) return;
    if (video.currentTime >= video.duration - LEAD_S) {
      beginHeroDissolve();
    }
  }

  function onEnded() {
    if (!hasStartedFadeRef.current) beginHeroDissolve();
  }

  function tap() {
    if (hasStartedPlayRef.current) return;
    if (phase !== "locked") return;
    hasStartedPlayRef.current = true;
    onUnlock();

    if (reduce) {
      onOpen();
      finishOpening();
      return;
    }

    const video = videoRef.current;
    if (!video) {
      beginHeroDissolve();
      return;
    }
    silenceVideo(video);
    try {
      video.currentTime = 0;
      video.playbackRate = PLAYBACK_RATE;
    } catch {
      // Ignore seek / rate before metadata.
    }
    void video.play().catch(() => {
      beginHeroDissolve();
    });
  }

  if (phase === "open" && isOpeningDone) return null;
  if (isOpeningDone && phase !== "locked") return null;

  const locked = phase === "locked" && !hasStartedPlayRef.current;

  return (
    <div
      className="pointer-events-none absolute inset-0 z-50 mx-auto h-[100dvh] w-full max-w-[480px] overflow-hidden bg-[#FBF6EC] opacity-100"
      style={{
        opacity: overlayOpacity,
        transition: isFadingOut ? `opacity ${FADE_MS}ms ease-out` : "none",
        backgroundColor: "#FBF6EC",
      }}
    >
      {locked ? (
        <button
          type="button"
          className="pointer-events-auto absolute inset-0 z-[62] cursor-pointer bg-transparent"
          aria-label="Tap to Open"
          onClick={tap}
        />
      ) : null}

      {!isOpeningDone ? (
        <video
          ref={videoRef}
          src={weddingConfig.assets.envelopeOpen}
          poster="/images/opening.png"
          muted
          playsInline
          preload="auto"
          controls={false}
          loop={false}
          disablePictureInPicture
          className="envelope-video pointer-events-none absolute inset-0 z-[5] h-[100dvh] w-full object-cover object-center opacity-100"
          onPlaying={onPlaying}
          onTimeUpdate={onTimeUpdate}
          onEnded={onEnded}
          aria-hidden
        />
      ) : null}

      {coverVisible && !isOpeningDone ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={weddingConfig.assets.opening}
            alt=""
            className="pointer-events-none absolute inset-0 z-[60] h-[100dvh] w-full object-cover opacity-100"
          />
          <div
            className="pointer-events-none absolute inset-0 z-[61]"
            aria-hidden
          >
            <span
              className="font-script m-0 text-[clamp(2.3rem,11vw,3.15rem)] leading-none text-[#7C5828] drop-shadow-[0_1px_8px_rgba(255,246,220,0.9)]"
              style={{
                position: "absolute",
                top: "29.0%",
                left: "31.5%",
                transform: "translate(-50%, -50%)",
              }}
            >
              {weddingConfig.groomName}
            </span>
            <span
              className="font-script m-0 text-[clamp(2.3rem,11vw,3.15rem)] leading-none text-[#7C5828] drop-shadow-[0_1px_8px_rgba(255,246,220,0.9)]"
              style={{
                position: "absolute",
                top: "29.0%",
                left: "65.5%",
                transform: "translate(-50%, -50%)",
              }}
            >
              {weddingConfig.brideName}
            </span>
          </div>
        </>
      ) : null}
    </div>
  );
}
