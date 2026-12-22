/** Contrapartida en tipos de lo que hace react-native-svg-transformer en metro.config.js. */
declare module '*.svg' {
  import type * as React from 'react';
  import type { SvgProps } from 'react-native-svg';

  const content: React.FC<SvgProps>;
  export default content;
}

// Metro resuelve las imagenes como assets numericos; el tipado de expo solo lo
// declara si expo-env.d.ts esta generado, que no es el caso en un clon limpio.
declare module '*.png' {
  const content: number;
  export default content;
}
