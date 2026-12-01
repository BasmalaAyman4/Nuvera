import { describe, expect, it } from 'vitest';
import { sanitizeProductContent } from './sanitize-content';
describe('public product content', () => {
  it('removes scripts, events, embedded media and unsafe links', () => {
    const result = sanitizeProductContent(
      '<p onclick="alert(1)">Care<script>alert(1)</script><img src=x onerror=alert(1)><a href="javascript:alert(1)">safe text</a><iframe src="https://example.com"></iframe></p>',
    );
    expect(result).toBe('<p>Caresafe text</p>');
  });
  it('keeps readable bilingual content and safe formatting', () => {
    expect(
      sanitizeProductContent(
        '<p style="color:red">عناية <strong>Care</strong></p><ul><li>Use daily</li></ul>',
      ),
    ).toBe('<p>عناية <strong>Care</strong></p><ul><li>Use daily</li></ul>');
  });
});
