import ICONS from '../assets/home-icons.json';

/*
 * أيقونات الصفحة الرئيسية — منقولة حرفيًّا من DOM الموقع الحيّ.
 *
 * لم تُعَد رسمًا: SVG كلّ أيقونة نُسخ كما هو، و`<use>` أُعيد توجيهها إلى
 * `public/home-icons.svg` بدل شبكة ChatGPT. وهذا يحفظ الشكل والسماكة،
 * ويجعل اللون يورَّث بـ`currentColor`.
 */
const RAW = ICONS as Record<string, string>;

/** رموز لم تُلتقط كـSVG كامل، فتُرسم من sprite الموقع المحلّي */
const SYMBOLS = {
  gift: 'codex-icon-gift-regular-20',
  codex: 'codex-icon-agent-light-20',
} as const;

export function LiveIcon({
  name,
  size = 20,
  className = '',
  style,
}: {
  name: keyof typeof SYMBOLS | keyof typeof RAW | string;
  size?: number;
  className?: string;
  style?: React.CSSProperties;
}) {
  const raw = RAW[name];
  const symbol = (SYMBOLS as Record<string, string>)[name];

  if (!raw && !symbol) return <span aria-hidden style={{ width: size, height: size, flex: 'none', ...style }} />;

  return (
    <span
      aria-hidden
      className={'live-icon ' + className}
      style={{ width: size, height: size, flex: 'none', display: 'grid', placeItems: 'center', ...style }}
      data-size={size}
      dangerouslySetInnerHTML={{
        __html: raw || `<svg width="${size}" height="${size}" viewBox="0 0 20 20" fill="currentColor"><use href="/home-icons.svg#${symbol}"></use></svg>`,
      }}
    />
  );
}
