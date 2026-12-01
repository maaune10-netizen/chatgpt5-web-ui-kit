import * as XLSX from 'xlsx';

/** نصّ XLSX/XLS — كل ورقة بصيغة CSV، ويُستدعى عند الطلب فقط. */
export async function xlsxText(data: ArrayBuffer, maxChars = 20000): Promise<string> {
  const wb = XLSX.read(new Uint8Array(data), { type: 'array' });
  const parts: string[] = [];
  let total = 0;
  for (const name of wb.SheetNames) {
    const csv = XLSX.utils.sheet_to_csv(wb.Sheets[name], { blankrows: false }).trim();
    if (!csv) continue;
    const block = `--- Sheet: ${name} ---\n${csv}`;
    parts.push(block);
    total += block.length;
    if (total >= maxChars) break;
  }
  return parts.join('\n\n').slice(0, maxChars);
}
