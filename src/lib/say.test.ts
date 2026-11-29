import assert from "node:assert/strict";
import test from "node:test";
import {
  BRITISH_FALLBACK_HINT,
  SAY_LANG,
  SPEECH_RATE,
  pickVoice,
  planVoice,
  sayLangFromHref,
  speakablePhrases,
} from "@/lib/say";
import { phrasesFromButtons } from "@/lib/speech-player";

const american = { lang: "en-US", name: "Samantha", default: true };
const australian = { lang: "en-AU", name: "Karen" };
const indian = { lang: "en-IN", name: "Veena" };
const british = { lang: "en-GB", name: "Daniel" };

test("en-GB wins over en-US when both exist", () => {
  const picked = pickVoice([american, australian, british], "en-GB");
  assert.equal(picked?.name, "Daniel");
  assert.equal(picked?.lang, "en-GB");
  assert.equal(planVoice([american, british], "en-GB").hint, null);
});

test("a US, Australian, or Indian voice is not chosen as the British voice", () => {
  assert.equal(pickVoice([american, australian, indian], "en-GB"), null);
  assert.equal(pickVoice([{ lang: "en-US", name: "Google US English" }], "en-GB"), null);
  const regional = pickVoice(
    [american, { lang: "en-GB-x-rjs", name: "English United Kingdom" }],
    "en-GB",
  );
  assert.equal(regional?.lang, "en-GB-x-rjs");
});

test("fallback speaks with a hint when only a US voice exists", () => {
  const plan = planVoice([american, australian, indian], "en-GB");
  assert.equal(plan.voice?.lang, "en-US");
  assert.equal(plan.hint, BRITISH_FALLBACK_HINT);
  assert.match(plan.hint ?? "", /剑桥英国音/);
  assert.match(plan.hint ?? "", /English \(UK\)/);
  assert.equal(pickVoice([american], "en-GB"), null);
});

test("a voice named Daniel counts as British even if the lang tag is wrong", () => {
  const daniel = { lang: "en-US", name: "Daniel" };
  assert.equal(pickVoice([daniel, australian], "en-GB")?.name, "Daniel");
  assert.equal(planVoice([daniel], "en-GB").hint, null);
});

test("lesson speech requests en-GB at rate 1 and Thai stays th-TH at 0.85", () => {
  assert.equal(SAY_LANG.en, "en-GB");
  assert.equal(SAY_LANG.th, "th-TH");
  assert.equal(SPEECH_RATE["en-GB"], 1);
  assert.equal(SPEECH_RATE["th-TH"], 0.85);
  assert.equal(sayLangFromHref("#say-en"), "en-GB");
  assert.deepEqual(speakablePhrases("[I'm tied up right now.](#say-en)"), [
    { text: "I'm tied up right now.", lang: "en-GB" },
  ]);
  assert.equal(pickVoice([{ lang: "th-TH", name: "Kanya" }, american], "th-TH")?.lang, "th-TH");
});

test("朗读整段 reads en-GB buttons and ignores an en-US tag", () => {
  const root = {
    querySelectorAll() {
      return [
        {
          dataset: { lang: "en-GB" },
          querySelector() {
            return { textContent: "I'm tied up right now." };
          },
        },
        {
          dataset: { lang: "en-US" },
          querySelector() {
            return { textContent: "Hello" };
          },
        },
        {
          dataset: { lang: "th-TH" },
          querySelector() {
            return { textContent: "สวัสดี" };
          },
        },
      ];
    },
  };
  assert.deepEqual(phrasesFromButtons(root as unknown as ParentNode), [
    { lang: "en-GB", text: "I'm tied up right now." },
    { lang: "th-TH", text: "สวัสดี" },
  ]);
});
