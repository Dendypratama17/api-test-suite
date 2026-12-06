const { request, getToken } = require('../src/client');
const { booking } = require('../src/factory');

describe('Booking lifecycle (create, read, update, patch, delete)', () => {
  let token;
  let id;
  const payload = booking();

  beforeAll(async () => {
    token = await getToken();
  });

  afterAll(async () => {
    if (id) await request('DELETE', `/booking/${id}`, { token });
  });

  test('CRUD-001 create returns the id and an echo of the booking', async () => {
    const res = await request('POST', '/booking', { body: payload });
    expect(res.status).toBe(200);
    expect(res.body).toMatchSchema('booking-created');
    expect(res.body.booking).toEqual(payload);
    id = res.body.bookingid;
  });

  test('CRUD-002 read returns exactly what was stored', async () => {
    const res = await request('GET', `/booking/${id}`);
    expect(res.status).toBe(200);
    expect(res.body).toMatchSchema('booking');
    expect(res.body).toEqual(payload);
  });

  test('CRUD-003 new booking is findable by name filter', async () => {
    const q = new URLSearchParams({ firstname: payload.firstname, lastname: payload.lastname });
    const res = await request('GET', `/booking?${q}`);
    expect(res.status).toBe(200);
    expect(res.body).toMatchSchema('booking-ids');
    expect(res.body).toContainEqual({ bookingid: id });
  });

  test('CRUD-004 full update (PUT) replaces every field', async () => {
    const updated = booking({ firstname: 'Updated', totalprice: 320, depositpaid: false });
    const res = await request('PUT', `/booking/${id}`, { body: updated, token });
    expect(res.status).toBe(200);
    expect(res.body).toEqual(updated);
    expect((await request('GET', `/booking/${id}`)).body).toEqual(updated);
  });

  test('CRUD-005 partial update (PATCH) changes only the sent fields', async () => {
    const before = (await request('GET', `/booking/${id}`)).body;
    const res = await request('PATCH', `/booking/${id}`, { body: { additionalneeds: 'Late checkout' }, token });
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ...before, additionalneeds: 'Late checkout' });
  });

  test('CRUD-006 delete removes the booking', async () => {
    const res = await request('DELETE', `/booking/${id}`, { token });
    expect([200, 201]).toContain(res.status);
    expect((await request('GET', `/booking/${id}`)).status).toBe(404);
    id = undefined;
  });

  test('CRUD-007 reading an unknown id returns 404', async () => {
    const res = await request('GET', '/booking/999999999');
    expect(res.status).toBe(404);
  });

  test('CRUD-008 list responds within 3 s', async () => {
    const res = await request('GET', '/booking');
    expect(res.status).toBe(200);
    expect(res.body).toMatchSchema('booking-ids');
    expect(res.ms).toBeLessThan(3000);
  });
});
