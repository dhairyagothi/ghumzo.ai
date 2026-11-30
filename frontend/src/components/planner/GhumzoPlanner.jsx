"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  RotateCcw,
  Trash2,
  Bookmark,
  Volume2,
  VolumeX,
  MessageCircle,
  Map,
  Search,
  Package,
  LayoutDashboard,
  Plane,
  Hotel,
  Utensils,
  Camera,
  CalendarDays,
  ArrowRight,
  Heart,
  Settings,
  CircleHelp,
  UserRound,
  BriefcaseBusiness,
  Menu,
  X,
} from "lucide-react";
import Logo from "../Logo";
import VoiceButton from "./VoiceButton";
import Conversation from "./Conversation";
import TripSummary from "./TripSummary";
import Itinerary from "./Itinerary";
import BudgetBreakdown from "./BudgetBreakdown";
import Recommendations from "./Recommendations";
import TripOnboarding from "./TripOnboarding";
import PackageComparison from "./PackageComparison";
import PackageSelectionCanvas, { CustomSelectionCanvas } from "./PackageSelectionCanvas";
import { processUserTurn, generateTripPlan } from "../../lib/plannerEngine";
import { extractDestination } from "../../lib/parseTripRequest";
import { speakText, stopSpeaking } from "../../lib/voice";
import {
  clearActivePlannerState,
  loadActivePlannerState,
  loadSavedTrips,
  saveActivePlannerState,
  saveTripToList,
  deleteSavedTrip,
} from "../../lib/storage";

function getInitialGreeting(lang) {
  return {
    id: "greeting-1",
    role: "assistant",
    text:
      lang === "hi-IN"
        ? "नमस्ते! मैं घूमज़ो (Ghumzo) हूँ। हम अगली यात्रा कहाँ की प्लान करें? माइक दबाकर बोलें या नीचे टाइप करें।"
        : "Where are we travelling next? Tap the microphone and tell me your destination, days, group size, and budget.",
    quickReplies: [
      "Plan a 5-day Manali trip for 4 friends, ₹30,000 total",
      "Goa 3 days for 2 people within ₹18,000",
    ],
  };
}

