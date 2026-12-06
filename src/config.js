// Restful Booker is a public practice API. Its admin credentials are published in its docs.
// Real projects inject these through environment variables or a secret store.
module.exports = {
  baseUrl: process.env.BASE_URL || 'https://restful-booker.herokuapp.com',
  username: process.env.API_USER || 'admin',
  password: process.env.API_PASSWORD || 'password123',
};
