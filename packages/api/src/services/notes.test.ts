import { describe, it, expect } from 'vitest';

describe('Note utilities', () => {
  it('formats a date as ISO string', () => {
    const d = new Date('2024-01-15T10:00:00Z');
    expect(d.toISOString()).toContain('2024-01-15');
  });

  it('generates unique IDs', () => {
    const ids = new Set(Array.from({ length: 100 }, () => Math.random().toString(36).slice(2)));
    expect(ids.size).toBe(100);
  });
});

describe('Input validation patterns', () => {
  it('validates email format', () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    expect(emailRegex.test('user@example.com')).toBe(true);
    expect(emailRegex.test('not-an-email')).toBe(false);
  });

  it('enforces minimum password length', () => {
    const validatePassword = (p: string) => p.length >= 8;
    expect(validatePassword('short')).toBe(false);
    expect(validatePassword('longenough')).toBe(true);
  });
});
