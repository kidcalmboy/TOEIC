/** Manual subtitle pages, kept short enough for two lines in the film frame. */
export function subtitlePages(text: string, limit = 56): string[] {
  const words = text.trim().split(/\s+/);
  const pages: string[] = [];
  let page = "";
  for (const word of words) {
    if (word.length > limit) {
      if (page) {
        pages.push(page);
        page = "";
      }
      for (let i = 0; i < word.length; i += limit)
        pages.push(word.slice(i, i + limit));
      continue;
    }
    if (page.length + word.length + 1 > limit) {
      pages.push(page);
      page = word;
    } else page += (page ? " " : "") + word;
  }
  if (page) pages.push(page);
  return pages.length ? pages : [""];
}
