import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonButton,
  IonContent,
  IonFab,
  IonFabButton,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonRefresher,
  IonRefresherContent,
  RefresherCustomEvent,
  ViewWillEnter,
} from '@ionic/angular';
import { finalize } from 'rxjs';

import { Candidato } from '../../core/models';
import { CadastrosService } from '../../core/services/cadastros.service';
import { mensagemDeErro } from '../../core/utils/mensagem-erro';
import { CabecalhoComponent } from '../../shared/components/cabecalho/cabecalho.component';
import { Estado, EstadoTelaComponent } from '../../shared/components/estado-tela/estado-tela.component';

@Component({
  selector: 'app-candidatos',
  templateUrl: './candidatos.page.html',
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
    IonButton,
    IonIcon,
    IonFab,
    IonFabButton,
  ],
})
export class CandidatosPage implements ViewWillEnter {
  private readonly cadastros = inject(CadastrosService);
  readonly candidatos = signal<Candidato[]>([]);
  readonly estado = signal<Estado>('carregando');
  readonly mensagemErro = signal('');

  ionViewWillEnter(): void {
    this.carregar();
  }

  carregar(evento?: RefresherCustomEvent): void {
    if (!evento) this.estado.set('carregando');
    this.cadastros
      .listarCandidatos()
      .pipe(finalize(() => evento?.target.complete()))
      .subscribe({
        next: (candidatos) => {
          this.candidatos.set(candidatos);
          this.estado.set(candidatos.length ? 'pronto' : 'vazio');
        },
        error: (erro) => {
          this.mensagemErro.set(mensagemDeErro(erro));
          this.estado.set('erro');
        },
      });
  }
}
