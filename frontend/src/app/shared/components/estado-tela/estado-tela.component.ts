import { Component, input, output } from '@angular/core';
import { IonButton, IonIcon, IonSpinner, IonText } from '@ionic/angular';

/** Situação de uma tela que busca dados na API. */
export type Estado = 'carregando' | 'erro' | 'vazio' | 'pronto';

/**
 * Mostra o que fazer enquanto os dados da API não estão prontos:
 * - carregando: spinner;
 * - erro: mensagem + botão "Tentar novamente";
 * - vazio: mensagem de "nada encontrado";
 * - pronto: não mostra nada (a página mostra os dados).
 *
 * Uso:
 *   <app-estado-tela [estado]="estado()" [mensagemErro]="erro()"
 *                    mensagemVazio="Nenhum partido cadastrado."
 *                    (tentarNovamente)="carregar()" />
 */
@Component({
  selector: 'app-estado-tela',
  imports: [IonSpinner, IonIcon, IonText, IonButton],
  template: `
    @switch (estado()) {
      @case ('carregando') {
        <div class="estado">
          <ion-spinner name="crescent" />
          <p>Carregando...</p>
        </div>
      }
      @case ('erro') {
        <div class="estado">
          <ion-icon name="cloud-offline-outline" color="danger" />
          <ion-text color="danger">
            <p>{{ mensagemErro() }}</p>
          </ion-text>
          <ion-button fill="outline" (click)="tentarNovamente.emit()">
            <ion-icon slot="start" name="refresh-outline" />
            Tentar novamente
          </ion-button>
        </div>
      }
      @case ('vazio') {
        <div class="estado">
          <ion-icon name="file-tray-outline" color="medium" />
          <p>{{ mensagemVazio() }}</p>
        </div>
      }
    }
  `,
  styles: `
    .estado {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      padding: 48px 24px;
      text-align: center;
      color: var(--ion-color-medium);
    }
    .estado > ion-icon {
      font-size: 48px;
    }
    p {
      margin: 0;
      white-space: pre-line;
    }
  `,
})
export class EstadoTelaComponent {
  readonly estado = input.required<Estado>();
  readonly mensagemErro = input('Não foi possível carregar os dados.');
  readonly mensagemVazio = input('Nenhum registro encontrado.');
  readonly tentarNovamente = output<void>();
}
