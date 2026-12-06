let seq = 0;

/** Builds a valid booking payload; override any field per test. */
function booking(overrides = {}) {
  seq += 1;
  const stamp = `${Date.now().toString(36)}${seq}`;
  return {
    firstname: 'QA',
    lastname: `Auto-${stamp}`,
    totalprice: 150,
    depositpaid: true,
    bookingdates: { checkin: '2027-01-10', checkout: '2027-01-12' },
    additionalneeds: 'Breakfast',
    ...overrides,
  };
}

module.exports = { booking };
