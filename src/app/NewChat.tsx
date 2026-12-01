import { Icon } from './Icon';
import type { ComposerTool } from '../lib/toolRegistry';
import { Composer } from './Composer';
import { useState } from 'react';
import { C } from '../lib/tokens';

/*
 * العناوين **عدّة، وتُختار عشوائيًّا** عندهم — لا عنوان واحد.
 * ومقيسان بالملفّ: عرض 298.7 و261.4، والارتفاع 32 لكليهما (24/28.8).
 */
const TITLES = [
  'Where should we begin?',
  'What’s on your mind today?',
  'What’s on the agenda today?',
  'Ready when you are.',
];
const pickTitle = () => TITLES[Math.floor(Math.random() * TITLES.length)];

/**
 * شاشة البداية — مقاساتها من `New Chat - Logged In` و`New Chat - Logged Out`.
 *
 * الفرق الجوهري عن ما بنيته أولًا: صندوق الإدخال **تحت العنوان مباشرةً**،
 * لا ملتصقًا بأسفل الشاشة. وفي التصميم:
 *
 *   مسجَّل:    العنوان y=373 · الإدخال y=445 · الاقتراحات y=509   (إطار 768)
 *   غير مسجَّل: العنوان y=338 · الإدخال y=419                     (إطار 768)
 *
 * والكتلة كلها قريبة من منتصف الإطار (922 ارتفاعًا)، فتُوسَّط وتُزاح للأعلى
 * قليلًا كما في التصميم.
 */

/**
 * الاقتراحات — **ثلاثة أسطر بأيقونات، للزائر فقط**.
 *
 * وكانت أربع بطاقات للجميع. واللقطة تقول غير ذلك:
 *   • الزائر: ثلاثة أسطر (قلم · كتاب · علامة سؤال) تحت الصندوق.
 *   • المسجَّل: **لا شيء** — الشاشة فارغة تحت الصندوق.
 */
/*
 * النصوص **حرفيًّا** من capture على `/`، بالترتيب نفسه:
 *   y=285 «Create an image or sticker» · y=337 «Write or edit» · y=389 «Search the web»
 * ومقيس: كل صفّ 768×52، والتباعد 52، والنصّ عند 52 من اليسار.
 */
/*
 * الأيقونات **ملفّات الموقع نفسه**، لا مرسومة عندنا.
 *
 *   persistent.oaistatic.com/chatgpt/icons/use-case-icons//gray/{name}@3x.png
 *
 * وظهرت في سجلّ CSP عند المستخدم: كانت الصور تُرفض لأنّ `fetch` طلب
 * `credentials: 'include'` وخادمها يرسل `ACAO: *`. والملفّات نُزّلت من هنا
 * مباشرة، فلم تعد تحتاج التقاطًا.
 */
const SUGGESTIONS = [
  { src: '/app-icons/suggestions/education_study_flashcards.webp', text: 'Compare study plans' },
  { src: '/app-icons/suggestions/finance_home_mortgage.webp', text: 'Find affordable apartments' },
  { src: '/app-icons/suggestions/weather_sunny_forecast.webp', text: 'Make a good morning image' },
];

