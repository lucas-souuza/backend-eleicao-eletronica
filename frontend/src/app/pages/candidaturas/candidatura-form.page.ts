import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import {
  IonButton,
  IonContent,
  IonSelect,
  IonSelectOption,
  IonInput,
  IonSpinner,
} from '@ionic/angular';
import { NavController } from '@ionic/angular';

import { Candidato, Cargo, Eleicao, Partido } from '../../core/models';
import { AvisoService } from '../../core/services/aviso.service';
import { CadastrosService } from '../../core/services/cadastros.service';
import { mensagemDeErro } from '../../core/utils/mensagem-erro';
import { CabecalhoComponent } from '../../shared/components/cabecalho/cabecalho.component';
import { Estado, EstadoTelaComponent } from '../../shared/components/estado-tela/estado-tela.component';

@Component({
  selector: 'app-candidatura-form',
  templateUrl: './candidatura-form.page.html',
  styles: `
    .formulario { display: flex; flex-direction: column; gap: 20px; padding-top: 12px; }
  `,
  imports: [
    ReactiveFormsModule,
    CabecalhoComponent,
    EstadoTelaComponent,
    IonContent,
    IonSelect,
    IonSelectOption,
    IonInput,
    IonButton,
    IonSpinner,
  ],
})
export class CandidaturaFormPage implements OnInit {
  private readonly cadastros = inject(CadastrosService);
  private readonly aviso = inject(AvisoService);
  private readonly navegacao = inject(NavController);

  readonly candidatos = signal<Candidato[]>([]);
  readonly eleicoes = signal<Eleicao[]>([]);
  readonly cargos = signal<Cargo[]>([]);
  readonly partidos = signal<Partido[]>([]);
  readonly estado = signal<Estado>('carregando');
  readonly mensagemErro = signal('');
  readonly salvando = signal(false);

  readonly formulario = inject(FormBuilder).nonNullable.group({
    candidatoId: ['', Validators.required],
    eleicaoId: ['', Validators.required],
    cargoId: ['', Validators.required],
    partidoId: ['', Validators.required],
    numeroEleitoral: ['', [Validators.required, Validators.pattern(/^\d{1,10}$/)]],
  });

  ngOnInit(): void {
    this.carregarOpcoes();
  }

  carregarOpcoes(): void {
    this.estado.set('carregando');
    forkJoin({
      candidatos: this.cadastros.listarCandidatos(),
      eleicoes: this.cadastros.listarEleicoes(),
      cargos: this.cadastros.listarCargos(),
      partidos: this.cadastros.listarPartidos(),
    }).subscribe({
      next: ({ candidatos, eleicoes, cargos, partidos }) => {
        this.candidatos.set(candidatos);
        this.eleicoes.set(eleicoes.filter((eleicao) => eleicao.situacao === 'AGENDADA'));
        this.cargos.set(cargos);
        this.partidos.set(partidos);
        this.estado.set('pronto');
      },
      error: (erro) => {
        this.mensagemErro.set(mensagemDeErro(erro));
        this.estado.set('erro');
      },
    });
  }

  salvar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }
    this.salvando.set(true);
    this.cadastros.cadastrarCandidatura(this.formulario.getRawValue()).subscribe({
      next: () => {
        this.salvando.set(false);
        void this.aviso.sucesso('Candidatura cadastrada.');
        void this.navegacao.navigateBack('/candidaturas');
      },
      error: (erro) => {
        this.salvando.set(false);
        void this.aviso.erroDaApi(erro);
      },
    });
  }
}
