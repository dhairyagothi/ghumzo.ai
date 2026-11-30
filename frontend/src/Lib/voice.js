/**
 * Hybrid Voice Input & Output for Ghumzo:
 * - Primary (when SARVAM_API_KEY is configured): MediaRecorder -> /api/voice/transcribe (Saaras v4)
 *   and /api/voice/speak (Bulbul v4 Flash).
 * - Fallback (keyless Demo Mode or unsupported): Browser Web Speech API (SpeechRecognition & SpeechSynthesis).
 */

let activeAudio = null;
let activeAudioUrl = null;

export function isSpeechRecognitionSupported() {
  if (typeof window === "undefined") return false;
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

export function isMediaRecorderSupported() {
  if (typeof window === "undefined") return false;
  return Boolean(navigator?.mediaDevices?.getUserMedia && window.MediaRecorder);
}

export function isSpeechSynthesisSupported() {
  if (typeof window === "undefined") return false;
  return Boolean(window.speechSynthesis && window.SpeechSynthesisUtterance);
}

export function createSpeechRecognizer({
  lang = "en-IN",
  onInterim,
  onError,
  onEnd,
}) {
  if (!isSpeechRecognitionSupported()) {
    onError?.({
      code: "unsupported",
      message:
        lang === "hi-IN"
          ? "इस ब्राउज़र में वॉइस इनपुट उपलब्ध नहीं है। कृपया Chrome या Edge का उपयोग करें या नीचे टाइप करें।"
          : "Voice recognition is not supported in this browser. Please use Chrome or Edge, or type your request below.",
    });
    return null;
  }

  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = new SpeechRec();
  recognition.lang = lang;
  recognition.interimResults = true;
  recognition.continuous = true;
  recognition.maxAlternatives = 1;

  let finalTranscript = "";
  let stoppedManually = false;

  recognition.onresult = (event) => {
    let interim = "";
    for (let i = event.resultIndex; i < event.results.length; i += 1) {
      const result = event.results[i];
      const text = result[0]?.transcript || "";
      if (result.isFinal) {
        finalTranscript = `${finalTranscript} ${text}`.trim();
      } else {
        interim = `${interim} ${text}`.trim();
      }
    }
    const combined = `${finalTranscript} ${interim}`.trim();
    onInterim?.(combined, finalTranscript);
  };

  recognition.onerror = (event) => {
    const code = event?.error || "unknown";
    if (stoppedManually && code === "aborted") return;

    let message =
      lang === "hi-IN"
        ? "आवाज़ समझने में समस्या हुई। कृपया दोबारा बोलें या टाइप करें।"
        : "Could not understand audio. Please try speaking again or type your message.";

    if (code === "not-allowed" || code === "service-not-allowed") {
      message =
        lang === "hi-IN"
          ? "माइक्रोफ़ोन की अनुमति नहीं मिली। ब्राउज़र सेटिंग्स में माइक अनुमति दें या टाइप करें।"
          : "Microphone permission was denied. Please allow mic access in your browser address bar, or type instead.";
    } else if (code === "no-speech") {
      message =
        lang === "hi-IN"
          ? "कोई आवाज़ सुनाई नहीं दी। माइक के पास बोलें या टाइप करें।"
          : "No speech was detected. Please speak clearly into your mic or type your trip.";
    } else if (code === "network") {
      message =
        lang === "hi-IN"
          ? "ब्राउज़र स्पीच सेवा नेटवर्क से जुड़ नहीं सकी। कृपया टाइप करके जारी रखें।"
          : "Browser speech service could not reach the network. You can continue by typing below.";
    } else if (code === "audio-capture") {
      message =
        lang === "hi-IN"
          ? "कोई माइक्रोफ़ोन नहीं मिला। कृपया माइक कनेक्ट करें या टाइप करें।"
          : "No microphone was found on your device. Please connect one or type instead.";
    }

    onError?.({ code, message });
  };

  recognition.onend = () => {
    onEnd?.(finalTranscript.trim(), stoppedManually);
  };

  return {
    start() {
      stoppedManually = false;
      finalTranscript = "";
      recognition.start();
    },
    stop() {
      stoppedManually = true;
      try {
        recognition.stop();
      } catch {
        // Ignore
      }
    },
    abort() {
      stoppedManually = true;
      try {
        recognition.abort();
      } catch {
        // Ignore
      }
    },
  };
}

export function stopSpeaking() {
  if (activeAudio) {
    try {
      activeAudio.pause();
      activeAudio.currentTime = 0;
    } catch {
      // Ignore
    }
    activeAudio = null;
  }
  if (activeAudioUrl) {
    try {
      URL.revokeObjectURL(activeAudioUrl);
    } catch {
      // Ignore
    }
    activeAudioUrl = null;
  }
  if (isSpeechSynthesisSupported()) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
  }
}

function playBase64Wav(base64Audio, { onStart, onEnd, onError } = {}) {
  try {
    const binary = window.atob(base64Audio);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: "audio/wav" });
    activeAudioUrl = URL.createObjectURL(blob);
    activeAudio = new Audio(activeAudioUrl);
    activeAudio.onplay = () => onStart?.();
    activeAudio.onended = () => {
      stopSpeaking();
      onEnd?.();
    };
    activeAudio.onerror = () => {
      stopSpeaking();
      onError?.("Audio playback failed.");
    };
    activeAudio.play().catch(() => {
      stopSpeaking();
      onError?.("Autoplay blocked by browser.");
    });
    return true;
  } catch {
    return false;
  }
}

export function speakBrowserFallback(text, lang = "en-IN", { onStart, onEnd, onError } = {}) {
  if (!isSpeechSynthesisSupported() || !text) {
    onError?.("Speech playback is not supported in this browser.");
    return false;
  }

  const cleanText = text
    .replace(/₹\s?(\d[\d,]*)/g, (_, num) => `${num.replace(/,/g, "")} rupees`)
    .replace(/[*_`#]/g, "")
    .replace(/\s+/g, " ")
    .trim();

  const utterance = new window.SpeechSynthesisUtterance(cleanText);
  utterance.lang = lang;
  utterance.rate = lang === "hi-IN" ? 0.96 : 1.0;

  const voices = window.speechSynthesis.getVoices?.() || [];
  const preferredVoice =
    voices.find((v) => v.lang?.toLowerCase() === lang.toLowerCase()) ||
    voices.find((v) => v.lang?.toLowerCase().startsWith(lang.slice(0, 2).toLowerCase()));

  if (preferredVoice) {
    utterance.voice = preferredVoice;
  }

  utterance.onstart = () => onStart?.();
  utterance.onend = () => onEnd?.();
  utterance.onerror = () => onError?.("Could not play audio response.");

  window.speechSynthesis.speak(utterance);
  return true;
}

export async function speakText(
  text,
  lang = "en-IN",
  { onStart, onEnd, onError, preferSarvam = false } = {}
) {
  if (!text) return false;
  stopSpeaking();

  if (preferSarvam) {
    try {
      const res = await fetch("/api/voice/speak", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, language: lang }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.audio && playBase64Wav(data.audio, { onStart, onEnd, onError })) {
          return true;
        }
      }
    } catch {
      // Fall back to browser SpeechSynthesis below
    }
  }

  return speakBrowserFallback(text, lang, { onStart, onEnd, onError });
}
