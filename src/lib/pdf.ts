import * as pdfjs from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

/** نصّ PDF — يُستدعى عند الطلب فقط، فلا تُحمّل المكتبة لكل محادثة. */
export async function pdfText(data: ArrayBuffer, maxChars = 20000): Promise<string> {
  const doc = await pdfjs.getDocument({ data }).promise;
  try {
    const parts: string[] = [];
    let total = 0;
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i);
      const content = await page.getTextContent();
      const text = content.items.map((x) => ('str' in x ? x.str : '')).join(' ').replace(/\s+/g, ' ').trim();
      if (!text) continue;
      parts.push(text);
      total += text.length;
      if (total >= maxChars) break;
    }
    return parts.join('\n').slice(0, maxChars);
  } finally {
    await doc.destroy();
  }
}
