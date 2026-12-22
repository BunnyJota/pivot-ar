// Los iconos y el logo salen exportados de Figma como SVG. Este transformer los
// convierte en componentes de react-native-svg en tiempo de bundle, para que se
// importen igual que cualquier modulo: `import Logo from '@/assets/figma/logo.svg'`.
const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

function blockDir(relative) {
  const absolute = path.resolve(__dirname, relative).replace(/\\/g, '/');
  const escaped = absolute.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`${escaped}(/|\\\\).*`);
}

config.transformer.babelTransformerPath = require.resolve('react-native-svg-transformer/expo');
config.resolver.assetExts = config.resolver.assetExts.filter((ext) => ext !== 'svg');
config.resolver.sourceExts = [...config.resolver.sourceExts, 'svg'];
// Solo el arbol nativo de este repo. Un `/android/` suelto bloqueaba
// `expo-symbols/build/android` y rompia el bundle.
config.resolver.blockList = [
  config.resolver.blockList,
  blockDir('android'),
  blockDir('ios'),
  blockDir('design-skills'),
  /modules[/\\].+[/\\]android[/\\]build[/\\].*/,
].flat();

module.exports = config;
