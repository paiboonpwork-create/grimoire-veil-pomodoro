import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.grimoireveil.pomodoro',
  appName: 'Grimoire Veil',
  webDir: 'dist',
  android: {
    backgroundColor: '#fbf7ee',
    allowMixedContent: false,
  },
  plugins: {
    LocalNotifications: {
      iconColor: '#d97706',
    },
    StatusBar: {
      style: 'LIGHT',
      backgroundColor: '#fbf7ee',
    },
  },
};

export default config;
