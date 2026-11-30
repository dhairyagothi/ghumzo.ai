"use client";

import { useEffect, useRef } from "react";
import { Mic, Volume2, Square, Sparkles } from "lucide-react";
import { SAMPLE_PROMPTS } from "../../lib/travelData";

export default function Conversation({
  messages,
  lang,
  speakingMsgId,
  onSpeakMessage,
  onStopSpeaking,
  onQuickReply,
  isProcessing,
}) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isProcessing]);

  return (
    <div className="min-h-0 flex-1 space-y-4 overflow-y-scroll px-4 py-4 scrollbar-thin-ui" onWheel={(event) => event.stopPropagation()}>
      {messages.length <= 1 && (
        <div className="rounded-2xl border border-ink/10 bg-sand/50 p-4">
          <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-accent-deep">
            <Sparkles size={13} />
            {lang === "hi-IN" ? "इन उदाहरणों को बोलें या चुनें" : "Try speaking or tapping a sample"}
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {SAMPLE_PROMPTS.map((sample) => (
              <button
                key={sample.label}
                type="button"
                onClick={() => onQuickReply(sample.text)}
                className="rounded-xl border border-ink/10 bg-white px-3 py-2 text-left text-xs font-semibold text-ink transition hover:border-accent hover:bg-peach/30"
              >
                {sample.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {messages.map((msg) => {
        const isUser = msg.role === "user";
        const isSpeaking = speakingMsgId === msg.id;

        return (
          <div
            key={msg.id}
            className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
          >
            <div
              className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                isUser
                  ? "rounded-br-sm bg-ink text-white"
                  : "rounded-bl-sm border border-ink/10 bg-white text-ink shadow-sm"
              }`}
            >
              {isUser && msg.viaVoice && (
                <span className="mb-1 inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-peach">
                  <Mic size={10} /> Voice
                </span>
              )}
              <p className="whitespace-pre-line">{msg.text}</p>

              {!isUser && (
                <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-ink/5 pt-2">
                  <span className="text-[11px] font-semibold text-ink-soft">Ghumzo AI</span>
                  <button
                    type="button"
                    onClick={() =>
                      isSpeaking ? onStopSpeaking() : onSpeakMessage(msg.id, msg.text)
                    }
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                      isSpeaking
                        ? "bg-accent text-white"
                        : "bg-cream text-ink hover:bg-peach/60"
                    }`}
                  >
                    {isSpeaking ? (
                      <>
                        <Square size={10} fill="currentColor" /> Stop audio
                      </>
                    ) : (
                      <>
                        <Volume2 size={12} /> Listen
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>

            {/* Quick reply chips on the latest assistant message */}
            {!isUser &&
              msg.quickReplies &&
              msg.quickReplies.length > 0 &&
              msg.id === messages[messages.length - 1]?.id && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {msg.quickReplies.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => onQuickReply(chip)}
                      className="rounded-full border border-accent/40 bg-white px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-accent hover:bg-sand"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              )}
          </div>
        );
      })}

      {isProcessing && (
        <div className="flex items-start">
          <div className="rounded-2xl rounded-bl-sm border border-ink/10 bg-white px-4 py-3 text-xs font-semibold text-ink-soft shadow-sm">
            Thinking — understanding your travel requirements...
          </div>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
}
