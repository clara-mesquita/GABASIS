import type { ExpoConfig } from 'expo/config';

const githubPagesBaseUrl = process.env.EXPO_PUBLIC_GITHUB_PAGES_BASE_URL;

const config: ExpoConfig = {
  name: 'GABASIS',
  slug: 'gabasis',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'light',
  assetBundlePatterns: ['**/*'],
  ios: {
    supportsTablet: true,
    bundleIdentifier: 'org.gaba.gabasis',
  },
  android: {
    package: 'org.gaba.gabasis',
    versionCode: 1,
    adaptiveIcon: {
      foregroundImage: './assets/adaptive-icon.png',
      backgroundColor: '#fefefe',
    },
  },
  web: {
    bundler: 'metro',
    output: 'single',
    favicon: './assets/favicon.png',
  },
  experiments: githubPagesBaseUrl ? { baseUrl: githubPagesBaseUrl } : undefined,
};

export default config;
