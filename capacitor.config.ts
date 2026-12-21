import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.ternaklele.manajemen',
  appName: 'Ternak Lele',
  webDir: 'dist',
  android: {
    allowMixedContent: false,
    backgroundColor: '#F7F8F2',
  },
  plugins: {
    SystemBars: {
      insetsHandling: 'css',
      initialViewportFitValueHint: 'cover',
      style: 'LIGHT',
    },
    SplashScreen: {
      launchShowDuration: 1500,
      launchAutoHide: false,
      backgroundColor: '#176B45',
      showSpinner: false,
      androidScaleType: 'CENTER_CROP',
      splashFullScreen: false,
      splashImmersive: false,
    },
    LocalNotifications: {
      smallIcon: 'ic_stat_ternaklele',
      iconColor: '#176B45',
    },
    Keyboard: {
      resizeOnFullScreen: true,
    },
  },
};

export default config;
