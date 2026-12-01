import JSZip from 'jszip';

const decode = (x: string) => x
  .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&quot;/g, '"').replace(/&apos;/g, "'");

/** نصّ PPTX — شرائح مرتّبة رقميًا، ويُستدعى عند الطلب فقط. */
export async function pptxText(data: ArrayBuffer, maxChars = 20000): Promise<string> {
  const zip = await JSZip.loadAsync(data);
  const slides = Object.keys(zip.files)
    .filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n))
    .sort((a, b) => Number(a.match(/slide(\d+)\.xml/)?.[1]) - Number(b.match(/slide(\d+)\.xml/)?.[1]));
  const parts: string[] = [];
  let total = 0;
  for (const name of slides) {
    const xml = await zip.files[name].async('string');
    const texts = [...xml.matchAll(/<a:t>([\s\S]*?)<\/a:t>/g)].map((m) => decode(m[1])).filter(Boolean);
    if (!texts.length) continue;
    const block = `--- Slide ${Number(name.match(/slide(\d+)\.xml/)?.[1])} ---\n${texts.join('\n')}`;
    parts.push(block);
    total += block.length;
    if (total >= maxChars) break;
  }
  return parts.join('\n\n').slice(0, maxChars);
}
