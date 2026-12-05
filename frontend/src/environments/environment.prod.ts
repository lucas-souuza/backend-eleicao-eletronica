/**
 * Configuração usada no build de produção (`npm run build` e no APK).
 *
 * No celular, "localhost" é o próprio celular. Por isso, aqui vai o IP do
 * computador que está rodando a API, na mesma rede Wi-Fi do celular.
 * Para descobrir o IP no Windows: `ipconfig` → "Endereço IPv4".
 */
export const environment = {
  production: true,
  apiUrl: 'http://192.168.0.10:3000/v1/api',
};