export function NewChat({
  signedIn,
  value,
  onChange,
  onSend,
  onStop,
  streaming,
  onSuggestion,
  onAttach,
  onAttachText,
  onPasteImage,
  pendingImage,
  pendingFiles,
  onClearPending,
  onClearFile,
  thinking,
  onThinking,
  tool,
  onTool,
  onSketch,
}: {
  signedIn: boolean;
  value: string;
  onChange: (v: string) => void;
  onSend: (text?: string) => void;
  onStop: () => void;
  streaming: boolean;
  onSuggestion: (text: string) => void;
  onAttach?: (files: File[]) => void;
  onAttachText?: (text: string) => void;
  onPasteImage?: (src: string) => void;
  pendingImage?: string | null;
  pendingFiles?: import('./store').LibraryItem[];
  onClearPending?: () => void;
  onClearFile?: (id: string) => void;
  thinking?: 'auto' | 'off' | 'low' | 'high' | 'max';
  onThinking?: (v: 'auto' | 'off' | 'low' | 'high' | 'max') => void;
  tool?: ComposerTool | null;
  onTool?: (v: ComposerTool | null) => void;
  onSketch?: () => void;
}) {
  const [title] = useState(pickTitle);
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="home-pad flex min-h-0 flex-1 items-start justify-center" style={{ paddingInline: 30 }}>
        {/* إزاحة للأعلى كما في التصميم. وتختلف بين الحالتين لأن سطر
            الإخلاء في الأسفل يزيد ارتفاع الكتلة في الوضع غير المسجَّل. */}
        {/*
          **الحدّ الأعلى مثبَّت، لا الوسط.** كان التوسيط يحرّك الكتلة إلى
          الأعلى كلّما نما الصندوق — فيبدو الشريط «نازلًا».
          والمقيس: العنوان عند 143 في ارتفاع 498، أي 90.5 من أعلى المحتوى.
          فالثابت هو الحدّ الأعلى، والنموّ يمتدّ إلى الأسفل.
        */}
        <div
          className="home-block fade-in w-full"
          style={{ /*
           * معادلة من ثلاث نقاط مقيسة في الملفّ:
           *   1912×922 → العنوان 321   1738×838 → 286   1275×615 → 192
           * والخطّ المستقيم المارّ بها: h1 = 0.4167·H − 63
           * ومنه الهامش من أعلى المحتوى: 0.4167·H − 115
           * (والخطأ عند ٦١٥ لا يتجاوز بكسلًا واحدًا)
           */
          marginTop: 'calc(306px + (100vh - 900px) * 0.527)' }}
        >
          {/* العنوان في التصميم: 30/600 بارتفاع سطر 36 — لا 24/31 كما خمّنت */}
          <h1
            className="home-title text-center"
            /* مقيس: 24px / 28.8px / w400 — لا 30/36/600. وكان خطّنا أثقل. */
            /* مقيس: 24/28.8 · وارتفاع العنوان 32 لا 29 — من علوّ السطر في عنصرهم */
            style={{ fontSize: 24, lineHeight: '28.8px', fontWeight: 400, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            {/* من اللقطة: المسجَّل «What's on your mind today?» · الزائر «Where should we begin?» */}
            {/*
              المستخدم يرى على الموقع «Where should we begin?» في الحالتين.
              ولقطة سابقة أظهرت «What's on your mind today?» — فقد يكون اختبارًا
              متغيّرًا عندهم. اتّبعنا ما يراه الآن، والقياس القادم يحسم.
            */}
            {title}
          </h1>

          {/*
            الفراغ من التصميم، مقيسًا من نهاية نص العنوان لا من غلافه:
              مسجَّل   العنوان ينتهي 423 والصندوق 445 ← 22
              غير مسجَّل ينتهي 388 والصندوق 419 ← 31
          */}
          <div className="home-composer" style={{ marginTop: 34 }}>  {/* مقيس حيًّا: العنوان 358..390 · الصندوق 424 (٣٤) */}
            <Composer
              value={value}
              onChange={onChange}
              onSend={onSend}
              onStop={onStop}
              streaming={streaming}
              placeholder="Ask ChatGPT"
              variant="home"
              /*
               * لا `tall` بعد اليوم: الـKit رسم صندوق الزائر 768x102، واللقطة
               * تقول ٤٤ سطرًا واحدًا. والصندوق هنا واحد في الحالتين.
               */
              tall={false}
              onAttach={onAttach}
              onAttachText={onAttachText}
              onPasteImage={onPasteImage}
              pendingImage={pendingImage}
              pendingFiles={pendingFiles}
              onClearPending={onClearPending}
              onClearFile={onClearFile}
              showDisclaimer={false}
              /* `Think` للمسجَّل فقط — الزائر لا يراه في اللقطة */
              thinking={signedIn ? thinking : undefined}
              onThinking={signedIn ? onThinking : undefined}
              tool={tool}
              onTool={onTool}
              onSketch={onSketch}
            />
          </div>

          {/*
            الاقتراحات في **الحالتين** — والمقيس من capture على `/` لِحساب
            مسجَّل: الصفوف موجودة. وكانت للزائر فقط، وهذا خطأ قراءة لقطة.
          */}
          {/* الاقتراحات لا تختفي عند تشغيل Think — اختفاؤها كان سلوكًا مخترعًا. */}
          <div className="home-suggestions flex flex-col" style={{ marginTop: 24 }}>  {/* مقيس عند 1912×922: الصندوق ينتهي 439.2 · أوّل صفّ 463.2 ← 24 */}
            {SUGGESTIONS.map((s) => (
              <div key={s.text} className="group flex items-center" style={{ height: 52 }}>
                <button
                  type="button"
                  onClick={() => onSuggestion(s.text)}
                  className="flex min-w-0 flex-1 items-center gap-2 rounded-2xl text-start transition-colors hover:bg-[var(--c-hover)]"
                  style={{ height: 52, paddingInline: 8 }}
                >
                  <span style={{ width: 24, height: 24, display: 'grid', placeItems: 'center', flexShrink: 0 }}><img src={s.src} alt="" width={24} height={24} style={{ objectFit: 'contain' }} /></span>
                  <span className="truncate" style={{ fontSize: 16, lineHeight: '26px', color: C.muted }}>{s.text}</span>
                </button>
                <button
                  type="button"
                  title="Dismiss suggestion"
                  aria-label="Dismiss suggestion"
                  className="grid shrink-0 place-items-center rounded-md opacity-0 transition-opacity hover:bg-[var(--c-hover)] group-hover:opacity-100"
                  style={{ width: 36, height: 36, color: C.muted }}
                  onClick={(e) => (e.currentTarget.parentElement as HTMLElement).style.display = 'none'}
                >
                  <Icon name="close" size={16} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
