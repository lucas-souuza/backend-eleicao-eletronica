import { Component, inject, input, signal } from '@angular/core';
import {
  IonBadge,
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonContent,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonRefresher,
  IonRefresherContent,
  IonSpinner,
  RefresherCustomEvent,
  ViewWillEnter,
} from '@ionic/angular';
import { finalize } from 'rxjs';

import { Cedula, CedulaCargo } from '../../core/models';
import { AvisoService } from '../../core/services/aviso.service';
import { VotacaoService } from '../../core/services/votacao.service';
import { mensagemDeErro } from '../../core/utils/mensagem-erro';
import { CabecalhoComponent } from '../../shared/components/cabecalho/cabecalho.component';
import {
  Estado,
  EstadoTelaComponent,
} from '../../shared/components/estado-tela/estado-tela.component';

@Component({
  selector: 'app-votacao',
  templateUrl: './votacao.page.html',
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
    IonButton,
    IonIcon,
    IonNote,
    IonSpinner,
  ],
})
export class VotacaoPage implements ViewWillEnter {
  private readonly votacaoService = inject(VotacaoService);
  private readonly aviso = inject(AvisoService);

  readonly eleicaoId = input.required<string>();
  readonly cedula = signal<Cedula | null>(null);
  readonly selecoes = signal<Record<string, string>>({});
  readonly estado = signal<Estado>('carregando');
  readonly mensagemErro = signal('');
  readonly votoEmAndamento = signal<string | null>(null);

  ionViewWillEnter(): void {
    this.carregar();
  }

  carregar(evento?: RefresherCustomEvent): void {
    if (!evento) {
      this.estado.set('carregando');
      this.cedula.set(null);
    }
    this.selecoes.set({});

    this.votacaoService
      .consultarCedula(this.eleicaoId())
      .pipe(finalize(() => evento?.target.complete()))
      .subscribe({
        next: (cedula) => {
          this.cedula.set(cedula);
          this.estado.set(cedula.cargos.length > 0 ? 'pronto' : 'vazio');
        },
        error: (erro) => {
          this.mensagemErro.set(mensagemDeErro(erro));
          this.estado.set('erro');
        },
      });
  }

  podeVotar(cargo: CedulaCargo): boolean {
    return (
      this.cedula()?.situacao === 'ABERTA' && !cargo.jaVotou && this.votoEmAndamento() === null
    );
  }

  selecionar(cargoId: string, candidaturaId: string): void {
    this.selecoes.update((selecoes) => ({ ...selecoes, [cargoId]: candidaturaId }));
  }

  async registrarVoto(cargo: CedulaCargo): Promise<void> {
    const candidaturaId = this.selecoes()[cargo.cargoId];
    const candidatura = cargo.candidaturas.find((item) => item.candidaturaId === candidaturaId);
    if (!candidaturaId || !candidatura || !this.podeVotar(cargo)) {
      return;
    }

    this.votoEmAndamento.set(cargo.cargoId);
    const confirmou = await this.aviso.confirmar(
      'Confirmar voto',
      `Confirma seu voto para ${candidatura.candidatoNome} (${candidatura.numeroEleitoral}) no cargo ${cargo.cargoNome}? Depois de registrado, não será possível alterá-lo.`,
      'Confirmar voto',
    );
    if (!confirmou) {
      this.votoEmAndamento.set(null);
      return;
    }

    this.votacaoService
      .registrarVoto({
        eleicaoId: this.eleicaoId(),
        cargoId: cargo.cargoId,
        candidaturaId,
      })
      .subscribe({
        next: (resposta) => {
          this.votoEmAndamento.set(null);
          if (!resposta.registrado) {
            void this.aviso.erro('A API não confirmou o registro do voto.');
            this.carregar();
            return;
          }

          void this.aviso.sucesso('Voto registrado.');
          this.carregar();
        },
        error: (erro) => {
          this.votoEmAndamento.set(null);
          void this.aviso.erroDaApi(erro);
          this.carregar();
        },
      });
  }
}
