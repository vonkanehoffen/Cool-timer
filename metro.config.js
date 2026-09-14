const path = require('node:path');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
const threeModule = path.join(
  path.dirname(require.resolve('three')),
  'three.module.js',
);

// R3F's native entry uses require('three'). Three r186's CJS shim calls
// process.emitWarning (a Node API absent in Hermes); use the shared ESM build.
config.resolver.resolveRequest = (context, moduleName, platform) =>
  context.resolveRequest(
    context,
    moduleName === 'three' ? threeModule : moduleName,
    platform,
  );

module.exports = config;
