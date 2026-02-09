import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.futmanager.grandao',
  appName: 'FutManager Grandão',
  webDir: 'www',
  bundledWebRuntime: false,
  server: { androidScheme: 'https' },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1800,
      launchAutoHide: true,
      showSpinner: false,
      backgroundColor: '#0b1220'
    },
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#0b1220'
    }
  }
};

export default config;
