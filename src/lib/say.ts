export const SAY_LANG = {
  th: "th-TH",
  en: "en-GB",
} as const;

export type SayCode = keyof typeof SAY_LANG;
export type SayLang = (typeof SAY_LANG)[SayCode];

export type SpeakablePhrase = {
  text: string;
  lang: SayLang;
};

export type VoiceLike = {
  lang: string;
  name?: string;
  default?: boolean;
};

const SAY_HREF = /^#say-(th|en)$/i;
const SAY_LINK = /\[((?:\\]|[^\]])+)]\(#say-(th|en)\)/gi;

export function sayLangFromHref(href: string | undefined | null): SayLang | null {
  if (!href) return null;
  const match = href.trim().match(SAY_HREF);
  if (!match) return null;
  const code = match[1].toLowerCase();
  if (code !== "th" && code !== "en") return null;
  return SAY_LANG[code];
}

export function speakablePhrases(markdown: string): SpeakablePhrase[] {
  const source = markdown.replace(/```[\s\S]*?```/g, " ").replace(/`[^`\n]*`/g, " ");
  const phrases: SpeakablePhrase[] = [];
  for (const match of source.matchAll(SAY_LINK)) {
    const text = spokenText(match[1] ?? "");
    const code = (match[2] ?? "").toLowerCase();
    if (!text || (code !== "th" && code !== "en")) continue;
    phrases.push({ text, lang: SAY_LANG[code] });
  }
  return phrases;
}

function spokenText(raw: string) {
  return raw
    .replace(/\\([\\`*_{}[\]()#+\-.!])/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeLang(lang: string) {
  return lang.trim().toLowerCase().replace(/_/g, "-");
}

const BRITISH_NAME =
  /(?:\ben[-_ ]?gb\b|\bbritish\b|\bbritain\b|\bunited kingdom\b|\buk\b|\bdaniel\b)/i;

export function isBritishVoice(voice: VoiceLike) {
  const code = normalizeLang(voice.lang);
  if (code === "en-gb" || code.startsWith("en-gb-")) return true;
  return BRITISH_NAME.test(voice.name ?? "");
}

function pickBritishVoice<T extends VoiceLike>(voices: readonly T[]): T | null {
  let best: T | null = null;
  let bestScore = 0;
  for (const voice of voices) {
    if (!isBritishVoice(voice)) continue;
    const code = normalizeLang(voice.lang);
    let score = code === "en-gb" || code.startsWith("en-gb-") ? 100 : 80;
    if (voice.default) score += 5;
    if (score > bestScore) {
      best = voice;
      bestScore = score;
    }
  }
  return best;
}

export function pickEnglishFallback<T extends VoiceLike>(voices: readonly T[]): T | null {
  let best: T | null = null;
  let bestScore = 0;
  for (const voice of voices) {
    const code = normalizeLang(voice.lang);
    if (!(code === "en" || code.startsWith("en-"))) continue;
    let score = 40;
    if (voice.default) score += 5;
    if (score > bestScore) {
      best = voice;
      bestScore = score;
    }
  }
  return best;
}

export function pickVoice<T extends VoiceLike>(voices: readonly T[], lang: SayLang): T | null {
  if (lang === "en-GB") return pickBritishVoice(voices);
  const target = normalizeLang(lang);
  const prefix = target.split("-")[0] ?? target;
  let best: T | null = null;
  let bestScore = 0;
  for (const voice of voices) {
    const code = normalizeLang(voice.lang);
    let score = 0;
    if (code === target || code.startsWith(`${target}-`)) score = 100;
    else if (code === prefix || code.startsWith(`${prefix}-`)) score = 40;
    else continue;
    if (voice.default) score += 5;
    if (score > bestScore) {
      best = voice;
      bestScore = score;
    }
  }
  return best;
}

export type VoicePlan<T extends VoiceLike> = {
  voice: T | null;
  hint: string | null;
};

export function planVoice<T extends VoiceLike>(voices: readonly T[], lang: SayLang): VoicePlan<T> {
  const exact = pickVoice(voices, lang);
  if (exact) return { voice: exact, hint: null };
  if (lang === "en-GB") {
    const fallback = pickEnglishFallback(voices);
    if (fallback) return { voice: fallback, hint: BRITISH_FALLBACK_HINT };
  }
  return { voice: null, hint: null };
}

export function missingVoiceHint(langs: readonly SayLang[]) {
  const thai = langs.includes("th-TH");
  const english = langs.includes("en-GB");
  if (thai && english) {
    return "这台手机没有泰语和英语（英国）读音。到系统设置里把语音下载下来，再点一次就能听。";
  }
  if (thai) {
    return "这台手机没有泰语读音。到系统设置里把泰语语音下载下来，再点一次就能听。";
  }
  return "这台手机没有英语（英国）读音。到系统设置里下载 English (UK) 语音，再点一次就能听。";
}

export const BRITISH_FALLBACK_HINT =
  "这台手机没有英语（英国）读音，听到的可能和剑桥英国音对不上。到系统设置里下载 English (UK) 语音，再点一次就会按音标来读。";

export const VOICE_PREPARING_HINT = "语音还在准备，请再点一次。";
export const VOICE_GESTURE_HINT = "请直接再点一次，手机需要这次点击才能出声。";
export const VOICE_UNSUPPORTED_HINT = "这个浏览器读不出来。用手机上的 Safari 或 Chrome 打开即可。";

export const SPEECH_RATE: Record<SayLang, number> = {
  "th-TH": 0.85,
  "en-GB": 1,
};
