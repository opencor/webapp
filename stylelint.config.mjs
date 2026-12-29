/**
 * Note: this must be in sync with src/renderer/stylelint.config.mjs.
 */

/** @type {import('stylelint').Config} */
export default {
  extends: ['stylelint-config-standard'],
  ignoreFiles: ['out/**', 'dist/**', 'screenshots/**'],
  rules: {
    'import-notation': 'string',
    'value-keyword-case': ['lower', { camelCaseSvgKeywords: true }]
  }
};
