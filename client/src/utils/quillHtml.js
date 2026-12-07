/**
 * Safely loads HTML into a Quill v2 instance via Clipboard so headings, lists, and links
 * become proper Quill blots instead of being stripped by direct innerHTML assignment.
 */
export function setQuillHtml(quill, html) {
  if (!quill) return;
  quill.setText('');
  if (html) {
    quill.clipboard.dangerouslyPasteHTML(0, html);
  }
}

/**
 * Extracts clean semantic HTML (including standard <ul>/<li> tags) from Quill v2.
 */
export function getQuillHtml(quill) {
  if (!quill) return '';
  return typeof quill.getSemanticHTML === 'function'
    ? quill.getSemanticHTML()
    : quill.root.innerHTML;
}
