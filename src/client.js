const { baseUrl, username, password } = require('./config');

/**
 * Thin HTTP client on top of Node's fetch. Every call returns
 * { status, headers, body, ms } so tests can assert on all of them,
 * including response time.
 */
async function request(method, path, { body, token, headers = {} } = {}) {
  const started = performance.now();
  const res = await fetch(baseUrl + path, {
    method,
    headers: {
      Accept: 'application/json',
      ...(body !== undefined && { 'Content-Type': 'application/json' }),
      ...(token && { Cookie: `token=${token}` }),
      ...headers,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  let parsed = text;
  try {
    parsed = text ? JSON.parse(text) : null;
  } catch {
    /* plain-text body, keep as string */
  }
  return { status: res.status, headers: res.headers, body: parsed, ms: Math.round(performance.now() - started) };
}

async function getToken() {
  const res = await request('POST', '/auth', { body: { username, password } });
  if (!res.body || !res.body.token) throw new Error(`Auth failed: ${res.status} ${JSON.stringify(res.body)}`);
  return res.body.token;
}

module.exports = { request, getToken };
