import { describe, it, expect } from 'vitest';
import { staffEmail, loginSchema } from './identity';
describe('Staff codes', () => {
  it('maps a numeric code to an internal identifier', () =>
    expect(staffEmail('41')).toBe('user-41@staff.golura.invalid'));
  it.each(['a@b.com', '../41', '41 OR true', ''])(
    'rejects malformed code %s',
    (code) => expect(() => staffEmail(code)).toThrow(),
  );
  it('rejects missing credentials', () =>
    expect(
      loginSchema.safeParse({ userCode: '41', password: '' }).success,
    ).toBe(false));
});
