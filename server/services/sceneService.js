'use strict';
// "Lesson notes -> video scene plan" via Anthropic. Prompt building is separate from transport.
const { HttpError } = require('../utils/http');

const LANGS = {
  egy: 'Egyptian Arabic (عامية مصرية)',
  msa: 'Modern Standard Arabic',
  en: 'English',
};

function buildSystemPrompt(narrLang, subLang) {
  return `You turn lesson notes into an educational video plan. Reply with ONLY JSON: {"name":str,"scenes":[{"layout":"title|concept|flow|code|compare|summary|quiz","title":str,"points":[str],"code":str,"narr":str,"sub":str,"dur":number,"trans":"fade|slide|zoom"}]}.
Rules: first scene layout=title (points[0]=subtitle); logical order; 4-8 short points max per scene; flow points start with one emoji then a label; compare points use "left | right"; quiz points are options, mark the correct one with a trailing *; last scene summary; narr in ${LANGS[narrLang] || LANGS.egy}; sub is the subtitle text in ${LANGS[subLang] || LANGS.egy}; dur in seconds fits narration (about 2.5 words/sec); code only for layout=code.`;
}

function createSceneService({ apiKey, model }, fetchFn = fetch) {
  return {
    available: Boolean(apiKey),
    async generate({ content, narrLang, subLang } = {}) {
      if (!apiKey) throw new HttpError(503, 'الذكاء الاصطناعي غير مفعّل: ضيفي ANTHROPIC_API_KEY في .env (استخدمي الوضع اليدوي لحد كده).');
      if (!content || content.length < 20) throw new HttpError(400, 'المحتوى قصير جدًا');
      try {
        const res = await fetchFn('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: { 'x-api-key': apiKey, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
          body: JSON.stringify({
            model, max_tokens: 4000,
            system: buildSystemPrompt(narrLang, subLang),
            messages: [{ role: 'user', content: content.slice(0, 20000) }],
          }),
        });
        const json = await res.json();
        if (!res.ok) throw new HttpError(502, 'خطأ من Anthropic: ' + ((json.error && json.error.message) || res.status));
        const text = json.content.map((c) => c.text || '').join('').replace(/```json|```/g, '').trim();
        return JSON.parse(text);
      } catch (e) {
        if (e instanceof HttpError) throw e;
        throw new HttpError(502, 'فشل توليد المشاهد: ' + e.message);
      }
    },
  };
}

module.exports = { createSceneService, buildSystemPrompt };
