const { request } = require('../src/client');
const { username, password } = require('../src/config');

describe('POST /auth', () => {
  test('AUTH-001 valid credentials return a token', async () => {
    const res = await request('POST', '/auth', { body: { username, password } });
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ token: expect.stringMatching(/^[a-f0-9]{15}$/) });
  });

  test('AUTH-002 each login issues a new token', async () => {
    const [a, b] = await Promise.all([
      request('POST', '/auth', { body: { username, password } }),
      request('POST', '/auth', { body: { username, password } }),
    ]);
    expect(a.body.token).not.toBe(b.body.token);
  });

  test('AUTH-003 wrong password returns no token', async () => {
    const res = await request('POST', '/auth', { body: { username, password: 'wrong' } });
    expect(res.body).toEqual({ reason: 'Bad credentials' });
    expect(res.body.token).toBeUndefined();
  });

  // Known defect: failed login answers 200 instead of 401.
  test.failing('BUG-001 wrong password should return 401', async () => {
    const res = await request('POST', '/auth', { body: { username, password: 'wrong' } });
    expect(res.status).toBe(401);
  });
});
