const IgnorePatterns = ['<rootDir>/node_modules/', '<rootDir>/e2e/']

const ESM_ONLY_DEPENDENCIES = ['wouter']

export default {
  verbose: false,
  preset: 'ts-jest',
  transform: {
    '^.+\\.(ts|tsx)$': [
      'ts-jest',
      {
        tsconfig: {
          target: 'ES2020',
          module: 'commonjs',
          esModuleInterop: true,
          jsx: 'react-jsx',
          allowImportingTsExtensions: true,
          isolatedModules: true,
          strict: true,
        },
        useESM: false,
      },
    ],
    [`/(${ESM_ONLY_DEPENDENCIES.join('|')})/src/.+\\.js$`]: [
      'ts-jest',
      { tsconfig: { allowJs: true, module: 'commonjs', target: 'ES2020' }, useESM: false },
    ],
    '.+\\.(svg|css|styl|less|sass|scss|png|jpg|ttf|woff|woff2)$': 'jest-transform-stub',
  },
  testEnvironment: 'jest-environment-jsdom',
  collectCoverage: true,
  transformIgnorePatterns: [
    `<rootDir>/node_modules/(?!\\.pnpm/(${ESM_ONLY_DEPENDENCIES.join('|')})@)`,
    '<rootDir>/e2e/',
  ],
  testPathIgnorePatterns: IgnorePatterns,
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/**/index.ts',
    '!src/**/*.d.ts',
    '!src/**/*.spec.*',
  ],
  coverageThreshold: {
    global: {
      branches: 100,
      functions: 100,
      lines: 100,
      statements: 100,
    },
  },
  moduleNameMapper: {
    '\\.module\\.scss$': 'identity-obj-proxy',
  },
  testEnvironmentOptions: {
    customExportConditions: ['require', 'node'],
  },
  testRegex: String.raw`(/_tests_/.*|(\.|/)(test|spec))\.(jsx?|tsx?)$`,
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json', 'node'],
  clearMocks: true,
  moduleDirectories: ['node_modules', 'src'],
  setupFilesAfterEnv: ['<rootDir>/jest-setup.ts'],
  coverageDirectory: 'coverage',
  coverageReporters: [['lcov', { projectRoot: '..' }], 'text', 'text-summary', 'json-summary'],
  modulePathIgnorePatterns: ['builds', 'node_modules'],
}
