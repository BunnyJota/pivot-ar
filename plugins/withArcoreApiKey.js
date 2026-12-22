const { withAndroidManifest, AndroidConfig } = require('expo/config-plugins');

const META_DATA_NAME = 'com.google.android.ar.API_KEY';

/**
 * Inyecta la API key de la ARCore API en el manifest de Android.
 *
 * La clave se lee de la variable de entorno ARCORE_API_KEY en tiempo de prebuild
 * y nunca se escribe en el repositorio. Sin ella, `hostRoom` y `joinRoom` fallan
 * con ERROR_NOT_AUTHORIZED: el resto de ARCore (planos, hit-test) sigue
 * funcionando, asi que el proyecto compila igual y solo avisa.
 *
 * Ver docs/SETUP.md para conseguir la clave.
 */
const withArcoreApiKey = (config) => {
  return withAndroidManifest(config, (config) => {
    const apiKey = process.env.ARCORE_API_KEY;

    if (!apiKey) {
      console.warn(
        '[withArcoreApiKey] ARCORE_API_KEY no esta definida: el build no podra ' +
          'hostear ni resolver Cloud Anchors. Ver docs/SETUP.md.'
      );
      return config;
    }

    const application = AndroidConfig.Manifest.getMainApplicationOrThrow(config.modResults);
    AndroidConfig.Manifest.addMetaDataItemToMainApplication(
      application,
      META_DATA_NAME,
      apiKey
    );

    return config;
  });
};

module.exports = withArcoreApiKey;
