import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Sparkles } from "lucide-react";

/** Renders **bold** spans inside a single line of assistant text. */
function InlineBold({ text }) {
  return text
    .split(/(\*\*[^*]+\*\*)/g)
    .map((part, index) =>
      part.startsWith("**") && part.endsWith("**") && part.length > 4 ? (
        <strong className="font-bold" key={index}>
          {part.slice(2, -2)}
        </strong>
      ) : (
        <span key={index}>{part.replace(/\*/g, "")}</span>
      ),
    );
}

/** Tiny markdown renderer for assistant replies: paragraphs, - bullets and **bold**. */
export function Markdown({ text }) {
  const blocks = [];
  let bullets = [];
  let lines = [];

  const flushBullets = () => {
    if (bullets.length === 0) return;
    blocks.push(
      <ul className="ml-4 list-disc space-y-1" key={`ul-${blocks.length}`}>
        {bullets.map((item, index) => (
          <li key={index}>
            <InlineBold text={item} />
          </li>
        ))}
      </ul>,
    );
    bullets = [];
  };

  const flushParagraph = () => {
    if (lines.length === 0) return;
    blocks.push(
      <p key={`p-${blocks.length}`}>
        <InlineBold text={lines.join(" ")} />
      </p>,
    );
    lines = [];
  };

  for (const rawLine of text.split("\n")) {
    const line = rawLine.trim();
    if (/^[-*•]\s+/.test(line)) {
      flushParagraph();
      bullets.push(line.replace(/^[-*•]\s+/, ""));
    } else if (line === "") {
      flushBullets();
      flushParagraph();
    } else {
      flushBullets();
      lines.push(line);
    }
  }
  flushBullets();
  flushParagraph();

  return <div className="space-y-2">{blocks}</div>;
}

/** Types out the newest assistant reply word by word. */
export function TypingText({ text, speed = 34 }) {
  const [visible, setVisible] = useState(0);

  useEffect(() => {
    setVisible(0);
    const words = text.split(/(\s+)/);
    let count = 0;
    let timer;
    const step = () => {
      count += 2;
      setVisible(count);
      if (count < words.length) timer = window.setTimeout(step, speed);
    };
    timer = window.setTimeout(step, speed);
    return () => window.clearTimeout(timer);
  }, [text, speed]);

  const words = text.split(/(\s+)/);
  const shown = words.slice(0, visible).join("");
  const done = visible >= words.length;

  return (
    <>
      <Markdown text={shown} />
      {!done && (
        <span className="ml-0.5 inline-block h-4 w-2 animate-pulse rounded-sm bg-[var(--clay-deep)]/40 align-middle" />
      )}
    </>
  );
}

/** Sponsored card that an ad from the backend is shown in. */
export function AdCard({ ad }) {
  const [seen, setSeen] = useState(false);
  const ref = useRef(null);
  const impressionSent = useRef(false);

  useEffect(() => {
    impressionSent.current = false;
    setSeen(false);
  }, [ad?.clickUrl]);

  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setSeen(true);
      },
      { threshold: 0.5 },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ad?.clickUrl]);

  useEffect(() => {
    if (!seen || !ad?.impUrl || impressionSent.current) return;
    impressionSent.current = true;
    new Image().src = ad.impUrl;
  }, [seen, ad?.impUrl]);

  if (!ad) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="clay-sm clay-lilac mt-3 self-start max-w-[85%] p-4"
    >
      <a href={ad.clickUrl} target="_blank" rel="noopener noreferrer" className="block">
        <div className="flex items-start gap-3">
          <div className="clay-pill flex size-9 shrink-0 items-center justify-center bg-white/70">
            <Sparkles className="size-4 text-[var(--clay-deep)]" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-bold tracking-widest text-[var(--clay-deep)]/60 uppercase">Sponsored</p>
            {ad.title && <p className="mt-0.5 text-sm font-extrabold text-[var(--clay-deep)]">{ad.title}</p>}
            <p className="mt-0.5 text-xs leading-relaxed text-[var(--clay-deep)]/80">{ad.adText}</p>
            <span className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-[var(--clay-deep)]">
              {ad.cta ?? "Learn more"} →
              {ad.brandName && <span className="font-medium opacity-70">· {ad.brandName}</span>}
            </span>
          </div>
        </div>
      </a>
    </motion.div>
  );
}
