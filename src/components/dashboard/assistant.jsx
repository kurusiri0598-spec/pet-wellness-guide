import { useAction, useMutation, useQuery } from "convex/react";
import { motion } from "framer-motion";
import { LoaderCircle, Send } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { PET_PHOTOS, PetPhoto } from "../pet-photo";
import { api } from "../../lib/api";
import { ASSISTANT_SUGGESTIONS } from "../../content/assistant";
import { AdCard, Markdown, TypingText } from "./markdown";

/** AI assistant tab: chat history, typing reply, suggested questions and a sponsored card. */
export function Assistant({ pet, seed, onSeedConsumed }) {
  const navigate = useNavigate();
  const messages = useQuery(api.records.listChatMessages, { petId: pet._id }) ?? [];
  const askAssistant = useAction(api.assistant.ask);
  const getAd = useAction(api.ads.getAd);
  const clearChat = useMutation(api.records.clearChat);

  const [question, setQuestion] = useState("");
  const [thinking, setThinking] = useState(false);
  const [ad, setAd] = useState(null);
  const scrollRef = useRef(null);
  const sessionRef = useRef(`sess_${crypto.randomUUID()}`);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, thinking]);

  useEffect(() => {
    if (!seed) return;
    send(seed);
    onSeedConsumed();
    // Only run when a new seed question arrives.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seed]);

  const send = async (raw) => {
    const text = raw.trim();
    if (!text || thinking) return;
    setThinking(true);
    setQuestion("");
    setAd(null);

    // Ad request runs alongside the answer; ad errors never block the chat.
    const adRequest = getAd({
      messages: [
        { role: "user", content: text },
        ...messages.slice(-4).map((message) => ({ role: message.role, content: message.content })),
      ].slice(-6),
      sessionId: sessionRef.current,
      device: {
        ua: navigator.userAgent,
        ip: "0.0.0.0",
        os: /Mobi|Android/i.test(navigator.userAgent) ? "Android" : "Web",
      },
      userId: pet.userId,
    }).catch(() => ({ ads: [] }));

    try {
      await askAssistant({ petId: pet._id, question: text });
    } catch (err) {
      const message = err instanceof Error ? err.message : "The assistant is unavailable right now";
      const lower = message.toLowerCase();
      if (message.includes("FREE_DAILY_LIMIT")) {
        toast.error("You've used all 10 free questions for today. Upgrade to Pro for unlimited AI guidance! 💬", {
          duration: 8000,
          action: { label: "See Pro", onClick: () => navigate("/billing") },
        });
      } else if (lower.includes("openai rejected the api key")) {
        toast.error("Your OpenAI API key was rejected. Double-check OPENAI_API_KEY in the API Keys tab.", {
          duration: 8000,
        });
      } else if (lower.includes("unauthorized") || lower.includes("integration key")) {
        toast.error(
          "The AI service is temporarily unavailable (authorization issue). Add an OPENAI_API_KEY in the API Keys tab to enable the assistant.",
          { duration: 8000 },
        );
      } else {
        toast.error(message);
      }
    } finally {
      try {
        const { ads } = await adRequest;
        setAd(ads[0] ?? null);
      } catch {
        setAd(null);
      }
      setThinking(false);
    }
  };

  const handleClear = async () => {
    await clearChat({ petId: pet._id });
    toast.success("Chat cleared");
  };

  return (
    <div className="clay flex h-[36rem] flex-col p-5 sm:p-7">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <PetPhoto
            src={pet.species === "dog" ? PET_PHOTOS.dogGolden : PET_PHOTOS.catTabby}
            alt=""
            className="size-12 shrink-0"
          />
          <div>
            <p className="font-extrabold">Wellness assistant</p>
            <p className="text-xs text-muted-foreground">
              Answers from trusted veterinary sources · educational only
            </p>
          </div>
        </div>
        {messages.length > 0 && (
          <Button variant="ghost" size="sm" onClick={handleClear} className="text-xs text-muted-foreground">
            Clear chat
          </Button>
        )}
      </div>

      <div ref={scrollRef} className="mt-4 flex-1 overflow-y-auto pr-1">
        {messages.length === 0 && !thinking && (
          <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
            <PetPhoto
              src={pet.species === "dog" ? PET_PHOTOS.dogPug : PET_PHOTOS.catGreen}
              alt=""
              className="clay-float size-20"
            />
            <p className="max-w-sm text-sm text-muted-foreground">
              Ask anything about {pet.name}'s day-to-day wellness — from scratching and appetite to what to bring up at
              the next vet visit.
            </p>
            <div className="flex max-w-md flex-wrap justify-center gap-2">
              {ASSISTANT_SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => send(suggestion)}
                  className="clay-pill bg-[var(--clay-blue)] px-3 py-1.5 text-xs font-bold text-[var(--clay-deep)]"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-col gap-3">
          {messages.map((message, index) => (
            <motion.div
              key={message._id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className={`max-w-[85%] rounded-3xl px-4 py-3 text-sm leading-relaxed ${
                message.role === "user"
                  ? "clay-btn clay-peach self-end text-primary-foreground"
                  : "clay-sm self-start bg-[var(--card)] text-foreground"
              }`}
            >
              {message.role === "assistant" && index === messages.length - 1 ? (
                <TypingText text={message.content} />
              ) : (
                <Markdown text={message.content} />
              )}
            </motion.div>
          ))}
          {thinking && (
            <div className="clay-sm flex items-center gap-2 self-start bg-[var(--card)] px-4 py-3 text-sm text-muted-foreground">
              <LoaderCircle className="size-4 animate-spin" /> Thinking…
            </div>
          )}
          <AdCard ad={ad} />
        </div>
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          send(question);
        }}
        className="mt-4 flex gap-2"
      >
        <Input
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          placeholder={`Ask about ${pet.name}…`}
          className="clay-inset border-0"
          maxLength={1000}
          disabled={thinking}
        />
        <Button
          type="submit"
          disabled={thinking || !question.trim()}
          className="clay-btn clay-peach border-0 px-4 text-primary-foreground"
          aria-label="Send question"
        >
          <Send className="size-4" />
        </Button>
      </form>
      <p className="mt-2 text-center text-[11px] leading-relaxed text-muted-foreground">
        Educational information only, not veterinary advice. For anything urgent, contact your veterinarian or an
        emergency clinic right away.
      </p>
    </div>
  );
}
