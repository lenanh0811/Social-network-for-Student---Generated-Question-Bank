// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*'],
  },
  {
    // Chữ phải dùng thành phần chung để cỡ chữ, giãn dòng nhất quán.
    files: ['src/**/*.tsx'],
    ignores: ['src/components/text.tsx'],
    rules: {
      'no-restricted-imports': ['error', { paths: [{ name: 'react-native', importNames: ['Text'], message: "Dùng Text từ '@/components/text'." }] }],
    },
  },
]);
