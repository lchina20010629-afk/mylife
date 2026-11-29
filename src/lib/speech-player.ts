import {
  missingVoiceHint,
  planVoice,
  SAY_LANG,
  SPEECH_RATE,
  VOICE_GESTURE_HINT,
  VOICE_PREPARING_HINT,
  VOICE_UNSUPPORTED_HINT,
  type SayLang,
  type SpeakablePhrase,
} from "@/lib/say";

export type SpeechSnapshot = {
  status: "idle" | "speaking";
  owner: string | null;
  activeText: string;
  activeLang: SayLang | null;
  hint: string;
};

const EMPTY_SNAPSHOT: SpeechSnapshot = {
  status: "idle",
  owner: null,
  activeText: "",
  activeLang: null,
  hint: "",
};

let snapshot: SpeechSnapshot = EMPTY_SNAPSHOT;
const listeners = new Set<() => void>();
let voices: SpeechSynthesisVoice[] = [];
let voiceEventSeen = false;
let listening = false;
let runId = 0;
let held: SpeechSynthesisUtterance[] = [];
let keepAlive: number | undefined;
let hintTimer: number | undefined;
let startedTimer: number | undefined;

function emit(next: SpeechSnapshot) {
  snapshot = next;
  for (const listener of listeners) listener();
}

