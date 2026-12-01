import { useEffect, useState } from 'react';
import { Button, Row, SectionTitle, SelectPill, Toggle } from './ui';
import { Modal, ModalButton } from './Modal';

const VOICES: [string, string[]][] = [
  ['American English', ['Spruce', 'Juniper', 'Cove', 'Bubbie', 'Maple', 'Ember', 'Sol', 'Breeze']],
  ['Argentinian Spanish', ['Faro', 'Tonada']],
  ['Brazilian Portuguese', ['Rio', 'Viola']],
  ['British English', ['Arbor', 'Vale']],
  ['French', ['Aube', 'Rivage']],
  ['German', ['Sonna', 'Miko']],
  ['Hindi', ['Neer', 'Leher']],
  ['Japanese', ['Rindō', 'Himari']],
  ['Korean', ['Haetsal', 'Hanul']],
  ['Mexican Spanish', ['Tinta', 'Arrullo']],
];

export default function Voice() {
  const [dictOpen, setDictOpen] = useState(false);
  const [shortcutOpen, setShortcutOpen] = useState(false);
  const [shortcut, setShortcut] = useState(() => { try { return localStorage.getItem('settings:dictateShortcut') || 'Off'; } catch { return 'Off'; } });
  const SHORTCUTS = ['Off', 'Ctrl+Shift+D', 'Caps Lock'];
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [voice, setVoice] = useState(() => { try { return localStorage.getItem('settings:voiceName') || 'Spruce'; } catch { return 'Spruce'; } });
  const [newWord, setNewWord] = useState('');
  const [query, setQuery] = useState('');
  const [words, setWords] = useState<string[]>(() => { try { return JSON.parse(localStorage.getItem('settings:voiceWords') || '[]') as string[]; } catch { return []; } });
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'settings:dictateShortcut') setShortcut(e.newValue || 'Off');
      else if (e.key === 'settings:voiceName') setVoice(e.newValue || 'Spruce');
      else if (e.key === 'settings:voiceWords') {
        try { setWords(JSON.parse(e.newValue || '[]') as string[]); } catch {}
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);
  const addWord = () => {
    const w = newWord.trim();
    if (!w) return;
    setWords((prev) => { const next = [...prev, w]; try { localStorage.setItem('settings:voiceWords', JSON.stringify(next)); } catch {} return next; });
    setNewWord('');
  };
  return (
    <section>
      <Row title="Voice" hint="Choose the voice used for voice chat and read aloud" right={<button type="button" aria-label="Choose voice" onClick={() => setVoiceOpen(true)} style={{ height: 36, paddingInline: 14, borderRadius: 9999, background: "rgba(255,255,255,0.05)", fontSize: 14 }}>{voice}</button>} />
      <Row title="Language" hint="Choose the language you speak or let ChatGPT detect it" right={<SelectPill label="Choose language" initial="Auto-detect" options={["Auto-detect", "Afrikaans", "Amharic", "Arabic", "Armenian", "Azerbaijani", "Bangla", "Belarusian", "Bosnian", "Bulgarian", "Burmese", "Cantonese (Traditional Chinese)", "Catalan", "Croatian", "Czech", "Danish", "Dutch", "English", "Estonian", "Filipino", "Finnish", "French", "Galician", "Georgian", "German", "Greek", "Gujarati", "Hebrew", "Hindi", "Hungarian", "Icelandic", "Indonesian", "Irish", "Italian", "Japanese", "Kannada", "Kazakh", "Kiswahili", "Korean", "Latvian", "Lithuanian", "Macedonian", "Malay", "Malayalam", "Mandarin Chinese", "Māori", "Marathi", "Mongolian", "Nepali", "Norwegian", "Norwegian Bokmål", "Persian", "Polish", "Portuguese", "Romanian", "Russian", "Serbian", "Simplified Chinese", "Slovak", "Slovenian", "Somali", "Spanish", "Swedish", "Tamil", "Telugu", "Thai", "Traditional Chinese (Hong Kong)", "Traditional Chinese (Taiwan)", "Turkish", "Ukrainian", "Urdu", "Vietnamese", "Welsh"]} selected />} />

      <div style={{ marginTop: 64 }}>
        <SectionTitle>Dictation</SectionTitle>
      </div>
      <div style={{ marginTop: 8 }}>
        <Row title="Enable Dictation" hint="Use dictation in the chat composer." right={<Toggle label="Enable Dictation" initial={true} />} />
        <Row
          title="Dictate in ChatGPT"
          right={
            <div style={{ position: 'relative' }}>
              <button
                type="button"
                aria-label={`Change in-app dictation shortcut, currently ${shortcut}`}
                aria-haspopup="listbox"
                aria-expanded={shortcutOpen}
                onClick={() => setShortcutOpen((v) => !v)}
                style={{ height: 36, paddingInline: 16, borderRadius: 9999, border: '1px solid var(--c-line)', background: 'var(--c-raised)', fontSize: 14 }}
              >
                {shortcut}
              </button>
              {shortcutOpen ? (
                <div role="listbox" aria-label="Dictation shortcut" style={{ position: 'absolute', insetInlineEnd: 0, top: 40, zIndex: 30, background: 'var(--c-raised)', border: '1px solid var(--c-line)', borderRadius: 10, padding: 6, minWidth: 160 }}>
                  {SHORTCUTS.map((sc) => (
                    <button key={sc} type="button" role="option" aria-selected={shortcut === sc} onClick={() => { setShortcut(sc); setShortcutOpen(false); try { localStorage.setItem('settings:dictateShortcut', sc); } catch {} }} style={{ display: 'flex', width: '100%', alignItems: 'center', gap: 8, padding: '6px 8px', borderRadius: 6, fontSize: 14 }}>
                      <span aria-hidden style={{ width: 14 }}>{shortcut === sc ? '✓' : ''}</span>{sc}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          }
        />
        <Row
          title="Always show live transcription"
          hint="Show the transcript from the start of dictation"
          right={<Toggle label="Always show live transcription" initial={false} />}
        />
      </div>

      <div style={{ marginTop: 64 }}>
        <SectionTitle>Recent recordings</SectionTitle>
        <p style={{ marginTop: 2, fontSize: 14, lineHeight: '20px', color: 'var(--c-muted)' }}>Last 20 recordings on this device</p>
      </div>
      <p style={{ marginTop: 12, fontSize: 14, lineHeight: '20px', color: 'var(--c-muted)' }}>No recordings yet</p>

      <div style={{ marginTop: 48 }}>
        <Row title="Voice dictionary" hint="Words or phrases dictation should recognize" right={<Button onClick={() => setDictOpen(true)}>Manage</Button>} />
      </div>
      {voiceOpen ? (
        <Modal title="Voice" width={520} height={703} onClose={() => setVoiceOpen(false)}
          footer={<><ModalButton onClick={() => setVoiceOpen(false)}>Cancel</ModalButton><ModalButton primary onClick={() => setVoiceOpen(false)}>Done</ModalButton></>}>
          <p style={{ fontSize: 14, color: 'var(--c-muted)' }}>Choose a voice</p>
          {VOICES.map(([lang, names]) => (
            <div key={lang}>
              <p style={{ marginTop: 14, fontSize: 14, color: 'var(--c-muted)' }}>{lang}</p>
              {names.map((n) => (
                <button key={n} type="button" onClick={() => { setVoice(n); try { localStorage.setItem('settings:voiceName', n); } catch {} }}
                  className="flex w-full items-center justify-between py-2 text-start" style={{ fontSize: 14 }}>
                  <span>{n}</span>{voice === n ? <span style={{ color: 'var(--c-link)' }}>✓</span> : null}
                </button>
              ))}
            </div>
          ))}
        </Modal>
      ) : null}
      {dictOpen ? (
        <Modal title="Voice dictionary" width={600} height={284} onClose={() => setDictOpen(false)}>
          <p style={{ fontSize: 14, fontWeight: 500 }}>Add word</p>
          <div className="relative" style={{ marginTop: 6 }}>
            <input aria-label="Add word" placeholder="Add word" value={newWord} onChange={(e) => setNewWord(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') addWord(); }} style={{ width: '100%', height: 36, borderRadius: 18, border: 'none', background: 'var(--c-control)', color: 'var(--c-text)', fontSize: 14, paddingInline: '14px 70px' }} />
            <button type="button" onClick={addWord} style={{ position: 'absolute', insetInlineEnd: 6, top: 6, height: 24, paddingInline: 10, borderRadius: 9999, background: 'rgb(237,237,237)', color: 'rgb(13,13,13)', fontSize: 12 }}>Add</button>
          </div>
          <h3 style={{ marginTop: 16, fontSize: 14, fontWeight: 500 }}>Words</h3>
          <input aria-label="Search words" placeholder="Search words" value={query} onChange={(e) => setQuery(e.target.value)} style={{ marginTop: 6, width: '100%', height: 36, borderRadius: 18, border: 'none', background: 'var(--c-control)', color: 'var(--c-text)', fontSize: 14, paddingInline: 14 }} />
          {words.filter((w) => w.toLowerCase().includes(query.toLowerCase())).map((w) => (
            <p key={w} style={{ marginTop: 8, fontSize: 14 }}>{w}</p>
          ))}
          {words.length === 0 ? <p style={{ marginTop: 10, fontSize: 14, color: 'var(--c-muted)' }}>Loading words…</p> : null}
        </Modal>
      ) : null}
    </section>
  );
}
