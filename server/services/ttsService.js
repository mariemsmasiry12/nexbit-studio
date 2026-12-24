'use strict';
// Text-to-speech provider adapter (Azure AI Speech). Routes depend on this interface, not on Azure.
const { HttpError } = require('../utils/http');

const escapeXml = (s) =>
  String(s).replace(/[<>&"']/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' }[c]));

const VOICE_RE = /^[a-z]{2}-[A-Z]{2}-\w+$/;

function createTtsService({ key, region }, fetchFn = fetch) {
  return {
    available: Boolean(key),
    async synthesize({ text, voice, rate } = {}) {
      if (!key) throw new HttpError(503, 'TTS غير مفعّل: ضيفي AZURE_SPEECH_KEY في .env');
      if (!text || !VOICE_RE.test(voice || '')) throw new HttpError(400, 'text/voice غير صالحين');
      const lang = voice.split('-').slice(0, 2).join('-');
      const ssml = `<speak version="1.0" xml:lang="${lang}"><voice name="${voice}"><prosody rate="${escapeXml(rate || '0%')}">${escapeXml(text)}</prosody></voice></speak>`;
      let res;
      try {
        res = await fetchFn(`https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
          method: 'POST',
          headers: {
            'Ocp-Apim-Subscription-Key': key,
            'Content-Type': 'application/ssml+xml',
            'X-Microsoft-OutputFormat': 'audio-24khz-96kbitrate-mono-mp3',
            'User-Agent': 'nexbit-studio',
          },
          body: ssml,
        });
        if (!res.ok) throw new HttpError(502, `Azure TTS رجّع ${res.status}: ${(await res.text()).slice(0, 200)}`);
        return Buffer.from(await res.arrayBuffer());
      } catch (e) {
        if (e instanceof HttpError) throw e;
        throw new HttpError(502, `تعذّر الاتصال بـ Azure: ${e.message}`);
      }
    },
  };
}

module.exports = { createTtsService, escapeXml };
