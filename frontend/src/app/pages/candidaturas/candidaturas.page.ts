import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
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
import { finalize, forkJoin, map, of, switchMap } from 'rxjs';

import { Eleicao } from '../../core/models';
import { CadastrosService } from '../../core/services/cadastros.service';
import { AvisoService } from '../../core/services/aviso.service';
import { mensagemDeErro } from '../../core/utils/mensagem-erro';
import { CabecalhoComponent } from '../../shared/components/cabecalho/cabecalho.component';
import { Estado, EstadoTelaComponent } from '../../shared/components/estado-tela/estado-tela.component';

interface CandidaturaDaLista {
  id: string;
  candidatoNome: string;
  cargoNome: string;
  partidoSigla: string;
  numeroEleitoral: string;
  eleicaoId: string;
  eleicaoDescricao: string;
  situacao: Eleicao['situacao'];
}

@Component({
  selector: 'app-candidaturas',
  templateUrl: './candidaturas.page.html',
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
export class CandidaturasPage implements ViewWillEnter {
  private readonly cadastros = inject(CadastrosService);
  private readonly aviso = inject(AvisoService);
  readonly candidaturas = signal<CandidaturaDaLista[]>([]);
  readonly estado = signal<Estado>('carregando');
  readonly mensagemErro = signal('');

  ionViewWillEnter(): void {
    this.carregar();
  }

  carregar(evento?: RefresherCustomEvent): void {
    if (!evento) this.estado.set('carregando');
    this.cadastros
      .listarEleicoes()
      .pipe(
        switchMap((eleicoes) => {
          if (!eleicoes.length) return of([] as CandidaturaDaLista[]);
          return forkJoin(
            eleicoes.map((eleicao) =>
              this.cadastros.consultarCedula(eleicao.id).pipe(
                map((cedula) =>
                  cedula.cargos.flatMap((cargo) =>
                    cargo.candidaturas.map((candidatura) => ({
                      id: candidatura.candidaturaId,
                      candidatoNome: candidatura.candidatoNome,
                      cargoNome: cargo.cargoNome,
                      partidoSigla: candidatura.partidoSigla,
                      numeroEleitoral: candidatura.numeroEleitoral,
                      eleicaoId: eleicao.id,
                      eleicaoDescricao: `${this.formatarData(eleicao.dataEleicao)} · ${eleicao.turno}º turno`,
                      situacao: eleicao.situacao,
                    })),
                  ),
                ),
              ),
            ),
          ).pipe(map((grupos) => grupos.flat()));
        }),
        finalize(() => evento?.target.complete()),
      )
      .subscribe({
        next: (candidaturas) => {
          this.candidaturas.set(candidaturas);
          this.estado.set(candidaturas.length ? 'pronto' : 'vazio');
        },
        error: (erro) => {
          this.mensagemErro.set(mensagemDeErro(erro));
          this.estado.set('erro');
        },
      });
  }

  async excluir(candidatura: CandidaturaDaLista, item: IonItemSliding): Promise<void> {
    await item.close();
    const confirmou = await this.aviso.confirmar(
      'Excluir candidatura',
      `Deseja remover ${candidatura.candidatoNome} da eleição ${candidatura.eleicaoDescricao}?`,
      'Excluir',
    );
    if (!confirmou) return;
    this.cadastros.excluirCandidatura(candidatura.id).subscribe({
      next: () => {
        void this.aviso.sucesso('Candidatura excluída.');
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
