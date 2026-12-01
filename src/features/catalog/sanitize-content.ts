import sanitizeHtml from 'sanitize-html';

/** The same allowlist is used on writes and when rendering older catalog content. */
export function sanitizeProductContent(html: string) {
  return sanitizeHtml(html, {
    allowedTags: [
      'p',
      'br',
      'strong',
      'b',
      'em',
      'i',
      'u',
      'ul',
      'ol',
      'li',
      'h2',
      'h3',
      'blockquote',
    ],
    allowedAttributes: {},
    disallowedTagsMode: 'discard',
  });
}
