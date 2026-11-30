"use client";

import { useEffect, useRef, useState } from "react";
import { Mic, Square, Send, RotateCcw, AlertCircle, Edit3, Loader2 } from "lucide-react";
import {
  createSpeechRecognizer,
  isMediaRecorderSupported,
  isSpeechRecognitionSupported,
} from "../../lib/voice";

export default function VoiceButton({
  lang,
  onSubmitText,
  disabled = false,
  compact = false,
  preferSarvam = false,
  autoSubmitOnSilence = false,
  autoStartListening = false,
  autoStartKey = 0,
}) {
  const [voiceState, setVoiceState] = useState("idle"); // idle | listening | transcribing | review | error
  const [transcript, setTranscript] = useState("");
  const [typedText, setTypedText] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [seconds, setSeconds] = useState(0);
  const [supported, setSupported] = useState(true);

  const recognizerRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const silenceTimerRef = useRef(null);
  const submitTimerRef = useRef(null);

  useEffect(() => {
    setSupported(isSpeechRecognitionSupported() || isMediaRecorderSupported());
    return () => {
      recognizerRef.current?.abort();
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
        try {
          mediaRecorderRef.current.stop();
        } catch {
          // Ignore
        }
      }
      mediaStreamRef.current?.getTracks().forEach((t) => t.stop());
      if (timerRef.current) clearInterval(timerRef.current);
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
      if (submitTimerRef.current) clearTimeout(submitTimerRef.current);
    };
  }, []);

  const stopTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const stopSilenceTimer = () => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
  };

  const startSarvamRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      chunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      recorder.onstop = async () => {
        stopTimer();
        stream.getTracks().forEach((t) => t.stop());
        mediaStreamRef.current = null;

        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        if (blob.size === 0) {
          setVoiceState("idle");
          return;
        }

        setVoiceState("transcribing");
        try {
          const form = new FormData();
          form.append("file", blob, "recording.webm");
          form.append("mode", lang === "hi-IN" ? "codemix" : "transcribe");

          const res = await fetch("/api/voice/transcribe", {
            method: "POST",
            body: form,
          });
          const data = await res.json();
          if (res.ok && data?.transcript) {
            setTranscript(data.transcript);
            setVoiceState("review");
          } else {
            setVoiceState("error");
            setErrorMsg(
              data?.error || "Could not transcribe audio. Please try again or type below."
            );
          }
        } catch {
          setVoiceState("error");
          setErrorMsg("Transcription request failed. Please type your message below.");
        }
      };

      recorder.start();
      setVoiceState("listening");
      timerRef.current = setInterval(() => {
        setSeconds((s) => {
          if (s >= 28) {
            // Sarvam REST STT supports up to 30s
            recorder.stop();
          }
          return s + 1;
        });
      }, 1000);
    } catch {
      setVoiceState("error");
      setErrorMsg(
        lang === "hi-IN"
          ? "माइक्रोफ़ोन की अनुमति नहीं मिली। कृपया माइक अनुमति दें या टाइप करें।"
          : "Microphone permission was denied or unavailable. Please allow mic access or type below."
      );
    }
  };

  const startListening = () => {
    if (disabled) return;
    setErrorMsg("");
    setTranscript("");
    setSeconds(0);

    if (preferSarvam && isMediaRecorderSupported()) {
      startSarvamRecording();
      return;
    }

    const rec = createSpeechRecognizer({
      lang,
      onInterim: (combined) => {
        setTranscript(combined);
        if (autoSubmitOnSilence) {
          stopSilenceTimer();
          silenceTimerRef.current = setTimeout(() => {
            recognizerRef.current?.stop();
          }, 2000);
        }
      },
      onError: ({ message }) => {
        stopTimer();
        setVoiceState("error");
        setErrorMsg(message);
        recognizerRef.current = null;
      },
      onEnd: (finalText, stoppedManually) => {
        stopTimer();
        stopSilenceTimer();
        recognizerRef.current = null;
        setTranscript((prev) => {
          const text = (finalText || prev).trim();
          if (text) {
            if (autoSubmitOnSilence) {
              setVoiceState("review");
              if (submitTimerRef.current) clearTimeout(submitTimerRef.current);
              submitTimerRef.current = setTimeout(() => {
                onSubmitText(text, { viaVoice: true });
                setTranscript("");
                setVoiceState("idle");
                submitTimerRef.current = null;
              }, 1000);
            } else {
              setVoiceState("review");
            }
          } else if (stoppedManually) {
            setVoiceState("idle");
          }
          return text;
        });
      },
    });

    if (!rec) return;
    recognizerRef.current = rec;
    try {
      rec.start();
      setVoiceState("listening");
      timerRef.current = setInterval(() => {
        setSeconds((s) => s + 1);
      }, 1000);
    } catch {
      setVoiceState("error");
      setErrorMsg("Could not start microphone. Please check permissions or type below.");
    }
  };

  useEffect(() => {
    if (!autoStartListening || disabled) return undefined;
    const timer = setTimeout(() => startListening(), 180);
    return () => clearTimeout(timer);
  }, [autoStartListening, autoStartKey, disabled]);

  const stopListening = () => {
    stopTimer();
    stopSilenceTimer();
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
      mediaRecorderRef.current.stop();
      return;
    }
    recognizerRef.current?.stop();
    if (transcript.trim()) {
      setVoiceState("review");
    } else {
      setVoiceState("idle");
    }
  };

  const cancelVoice = () => {
    stopTimer();
    stopSilenceTimer();
    if (submitTimerRef.current) {
      clearTimeout(submitTimerRef.current);
      submitTimerRef.current = null;
    }
    recognizerRef.current?.abort();
    recognizerRef.current = null;
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
      mediaRecorderRef.current.onstop = null;
      mediaRecorderRef.current.stop();
    }
    mediaStreamRef.current?.getTracks().forEach((t) => t.stop());
    setTranscript("");
    setErrorMsg("");
    setVoiceState("idle");
  };

  const handleSendVoice = () => {
    const clean = transcript.trim();
    if (!clean) return;
    if (submitTimerRef.current) {
      clearTimeout(submitTimerRef.current);
      submitTimerRef.current = null;
    }
    onSubmitText(clean, { viaVoice: true });
    setTranscript("");
    setVoiceState("idle");
  };

  const handleSendTyped = (e) => {
    e.preventDefault();
    const clean = typedText.trim();
    if (!clean || disabled) return;
    onSubmitText(clean, { viaVoice: false });
    setTypedText("");
  };

  const formatTimer = (s) => `00:${String(s).padStart(2, "0")}`;

  return (
    <div className="space-y-3">
      {/* Listening state */}
      {voiceState === "listening" && (
        <div className="rounded-2xl border border-accent/30 bg-sand/70 p-3.5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="relative flex h-3.5 w-3.5">
                <span className="animate-ping-soft absolute inline-flex h-full w-full rounded-full bg-accent opacity-75" />
                <span className="relative inline-flex h-3.5 w-3.5 rounded-full bg-accent" />
              </span>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-accent-deep">
                  {lang === "hi-IN" ? "सुन रहे हैं..." : "Listening to you..."}
                </p>
                <p className="text-xs text-ink-soft">
                  {preferSarvam
                    ? "Speak your answer. I’ll move on after a short pause."
                    : lang === "hi-IN"
                    ? "स्वाभाविक रूप से बोलें। रोकने के लिए स्टॉप दबाएँ।"
                    : "Speak naturally. Tap stop when finished."}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-white px-2.5 py-1 font-mono text-xs font-bold text-ink">
                {formatTimer(seconds)}
              </span>
              <button
                type="button"
                onClick={stopListening}
                className="flex items-center gap-1.5 rounded-full bg-ink px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-ink/90"
              >
                <Square size={12} fill="currentColor" /> Stop
              </button>
            </div>
          </div>

          <div className="mt-3 flex h-6 items-center justify-center gap-1">
            {[0.4, 0.9, 0.6, 1, 0.7, 0.85, 0.5, 0.95, 0.65, 0.8, 0.45].map((h, idx) => (
              <span
                key={idx}
                className="w-1 rounded-full bg-accent animate-pulse"
                style={{
                  height: `${Math.round(h * 22)}px`,
                  animationDelay: `${idx * 90}ms`,
                }}
              />
            ))}
          </div>

          {transcript && (
            <p className="mt-2 rounded-xl bg-white/90 px-3 py-2 text-sm font-medium text-ink">
              &ldquo;{transcript}&rdquo;
            </p>
          )}
        </div>
      )}

      {/* Transcribing state */}
      {voiceState === "transcribing" && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-ink/15 bg-white p-3.5 text-xs font-bold text-ink">
          <Loader2 size={16} className="animate-spin text-accent" />
          Processing your response…
        </div>
      )}

      {/* Transcript review state */}
      {voiceState === "review" && (
        <div className="rounded-2xl border border-ink/15 bg-white p-3 shadow-sm">
          <div className="mb-1.5 flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-ink-soft">
              <Edit3 size={12} className="text-accent" />
              {lang === "hi-IN"
                ? "पहचाना गया संदेश (संपादित करें)"
                : "Recognised transcript — edit or send"}
            </span>
            <button
              type="button"
              onClick={cancelVoice}
              className="text-xs font-semibold text-ink-soft hover:text-ink"
            >
              Discard
            </button>
          </div>
          <textarea
            rows={2}
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            className="w-full resize-none rounded-xl border border-ink/10 bg-cream px-3 py-2 text-sm text-ink focus:border-accent focus:outline-none"
          />
          <div className="mt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={startListening}
              className="flex items-center gap-1.5 rounded-full border border-ink/15 px-3.5 py-1.5 text-xs font-bold text-ink hover:bg-cream"
            >
              <RotateCcw size={13} /> Re-record
            </button>
            <button
              type="button"
              onClick={handleSendVoice}
              className="flex items-center gap-1.5 rounded-full bg-accent px-4 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-accent-deep"
            >
              <Send size={13} /> Send
            </button>
          </div>
        </div>
      )}

      {/* Error state */}
      {voiceState === "error" && errorMsg && (
        <div className="flex items-start justify-between gap-2 rounded-2xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
          <div className="flex items-start gap-2">
            <AlertCircle size={15} className="mt-0.5 shrink-0 text-red-600" />
            <span>{errorMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => {
              setErrorMsg("");
              setVoiceState("idle");
            }}
            className="shrink-0 font-bold underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Composer row: Prominent Microphone + Text Fallback */}
      <form onSubmit={handleSendTyped} className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={voiceState === "listening" ? stopListening : startListening}
          disabled={disabled || voiceState === "transcribing"}
          title={
            supported
              ? voiceState === "listening"
                ? "Stop recording"
                : "Tap to speak"
              : "Voice unavailable in this browser"
          }
          aria-label={voiceState === "listening" ? "Stop recording" : "Tap to speak"}
          className={`relative flex shrink-0 items-center justify-center rounded-full transition-all duration-200 ${
            compact ? "h-12 w-12" : "h-14 w-14"
          } ${
            voiceState === "listening"
              ? "bg-red-600 text-white shadow-lg ring-4 ring-red-200"
              : "bg-accent text-white shadow-md hover:scale-105 hover:bg-accent-deep"
          } disabled:opacity-50`}
        >
          {voiceState === "listening" ? (
            <Square size={20} fill="currentColor" />
          ) : (
            <Mic size={compact ? 20 : 24} />
          )}
        </button>

        <div className="flex flex-1 items-center gap-2 rounded-full border border-ink/15 bg-white px-4 py-2 shadow-sm focus-within:border-accent">
          <input
            type="text"
            value={typedText}
            onChange={(e) => setTypedText(e.target.value)}
            disabled={disabled}
            placeholder={
              lang === "hi-IN"
                ? "बोलें या यहाँ लिखें (जैसे: Manali 5 din, ₹30,000)..."
                : "Tap mic to speak, or type your trip..."
            }
            className="w-full bg-transparent text-sm text-ink placeholder:text-ink-soft/70 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!typedText.trim() || disabled}
            aria-label="Send message"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink text-white transition hover:bg-accent disabled:opacity-40"
          >
            <Send size={15} />
          </button>
        </div>
      </form>
    </div>
  );
}
