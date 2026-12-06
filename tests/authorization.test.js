const { request, getToken } = require('../src/client');
const { booking } = require('../src/factory');

describe('Authorization on write endpoints', () => {
  let token;
  let id;

  beforeAll(async () => {
    token = await getToken();
    id = (await request('POST', '/booking', { body: booking() })).body.bookingid;
  });

  afterAll(async () => {
    await request('DELETE', `/booking/${id}`, { token });
  });

  const writes = [
    ['PUT', () => booking({ firstname: 'Hacker' })],
    ['PATCH', () => ({ firstname: 'Hacker' })],
    ['DELETE', () => undefined],
  ];

  test.each(writes)('AUTHZ-001 %s without a token is rejected with 403', async (method, body) => {
    const res = await request(method, `/booking/${id}`, { body: body() });
    expect(res.status).toBe(403);
  });

  test.each(writes)('AUTHZ-002 %s with a forged token is rejected with 403', async (method, body) => {
    const res = await request(method, `/booking/${id}`, { body: body(), token: 'abcdef0123456789' });
    expect(res.status).toBe(403);
  });

  test('AUTHZ-003 rejected writes leave the booking unchanged', async () => {
    const res = await request('GET', `/booking/${id}`);
    expect(res.status).toBe(200);
    expect(res.body.firstname).toBe('QA');
  });

  test('AUTHZ-004 Basic auth header is accepted as an alternative to the token', async () => {
    const basic = Buffer.from('admin:password123').toString('base64');
    const res = await request('PATCH', `/booking/${id}`, {
      body: { additionalneeds: 'Via basic auth' },
      headers: { Authorization: `Basic ${basic}` },
    });
    expect(res.status).toBe(200);
    expect(res.body.additionalneeds).toBe('Via basic auth');
  });
});
