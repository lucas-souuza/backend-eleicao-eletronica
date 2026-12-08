import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { IonButton, IonContent, IonSelect, IonSelectOption, IonSpinner } from '@ionic/angular';
import { NavController } from '@ionic/angular';
import { forkJoin } from 'rxjs';

import { Eleicao, Eleitor, InscricaoEleitor } from '../../core/models';
import { AvisoService } from '../../core/services/aviso.service';
import { CadastrosService } from '../../core/services/cadastros.service';
import { mensagemDeErro } from '../../core/utils/mensagem-erro';
import { CabecalhoComponent } from '../../shared/components/cabecalho/cabecalho.component';
import { Estado, EstadoTelaComponent } from '../../shared/components/estado-tela/estado-tela.component';

@Component({
  selector: 'app-inscricao-form',
  templateUrl: './inscricao-form.page.html',
  styles: `
    .formulario { display: flex; flex-direction: column; gap: 20px; padding-top: 12px; }
  `,
  imports: [ReactiveFormsModule, CabecalhoComponent, EstadoTelaComponent, IonContent, IonSelect, IonSelectOption, IonButton, IonSpinner],
})
export class InscricaoFormPage implements OnInit {
  private readonly cadastros = inject(CadastrosService);
  private readonly aviso = inject(AvisoService);
  private readonly navegacao = inject(NavController);

  readonly eleitores = signal<Eleitor[]>([]);
  readonly eleicoes = signal<Eleicao[]>([]);
  readonly estado = signal<Estado>('carregando');
  readonly mensagemErro = signal('');
  readonly salvando = signal(false);
  readonly inscricaoCriada = signal<InscricaoEleitor | null>(null);

  readonly formulario = inject(FormBuilder).nonNullable.group({
    eleitorId: ['', Validators.required],
    eleicaoId: ['', Validators.required],
  });

  ngOnInit(): void {
    this.carregarOpcoes();
  }

  carregarOpcoes(): void {
    this.estado.set('carregando');
    forkJoin({
      eleitores: this.cadastros.listarEleitores(),
      eleicoes: this.cadastros.listarEleicoes(),
    }).subscribe({
      next: ({ eleitores, eleicoes }) => {
        this.eleitores.set(eleitores);
        this.eleicoes.set(eleicoes.filter((eleicao) => eleicao.situacao === 'AGENDADA'));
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
    this.cadastros.inscreverEleitor(this.formulario.getRawValue()).subscribe({
      next: (inscricao) => {
        this.salvando.set(false);
        this.inscricaoCriada.set(inscricao);
        void this.aviso.sucesso('Eleitor inscrito na eleição.');
      },
      error: (erro) => {
        this.salvando.set(false);
        void this.aviso.erroDaApi(erro);
      },
    });
  }

  async excluirInscricao(): Promise<void> {
    const inscricao = this.inscricaoCriada();
    if (!inscricao) return;

    const confirmou = await this.aviso.confirmar(
      'Cancelar inscrição',
      'Deseja remover a inscrição que acabou de ser criada?',
      'Remover',
    );
    if (!confirmou) return;

    this.cadastros.excluirInscricao(inscricao.id).subscribe({
      next: () => {
        void this.aviso.sucesso('Inscrição removida.');
        void this.navegacao.navigateBack('/eleitores');
      },
      error: (erro) => void this.aviso.erroDaApi(erro),
    });
  }

  voltar(): void {
    void this.navegacao.navigateBack('/eleitores');
  }
}
