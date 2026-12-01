/*
 * Web Speech helpers shared by composer dictation and voice mode.
 *
 * The browser engines accept BCP-47 tags, not the English labels shown in
 * Settings → Voice. Keep the small mapping here so both surfaces agree.
 */
const SPEECH_LANGS: Record<string, string> = {
  Arabic: 'ar-SA', English: 'en-US', French: 'fr-FR', German: 'de-DE',
  Spanish: 'es-ES', Italian: 'it-IT', Japanese: 'ja-JP', Korean: 'ko-KR',
  'Mandarin Chinese': 'zh-CN', Hindi: 'hi-IN', Turkish: 'tr-TR', Russian: 'ru-RU',
  Portuguese: 'pt-BR', Dutch: 'nl-NL', Hebrew: 'he-IL', Persian: 'fa-IR',
  Urdu: 'ur-PK', Indonesian: 'id-ID', Malay: 'ms-MY', Thai: 'th-TH',
};

export function speechLanguage(): string {
  try {
    const label = localStorage.getItem('settings:select:Language') || 'Auto-detect';
    if (label !== 'Auto-detect' && SPEECH_LANGS[label]) return SPEECH_LANGS[label];
  } catch {}
  return navigator.language || 'en-US';
}

export function secureVoiceUrl(): string {
  if (typeof location === 'undefined') return '';
  return `https://${location.hostname}:8446${location.pathname}${location.search}`;
}
