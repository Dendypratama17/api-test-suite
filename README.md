# API Test Suite

[![API tests](https://github.com/Dendypratama17/api-test-suite/actions/workflows/api.yml/badge.svg)](https://github.com/Dendypratama17/api-test-suite/actions/workflows/api.yml)
![Jest](https://img.shields.io/badge/Jest-30-C21325?logo=jest&logoColor=white)
![Postman](https://img.shields.io/badge/Postman%20%2F%20Newman-FF6C37?logo=postman&logoColor=white)
![Node](https://img.shields.io/badge/Node-20-339933?logo=node.js&logoColor=white)

REST API automation in two flavours, both against the public [Restful Booker](https://restful-booker.herokuapp.com/apidoc/index.html) practice API:

1. **Jest + Ajv** code suite: contract, CRUD lifecycle, authorization and server-side validation.
2. **Postman collection run with Newman**: a chained lifecycle flow for teams that live in Postman.

## What it covers

| Area | IDs | What is checked |
| --- | --- | --- |
| Auth | AUTH-001 to 003 | Token format, a fresh token per login, no token on bad credentials |
| CRUD | CRUD-001 to 008 | Create, read, filter, PUT, PATCH, delete, 404 on unknown id, response-time budget |
| Authorization | AUTHZ-001 to 004 | PUT, PATCH and DELETE rejected without a token or with a forged one; data left unchanged; Basic auth alternative |
| Validation | VAL-001 to 003 | Missing fields, malformed JSON, unicode round-trip |
| Contract | all | Every response body validated against JSON Schemas in `schemas/` (`additionalProperties: false`, so new or renamed fields are caught) |

## Defects found

Exploring the API turned up four real defects. Each is written as a test of the **correct** behaviour and marked `test.failing()`: it passes while the bug exists and fails once the API is fixed, so the annotation gets removed and the test stays as a regression guard.

| ID | Expected | Actual |
| --- | --- | --- |
| BUG-001 | Wrong password → `401` | `200` with `{"reason":"Bad credentials"}` |
| BUG-002 | Missing required fields → `400` with a message | `500 Internal Server Error` |
| BUG-003 | Negative `totalprice` rejected | Booking is created |
| BUG-004 | `checkout` before `checkin` rejected | Booking is created |

## Design notes

- `src/client.js` is a small fetch wrapper that returns `status`, `headers`, `body` and response time `ms`, so tests can assert on all of them.
- `src/factory.js` builds unique, valid payloads, and tests override only the field under test.
- Every booking a test creates (including those the API accepts by mistake) is **deleted in `afterAll`**, so the shared demo stays clean.
- Credentials come from `API_USER` and `API_PASSWORD` (defaults are the demo's published credentials). `BASE_URL` retargets the suite.
- JUnit XML from Jest and Newman is uploaded as a CI artifact.

## Run it

```bash
npm ci
npm test               # Jest suite
npm run test:postman   # Newman run of the Postman collection
```

Latest local run: **Jest 26/26 passed** in 5.6 s (4 known defects reproduced) · **Newman 7 requests, 13/13 assertions passed**.

## Author

**Dendy Pratama**, Senior QA Engineer. [Portfolio](https://dendypratama17.github.io) · [LinkedIn](https://www.linkedin.com/in/dendypratama)
