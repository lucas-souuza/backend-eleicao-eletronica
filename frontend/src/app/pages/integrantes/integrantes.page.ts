import { Component } from '@angular/core';
import {
  IonAvatar,
  IonContent,
  IonItem,
  IonLabel,
  IonList,
  IonListHeader,
  IonNote,
} from '@ionic/angular';

import { CabecalhoComponent } from '../../shared/components/cabecalho/cabecalho.component';

/**
 * Tela com os integrantes do grupo (exigida no enunciado do trabalho).
 * É a única informação fixa do app: não vem da API, porque não faz parte do sistema de eleição.
 */
@Component({
  selector: 'app-integrantes',
  imports: [CabecalhoComponent, IonContent, IonList, IonListHeader, IonItem, IonAvatar, IonLabel, IonNote],
  template: `
    <app-cabecalho titulo="Integrantes" voltarPara="/login" />

    <ion-content>
      <ion-list>
        <ion-list-header>
          <ion-label>Grupo do trabalho de Front-End</ion-label>
        </ion-list-header>

        @for (integrante of integrantes; track integrante) {
          <ion-item>
            <ion-avatar slot="start">
              <div class="iniciais">{{ iniciais(integrante) }}</div>
            </ion-avatar>
            <ion-label>{{ integrante }}</ion-label>
          </ion-item>
        }
      </ion-list>

      <ion-note class="ion-padding ion-text-center" style="display: block">
        Sistema de Simulação de Eleição Eletrônica · Ionic + Angular
      </ion-note>
    </ion-content>
  `,
  styles: `
    .iniciais {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      height: 100%;
      border-radius: 50%;
      background: var(--ion-color-primary);
      color: var(--ion-color-primary-contrast);
      font-weight: 600;
    }
  `,
})
export class IntegrantesPage {
  readonly integrantes = ['Cristiano Reis', 'Gabriel Viola', 'Guilherme Roupe', 'Lucas Martins'];

  iniciais(nome: string): string {
    const partes = nome.split(' ');
    return (partes[0][0] + partes[partes.length - 1][0]).toUpperCase();
  }
}
