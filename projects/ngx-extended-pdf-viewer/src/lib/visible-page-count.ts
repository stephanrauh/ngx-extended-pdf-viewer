/**
 * The number of pages the user sees. It differs from the page count of the file after
 * the user has deleted or copied pages in the sidebar: pdf.js keeps the original document
 * and describes the edited one in its page mapper.
 *
 * Internal - not part of the public API.
 */
export function visiblePageCount(app: { pdfDocument?: any; pagesCount?: number } | undefined): number {
  if (!app) {
    return 0;
  }
  return app.pdfDocument?.pagesMapper?.pagesNumber || (app.pagesCount ?? 0);
}
