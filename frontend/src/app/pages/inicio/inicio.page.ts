import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonChip,
  IonContent,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonRefresher,
  IonRefresherContent,
  RefresherCustomEvent,
  ViewWillEnter,
} from '@ionic/angular';

import { ITENS_MENU } from '../../core/config/menu.config';
import { NOMES_PERFIL } from '../../core/models';
import { AuthService } from '../../core/services/auth.service';
import { AvisoService } from '../../core/services/aviso.service';
import { CabecalhoComponent } from '../../shared/components/cabecalho/cabecalho.component';

/**
 * Tela inicial depois do login.
 * Mostra os dados do usuário (GET /auth/me) e as opções do perfil dele.
 */
@Component({
  selector: 'app-inicio',
  templateUrl: './inicio.page.html',
  styleUrl: './inicio.page.scss',
  imports: [
    RouterLink,
    CabecalhoComponent,
    IonContent,
    IonRefresher,
    IonRefresherContent,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonChip,
    IonList,
    IonItem,
    IonIcon,
    IonLabel,
  ],
})
export class InicioPage implements ViewWillEnter {
  private readonly auth = inject(AuthService);
  private readonly aviso = inject(AvisoService);

  readonly usuario = this.auth.usuario;

  readonly nomePerfil = computed(() => {
    const perfil = this.auth.perfil();
    return perfil ? NOMES_PERFIL[perfil] : '';
  });

  /** Só as opções do perfil do usuário logado. */
  readonly itens = computed(() => {
    const perfil = this.auth.perfil();
    return ITENS_MENU.filter((item) => perfil && item.perfis.includes(perfil));
  });

  /** Ionic chama sempre que a tela aparece (inclusive ao voltar para ela). */
  ionViewWillEnter(): void {
    void this.atualizarUsuario();
  }

  async atualizar(evento: RefresherCustomEvent): Promise<void> {
    await this.atualizarUsuario();
    await evento.target.complete();
  }

  private async atualizarUsuario(): Promise<void> {
    try {
      await this.auth.carregarUsuario();
    } catch (erro) {
      await this.aviso.erroDaApi(erro);
    }
  }
}
