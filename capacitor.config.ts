import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.cadernodopregador.app',
  appName: 'Caderno do Pregador',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  }
};

export default config;
