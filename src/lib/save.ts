/** Hands a file to the person. On claude.ai a page may not download by itself, so its own save dialog is used. */
export async function saveFile(filename: string, data: string, type: string): Promise<boolean> {
  const c = (globalThis as { claude?: { use?(n: string): Promise<unknown> } }).claude;
  if (c?.use) { const d = (await c.use('downloads')) as { save(o: object): Promise<unknown> } | null; if (!d) throw new Error('Saving files is not available here. Copy the text instead.'); try { await d.save({ filename, data }); return true; } catch { return false; } }
  const a = document.createElement('a'), url = URL.createObjectURL(new Blob([data], { type })); a.href = url; a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(url), 5000); return true;
}
