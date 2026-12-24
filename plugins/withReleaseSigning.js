const { withAppBuildGradle } = require('expo/config-plugins');

const SIGNING_CONFIG = `
        release {
            if (System.getenv('KLOZE_KEYSTORE')) {
                storeFile file(System.getenv('KLOZE_KEYSTORE'))
                storePassword System.getenv('KLOZE_KEYSTORE_PASSWORD')
                keyAlias 'kloze'
                keyPassword System.getenv('KLOZE_KEYSTORE_PASSWORD')
            }
        }`;

module.exports = (config) =>
  withAppBuildGradle(config, (gradle) => {
    const { contents } = gradle.modResults;
    const signed = contents
      .replace(/signingConfigs \{/, (match) => `${match}${SIGNING_CONFIG}`)
      .replace(
        /(buildTypes \{[\s\S]*?release \{[\s\S]*?)signingConfig signingConfigs\.debug/,
        "$1signingConfig System.getenv('KLOZE_KEYSTORE') ? signingConfigs.release : signingConfigs.debug",
      );
    if (!signed.includes('KLOZE_KEYSTORE_PASSWORD') || !signed.includes('? signingConfigs.release')) {
      throw new Error('No se pudo configurar la firma en build.gradle');
    }
    gradle.modResults.contents = signed;
    return gradle;
  });
