import { Component, computed, inject, input, signal } from '@angular/core';
import {
  IonBadge,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonContent,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonRefresher,
  IonRefresherContent,
  RefresherCustomEvent,
  ViewWillEnter,
} from '@ionic/angular';
import { finalize } from 'rxjs';

import { Resultado, ResultadoCandidatura } from '../../core/models';
import { VotacaoService } from '../../core/services/votacao.service';
import { mensagemDeErro } from '../../core/utils/mensagem-erro';
import { CabecalhoComponent } from '../../shared/components/cabecalho/cabecalho.component';
import {
  Estado,
  EstadoTelaComponent,
} from '../../shared/components/estado-tela/estado-tela.component';

interface GrupoResultado {
  cargoId: string;
  cargoNome: string;
  candidaturas: ResultadoCandidatura[];
  maiorVotos: bigint;
  maisVotados: ResultadoCandidatura[];
  maisVotadosIds: string[];
  semVotos: boolean;
  empate: boolean;
}

@Component({
  selector: 'app-resultados',
  templateUrl: './resultados.page.html',
  imports: [
    CabecalhoComponent,
    EstadoTelaComponent,
    IonContent,
    IonRefresher,
    IonRefresherContent,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonList,
    IonItem,
    IonLabel,
    IonBadge,
    IonNote,
  ],
})
export class ResultadosPage implements ViewWillEnter {
  private readonly votacaoService = inject(VotacaoService);

  readonly eleicaoId = input.required<string>();
  readonly resultado = signal<Resultado | null>(null);
  readonly estado = signal<Estado>('carregando');
  readonly mensagemErro = signal('');

  readonly grupos = computed(() => this.agruparResultados(this.resultado()?.resultados ?? []));

  ionViewWillEnter(): void {
    this.carregar();
  }

  carregar(evento?: RefresherCustomEvent): void {
    if (!evento) {
      this.estado.set('carregando');
      this.resultado.set(null);
    }

    this.votacaoService
      .consultarResultados(this.eleicaoId())
      .pipe(finalize(() => evento?.target.complete()))
      .subscribe({
        next: (resultado) => {
          this.resultado.set(resultado);
          this.estado.set(resultado.resultados.length > 0 ? 'pronto' : 'vazio');
        },
        error: (erro) => {
          this.resultado.set(null);
          this.mensagemErro.set(mensagemDeErro(erro));
          this.estado.set('erro');
        },
      });
  }

  formatarVotos(votos: string | bigint): string {
    return BigInt(votos).toLocaleString('pt-BR');
  }

  private agruparResultados(resultados: ResultadoCandidatura[]): GrupoResultado[] {
    const candidaturasPorCargo = new Map<string, ResultadoCandidatura[]>();
    for (const candidatura of resultados) {
      const candidaturas = candidaturasPorCargo.get(candidatura.cargoId) ?? [];
      candidaturas.push(candidatura);
      candidaturasPorCargo.set(candidatura.cargoId, candidaturas);
    }

    return Array.from(candidaturasPorCargo, ([cargoId, candidaturas]) => {
      const maiorVotos = candidaturas.reduce((maior, candidatura) => {
        const votos = BigInt(candidatura.totalVotos);
        return votos > maior ? votos : maior;
      }, 0n);
      const maisVotados =
        maiorVotos === 0n
          ? []
          : candidaturas.filter((candidatura) => BigInt(candidatura.totalVotos) === maiorVotos);

      return {
        cargoId,
        cargoNome: candidaturas[0].cargoNome,
        candidaturas,
        maiorVotos,
        maisVotados,
        maisVotadosIds: maisVotados.map((candidatura) => candidatura.candidaturaId),
        semVotos: maiorVotos === 0n,
        empate: maisVotados.length > 1,
      };
    });
  }
}
