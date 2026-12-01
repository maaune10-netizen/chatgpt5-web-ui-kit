import mammoth from 'mammoth';

/** نصّ DOCX — يُستدعى عند الطلب فقط. */
export async function docxText(data: ArrayBuffer, maxChars = 20000): Promise<string> {
  const result = await mammoth.extractRawText({ arrayBuffer: data });
  return result.value.replace(/\s+/g, ' ').trim().slice(0, maxChars);
}