export function subscribeSpeech(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getSpeechSnapshot() {
  return snapshot;
}

export function getSpeechServerSnapshot() {
  return EMPTY_SNAPSHOT;
}

export function ensureVoices() {
  if (typeof window === "undefined" || !window.speechSynthesis || listening) return;
  listening = true;
  const refresh = () => {
    const list = window.speechSynthesis.getVoices();
    if (list.length) voices = list;
  };
  window.speechSynthesis.addEventListener("voiceschanged", () => {
    voiceEventSeen = true;
    refresh();
  });
  refresh();
}

function voiceListReliable(list: SpeechSynthesisVoice[]) {
  return (voiceEventSeen && list.length > 0) || list.length >= 8;
}

function isAppleTouch() {
  const ua = navigator.userAgent;
  if (/iPhone|iPad|iPod/i.test(ua)) return true;
  return navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
}

function clearTimers() {
  if (hintTimer !== undefined) {
    window.clearTimeout(hintTimer);
    hintTimer = undefined;
  }
  if (startedTimer !== undefined) {
    window.clearTimeout(startedTimer);
    startedTimer = undefined;
  }
}

function stopKeepAlive() {
  if (keepAlive !== undefined) {
    window.clearInterval(keepAlive);
    keepAlive = undefined;
  }
}

function showHint(hint: string) {
  stopKeepAlive();
  if (hintTimer !== undefined) window.clearTimeout(hintTimer);
  emit({ status: "idle", owner: null, activeText: "", activeLang: null, hint });
  hintTimer = window.setTimeout(() => {
    if (snapshot.hint === hint) emit({ ...snapshot, hint: "" });
  }, 8000);
}

export function dismissHint() {
  if (!snapshot.hint) return;
  if (hintTimer !== undefined) window.clearTimeout(hintTimer);
  emit({ ...snapshot, hint: "" });
}

function finish(id: number) {
  if (id !== runId) return;
  stopKeepAlive();
  if (startedTimer !== undefined) {
    window.clearTimeout(startedTimer);
    startedTimer = undefined;
  }
  held = [];
  const hint = snapshot.hint;
  emit({ status: "idle", owner: null, activeText: "", activeLang: null, hint });
  if (hint) {
    if (hintTimer !== undefined) window.clearTimeout(hintTimer);
    hintTimer = window.setTimeout(() => {
      if (snapshot.hint === hint) emit({ ...snapshot, hint: "" });
    }, 8000);
  }
}

function armKeepAlive(id: number) {
  stopKeepAlive();
  if (!isAppleTouch()) return;
  keepAlive = window.setInterval(() => {
    if (id !== runId) {
      stopKeepAlive();
      return;
    }
    const synth = window.speechSynthesis;
    if (!synth?.speaking) {
      stopKeepAlive();
      return;
    }
    synth.pause();
    synth.resume();
  }, 10000);
}

function rememberVoices(synth: SpeechSynthesis) {
  const list = synth.getVoices();
  if (list.length) voices = list;
  return voices;
}

export function stopSpeaking() {
  runId += 1;
  clearTimers();
  stopKeepAlive();
  held = [];
  if (typeof window !== "undefined") window.speechSynthesis?.cancel();
  emit({ status: "idle", owner: null, activeText: "", activeLang: null, hint: snapshot.hint });
}

export function speakPhrases(phrases: SpeakablePhrase[], owner: string) {
  if (typeof window === "undefined") return;
  ensureVoices();
  const synth = window.speechSynthesis;
  if (!synth || typeof window.SpeechSynthesisUtterance !== "function") {
    showHint(VOICE_UNSUPPORTED_HINT);
    return;
  }

  const items = phrases
    .map((phrase) => ({ text: phrase.text.replace(/\s+/g, " ").trim(), lang: phrase.lang }))
    .filter((phrase) => phrase.text);
  if (!items.length) return;

  const list = rememberVoices(synth);
  const needed = [...new Set(items.map((item) => item.lang))];
  const chosen = new Map<SayLang, SpeechSynthesisVoice | null>();
  const missing: SayLang[] = [];
  let accentHint = "";
  const listReady = voiceListReliable(list);
  for (const lang of needed) {
    const plan = planVoice(list, lang);
    if (plan.voice && (!plan.hint || listReady)) {
      chosen.set(lang, plan.voice);
      if (plan.hint) accentHint = plan.hint;
      continue;
    }
    chosen.set(lang, null);
    missing.push(lang);
  }
  if (missing.length) {
    stopSpeaking();
    showHint(listReady ? missingVoiceHint(missing) : VOICE_PREPARING_HINT);
    return;
  }

  const id = ++runId;
  clearTimers();
  stopKeepAlive();
  let heardStart = false;
  held = items.map((item, index) => {
    const utterance = new SpeechSynthesisUtterance(item.text);
    utterance.lang = item.lang;
    const voice = chosen.get(item.lang);
    if (voice) utterance.voice = voice;
    utterance.rate = SPEECH_RATE[item.lang];
    utterance.onstart = () => {
      if (id !== runId) return;
      heardStart = true;
      emit({ status: "speaking", owner, activeText: item.text, activeLang: item.lang, hint: accentHint });
    };
    utterance.onend = () => {
      if (id !== runId) return;
      if (index === items.length - 1) finish(id);
    };
    utterance.onerror = (event) => {
      if (id !== runId) return;
      if (event.error === "canceled" || event.error === "interrupted") {
        if (!window.speechSynthesis?.speaking && !window.speechSynthesis?.pending) finish(id);
        return;
      }
      runId += 1;
      stopKeepAlive();
      held = [];
      window.speechSynthesis?.cancel();
      showHint(event.error === "not-allowed" ? VOICE_GESTURE_HINT : missingVoiceHint([item.lang]));
    };
    return utterance;
  });

  const speakNow = () => {
    if (id !== runId) return;
    if (synth.paused) synth.resume();
    for (const utterance of held) synth.speak(utterance);
  };

  // iOS drops a speak() that shares a turn with cancel(), after speech is already unlocked.
  if (isAppleTouch() && (synth.speaking || synth.pending)) {
    synth.cancel();
    window.setTimeout(speakNow, 80);
  } else {
    if (synth.speaking || synth.pending) synth.cancel();
    speakNow();
  }

  emit({
    status: "speaking",
    owner,
    activeText: items[0]?.text ?? "",
    activeLang: items[0]?.lang ?? null,
    hint: accentHint,
  });
  armKeepAlive(id);
  startedTimer = window.setTimeout(() => {
    if (id !== runId || heardStart) return;
    if (synth.speaking || synth.pending) return;
    stopSpeaking();
    showHint(VOICE_GESTURE_HINT);
  }, 1200);
}

export function phrasesFromButtons(root: ParentNode | null): SpeakablePhrase[] {
  if (!root) return [];
  const phrases: SpeakablePhrase[] = [];
  for (const button of root.querySelectorAll<HTMLButtonElement>("button.say[data-lang]")) {
    const lang = button.dataset.lang === SAY_LANG.th || button.dataset.lang === SAY_LANG.en ? button.dataset.lang : null;
    const text = button.querySelector("[data-say-text]")?.textContent?.replace(/\s+/g, " ").trim() ?? "";
    if (!lang || !text) continue;
    phrases.push({ lang, text });
  }
  return phrases;
}
