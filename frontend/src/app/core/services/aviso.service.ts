import { inject, Injectable } from '@angular/core';
import { AlertController, ToastController } from '@ionic/angular';

import { mensagemDeErro } from '../utils/mensagem-erro';

/**
 * Mensagens rápidas (toast) e confirmações (alert) usadas em todo o app.
 */
@Injectable({ providedIn: 'root' })
export class AvisoService {
  private readonly toast = inject(ToastController);
  private readonly alerta = inject(AlertController);

  async sucesso(mensagem: string): Promise<void> {
    await this.mostrar(mensagem, 'success', 'checkmark-circle-outline');
  }

  async erro(mensagem: string): Promise<void> {
    await this.mostrar(mensagem, 'danger', 'alert-circle-outline', 4000);
  }

  /** Mostra a mensagem de um erro da API (ou de conexão). */
  async erroDaApi(erro: unknown): Promise<void> {
    await this.erro(mensagemDeErro(erro));
  }

  /** Pergunta "sim ou não" antes de uma ação. Devolve true se o usuário confirmar. */
  async confirmar(titulo: string, mensagem: string, textoConfirmar = 'Confirmar'): Promise<boolean> {
    const alerta = await this.alerta.create({
      header: titulo,
      message: mensagem,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: textoConfirmar, role: 'confirm' },
      ],
    });
    await alerta.present();
    const { role } = await alerta.onDidDismiss();
    return role === 'confirm';
  }

  private async mostrar(mensagem: string, cor: string, icone: string, duracao = 2500): Promise<void> {
    const toast = await this.toast.create({
      message: mensagem,
      color: cor,
      icon: icone,
      duration: duracao,
      position: 'top',
    });
    await toast.present();
  }
}