export default function GhumzoPlanner({ initialTripId = null }) {
  const [lang, setLang] = useState("en-IN");
  const [messages, setMessages] = useState([getInitialGreeting("en-IN")]);
  const [draftTrip, setDraftTrip] = useState(null);
  const [currentTrip, setCurrentTrip] = useState(null);
  const [pendingQuestion, setPendingQuestion] = useState(null);
  const [changeSummary, setChangeSummary] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [speakingMsgId, setSpeakingMsgId] = useState(null);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [mobileTab, setMobileTab] = useState("chat"); // chat | trip
  const [resultTab, setResultTab] = useState("travel");
  const [savedTripIds, setSavedTripIds] = useState([]);
  const [confirmClear, setConfirmClear] = useState(false);
  const [liveAiMode, setLiveAiMode] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(true);
  const [planningMode, setPlanningMode] = useState("choose");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const rightCanvasRef = useRef(null);

  // Check if SARVAM_API_KEY is configured on server (never exposes key to browser)
  useEffect(() => {
    fetch("/api/ai/status")
      .then((r) => r.json())
      .then((d) => setLiveAiMode(Boolean(d?.liveAiConfigured)))
      .catch(() => setLiveAiMode(false));
  }, []);

  // Hydrate from localStorage on mount
  useEffect(() => {
    const saved = loadSavedTrips();
    setSavedTripIds(saved.map((t) => t.id));

    if (initialTripId) {
      const match = saved.find((t) => t.id === initialTripId);
      if (match) {
        setShowOnboarding(false);
        setCurrentTrip(match);
        setDraftTrip({
          destinationId: match.destinationId,
          days: match.days,
          travellers: match.travellers,
          budget: match.totalBudget,
          budgetType: "total",
          interests: match.interests,
          stayTier: match.stayTier,
          familyFriendly: match.familyFriendly,
          relaxed: match.relaxed,
        });
        setMessages([
          {
            id: `loaded-${Date.now()}`,
            role: "assistant",
            text: `Loaded your saved ${match.days}-day ${match.destination} trip. Speak or type any changes you'd like to make!`,
            quickReplies: ["Make it cheaper", "Add one more day"],
          },
        ]);
        return;
      }
    }

    const active = loadActivePlannerState();
    if (active) {
      setShowOnboarding(Boolean(!active.draftTrip && !active.currentTrip));
      if (active.lang) setLang(active.lang);
      if (active.messages?.length) setMessages(active.messages);
      if (active.draftTrip) setDraftTrip(active.draftTrip);
      if (active.currentTrip) setCurrentTrip(active.currentTrip);
      if (active.pendingQuestion) setPendingQuestion(active.pendingQuestion);
    }

    return () => {
      stopSpeaking();
    };
  }, [initialTripId]);

  // Persist active state to localStorage
  useEffect(() => {
    saveActivePlannerState({
      lang,
      messages,
      draftTrip,
      currentTrip,
      pendingQuestion,
    });
  }, [lang, messages, draftTrip, currentTrip, pendingQuestion]);

  const handleSpeakMessage = (msgId, text) => {
    speakText(text, lang, {
      preferSarvam: liveAiMode,
      onStart: () => setSpeakingMsgId(msgId),
      onEnd: () => setSpeakingMsgId(null),
      onError: () => setSpeakingMsgId(null),
    });
  };

  const handleStopSpeaking = () => {
    stopSpeaking();
    setSpeakingMsgId(null);
  };

  const handleSubmitTurn = async (rawText, { viaVoice = false } = {}) => {
    const text = (rawText || "").trim();
    if (!text) return;

    handleStopSpeaking();

    const userMsg = {
      id: `user-${Date.now()}`,
      role: "user",
      text,
      viaVoice,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setIsProcessing(true);

    // 1. Try Live Sarvam 105B AI Route when configured
    if (liveAiMode) {
      try {
        const res = await fetch("/api/ai/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: text,
            history: nextHistory.slice(-10).map((m) => ({
              role: m.role,
              content: m.text,
            })),
            tripState: draftTrip || {},
            language: lang,
          }),
        });

        const data = await res.json();

        if (res.ok && data?.mode === "live" && data?.trip) {
          const t = data.trip;
          const destId =
            extractDestination(t.destination || "") ||
            draftTrip?.destinationId ||
            null;

          const mergedDraft = {
            ...(draftTrip || {}),
            destinationId: destId,
            startingCity: t.origin || draftTrip?.startingCity || "Delhi",
            days: Number(t.days) || draftTrip?.days || null,
            travellers: Number(t.travellers) || draftTrip?.travellers || null,
            budget: Number(t.budgetAmount) || draftTrip?.budget || null,
            budgetType:
              t.budgetScope && t.budgetScope !== "unknown"
                ? t.budgetScope
                : draftTrip?.budgetType || null,
            interests:
              Array.isArray(t.interests) && t.interests.length > 0
                ? t.interests
                : draftTrip?.interests || [],
            stayTier: t.stayPreference || draftTrip?.stayTier || "standard",
          };

          let updatedTrip = currentTrip;
          let nextChangeSummary = null;

          if (
            (data.action === "trip_ready" || data.action === "update_trip") &&
            mergedDraft.destinationId &&
            mergedDraft.days &&
            mergedDraft.budget
          ) {
            const prevCost = currentTrip?.totalBudget;
            updatedTrip = generateTripPlan(mergedDraft);
            if (prevCost && currentTrip) {
              nextChangeSummary = {
                previousCost: prevCost,
                newCost: updatedTrip.totalBudget,
                notes: ["Updated plan via Sarvam 105B + Ghumzo budget calculator"],
              };
            }
          }

          const assistantMsg = {
            id: `asst-${Date.now()}`,
            role: "assistant",
            text: data.reply,
            quickReplies:
              updatedTrip
                ? ["Make it cheaper", "Add one more day", "Budget stay"]
                : [],
          };

          setMessages((prev) => [...prev, assistantMsg]);
          setDraftTrip(mergedDraft);
          setCurrentTrip(updatedTrip);
          setChangeSummary(nextChangeSummary);
          setIsProcessing(false);

          if (autoSpeak) {
            handleSpeakMessage(assistantMsg.id, assistantMsg.text);
          }
          return;
        }
      } catch {
        // Fall through cleanly to local Demo Mode engine
      }
    }

    // 2. Keyless Demo Mode fallback (local planning engine)
    setTimeout(() => {
      const outcome = processUserTurn({
        message: text,
        draftTrip,
        currentTrip,
        pendingQuestion,
        lang,
      });

      const assistantMsg = {
        id: `asst-${Date.now()}`,
        role: "assistant",
        text: outcome.reply,
        quickReplies: outcome.quickReplies || [],
      };

      setMessages((prev) => [...prev, assistantMsg]);
      setDraftTrip(outcome.draftTrip);
      setCurrentTrip(outcome.currentTrip);
      setPendingQuestion(outcome.pendingQuestion);
      setChangeSummary(outcome.changeSummary || null);
      setIsProcessing(false);

      if (autoSpeak) {
        handleSpeakMessage(assistantMsg.id, assistantMsg.text);
      }
    }, 220);
  };

  const handleLoadSampleTrip = () => {
    handleStopSpeaking();
    const sampleDraft = {
      id: "sample-manali-trip",
      destinationId: "manali",
      startingCity: "Delhi",
      days: 5,
      travellers: 4,
      budget: 30000,
      budgetType: "total",
      interests: ["adventure", "nature", "food"],
      stayTier: "standard",
    };
    const plan = generateTripPlan(sampleDraft);
    const replyText =
      lang === "hi-IN"
        ? "यहाँ 4 दोस्तों के लिए 5 दिनों की मनाली यात्रा का सैंपल प्लान है (कुल अनुमानित बजट ₹30,000, यानी ₹7,500 प्रति व्यक्ति)। आप बोलकर इसे सस्ता कर सकते हैं या एक दिन और जोड़ सकते हैं!"
        : "Here is a sample 5-day Manali trip for 4 friends with a ₹30,000 total group budget (₹7,500 per person). Try saying 'Make it cheaper' or 'Add one more day' to edit it by voice!";

    const assistantMsg = {
      id: `sample-${Date.now()}`,
      role: "assistant",
      text: replyText,
      quickReplies: [
        "Make it cheaper",
        "Add one more day",
        "Replace hotel with a budget stay",
      ],
    };

    setDraftTrip(sampleDraft);
    setCurrentTrip(plan);
    setPendingQuestion(null);
    setChangeSummary(null);
    setMessages([getInitialGreeting(lang), assistantMsg]);
    setMobileTab("trip");
    setShowOnboarding(false);

    if (autoSpeak) {
      handleSpeakMessage(assistantMsg.id, assistantMsg.text);
    }
  };

  const handleResetPlanner = () => {
    handleStopSpeaking();
    clearActivePlannerState();
    setDraftTrip(null);
    setCurrentTrip(null);
    setPendingQuestion(null);
    setChangeSummary(null);
    setMessages([getInitialGreeting(lang)]);
    setConfirmClear(false);
    setMobileTab("chat");
    setShowOnboarding(true);
  };

  const handleOnboardingComplete = (brief) => {
    const departure = brief.departureDate ? new Date(`${brief.departureDate}T00:00:00`) : null;
    const returnDate = brief.returnDate ? new Date(`${brief.returnDate}T00:00:00`) : null;
    const days = departure && returnDate
      ? Math.max(1, Math.round((returnDate - departure) / 86400000) + 1)
      : Number(brief.durationDays) || 4;
    const budget = Number(brief.budget) || 30000;
    const draft = {
      destinationId: extractDestination(brief.destination) || "manali",
      destinationName: brief.destination || "Manali",
      startingCity: brief.origin || "Delhi",
      days,
      travellers: Math.max(1, Number(brief.adults) + Number(brief.children || 0)),
      budget,
      budgetType: "total",
      interests: (brief.interests || []).map((item) => item.toLowerCase()),
      stayTier: (Array.isArray(brief.stay) ? brief.stay.join(" ") : brief.stay || "").toLowerCase().includes("budget") ? "budget" : "standard",
      onboardingBrief: brief,
    };
    setDraftTrip(draft);
    setCurrentTrip(null);
    setPlanningMode("choose");
    setPendingQuestion(null);
    const assistantMsg = {
      id: `onboarding-${Date.now()}`,
      role: "assistant",
      text: `I’ve captured your trip: ${brief.origin || "your starting point"} → ${brief.destination || "India"}, ${days} days for ${draft.travellers} traveller${draft.travellers === 1 ? "" : "s"}. I’ve created a few Ghumzo packages with different transport, stays, food and activity choices. I’ll keep helping here while you review them on the right.`,
      quickReplies: ["Show me the packages", "Create my own trip"],
    };
    setMessages([getInitialGreeting(lang), assistantMsg]);
    setShowOnboarding(false);
    setMobileTab("trip");
    if (autoSpeak) handleSpeakMessage(assistantMsg.id, assistantMsg.text);
  };

  const handleSaveTrip = () => {
    if (!currentTrip) return;
    if (savedTripIds.includes(currentTrip.id)) {
      const updated = deleteSavedTrip(currentTrip.id);
      setSavedTripIds(updated.map((t) => t.id));
    } else {
      const updated = saveTripToList(currentTrip);
      setSavedTripIds(updated.map((t) => t.id));
    }
  };

  const handleSelectPackage = (pack) => {
    if (typeof window !== "undefined") {
      window.sessionStorage.setItem("ghumzo_package_review_v1", JSON.stringify({ ...(draftTrip || {}), packageId: pack.id, budget: pack.price, packageName: pack.name }));
      window.location.href = `/package-review/${encodeURIComponent(pack.id)}`;
    }
  };

  const handleCreateOwn = () => {
    setPlanningMode("custom");
    const assistantMsg = { id: `custom-${Date.now()}`, role: "assistant", text: "Choose one option in each section on the right. I’ll create a package only after you review your choices." };
    setMessages((prev) => [...prev, assistantMsg]);
    if (autoSpeak) handleSpeakMessage(assistantMsg.id, assistantMsg.text);
  };

  const handleBuildCustom = (choices) => {
    if (typeof window !== "undefined") {
      window.sessionStorage.setItem("ghumzo_package_review_v1", JSON.stringify({ ...(draftTrip || {}), packageId: "custom", packageName: "My custom Ghumzo plan", customChoices: choices }));
      window.location.href = "/package-review/custom";
    }
  };

  const handleLanguageChange = (nextLang) => {
    handleStopSpeaking();
    setLang(nextLang);
    if (!currentTrip && messages.length <= 1) {
      setMessages([getInitialGreeting(nextLang)]);
    }
  };

  if (showOnboarding) {
    return <TripOnboarding onComplete={handleOnboardingComplete} onBack={() => (window.location.href = "/")} preferSarvam={liveAiMode} />;
  }

  return (
    <div className="flex h-screen min-h-0 overflow-hidden bg-[#fbfaff] text-ink">
      {!sidebarOpen && <button type="button" aria-label="Open sidebar" onClick={() => setSidebarOpen(true)} className="fixed left-3 top-4 z-50 flex h-10 w-10 items-center justify-center rounded-xl border border-ink/10 bg-white text-ink shadow-soft transition hover:border-accent hover:text-accent"><Menu size={18} /></button>}
      {sidebarOpen && <button type="button" aria-label="Close sidebar" onClick={() => setSidebarOpen(false)} className="fixed inset-0 z-40 bg-ink/20 lg:hidden" />}
      <aside className={`${sidebarOpen ? "flex" : "hidden"} fixed inset-y-0 left-0 z-50 w-[238px] shrink-0 flex-col border-r border-ink/10 bg-white px-5 py-6 shadow-lift lg:static lg:z-auto lg:shadow-none`}>
        <div className="flex items-center justify-between gap-2 px-2"><Logo /><button type="button" aria-label="Close sidebar" onClick={() => setSidebarOpen(false)} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-ink/10 text-ink-soft transition hover:border-accent hover:text-accent"><X size={17} /></button></div>
        <nav className="mt-12 space-y-2" aria-label="Planner navigation">
          <Link href="/planner" className="flex items-center gap-3 rounded-2xl bg-[#ffeadc] px-4 py-3 text-sm font-extrabold text-accent"><BriefcaseBusiness size={19} /> Trip Planner</Link>
          <Link href="/my-trips" className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold text-ink-soft transition hover:bg-cream hover:text-ink"><Bookmark size={19} /> My Trips</Link>
          <Link href="/explore" className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold text-ink-soft transition hover:bg-cream hover:text-ink"><Heart size={19} /> Saved Places</Link>
          <Link href="/packages" className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold text-ink-soft transition hover:bg-cream hover:text-ink"><Sparkles size={19} /> Deals</Link>
          <Link href="/dashboard/profile" className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold text-ink-soft transition hover:bg-cream hover:text-ink"><UserRound size={19} /> Profile</Link>
          <Link href="/faqs" className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold text-ink-soft transition hover:bg-cream hover:text-ink"><CircleHelp size={19} /> Help & Support</Link>
        </nav>
        <div className="mt-auto rounded-3xl bg-ink p-4 text-white"><p className="font-display text-lg font-extrabold">Discover more with Ghumzo</p><p className="mt-1 text-xs leading-5 text-white/65">Your next Indian escape starts here.</p><Link href="/explore" className="mt-4 inline-flex rounded-full bg-accent px-4 py-2 text-xs font-extrabold text-white">Explore now <ArrowRight size={14} className="ml-1" /></Link></div>
      </aside>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        {/* Top Planner Header */}
        <header className="z-30 shrink-0 border-b border-ink/10 bg-white/95 backdrop-blur-md">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 lg:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <div className="lg:hidden"><Logo /></div>
              {currentTrip && <div className="hidden min-w-0 items-center gap-3 sm:flex"><img src={currentTrip.image} alt="" className="h-12 w-16 rounded-xl object-cover" /><div className="min-w-0"><p className="truncate font-display text-lg font-extrabold text-ink">{currentTrip.destination} Adventure Trip</p><p className="text-xs font-semibold text-ink-soft">{currentTrip.days} Days · {currentTrip.travellers} Travellers · ₹{currentTrip.totalBudget.toLocaleString("en-IN")}</p></div></div>}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Language selector */}
              <div
                className="flex items-center rounded-full border border-ink/15 bg-cream p-0.5 text-xs font-bold"
                role="group"
                aria-label="Voice language"
              >
                <button
                  type="button"
                  onClick={() => handleLanguageChange("en-IN")}
                  className={`rounded-full px-3 py-1 transition ${lang === "en-IN" ? "bg-ink text-white" : "text-ink-soft hover:text-ink"
                    }`}
                >
                  English (IN)
                </button>
                <button
                  type="button"
                  onClick={() => handleLanguageChange("hi-IN")}
                  className={`rounded-full px-3 py-1 transition ${lang === "hi-IN" ? "bg-ink text-white" : "text-ink-soft hover:text-ink"
                    }`}
                >
                  हिंदी (भारत)
                </button>
              </div>

              {/* Auto-speak toggle */}
              <button
                type="button"
                onClick={() => {
                  if (autoSpeak) handleStopSpeaking();
                  setAutoSpeak(!autoSpeak);
                }}
                title={autoSpeak ? "Auto voice reply ON" : "Auto voice reply OFF"}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition ${autoSpeak
                    ? "border-accent/40 bg-sand text-ink"
                    : "border-ink/15 bg-white text-ink-soft"
                  }`}
              >
                {autoSpeak ? <Volume2 size={14} className="text-accent" /> : <VolumeX size={14} />}
                <span className="hidden sm:inline">{autoSpeak ? "Voice On" : "Muted"}</span>
              </button>



              <Link
                href="/my-trips"
                className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 bg-white px-3 py-1.5 text-xs font-bold text-ink transition hover:bg-cream"
              >
                <Bookmark size={13} />
                <span className="hidden sm:inline">My Trips</span>
                {savedTripIds.length > 0 && (
                  <span className="rounded-full bg-ink px-1.5 text-[10px] text-white">
                    {savedTripIds.length}
                  </span>
                )}
              </Link>

              {confirmClear ? (
                <div className="flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-2.5 py-1 text-xs">
                  <span className="font-bold text-red-800">Reset?</span>
                  <button
                    type="button"
                    onClick={handleResetPlanner}
                    className="font-extrabold text-red-700 underline"
                  >
                    Yes
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="font-semibold text-ink-soft"
                  >
                    No
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  title="Start a new trip"
                  className="inline-flex items-center gap-1 rounded-full border border-ink/15 bg-white px-3 py-1.5 text-xs font-bold text-ink-soft transition hover:border-red-300 hover:text-red-700"
                >
                  <RotateCcw size={13} />
                  <span className="hidden md:inline">New Trip</span>
                </button>
              )}
            </div>
          </div>

          {/* Mobile Tab Switcher */}
          <div className="flex border-t border-ink/10 bg-cream lg:hidden">
            <button
              type="button"
              onClick={() => setMobileTab("chat")}
              className={`flex flex-1 items-center justify-center gap-2 py-2.5 text-xs font-extrabold ${mobileTab === "chat"
                  ? "border-b-2 border-accent bg-white text-ink"
                  : "text-ink-soft"
                }`}
            >
              <MessageCircle size={15} /> Voice & Chat
            </button>
            <button
              type="button"
              onClick={() => setMobileTab("trip")}
              className={`flex flex-1 items-center justify-center gap-2 py-2.5 text-xs font-extrabold ${mobileTab === "trip"
                  ? "border-b-2 border-accent bg-white text-ink"
                  : "text-ink-soft"
                }`}
            >
              <Map size={15} /> Trip Plan {currentTrip ? `(${currentTrip.days}d)` : ""}
            </button>
          </div>
        </header>

        {/* Main Split Workspace */}
        <main className="mx-auto flex min-h-0 w-full max-w-[1440px] flex-1 flex-col overflow-hidden lg:flex-row">
          {/* Left Panel: Conversation & Voice Composer (~42% on desktop) */}
          <section
            className={`${mobileTab === "chat" ? "flex" : "hidden"
              } min-h-0 w-full flex-col overflow-hidden border-ink/10 bg-cream lg:flex lg:h-full lg:min-h-0 lg:w-[42%] lg:border-r`}
          >
            <div className="border-b border-ink/10 bg-gradient-to-r from-[#fff3ed] to-white px-5 py-4">
              <div className="flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-full bg-accent text-white"><MessageCircle size={21} /></span><div><h1 className="font-display text-lg font-extrabold text-ink">Chat with Ghumzo</h1><p className="text-xs text-ink-soft">Tell us what you need, or choose a suggestion.</p></div></div>
            </div>

            <Conversation
              messages={messages}
              lang={lang}
              speakingMsgId={speakingMsgId}
              onSpeakMessage={handleSpeakMessage}
              onStopSpeaking={handleStopSpeaking}
              onQuickReply={(txt) => handleSubmitTurn(txt, { viaVoice: false })}
              isProcessing={isProcessing}
            />

            <div className="sticky bottom-0 border-t border-ink/10 bg-white p-3.5 lg:static">
              <VoiceButton
                lang={lang}
                onSubmitText={handleSubmitTurn}
                disabled={isProcessing}
                preferSarvam={liveAiMode}
              />
            </div>
          </section>

          {/* Right Panel: Trip Workspace (~58% on desktop) */}
          <section
            className={`${mobileTab === "trip" ? "block" : "hidden"
              } min-h-0 w-full space-y-5 overflow-x-hidden overflow-y-scroll overscroll-contain p-4 scrollbar-thin-ui lg:block lg:h-[calc(100vh-76px)] lg:max-h-[calc(100vh-76px)] lg:w-[58%] lg:min-h-0 lg:p-6`}
            ref={rightCanvasRef}
            onWheel={(event) => {
              const canvas = rightCanvasRef.current;
              if (!canvas || !event.deltaY) return;
              event.preventDefault();
              canvas.scrollTop += event.deltaY;
            }}
            style={{ WebkitOverflowScrolling: "touch", overscrollBehavior: "contain" }}
          >
            {!currentTrip && planningMode === "choose" && (
              <PackageSelectionCanvas
                draftTrip={draftTrip}
                onSelectPackage={handleSelectPackage}
                onCreateOwn={handleCreateOwn}
              />
            )}
            {!currentTrip && planningMode === "custom" && (
              <CustomSelectionCanvas draftTrip={draftTrip} onBuild={handleBuildCustom} />
            )}
            {currentTrip && <TripSummary
              trip={currentTrip}
              draftTrip={draftTrip}
              changeSummary={changeSummary}
              onSaveTrip={handleSaveTrip}
              isSaved={Boolean(currentTrip && savedTripIds.includes(currentTrip.id))}
              onQuickStart={(promptText) => handleSubmitTurn(promptText, { viaVoice: false })}
              onEditRequirements={({ startingCity, days, travellers, budget, notes }) => {
                const prevCost = currentTrip?.totalBudget || budget;
                const nextDraft = {
                  ...(draftTrip || {}),
                  destinationId: currentTrip?.destinationId || draftTrip?.destinationId || "manali",
                  startingCity,
                  days,
                  travellers,
                  budget,
                  budgetType: "total",
                };
                const updated = generateTripPlan(nextDraft);
                setDraftTrip(nextDraft);
                setCurrentTrip(updated);
                setChangeSummary({
                  previousCost: prevCost,
                  newCost: updated.totalBudget,
                  notes: [
                    `Updated details: ${startingCity} → ${updated.destination}, ${days} days, ${travellers} travellers`,
                    ...(notes ? [`Noted: ${notes}`] : []),
                  ],
                });
              }}
            />}

            {currentTrip && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-accent/30 bg-sand/70 p-4">
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-wider text-accent-deep">
                      Multi-Provider Search & Packages Ready
                    </p>
                    <p className="text-xs text-ink-soft">
                      Compare flights, hotels, buses, cabs & 3 Ghumzo-assembled packages.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/results/${encodeURIComponent(currentTrip.id)}`}
                      className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-xs font-bold text-ink shadow-sm transition hover:bg-peach/40"
                    >
                      <Search size={13} className="text-accent" /> Compare Offers
                    </Link>
                    <Link
                      href={`/packages/${encodeURIComponent(currentTrip.id)}`}
                      className="inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-accent-deep"
                    >
                      <Package size={13} /> View 3 Packages
                    </Link>
                    <Link
                      href={`/trip/${encodeURIComponent(currentTrip.id)}`}
                      className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-ink/90"
                    >
                      <LayoutDashboard size={13} /> Trip Dashboard
                    </Link>
                  </div>
                </div>

                <BudgetBreakdown trip={currentTrip} />
                <div className="rounded-3xl border border-ink/10 bg-white p-2 shadow-sm">
                  <div className="flex gap-1 overflow-x-auto">
                    {[
                      ["travel", "Travel", Plane],
                      ["stay", "Stay", Hotel],
                      ["food", "Food", Utensils],
                      ["activities", "Activities", Camera],
                      ["itinerary", "Itinerary", CalendarDays],
                    ].map(([id, label, Icon]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setResultTab(id)}
                        className={`flex min-w-max flex-1 items-center justify-center gap-2 rounded-2xl px-3 py-3 text-xs font-extrabold transition ${resultTab === id ? "bg-ink text-white shadow-sm" : "text-ink-soft hover:bg-cream"
                          }`}
                      >
                        <Icon size={15} /> {label}
                      </button>
                    ))}
                  </div>
                </div>

                {resultTab === "itinerary" ? (
                  <Itinerary trip={currentTrip} />
                ) : (
                  <Recommendations
                    trip={currentTrip}
                    initialTab={resultTab === "stay" ? "stays" : resultTab}
                    onAskGhumzo={(q) => {
                      setMobileTab("chat");
                      handleSubmitTurn(q, { viaVoice: false });
                    }}
                  />
                )}
                <PackageComparison trip={currentTrip} />
              </>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}
