import { Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonBadge,
  IonButton,
  IonContent,
  IonItem,
  IonLabel,
  IonList,
  IonRefresher,
  IonRefresherContent,
  RefresherCustomEvent,
  ViewWillEnter,
} from '@ionic/angular';
import { finalize } from 'rxjs';

import { Eleicao, SituacaoEleicao } from '../../core/models';
import { EleicaoService } from '../../core/services/eleicao.service';
import { mensagemDeErro } from '../../core/utils/mensagem-erro';
import { CabecalhoComponent } from '../../shared/components/cabecalho/cabecalho.component';
import {
  Estado,
  EstadoTelaComponent,
} from '../../shared/components/estado-tela/estado-tela.component';

export type ModoSelecaoEleicao = 'votar' | 'resultados';

@Component({
  selector: 'app-selecao-eleicao',
  templateUrl: './selecao-eleicao.page.html',
  imports: [
    RouterLink,
    CabecalhoComponent,
    EstadoTelaComponent,
    IonContent,
    IonRefresher,
    IonRefresherContent,
    IonList,
    IonItem,
    IonLabel,
    IonBadge,
    IonButton,
  ],
})
export class SelecaoEleicaoPage implements ViewWillEnter {
  private readonly eleicaoService = inject(EleicaoService);

  /** Recebido dos dados da rota via withComponentInputBinding. */
  readonly modo = input.required<ModoSelecaoEleicao>();
  readonly eleicoes = signal<Eleicao[]>([]);
  readonly estado = signal<Estado>('carregando');
  readonly mensagemErro = signal('');

  readonly titulo = computed(() => (this.modo() === 'votar' ? 'Votar' : 'Resultados'));
  readonly mensagemVazia = computed(() =>
    this.modo() === 'votar'
      ? 'Nenhuma eleição está vinculada ao seu usuário.'
      : 'Nenhuma eleição disponível para consultar resultados.',
  );
  readonly rotaDetalhe = computed(() => (this.modo() === 'votar' ? '/votacao' : '/resultados'));

  ionViewWillEnter(): void {
    this.carregar();
  }

  carregar(evento?: RefresherCustomEvent): void {
    if (!evento) {
      this.estado.set('carregando');
    }

    this.eleicaoService
      .listar()
      .pipe(finalize(() => evento?.target.complete()))
      .subscribe({
        next: (eleicoes) => {
          this.eleicoes.set(eleicoes);
          this.estado.set(eleicoes.length > 0 ? 'pronto' : 'vazio');
        },
        error: (erro) => {
          this.mensagemErro.set(mensagemDeErro(erro));
          this.estado.set('erro');
        },
      });
  }

  disponivel(eleicao: Eleicao): boolean {
    return this.modo() === 'votar'
      ? eleicao.situacao === 'ABERTA'
      : eleicao.situacao !== 'AGENDADA';
  }

  rotuloAcao(situacao: SituacaoEleicao): string {
    if (this.modo() === 'votar') {
      return situacao === 'ABERTA' ? 'Votar' : 'Votação indisponível';
    }

    if (situacao === 'AGENDADA') {
      return 'Resultados indisponíveis';
    }
    return situacao === 'ABERTA' ? 'Acompanhar' : 'Ver resultado final';
  }

  formatarData(data: string): string {
    const [ano, mes, dia] = data.slice(0, 10).split('-');
    return `${dia}/${mes}/${ano}`;
  }
}
