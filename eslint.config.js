const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  { ignores: ['dist/*'] },
  // React Three Fiber elements use Three.js properties, not DOM attributes.
  {
    files: [
      'src/animations/falling-gems/index.tsx',
      'src/prototypes/three-probe.tsx',
    ],
    rules: { 'react/no-unknown-property': 'off' },
  },
]);
