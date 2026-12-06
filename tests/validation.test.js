const { request, getToken } = require('../src/client');
const { booking } = require('../src/factory');
const { baseUrl } = require('../src/config');

/**
 * Server-side validation. Tests assert the behaviour a well-behaved API should have.
 * Where the demo API is known to be wrong the test is marked test.failing(): it passes
 * while the defect exists and starts failing once the API is fixed.
 * Any booking the API accepts by mistake is deleted in afterAll.
 */
describe('Booking validation', () => {
  const created = [];
  let token;

  beforeAll(async () => {
    token = await getToken();
  });

  afterAll(async () => {
    await Promise.all(created.map((id) => request('DELETE', `/booking/${id}`, { token })));
  });

  async function create(body) {
    const res = await request('POST', '/booking', { body });
    if (res.body && res.body.bookingid) created.push(res.body.bookingid);
    return res;
  }

  test('VAL-001 missing required fields are rejected (not 2xx)', async () => {
    const res = await create({ firstname: 'OnlyFirstName' });
    expect(res.status).toBeGreaterThanOrEqual(400);
  });

  test.failing('BUG-002 missing required fields should return 400, not 500', async () => {
    const res = await create({ firstname: 'OnlyFirstName' });
    expect(res.status).toBe(400);
  });

  test.failing('BUG-003 negative total price should be rejected', async () => {
    const res = await create(booking({ totalprice: -5 }));
    expect(res.status).toBe(400);
  });

  test.failing('BUG-004 checkout before checkin should be rejected', async () => {
    const res = await create(booking({ bookingdates: { checkin: '2027-01-05', checkout: '2027-01-01' } }));
    expect(res.status).toBe(400);
  });

  test('VAL-002 malformed JSON is rejected', async () => {
    const res = await fetch(`${baseUrl}/booking`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: '{"firstname": ',
    });
    expect(res.status).toBeGreaterThanOrEqual(400);
  });

  test('VAL-003 unicode names round-trip unchanged', async () => {
    const body = booking({ firstname: 'Dénise', lastname: 'Ñúñez-日本' });
    const res = await create(body);
    expect(res.status).toBe(200);
    expect((await request('GET', `/booking/${res.body.bookingid}`)).body.lastname).toBe('Ñúñez-日本');
  });
});
