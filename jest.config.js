module.exports = {
  testEnvironment: 'node',
  testTimeout: 20000,
  setupFilesAfterEnv: ['./src/schema.js'],
  verbose: true,
  reporters: ['default', ['jest-junit', { outputDirectory: 'results', outputName: 'junit.xml' }]],
};
