import { describe, it, expect } from 'vitest';
import { signAccessToken, verifyAccessToken, signRefreshToken, verifyRefreshToken } from '../lib/jwt';

describe('JWT utilities', () => {
  it('signs and verifies access token', () => {
    const token = signAccessToken('user-123');
    const payload = verifyAccessToken(token);
    expect(payload.sub).toBe('user-123');
  });

  it('signs and verifies refresh token', () => {
    const token = signRefreshToken('user-456');
    const payload = verifyRefreshToken(token);
    expect(payload.sub).toBe('user-456');
  });

  it('throws on invalid access token', () => {
    expect(() => verifyAccessToken('bad.token.here')).toThrow();
  });
});
