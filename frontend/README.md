# Eleição Eletrônica - App (Ionic + Angular)

App mobile do Sistema de Simulação de Eleição Eletrônica. Todas as informações vêm da API do back-end (pasta raiz deste repositório).

## Como rodar

1. Suba a API na raiz do repositório (`npm run start:dev`). Ela precisa estar em `http://localhost:3000`.
2. Em outro terminal:

   ```bash
   cd frontend
   npm install
   npm start
   ```

3. Abra `http://localhost:4200`. Use o modo celular do navegador (F12 → ícone de celular) para ver como no Android.

A URL da API usada no navegador fica em `src/environments/environment.ts`.
