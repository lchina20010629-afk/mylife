import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { parseStudyFile } from "@/lib/archive-format";
import { readStudySection } from "@/lib/study-lesson";

const today = JSON.parse(readFileSync(new URL("../../content/study/2026-11-29.json", import.meta.url), "utf8")) as {
  sections: Array<Record<string, unknown>>;
};

test("today's lesson keeps four modules, 30 minutes, and checked pronunciation", () => {
  const study = parseStudyFile(JSON.stringify(today), "2026-11-29");
  assert.equal(study.totalMinutes, 30);
  assert.deepEqual(
    study.sections.map((section) => [section.kind, section.minutes, section.title]),
    [
      ["business", 8, "锚定效应：第一个价格说了算"],
      ["english", 8, "Three ways to say \"I'm busy\""],
      ["thai", 8, "第一课：你好和谢谢"],
      ["cultivation", 6, "一次只做一件事"],
    ],
  );

  const english = study.sections[1];
  assert.deepEqual(
    english.phrases?.map((phrase) => phrase.ipa),
    ["/aɪm ˈtaɪd ʌp ˌraɪt ˈnaʊ/", "/aɪv ɡɒt ə ˈlɒt ɒn maɪ ˈpleɪt/", "/aɪm ˈswɒmpt ðɪs ˈwiːk/"],
  );
  assert.equal(
    english.example?.ipa,
    "/ˈsɒr.i aɪm ˈtaɪd ʌp ɪn ə ˈmiː.tɪŋ kən aɪ ˈkɔːl juː ˈbæk ɪn ən ˈaʊə/",
  );
  assert.equal(english.drill?.ipa, "/ə ˈlɒt ɒn maɪ ˈpleɪt/");
  assert.equal(english.example?.text.includes("]"), false);

  const thai = study.sections[2];
  assert.deepEqual(
    thai.items?.map((item) => ({
      script: item.script,
      speaker: item.speaker ?? null,
      reading: item.syllables.map((syllable) => `${syllable.roman}:${syllable.tone}`).join(" "),
    })),
    [
      { script: "สวัสดี", speaker: null, reading: "sà:low wàt:low dii:mid" },
      { script: "ขอบคุณ", speaker: null, reading: "khɔ̀ɔp:low khun:mid" },
      { script: "ครับ", speaker: "male", reading: "khráp:high" },
      { script: "ค่ะ", speaker: "female", reading: "khâ:falling" },
      { script: "สวัสดีครับ", speaker: "male", reading: "sà:low wàt:low dii:mid khráp:high" },
      { script: "สวัสดีค่ะ", speaker: "female", reading: "sà:low wàt:low dii:mid khâ:falling" },
      { script: "ขอบคุณครับ", speaker: "male", reading: "khɔ̀ɔp:low khun:mid khráp:high" },
      { script: "ขอบคุณค่ะ", speaker: "female", reading: "khɔ̀ɔp:low khun:mid khâ:falling" },
    ],
  );
  const gender = `${thai.aside ?? ""}\n${thai.items?.map((item) => item.note ?? "").join("\n")}`;
  assert.match(gender, /不是看对方/);
  assert.doesNotMatch(gender, /对男|对女/);
});

test("legacy study files with only markdown still parse", () => {
  const legacy = {
    date: "2026-01-01",
    updatedAt: "2026-01-01T00:00:00.000Z",
    sections: [
      { kind: "business", title: "商业", minutes: 8, body: "正文" },
      { kind: "english", title: "英语", minutes: 8, body: "先听：[I'm tied up right now.](#say-en)" },
      { kind: "thai", title: "泰语", minutes: 8, body: "先听：[สวัสดีครับ](#say-th)" },
      { kind: "cultivation", title: "修身", minutes: 6, body: "正文" },
    ],
  };
  const study = parseStudyFile(JSON.stringify(legacy), "2026-01-01");
  assert.equal(study.totalMinutes, 30);
  assert.equal(study.sections[1].phrases, undefined);
  assert.equal(study.sections[2].items, undefined);
  assert.match(study.sections[1].body, /#say-en/);
});

test("pronunciation fields are rejected when the tone mark or kind is wrong", () => {
  assert.throws(
    () =>
      readStudySection({
        kind: "thai",
        title: "声调",
        minutes: 8,
        body: "备份",
        items: [{ script: "ดี", meaning: "好", syllables: [{ roman: "dii", tone: "low" }] }],
      }),
    /不一致|中声/,
  );
  assert.throws(
    () =>
      readStudySection({
        kind: "english",
        title: "音标",
        minutes: 8,
        body: "备份",
        phrases: [{ text: "I'm busy.", meaning: "我很忙。" }],
      }),
    /音标/,
  );
  assert.throws(
    () =>
      readStudySection({
        kind: "business",
        title: "商业",
        minutes: 8,
        body: "正文",
        phrases: [],
      }),
    /不能包含 phrases/,
  );
  assert.throws(
    () =>
      parseStudyFile(
        JSON.stringify({
          date: "2026-01-02",
          totalMinutes: 10,
          sections: [
            { kind: "business", title: "商业", minutes: 8, body: "正文" },
            { kind: "english", title: "英语", minutes: 8, body: "正文" },
            { kind: "thai", title: "泰语", minutes: 8, body: "正文" },
            { kind: "cultivation", title: "修身", minutes: 6, body: "正文" },
          ],
        }),
        "2026-01-02",
      ),
    /totalMinutes/,
  );
});
