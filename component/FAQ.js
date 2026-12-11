"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Bricolage_Grotesque, DM_Sans } from "next/font/google";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  display: "swap",
});

const display = bricolage.className;

/* ------------------------------------------------------------------ */
/*  Edit these two lines with your real contact details                */
/* ------------------------------------------------------------------ */
const CONTACT_PHONE = "+91 8829955576";
const CONTACT_EMAIL = "hello@purpleclub.com";

const FAQS = [
  {
    q: "Do I need to be fit?",
    a: "Not at all! 💜 You don't need to arrive at any particular fitness level. Your host explains every activity and easier options. Check the event page for venue-specific details.",
    keywords: ["fit", "fitness", "level", "active", "beginner", "athletic", "exercise", "easy", "hard", "difficult", "shape", "ability", "unfit", "strong"],
  },
  {
    q: "Can I come alone?",
    a: "Absolutely! 😊 Lots of people come solo. Tell your host it's your first time, and we'll help you feel welcome and introduce you to the group.",
    keywords: ["alone", "solo", "myself", "friend", "friends", "shy", "nervous", "anxious", "introvert", "lonely", "stranger", "strangers", "new"],
  },
  {
    q: "What should I bring?",
    a: "Keep it simple! 👟 Wear comfortable clothes and suitable shoes, and bring water. Your booking confirmation will mention anything else you need.",
    keywords: ["bring", "wear", "clothes", "shoes", "shoe", "water", "kit", "pack", "need", "outfit", "carry", "wearing"],
  },
  {
    q: "Is my first visit really free?",
    a: "Yes! 🎉 Your first eligible Purple Sunday is complimentary. The event page explains exactly what's included before you book.",
    keywords: ["free", "cost", "price", "pay", "charge", "fee", "money", "cheap", "complimentary", "trial", "paid", "rupees", "expensive"],
  },
  {
    q: "What happens afterwards?",
    a: "No pressure at all! 💜 If you enjoy your Sunday with us, you can book another experience or explore membership. It's completely up to you.",
    keywords: ["after", "afterwards", "next", "membership", "member", "join", "subscribe", "commit", "continue", "then", "later"],
  },
  {
    q: "Can children join?",
    a: "It depends on the event. Each event page explains the age requirements and whether a parent or guardian needs to attend.",
    keywords: ["children", "child", "kids", "kid", "age", "minor", "family", "baby", "parent", "guardian", "teen", "teenager", "son", "daughter"],
  },
  {
    q: "What if the weather turns?",
    a: "If the weather affects an event, your host will message everyone who booked. Check the event page for the venue's weather policy.",
    keywords: ["weather", "rain", "raining", "cancel", "cancelled", "storm", "hot", "heat", "monsoon", "cold", "sun", "wet"],
  },
  {
    q: "Where does Purple Club run?",
    a: "We're growing city by city! 📍 Choose your city to see confirmed events, or message us with the city where you'd love to see Purple Club next.",
    keywords: ["where", "city", "cities", "location", "locations", "venue", "area", "near", "available", "town", "place", "nearby"],
  },
];

const STOPWORDS = new Set([
  "the", "a", "an", "is", "are", "do", "does", "i", "my", "me", "to", "of", "it", "in", "on", "for",
  "can", "will", "what", "how", "if", "and", "or", "be", "we", "you", "am", "this", "that", "there",
]);

const tokenize = (text) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOPWORDS.has(t));

/** Scores every FAQ against what the person typed. Handles partial words while typing. */
function rankFaqs(input) {
  const tokens = tokenize(input);
  if (!tokens.length) return [];

  return FAQS.map((faq, index) => {
    const questionWords = tokenize(faq.q);
    let score = 0;
    for (const token of tokens) {
      for (const kw of faq.keywords) {
        if (kw === token) score += 3;
        else if (token.length >= 3 && kw.startsWith(token)) score += 2;
        else if (kw.length >= 4 && token.startsWith(kw)) score += 2;
      }
      for (const word of questionWords) {
        if (word === token) score += 1;
        else if (token.length >= 3 && word.startsWith(token)) score += 1;
      }
    }
    return { index, score };
  })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score);
}

const phoneHref = `tel:${CONTACT_PHONE.replace(/[^+\d]/g, "")}`;

/* ------------------------------------------------------------------ */
/*  Small pieces                                                       */
/* ------------------------------------------------------------------ */

