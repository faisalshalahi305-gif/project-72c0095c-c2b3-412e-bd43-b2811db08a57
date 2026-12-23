/** Only quote an explicitly documented shortcut; never infer a new method. */
export function documentedQuickTactic(sourceMethod: string): string | null {
  return /باختصار العوامل المشتركة|طريقة مختصرة|الحل السريع|تكتيك الحل السريع/.test(sourceMethod) ? sourceMethod : null;
}
