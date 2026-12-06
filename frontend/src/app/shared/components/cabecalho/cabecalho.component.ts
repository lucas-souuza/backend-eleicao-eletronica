import { Component, inject, input } from '@angular/core';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonHeader,
  IonIcon,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';

import { AuthService } from '../../../core/services/auth.service';
import { AvisoService } from '../../../core/services/aviso.service';

/**
 * Cabeçalho padrão das páginas: título, botão de voltar e botão de sair.
 *
 * Uso:
 *   <app-cabecalho titulo="Partidos" />
 *   <app-cabecalho titulo="Início" [voltar]="false" [sair]="true" />
 */
@Component({
  selector: 'app-cabecalho',
  imports: [IonHeader, IonToolbar, IonButtons, IonBackButton, IonTitle, IonButton, IonIcon],
  template: `
    <ion-header>
      <ion-toolbar color="primary">
        @if (voltar()) {
          <ion-buttons slot="start">
            <ion-back-button [defaultHref]="voltarPara()" text="" />
          </ion-buttons>
        }
        <ion-title>{{ titulo() }}</ion-title>
        @if (sair()) {
          <ion-buttons slot="end">
            <ion-button (click)="confirmarSaida()" aria-label="Sair">
              <ion-icon slot="icon-only" name="log-out-outline" />
            </ion-button>
          </ion-buttons>
        }
      </ion-toolbar>
    </ion-header>
  `,
})
export class CabecalhoComponent {
  private readonly auth = inject(AuthService);
  private readonly aviso = inject(AvisoService);

  readonly titulo = input.required<string>();
  /** Mostra o botão de voltar. */
  readonly voltar = input(true);
  /** Para onde o botão de voltar vai se não houver tela anterior. */
  readonly voltarPara = input('/inicio');
  /** Mostra o botão de sair (logout). */
  readonly sair = input(false);

  async confirmarSaida(): Promise<void> {
    if (await this.aviso.confirmar('Sair', 'Deseja sair da sua conta?', 'Sair')) {
      await this.auth.sair();
    }
  }
}
