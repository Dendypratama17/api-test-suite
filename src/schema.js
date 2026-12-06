const Ajv = require('ajv');
const addFormats = require('ajv-formats');

const ajv = new Ajv({ allErrors: true, strict: true });
addFormats(ajv);
ajv.addSchema(require('../schemas/booking.json'), 'booking');
ajv.addSchema(require('../schemas/booking-created.json'), 'booking-created');
ajv.addSchema(require('../schemas/booking-ids.json'), 'booking-ids');

/** Jest matcher: expect(body).toMatchSchema('booking') */
expect.extend({
  toMatchSchema(received, name) {
    const validate = ajv.getSchema(name);
    const pass = validate(received);
    return {
      pass,
      message: () =>
        pass
          ? `expected body not to match schema "${name}"`
          : `schema "${name}" violations:\n${ajv.errorsText(validate.errors, { separator: '\n' })}`,
    };
  },
});
