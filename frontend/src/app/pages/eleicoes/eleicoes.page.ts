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

import { Eleicao } from '../../core/models';
import { AvisoService } from '../../core/services/aviso.service';
import { EleicaoService } from '../../core/services/eleicao.service';
import { mensagemDeErro } from '../../core/utils/mensagem-erro';
import { CabecalhoComponent } from '../../shared/components/cabecalho/cabecalho.component';
import { Estado, EstadoTelaComponent } from '../../shared/components/estado-tela/estado-tela.component';

@Component({
  selector: 'app-eleicoes',
  templateUrl: './eleicoes.page.html',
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
export class EleicoesPage implements ViewWillEnter {
  private readonly eleicaoService = inject(EleicaoService);
  private readonly aviso = inject(AvisoService);
  private readonly router = inject(Router);

  readonly eleicoes = signal<Eleicao[]>([]);
  readonly estado = signal<Estado>('carregando');
  readonly mensagemErro = signal('');

  ionViewWillEnter(): void {
    this.carregar();
  }

  carregar(evento?: RefresherCustomEvent): void {
    if (!evento) this.estado.set('carregando');
    this.eleicaoService
      .listar()
      .pipe(finalize(() => evento?.target.complete()))
      .subscribe({
        next: (eleicoes) => {
          this.eleicoes.set(eleicoes);
          this.estado.set(eleicoes.length ? 'pronto' : 'vazio');
        },
        error: (erro) => {
          this.mensagemErro.set(mensagemDeErro(erro));
          this.estado.set('erro');
        },
      });
  }

  editar(eleicao: Eleicao, item?: IonItemSliding): void {
    void item?.close();
    void this.router.navigate(['/eleicoes', eleicao.id]);
  }

  async excluir(eleicao: Eleicao, item: IonItemSliding): Promise<void> {
    await item.close();
    const confirmou = await this.aviso.confirmar(
      'Excluir eleição',
      `Deseja excluir a eleição do dia ${this.formatarData(eleicao.dataEleicao)} (turno ${eleicao.turno})?`,
      'Excluir',
    );
    if (!confirmou) return;

    this.eleicaoService.excluir(eleicao.id).subscribe({
      next: () => {
        void this.aviso.sucesso('Eleição excluída.');
        this.carregar();
      },
      error: (erro) => void this.aviso.erroDaApi(erro),
    });
  }

  async abrir(eleicao: Eleicao, item: IonItemSliding): Promise<void> {
    await item.close();
    const confirmou = await this.aviso.confirmar(
      'Abrir votação',
      `Deseja abrir a votação do dia ${this.formatarData(eleicao.dataEleicao)}?`,
      'Abrir',
    );
    if (!confirmou) return;

    this.eleicaoService.abrir(eleicao.id).subscribe({
      next: () => {
        void this.aviso.sucesso('Votação aberta.');
        this.carregar();
      },
      error: (erro) => void this.aviso.erroDaApi(erro),
    });
  }

  async encerrar(eleicao: Eleicao, item: IonItemSliding): Promise<void> {
    await item.close();
    const confirmou = await this.aviso.confirmar(
      'Encerrar votação',
      `Deseja encerrar a votação do dia ${this.formatarData(eleicao.dataEleicao)}? Esta ação não pode ser desfeita.`,
      'Encerrar',
    );
    if (!confirmou) return;

    this.eleicaoService.encerrar(eleicao.id).subscribe({
      next: () => {
        void this.aviso.sucesso('Votação encerrada.');
        this.carregar();
      },
      error: (erro) => void this.aviso.erroDaApi(erro),
    });
  }

  formatarData(data: string): string {
    const [ano, mes, dia] = data.slice(0, 10).split('-');
    return `${dia}/${mes}/${ano}`;
  }
}
