/** The steps of docs/architecture "How a change reaches the site": true where a person decides. */
export const CHANGE_STEPS = [false, false, true, true, false];

/** A Markdown text as its opening and its "## " sections. */
export function splitDoc(text: string): { opening: string; sections: { id: string; title: string; text: string }[] } {
  const [opening, ...parts] = text.replace(/\r\n/g, '\n').split(/^## /m);
  return {
    opening: opening.trim(),
    sections: parts.map((part) => {
      const end = part.indexOf('\n');
      const title = part.slice(0, end).trim();
      return { id: title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), title, text: part.slice(end).trim() };
    }),
  };
}
