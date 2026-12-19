"use client";

import { MapPin } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { HeroScene } from "@/components/hero-scene";
import { OpeningGate } from "@/components/opening-gate";
import { weddingConfig } from "@/config/weddingConfig";
import { copy, type Language } from "@/lib/copy";

const inkEase = [0.22, 1, 0.36, 1] as const;
const REVEAL_DURATION = 0.7;
const REVEAL_Y = 24;
const STAGGER = 0.1;
const VENUE_STAGGER = 0.15;
const VENUE_REVEAL_Y = 20;
const CARD_REVEAL = {
  duration: 0.8,
  ease: "easeOut" as const,
};
const TIME_IMAGE = { width: 832, height: 1247 };
const COUNTDOWN_FRAMES = [
  { left: 76, right: 217, y: 656 },
  { left: 256, right: 395, y: 656 },
  { left: 434, right: 574, y: 656 },
  { left: 614, right: 753, y: 656 },
] as const;
const COUNTDOWN_TYPE = {
  fontSize: "clamp(24px, 6.5vw, 30px)",
  fontWeight: 700,
} as const;

function face(language: Language) {
  if (language === "my") return "font-padauk";
  if (language === "ja") return "font-mincho";
  return "font-display";
}

function staggerParent(reduce: boolean, stagger = STAGGER) {
  return {
    hidden: {},
    visible: {
      transition: reduce
        ? { duration: 0 }
        : { staggerChildren: stagger, delayChildren: 0.06 },
    },
  };
}

function cardReveal(reduce: boolean) {
  return {
    initial: reduce ? false : { opacity: 0, y: 28, scale: 0.98 },
    whileInView: { opacity: 1, y: 0, scale: 1 },
    viewport: { once: true, amount: 0.18 },
    transition: reduce ? { duration: 0 } : CARD_REVEAL,
  } as const;
}

function fadeUp(reduce: boolean) {
  return {
    hidden: reduce ? { opacity: 1, y: 0 } : { opacity: 0, y: REVEAL_Y },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: reduce ? 0 : REVEAL_DURATION, ease: inkEase },
    },
  };
}

const RSVP_FIELD_COUNT = 15;

function rsvpField(reduce: boolean, order: number) {
  return {
    initial: reduce ? false : { opacity: 0, y: 18 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.2 },
    transition: reduce
      ? { duration: 0 }
      : {
          duration: 0.55,
          delay: (RSVP_FIELD_COUNT - 1 - order) * 0.06,
          ease: "easeOut" as const,
        },
  } as const;
}

function venueLine(reduce: boolean, order = 0) {
  return {
    hidden: reduce ? { opacity: 1, y: 0 } : { opacity: 0, y: VENUE_REVEAL_Y },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: reduce ? 0 : REVEAL_DURATION,
        delay: reduce ? 0 : order * VENUE_STAGGER,
        ease: inkEase,
      },
    },
  };
}

