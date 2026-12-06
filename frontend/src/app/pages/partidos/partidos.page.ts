import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import {
  IonBadge,
  IonContent,
  IonFab,
  IonFabButton,
  IonIcon,
  IonItem,
  IonItemOption,
  IonItemOptions,
  IonItemSliding,
  IonLabel,
  IonList,
  IonRefresher,
  IonRefresherContent,
  RefresherCustomEvent,
  ViewWillEnter,
} from '@ionic/angular';
import { finalize } from 'rxjs';

import { Partido } from '../../core/models';
import { AvisoService } from '../../core/services/aviso.service';
import { PartidoService } from '../../core/services/partido.service';
import { mensagemDeErro } from '../../core/utils/mensagem-erro';
import { CabecalhoComponent } from '../../shared/components/cabecalho/cabecalho.component';
import { Estado, EstadoTelaComponent } from '../../shared/components/estado-tela/estado-tela.component';

/**
 * Lista de partidos (Chefe da Seção).
 * Arraste um item para a esquerda para editar ou excluir.
 */
@Component({
  selector: 'app-partidos',
  templateUrl: './partidos.page.html',
  imports: [
    RouterLink,
    CabecalhoComponent,
    EstadoTelaComponent,
    IonContent,
    IonRefresher,
    IonRefresherContent,
    IonList,
    IonItemSliding,
    IonItem,
    IonLabel,
    IonBadge,
    IonItemOptions,
    IonItemOption,
    IonIcon,
    IonFab,
    IonFabButton,
  ],
})
export class PartidosPage implements ViewWillEnter {
  private readonly partidoService = inject(PartidoService);
  private readonly aviso = inject(AvisoService);
  private readonly router = inject(Router);

  readonly partidos = signal<Partido[]>([]);
  readonly estado = signal<Estado>('carregando');
  readonly mensagemErro = signal('');

  /** Recarrega sempre que a tela aparece (ex.: ao voltar do formulário). */
  ionViewWillEnter(): void {
    this.carregar();
  }

  carregar(evento?: RefresherCustomEvent): void {
    if (!evento) {
      this.estado.set('carregando');
    }

    this.partidoService
      .listar()
      .pipe(finalize(() => evento?.target.complete()))
      .subscribe({
        next: (partidos) => {
          this.partidos.set(partidos);
          this.estado.set(partidos.length > 0 ? 'pronto' : 'vazio');
        },
        error: (erro) => {
          this.mensagemErro.set(mensagemDeErro(erro));
          this.estado.set('erro');
        },
      });
  }

  editar(partido: Partido, deslizavel?: IonItemSliding): void {
    void deslizavel?.close();
    void this.router.navigate(['/partidos', partido.id]);
  }

  async excluir(partido: Partido, deslizavel: IonItemSliding): Promise<void> {
    await deslizavel.close();

    const confirmou = await this.aviso.confirmar(
      'Excluir partido',
      `Deseja excluir o partido ${partido.sigla}?`,
      'Excluir',
    );
    if (!confirmou) {
      return;
    }

    this.partidoService.excluir(partido.id).subscribe({
      next: () => {
        void this.aviso.sucesso('Partido excluído.');
        this.carregar();
      },
      // Ex.: 409 se o partido já tiver candidaturas
      error: (erro) => void this.aviso.erroDaApi(erro),
    });
  }
}
