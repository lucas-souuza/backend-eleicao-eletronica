import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'br.unirio.eleicaoeletronica',
  appName: 'Eleição Eletrônica',
  // Pasta gerada pelo `ng build` (veja angular.json)
  webDir: 'www',
  server: {
    // O app roda em http://localhost dentro do Android. Assim ele pode chamar
    // a API em HTTP (ex.: http://192.168.0.10:3000) sem bloqueio de conteúdo misto.
    androidScheme: 'http',
    cleartext: true,
  },
};

export default config;