function useCountdownAnchors() {
  const ref = useRef<HTMLDivElement>(null);
  const [points, setPoints] = useState(
    COUNTDOWN_FRAMES.map(() => ({ top: "52.8%", left: "50%" })),
  );

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const update = () => {
      const width = node.clientWidth;
      const height = node.clientHeight;
      if (!(width > 0 && height > 0)) return;
      const scale = Math.max(
        width / TIME_IMAGE.width,
        height / TIME_IMAGE.height,
      );
      const dx = (width - TIME_IMAGE.width * scale) / 2;
      const dy = (height - TIME_IMAGE.height * scale) / 2;
      setPoints(
        COUNTDOWN_FRAMES.map((frame) => {
          const frameLeft = dx + frame.left * scale;
          const frameRight = dx + frame.right * scale;
          const visibleLeft = Math.max(0, frameLeft);
          const visibleRight = Math.min(width, frameRight);
          return {
            top: `${dy + frame.y * scale}px`,
            left: `${(visibleLeft + visibleRight) / 2}px`,
          };
        }),
      );
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return { ref, points };
}

function useCountdown(target: string) {
  const [parts, setParts] = useState<[number, number, number, number] | null>(
    null,
  );

  useEffect(() => {
    const tick = () => {
      const distance = Math.max(0, new Date(target).getTime() - Date.now());
      const days = Math.floor(distance / 86400000);
      const hours = Math.floor((distance % 86400000) / 3600000);
      const minutes = Math.floor((distance % 3600000) / 60000);
      const seconds = Math.floor((distance % 60000) / 1000);
      setParts([days, hours, minutes, seconds]);
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [target]);

  return parts;
}

function SectionFeathers() {
  return (
    <>
      <div className="section-feather section-feather-top" aria-hidden />
      <div className="section-feather section-feather-bottom" aria-hidden />
    </>
  );
}

export function InvitationScroll({
  language,
  phase,
  onUnlock,
  onOpen,
}: {
  language: Language;
  phase: "locked" | "revealing" | "open";
  onUnlock: () => void;
  onOpen: () => void;
}) {
  const text = copy[language];
  const script = face(language);
  const parts = useCountdown(weddingConfig.event.weddingAt);
  const countdown = useCountdownAnchors();
  const reduce = useReducedMotion() === true;
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isDuplicate, setIsDuplicate] = useState(false);
  const [deadlineClosed, setDeadlineClosed] = useState(false);
  const [hasChildren, setHasChildren] = useState(false);
  const formalLines = text.formal.split("\n");

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(
        weddingConfig.rsvp.localStorageKey,
      );
      if (stored === "duplicate") setIsDuplicate(true);
      else if (stored === "success") setIsSubmitted(true);
    } catch {
      // Private browsing can block storage.
    }
    setDeadlineClosed(
      Date.now() > new Date(weddingConfig.event.rsvpDeadlineAt).getTime(),
    );
  }, []);

  function onReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    if (!name) return;
    const payload = {
      name,
      phone: String(data.get("phone") ?? "").trim(),
      email: String(data.get("email") ?? "").trim(),
      side: String(data.get("side") ?? ""),
      attendance: String(data.get("attendance") ?? ""),
      accompanying: String(data.get("accompanying") ?? "").trim(),
      hasChildren: hasChildren ? "yes" : "no",
      guests: String(data.get("guests") ?? "1").trim() || "1",
      diet: String(data.get("diet") ?? "").trim(),
      wishes: String(data.get("wishes") ?? "").trim(),
      at: new Date().toISOString(),
    };
    try {
      const existing = window.localStorage.getItem(
        weddingConfig.rsvp.localStorageKey,
      );
      if (existing === "success") {
        setIsDuplicate(true);
        return;
      }
      window.localStorage.setItem(
        weddingConfig.rsvp.localStorageKey,
        "success",
      );
      const wishesRaw = window.localStorage.getItem(
        weddingConfig.rsvp.wishesStorageKey,
      );
      const wishes = wishesRaw ? (JSON.parse(wishesRaw) as unknown[]) : [];
      wishes.push(payload);
      window.localStorage.setItem(
        weddingConfig.rsvp.wishesStorageKey,
        JSON.stringify(wishes),
      );
    } catch {
      // Ignore storage failures and still thank the guest.
    }
    setIsSubmitted(true);
  }

  return (
    <article className="relative z-10 mx-auto w-full max-w-[480px] overflow-x-clip bg-[#f6e7c8] text-[#6a4a22] shadow-[0_0_40px_rgba(124,88,40,0.12)]">
      <section
        className="relative mx-auto h-[100dvh] w-full max-w-[480px] overflow-hidden bg-[#f6e7c8]"
        aria-label={`${weddingConfig.groomName} & ${weddingConfig.brideName}`}
        id="intro"
      >
        <HeroScene />
        <div className="section-feather section-feather-bottom" aria-hidden />
        <button
          type="button"
          className={`bg-[#FFFDF7]/85 backdrop-blur-sm border border-[#B8862D]/50 text-[#6B4A1E] px-5 py-2 rounded-full shadow-sm ${script}`}
          style={{
            position: "absolute",
            bottom: "3.5%",
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 30,
            opacity: phase === "open" ? 1 : 0,
            pointerEvents: phase === "open" ? "auto" : "none",
            transition: "opacity 400ms ease-out",
          }}
          onClick={() => {
            document
              .getElementById("invitation")
              ?.scrollIntoView({ behavior: "smooth", block: "start" });
          }}
        >
          {text.openInvite}
        </button>
        <OpeningGate phase={phase} onUnlock={onUnlock} onOpen={onOpen} />
      </section>

      <motion.div
        inert={phase !== "open"}
        initial={reduce ? false : { opacity: 0 }}
        animate={phase === "open" ? { opacity: 1 } : { opacity: 0 }}
        transition={{ duration: reduce ? 0 : 0.8, delay: reduce ? 0 : 0.12 }}
      >
        <section
          id="invitation"
          className="relative mx-auto min-h-[100dvh] w-full overflow-hidden"
        >
          <motion.div
            className="relative min-h-[100dvh] w-full"
            {...cardReveal(reduce)}
          >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={weddingConfig.assets.invitation}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
          />
          <SectionFeathers />
          <motion.div
            key={`invitation-${language}`}
            className="relative z-10 mx-auto flex min-h-[100dvh] w-full flex-col items-center justify-center px-[14%] py-[16%] text-center"
            initial={reduce ? false : "hidden"}
            whileInView="visible"
            viewport={{ once: true, amount: 0.18 }}
            variants={staggerParent(reduce)}
          >
            <motion.h2
              variants={fadeUp(reduce)}
              className={`mb-4 text-[1.15rem] leading-relaxed text-[#7C5828] ${script}`}
            >
              {text.formalTitle}
            </motion.h2>
            {formalLines.map((line, index) => (
              <motion.p
                key={`${language}-formal-${index}`}
                variants={fadeUp(reduce)}
                className={`text-[0.92rem] leading-loose text-[#6a4a22] ${script} ${
                  line.trim() === "" ? "h-3" : ""
                }`}
              >
                {line.trim() === "" ? "\u00a0" : line}
              </motion.p>
            ))}
            <motion.p
              variants={fadeUp(reduce)}
              className="font-script mt-5 text-3xl text-[#7C5828]"
            >
              {weddingConfig.groomName} & {weddingConfig.brideName}
            </motion.p>
          </motion.div>
          </motion.div>
        </section>

        <section
          id="venue"
          className="relative mx-auto min-h-[100dvh] w-full overflow-hidden bg-[#f6e7c8]"
        >
          <SectionFeathers />
          <div className="relative z-10 flex min-h-[100dvh] flex-col">
            <motion.div
              className="relative h-[42dvh] w-full overflow-hidden"
              initial={reduce ? false : { opacity: 0, y: 28, scale: 0.96 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.28 }}
              transition={
                reduce ? { duration: 0 } : { duration: 0.85, ease: "easeOut" }
              }
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={weddingConfig.assets.venue}
                alt=""
                className="h-full w-full object-cover object-center"
              />
              <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#f6e7c8] to-transparent" />
            </motion.div>

            <motion.div
              key={`venue-${language}`}
              className="flex flex-1 flex-col px-6 pb-10 pt-4"
              initial={reduce ? false : "hidden"}
              whileInView="visible"
              viewport={{ once: true, amount: 0.16 }}
            >
              <motion.div variants={venueLine(reduce, 0)} className="mb-3 text-center">
                <h2 className={`text-xl text-[#7C5828] ${script}`}>
                  {text.venueTitle}
                </h2>
              </motion.div>
              <motion.div variants={venueLine(reduce, 1)} className="text-center">
                <p className={`text-[0.95rem] leading-loose ${script}`}>
                  {text.dateLine}
                </p>
              </motion.div>
              <motion.div variants={venueLine(reduce, 2)} className="text-center">
                <p className={`text-[0.95rem] leading-loose text-[#7C5828] ${script}`}>
                  {text.schedule}
                </p>
              </motion.div>

              <ol className="timeline mx-auto mt-6 w-full max-w-sm">
                {text.beats.map((beat, beatIndex) => {
                  const base = 3 + beatIndex * 3;
                  return (
                    <li key={`${beat.time}-${beat.title}`} className="space-y-0.5 text-left">
                      <motion.p
                        variants={venueLine(reduce, base)}
                        className={`text-xs leading-relaxed tracking-[0.08em] text-[#9a7a3a] ${
                          language === "en" ? "font-cinzel" : script
                        }`}
                      >
                        {beat.time}
                      </motion.p>
                      <motion.p
                        variants={venueLine(reduce, base + 1)}
                        className={`text-[0.95rem] leading-loose text-[#6a4a22] ${script}`}
                      >
                        {beat.title}
                      </motion.p>
                      <motion.p
                        variants={venueLine(reduce, base + 2)}
                        className={`text-sm leading-relaxed text-[#8a6230] ${script}`}
                      >
                        {beat.detail}
                      </motion.p>
                    </li>
                  );
                })}
              </ol>

              <motion.div variants={venueLine(reduce, 9)} className="mt-8 text-center">
                <p className={`text-xs leading-relaxed tracking-[0.12em] text-[#9a7a3a] ${script}`}>
                  {text.addressLabel}
                </p>
              </motion.div>
              <motion.div variants={venueLine(reduce, 10)} className="mt-1.5 text-center">
                <p className={`font-medium text-[0.95rem] leading-loose text-[#6a4a22] ${script}`}>
                  {text.venueName}
                </p>
              </motion.div>
              <motion.div variants={venueLine(reduce, 11)} className="text-center">
                <p className={`text-sm leading-relaxed text-[#7C5828] ${script}`}>
                  {text.addressJa}
                </p>
              </motion.div>
              <motion.div variants={venueLine(reduce, 12)} className="text-center">
                <p className={`text-sm leading-relaxed text-[#7C5828] ${script}`}>
                  {text.addressEn}
                </p>
              </motion.div>
              <motion.div variants={venueLine(reduce, 13)} className="mt-2 text-center">
                <p className={`text-xs leading-relaxed text-[#8a6230] ${script}`}>
                  {text.station}
                </p>
              </motion.div>
              <motion.div variants={venueLine(reduce, 14)} className="mt-4 text-center">
                <a
                  href={weddingConfig.venue.mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={`inline-flex items-center justify-center gap-2 rounded-full border border-[#c4a15a] bg-white/80 px-4 py-2 text-sm text-[#7C5828] ${script}`}
                >
                  <MapPin className="h-4 w-4" aria-hidden />
                  {text.maps}
                </a>
              </motion.div>
            </motion.div>
          </div>
        </section>

        <section
          id="countdown"
          className="relative mx-auto min-h-[100dvh] w-full overflow-hidden"
          aria-label={text.countdownTitle}
        >
          <motion.div
            className="relative h-[100dvh] w-full"
            {...cardReveal(reduce)}
          >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={weddingConfig.assets.countdown}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
          />
          <SectionFeathers />
          <div ref={countdown.ref} className="relative z-10 h-[100dvh] w-full">
            {COUNTDOWN_FRAMES.map((_, index) => (
              <div
                key={index}
                style={{
                  position: "absolute",
                  top: countdown.points[index]?.top ?? "52.8%",
                  left: countdown.points[index]?.left ?? "50%",
                  transform: "translate(-50%, -50%)",
                }}
              >
                <motion.p
                  className="countdown-figure font-display text-[#7C5828]"
                  style={COUNTDOWN_TYPE}
                  initial={reduce ? false : { opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.45 }}
                  transition={
                    reduce
                      ? { duration: 0 }
                      : {
                          duration: 0.85,
                          delay: index * 0.1,
                          ease: [0.22, 1, 0.36, 1],
                        }
                  }
                >
                  {parts ? String(parts[index]).padStart(2, "0") : "00"}
                </motion.p>
              </div>
            ))}
          </div>
          </motion.div>
        </section>

        <section
          id="rsvp"
          className="relative mx-auto min-h-[100dvh] w-full overflow-x-clip"
        >
          <motion.div
            className="relative min-h-[100dvh] w-full bg-[#f6e7c8]"
            initial={reduce ? false : { opacity: 0, scale: 0.97 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.12 }}
            transition={
              reduce ? { duration: 0 } : { duration: 0.8, ease: "easeOut" }
            }
          >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={weddingConfig.assets.hero}
            alt=""
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
          />
          <SectionFeathers />
          <div className="relative z-10 mx-auto flex min-h-[100dvh] w-full flex-col px-4 pb-10 pt-[max(5.5rem,12%)]">
            <motion.p
              {...rsvpField(reduce, 0)}
              className={`rsvp-deadline-pill mx-auto mb-3 text-[0.68rem] leading-relaxed text-[#8a6230] ${script}`}
            >
              {text.rsvpDeadline}
            </motion.p>
            <motion.h2
              {...rsvpField(reduce, 1)}
              className={`mb-1 text-center text-[1.05rem] leading-relaxed text-[#7C5828] ${script}`}
            >
              {text.rsvpTitle}
            </motion.h2>
            <motion.p
              {...rsvpField(reduce, 2)}
              className={`mb-3 text-center text-[0.78rem] leading-relaxed text-[#8a6230] ${script}`}
            >
              {text.rsvpLead}
            </motion.p>

            {isSubmitted || isDuplicate || deadlineClosed ? (
              <motion.p
                initial={reduce ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reduce ? 0 : 0.55, ease: "easeOut" }}
                className={`rounded-xl border border-[#c4a15a]/50 bg-[#fffaf0]/88 p-5 text-center leading-relaxed ${script}`}
              >
                {deadlineClosed && !isSubmitted && !isDuplicate
                  ? text.closed
                  : isDuplicate
                    ? text.duplicate
                    : text.thanks}
              </motion.p>
            ) : (
              <form className="space-y-2.5" onSubmit={onReply}>
                <motion.label
                  {...rsvpField(reduce, 3)}
                  className={`block text-xs ${script}`}
                >
                  {text.fullName}
                  <input
                    className="gold-field mt-1 !bg-white/75 !py-2"
                    name="name"
                    required
                    autoComplete="name"
                  />
                </motion.label>
                <motion.label
                  {...rsvpField(reduce, 4)}
                  className={`block text-xs ${script}`}
                >
                  {text.phone}
                  <input
                    className="gold-field mt-1 !bg-white/75 !py-2"
                    name="phone"
                    placeholder={text.phoneHint}
                    autoComplete="tel"
                  />
                </motion.label>
                <motion.label
                  {...rsvpField(reduce, 5)}
                  className={`block text-xs ${script}`}
                >
                  {text.email}
                  <input
                    className="gold-field mt-1 !bg-white/75 !py-2"
                    type="email"
                    name="email"
                    inputMode="email"
                    autoComplete="email"
                    placeholder={text.emailHint}
                  />
                </motion.label>
                <motion.div
                  {...rsvpField(reduce, 6)}
                  className="grid grid-cols-2 gap-2"
                >
                  <label className={`gold-choice items-start !bg-white/75 text-[0.68rem] leading-snug ${script}`}>
                    <input type="radio" name="side" value="groom" required />
                    {text.groomSide}
                  </label>
                  <label className={`gold-choice items-start !bg-white/75 text-[0.68rem] leading-snug ${script}`}>
                    <input type="radio" name="side" value="bride" />
                    {text.brideSide}
                  </label>
                </motion.div>
                <motion.div {...rsvpField(reduce, 7)} className="grid gap-2">
                  <label className={`gold-choice !bg-white/75 text-[0.72rem] ${script}`}>
                    <input
                      type="radio"
                      name="attendance"
                      value="accept"
                      required
                    />
                    {text.attend}
                  </label>
                  <label className={`gold-choice !bg-white/75 text-[0.72rem] ${script}`}>
                    <input type="radio" name="attendance" value="decline" />
                    {text.decline}
                  </label>
                </motion.div>
                <motion.label
                  {...rsvpField(reduce, 8)}
                  className={`block text-xs ${script}`}
                >
                  {text.accompanying}
                  <textarea
                    className="gold-field mt-1 min-h-[3.4rem] resize-y !bg-white/75 !py-2"
                    name="accompanying"
                    placeholder={text.accompanyingHint}
                  />
                </motion.label>
                <motion.fieldset
                  {...rsvpField(reduce, 9)}
                  className="grid grid-cols-2 gap-2"
                >
                  <legend className={`col-span-2 mb-1 text-xs ${script}`}>
                    {text.children}
                  </legend>
                  <label className={`gold-choice !bg-white/75 text-[0.72rem] ${script}`}>
                    <input
                      type="radio"
                      name="hasChildren"
                      value="no"
                      checked={!hasChildren}
                      onChange={() => setHasChildren(false)}
                    />
                    {text.childrenNo}
                  </label>
                  <label className={`gold-choice !bg-white/75 text-[0.72rem] ${script}`}>
                    <input
                      type="radio"
                      name="hasChildren"
                      value="yes"
                      checked={hasChildren}
                      onChange={() => setHasChildren(true)}
                    />
                    {text.childrenYes}
                  </label>
                </motion.fieldset>
                <motion.label
                  {...rsvpField(reduce, 10)}
                  className={`block text-xs ${script}`}
                >
                  {text.guestCount}
                  <input
                    className="gold-field mt-1 tabular-nums !bg-white/75 !py-2"
                    name="guests"
                    inputMode="numeric"
                    defaultValue="1"
                  />
                </motion.label>
                <motion.label
                  {...rsvpField(reduce, 11)}
                  className={`block text-xs ${script}`}
                >
                  {text.diet}
                  <input
                    className="gold-field mt-1 !bg-white/75 !py-2"
                    name="diet"
                    placeholder={text.dietHint}
                  />
                </motion.label>
                <motion.label
                  {...rsvpField(reduce, 12)}
                  className={`block text-xs ${script}`}
                >
                  {text.wishes}
                  <textarea
                    className="gold-field mt-1 min-h-[4.2rem] resize-y !bg-white/75 !py-2"
                    name="wishes"
                  />
                </motion.label>
                <motion.button
                  {...rsvpField(reduce, 13)}
                  type="submit"
                  whileTap={reduce ? undefined : { scale: 0.98 }}
                  className={`sunflower-button w-full text-sm ${script}`}
                >
                  {text.send}
                </motion.button>
              </form>
            )}
            <motion.p
              {...rsvpField(reduce, 14)}
              className={`mt-5 text-center text-[0.72rem] leading-relaxed text-[#7C5828] ${script}`}
            >
              {text.arrivalNote}
            </motion.p>
          </div>
          </motion.div>
        </section>
      </motion.div>
    </article>
  );
}
