module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src'],
  transform: { '^.+\\.[jt]s$': 'ts-jest' },
  // uuid only ships ES modules.
  transformIgnorePatterns: ['/node_modules/(?!(\\.pnpm/uuid@|uuid/))'],
}
