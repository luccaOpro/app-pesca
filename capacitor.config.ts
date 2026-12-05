import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.lucca.pesca',
  appName: 'Pique',
  webDir: 'dist',
  // Los servidores de mapas (OpenStreetMap) piden que cada app se identifique
  appendUserAgent: 'Pique-Android',
};

export default config;
