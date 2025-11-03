import type { Config } from 'jest';

const config: Config = {
  rootDir: '.', // 👈 importante: base del proyecto, no 'src'
  moduleFileExtensions: ['js', 'json', 'ts'],
  testRegex: '.*\\.spec\\.ts$',
  transform: {
    '^.+\\.(t|j)s$': 'ts-jest',
  },
  collectCoverageFrom: ['src/**/*.(t|j)s'],
  coverageDirectory: './coverage',
  testEnvironment: 'node',
  moduleNameMapper: {
    '^src/(.*)$': '<rootDir>/src/$1', // 👈 ahora sí funciona con tu tsconfig
  },
  testTimeout: 60000,
};

export default config;