function HostAvatar({ size = "h-9 w-9" }) {
  return (
    <div className={`relative flex ${size} shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-[#d4ff3f] shadow-sm`}>
      <img src="/main.png" alt="Purple Club host" className="h-full w-full object-contain" />
    </div>
  );
}

function ContactButtons({ compact = false }) {
  const base =
    "inline-flex items-center gap-2 rounded-full font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6b3fa0] focus-visible:ring-offset-2";
  const size = compact ? "px-8 py-4 text-xs" : "px-8 py-4 text-sm";
  return (
    <div className="flex flex-wrap gap-2">
      <a href={phoneHref} className={`${base} ${size} bg-[#6b3fa0] text-white hover:bg-[#57308a]`}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z" />
        </svg>
        {CONTACT_PHONE}
      </a>
      <a href={`mailto:${CONTACT_EMAIL}`} className={`${base} ${size} border border-[#6b3fa0]/25 bg-white text-[#6b3fa0] hover:border-[#6b3fa0] hover:bg-[#f4eff9]`}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="2" y="4" width="20" height="16" rx="3" />
          <path d="m22 7-10 6L2 7" />
        </svg>
        {CONTACT_EMAIL}
      </a>
    </div>
  );
}

function HostBubble({ children, label = "Your host" }) {
  return (
    <div className="faq-pop-in flex items-end gap-2.5">
      <HostAvatar />
      <div className="max-w-[88%]">
        <p className="mb-1 ml-1 text-[11px] font-semibold text-[#ffffff]">{label}</p>
        <div className="rounded-2xl rounded-bl-md border border-[#eee8f4] bg-white px-4 py-3.5 text-sm leading-6 text-[#3b3046] shadow-[0_4px_16px_rgba(40,20,60,.05)]">
          {children}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */

export default function FaqSection({ session }) {
  const [messages, setMessages] = useState([]);
  const [customQuestion, setCustomQuestion] = useState("");
  const [typingId, setTypingId] = useState(null);

  const scrollRef = useRef(null);
  const railRef = useRef(null);
  const inputRef = useRef(null);
  const timerRef = useRef(null);
  const firstRender = useRef(true);

  /* Typing indicator delay */
  useEffect(() => {
    if (!typingId) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) {
      setTypingId(null);
      return;
    }
    timerRef.current = window.setTimeout(() => setTypingId(null), 600);
    return () => window.clearTimeout(timerRef.current);
  }, [typingId]);

  /* Scroll only the chat box, never the page */
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages, typingId]);

  /* Suggestions shown in the rail */
  const typed = customQuestion.trim();
  const ranked = useMemo(() => rankFaqs(typed), [typed]);
  const hasMatches = ranked.length > 0;
  const suggestions = typed && hasMatches ? ranked.map((r) => r.index) : FAQS.map((_, i) => i);
  const noMatch = typed.length > 1 && !hasMatches;

  /* Jump the rail back to the start whenever suggestions change */
  useEffect(() => {
    railRef.current?.scrollTo({ left: 0, behavior: "smooth" });
  }, [typed]);

  const pushMessage = (message) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setMessages((prev) => [...prev, { id, ...message }]);
    setTypingId(id);
  };

  const selectFaq = (index) => {
    pushMessage({ type: "faq", question: FAQS[index].q, answer: FAQS[index].a });
    setCustomQuestion("");
    inputRef.current?.focus({ preventScroll: true });
  };

  const sendCustomQuestion = (event) => {
    event.preventDefault();
    if (!typed) return;

    // A confident match answers directly; anything else points to the list or the team.
    if (ranked.length && ranked[0].score >= 3) {
      pushMessage({ type: "faq", question: typed, answer: FAQS[ranked[0].index].a });
    } else {
      pushMessage({ type: "fallback", question: typed });
    }
    setCustomQuestion("");
  };

  const nudgeRail = (direction) => {
    railRef.current?.scrollBy({ left: direction * 260, behavior: "smooth" });
  };

  return (
    <>
      <style>{`
        @keyframes faqPopIn {
          from { opacity: 0; transform: translateY(8px) scale(.985); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes faqTyping {
          0%, 60%, 100% { transform: translateY(0); opacity: .35; }
          30% { transform: translateY(-4px); opacity: 1; }
        }
        @keyframes faqChipIn {
          from { opacity: 0; transform: translateX(10px); }
          to { opacity: 1; transform: translateX(0); }
        }
        .faq-pop-in { animation: faqPopIn .3s cubic-bezier(.2,.8,.2,1) both; }
        .faq-chip-in { animation: faqChipIn .26s ease-out both; }
        .faq-typing-dot { animation: faqTyping 1s infinite ease-in-out; }
        .faq-chat-scroll { scrollbar-width: thin; scrollbar-color: #d6c8e6 transparent; }
        .faq-rail { scrollbar-width: none; -ms-overflow-style: none; scroll-snap-type: x proximity; }
        .faq-rail::-webkit-scrollbar { display: none; }
        .faq-rail-mask {
          -webkit-mask-image: linear-gradient(to right, transparent 0, #000 16px, #000 calc(100% - 28px), transparent 100%);
                  mask-image: linear-gradient(to right, transparent 0, #000 16px, #000 calc(100% - 28px), transparent 100%);
        }
        
        @media (prefers-reduced-motion: reduce) {
          .faq-pop-in, .faq-chip-in, .faq-typing-dot { animation: none !important; }
        }
      `}</style>

      {/* ============================ FAQ ============================ */}
      <section
        id="faq"
        className={`${dmSans.className} relative overflow-hidden bg-[#d4ff3f] px-4 py-16 text-[#21172b] sm:px-6 sm:py-20 lg:px-8 lg:py-24`}
      >
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          {/* ------------------------ Intro ------------------------ */}
          <div className="mx-auto w-full max-w-xl lg:mx-0">
            <div className="mb-5 inline-flex items-center gap-2 border-b  px-3.5 py-1.5 text-xs font-semibold text-[#6b3fa0]">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#6b3fa0] opacity-50" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#6b3fa0]" />
              </span>
              Your Purple Club guide
            </div>

            <h2
              className={`${display} max-w-xl text-5xl font-extrabold leading-[0.95] tracking-[-.045em] sm:text-6xl`}
            >
              Curious about
              <span className="mt-1 block text-[#6b3fa0]">your first Sunday?</span>
            </h2>

            <p className="mt-5 max-w-md text-base font-semibold leading-7 text-[#4b4256] sm:text-lg">
              New experiences bring a few questions. Chat with your Sunday host,
              get quick answers, and feel good about showing up.
            </p>

            <div className="mt-7 flex flex-wrap gap-2">
              {["Come as you are", "No pressure", "Good people"].map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-[#6b3fa0]/20 bg-pink-500 px-3.5 py-1.5 text-xs font-semibold text-[#f8f9f8]"
                >
                  <span className="mr-1.5 text-[#101011]">✦</span>
                  {item}
                </span>
              ))}
            </div>

            <div className="mt-12 hidden max-w-md  backdrop-blur lg:block">
              <p className={`${display} mb-6 text-base sm:text-2xl font-bold tracking-tight text-[#3b3046]`}>
                Prefer to talk to a person?
              </p>
              <ContactButtons compact />
            </div>
          </div>

          {/* ------------------------ Chat ------------------------- */}
          <div className="mx-auto w-full min-w-0 max-w-xl">
            <div className="overflow-hidden">
              {/* Header */}
              <div className="relative overflow-hidden rounded-t-2xl border border-[#6b3fa0] bg-[#6b3fa0] px-5 py-4 text-white sm:px-6">
                <div className="relative flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="relative">
                      <HostAvatar size="h-11 w-11" />
                      <span className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-[#6b3fa0] bg-[#d4ff3f]" />
                    </div>
                    <div className="min-w-0">
                      <h3 className={`${display} truncate text-lg font-extrabold tracking-tight`}>
                        Purple Club host
                      </h3>
                      <p className="mt-0.5 truncate text-xs text-white/75">Online · here to help you feel at home</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Conversation */}
              <div
                ref={scrollRef}
                className="faq-chat-scroll faq-dots h-[380px] overflow-y-auto bg-pink-600/80 border border-gray-300 bg-[#d4ff3f] px-4 py-5 sm:h-[420px] sm:px-6 sm:py-6"
                aria-live="polite"
              >
                <div className="mb-5 text-center">
                  <span className="rounded-full bg-[#eee8f5] px-3 py-1 text-[11px] font-semibold text-[#83758f]">
                    Your Sunday starts here
                  </span>
                </div>

                <div className="flex flex-col gap-5">
                  <HostBubble>
                    Hey there! Welcome to Purple Club. 💜
                    <br />
                    Ask me anything about your first Sunday, or tap a suggestion just above the message box.
                  </HostBubble>

                  {messages.map((message) => {
                    const isTyping = typingId === message.id;
                    return (
                      <div key={message.id} className="flex flex-col gap-4">
                        {/* person */}
                        <div className="faq-pop-in flex justify-end">
                          <div className="max-w-[88%]">
                            <div className="rounded-2xl rounded-br-md bg-[#6b3fa0] px-4 py-3 text-sm leading-6 text-white shadow-sm">
                              {message.question}
                            </div>
                            <p className="mt-1 text-right text-[10px] text-[#ffffff]">You · Sent</p>
                          </div>
                        </div>

                        {/* host */}
                        {isTyping ? (
                          <div className="flex items-end gap-2.5">
                            <HostAvatar />
                            <div>
                              <p className="mb-1 ml-1 text-[11px] font-semibold text-[#ffffff]">Your host is typing</p>
                              <div
                                role="status"
                                aria-label="Purple Club host is typing"
                                className="flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-[#eee8f4] bg-white px-4 py-4 shadow-sm"
                              >
                                {[0, 1, 2].map((dot) => (
                                  <span
                                    key={dot}
                                    className="faq-typing-dot h-2 w-2 rounded-full bg-[#6b3fa0]"
                                    style={{ animationDelay: `${dot * 0.15}s` }}
                                  />
                                ))}
                              </div>
                            </div>
                          </div>
                        ) : message.type === "fallback" ? (
                          <HostBubble>
                            <p>
                              I don&apos;t have a ready answer for that one yet. 💜 You can{" "}
                              <strong className="font-semibold text-[#6b3fa0]">pick a question from the suggestions</strong>{" "}
                              above the message box, or reach our team directly:
                            </p>
                            <div className="mt-3">
                              <ContactButtons compact />
                            </div>
                          </HostBubble>
                        ) : (
                          <HostBubble>{message.answer}</HostBubble>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Suggestions + input */}
              <form onSubmit={sendCustomQuestion} className="rounded-b-2xl border-t border-[#eee8f4] bg-white px-4 pb-3.5 pt-3 sm:pb-4">
                {/* Rail header */}
                <div className="mb-2 flex items-center justify-between px-4 sm:px-5">
                  <p className="text-xs font-semibold text-[#6f6279]" aria-live="polite">
                    {noMatch
                      ? "Nothing matches yet. Pick one below or contact us"
                      : typed && hasMatches
                      ? `${suggestions.length} suggested ${suggestions.length === 1 ? "question" : "questions"}`
                      : "Popular questions"}
                  </p>
                  <div className="hidden items-center gap-1.5 sm:flex">
                    {[
                      { dir: -1, label: "Scroll suggestions left", d: "m15 18-6-6 6-6" },
                      { dir: 1, label: "Scroll suggestions right", d: "m9 18 6-6-6-6" },
                    ].map((btn) => (
                      <button
                        key={btn.dir}
                        type="button"
                        onClick={() => nudgeRail(btn.dir)}
                        aria-label={btn.label}
                        className="flex h-7 w-7 items-center justify-center rounded-full border border-[#e6deed] text-[#6b3fa0] transition hover:bg-[#f4eff9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6b3fa0]"
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d={btn.d} />
                        </svg>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Horizontal suggestion rail */}
                <div className="faq-rail-mask">
                  <div
                    ref={railRef}
                    role="list"
                    aria-label="Suggested questions"
                    className="faq-rail flex gap-2 overflow-x-auto px-4 pb-1 sm:px-5"
                  >
                    {suggestions.map((faqIndex, position) => {
                      const best = typed && hasMatches && position === 0;
                      return (
                        <button
                          key={`${faqIndex}-${typed ? "f" : "a"}`}
                          type="button"
                          role="listitem"
                          onClick={() => selectFaq(faqIndex)}
                          style={{ animationDelay: `${Math.min(position, 6) * 35}ms` }}
                          className={`faq-chip-in shrink-0 snap-start whitespace-nowrap rounded-full border px-4 py-2.5 text-[13px] font-semibold transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6b3fa0] focus-visible:ring-offset-1 ${
                            best
                              ? "border-[#d4ff3f] bg-[#d4ff3f] text-[#21172b] shadow-[0_4px_14px_rgba(160,200,20,.35)] hover:brightness-95"
                              : "border-[#e4daee] bg-[#faf7fd] text-[#4a3d59] hover:-translate-y-0.5 hover:border-[#6b3fa0] hover:bg-[#6b3fa0] hover:text-white"
                          }`}
                        >
                          {FAQS[faqIndex].q}
                        </button>
                      );
                    })}
                    {/* trailing spacer so last chip clears the fade */}
                    <span className="w-4 shrink-0" aria-hidden="true" />
                  </div>
                </div>

                {/* Contact strip when nothing matches */}
                {noMatch && (
                  <div className="faq-pop-in mx-4 mt-2 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl bg-[#f4eff9] px-3.5 py-2.5 sm:mx-5">
                    <p className="text-xs font-medium text-[#554667]">Can&apos;t find it? Talk to us:</p>
                    <ContactButtons compact />
                  </div>
                )}

                {/* Input */}
                <div className="mt-3 px-4 sm:px-0">
                  <div className="flex items-center gap-2 rounded-full border border-[#e6deed] bg-[#faf8fc] p-1.5 pl-5 transition focus-within:border-[#6b3fa0]/50 focus-within:bg-white focus-within:ring-4 focus-within:ring-[#6b3fa0]/[0.08]">
                    <input
                      ref={inputRef}
                      type="text"
                      value={customQuestion}
                      onChange={(event) => setCustomQuestion(event.target.value)}
                      placeholder="Type your question..."
                      aria-label="Ask Purple Club a question"
                      maxLength={300}
                      autoComplete="off"
                      className="min-w-0 flex-1 bg-transparent py-2 text-sm text-[#21172b] outline-none placeholder:text-[#a49aaa]"
                    />
                    <button
                      type="submit"
                      disabled={!typed}
                      aria-label="Send message"
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#6b3fa0] text-white transition hover:scale-105 hover:bg-[#57308a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6b3fa0] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100"
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M22 2 11 13" />
                        <path d="m22 2-7 20-4-9-9-4 20-7Z" />
                      </svg>
                    </button>
                  </div>
                </div>
              </form>
            </div>

            {/* mobile contact line */}
            <p className="mt-4 text-center text-xs text-[#4b4256] lg:hidden">
              Prefer a person?{" "}
              <a href={phoneHref} className="font-semibold text-[#6b3fa0] underline underline-offset-2">
                Call
              </a>{" "}
              or{" "}
              <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold text-[#6b3fa0] underline underline-offset-2">
                email us
              </a>
              .
            </p>
          </div>
        </div>
      </section>

      {/* ======================= Final invitation ======================= */}
      <section
        id="book"
        className={`${dmSans.className} relative overflow-hidden bg-[#6b3fa0] px-5 py-20 text-center text-white sm:px-8 sm:py-24 lg:py-28`}
      >
        <div className="pointer-events-none absolute -left-24 top-1/2 h-72 w-72 -translate-y-1/2 rounded-full border-[36px] border-white/[0.05]" />
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#d4ff3f]/10 blur-3xl" />

        <div className="relative mx-auto flex max-w-5xl flex-col items-center">
          <p className="mb-5 border-b px-4 py-2 text-xs font-semibold tracking-wide text-[#d4ff3f]">
            Your next chapter starts here
          </p>
          <h2
            className={`${display} text-5xl font-extrabold leading-[0.92] tracking-[-0.05em] sm:text-7xl lg:text-8xl`}
          >
            Ready to come alive?
          </h2>
          <p className="mt-6 max-w-xl text-base leading-7 text-white/85 sm:text-xl">
            Your next good memory could start this Sunday. Come as you are,
            and we&apos;ll meet you there.
          </p>
          <a
            href={session ? "/dashboard" : "/#membership"}
            className="mt-9 inline-flex items-center justify-center rounded-full bg-[#d4ff3f] px-8 py-3.5 text-base font-bold text-[#17131c] transition hover:-translate-y-0.5 hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:text-lg"
          >
            Book your free purple experience <span className="ml-3 text-xl" aria-hidden="true">↗</span>
          </a>
          <p className="mt-3 text-sm text-white/75">Your first experience is on us.</p>

          <div className="mt-8 flex items-center gap-4 text-white/60" aria-hidden="true">
            <span className="h-px w-12 bg-white/30" />
            <span className="text-xs font-semibold tracking-[.2em]">OR</span>
            <span className="h-px w-12 bg-white/30" />
          </div>

          <a
            href="https://chat.whatsapp.com/your-community-link"
            target="_blank"
            rel="noopener noreferrer"
            className={`${display} mt-6 text-lg font-semibold underline decoration-[#d4ff3f] decoration-2 underline-offset-4 transition hover:text-[#d4ff3f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:text-xl`}
          >
            Join the Purple WhatsApp community
          </a>
        </div>
      </section>
    </>
  );
}