import { Component } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular';

import { registrarIcones } from './core/config/icones';

/**
 * Componente raiz do app.
 * O <ion-router-outlet> mostra a página da rota atual (veja app.routes.ts).
 */
@Component({
  selector: 'app-root',
  imports: [IonApp, IonRouterOutlet],
  template: `
    <ion-app>
      <ion-router-outlet />
    </ion-app>
  `,
})
export class App {
  constructor() {
    registrarIcones();
  }
}
