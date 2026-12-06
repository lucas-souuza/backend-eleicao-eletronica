import { Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { IonButton, IonContent, IonInput, IonSelect, IonSelectOption, IonSpinner, NavController } from '@ionic/angular';

import { AvisoService } from '../../core/services/aviso.service';
import { EleicaoService } from '../../core/services/eleicao.service';
import { mensagemDeErro } from '../../core/utils/mensagem-erro';
import { CabecalhoComponent } from '../../shared/components/cabecalho/cabecalho.component';
import { Estado, EstadoTelaComponent } from '../../shared/components/estado-tela/estado-tela.component';

@Component({
  selector: 'app-eleicao-form',
  templateUrl: './eleicao-form.page.html',
  styles: `
    .formulario {
      display: flex;
      flex-direction: column;
      gap: 20px;
      padding-top: 12px;
    }
  `,
  imports: [
    ReactiveFormsModule,
    CabecalhoComponent,
    EstadoTelaComponent,
    IonContent,
    IonInput,
    IonSelect,
    IonSelectOption,
    IonButton,
    IonSpinner,
  ],
})
export class EleicaoFormPage implements OnInit {
  private readonly eleicaoService = inject(EleicaoService);
  private readonly aviso = inject(AvisoService);
  private readonly navegacao = inject(NavController);

  readonly id = input<string>();
  readonly editando = computed(() => !!this.id());
  readonly estado = signal<Estado>('pronto');
  readonly mensagemErro = signal('');
  readonly salvando = signal(false);

  readonly formulario = inject(FormBuilder).nonNullable.group({
    dataEleicao: ['', Validators.required],
    turno: [1, [Validators.required, Validators.min(1), Validators.max(2)]],
    horarioAbertura: ['08:00', Validators.required],
    horarioEncerramento: ['17:00', Validators.required],
  });

  ngOnInit(): void {
    if (this.editando()) this.carregarEleicao();
  }

  /** A API não tem GET /eleicoes/{id}; aproveita o GET da coleção. */
  carregarEleicao(): void {
    this.estado.set('carregando');
    this.eleicaoService.listar().subscribe({
      next: (eleicoes) => {
        const eleicao = eleicoes.find((item) => item.id === this.id());
        if (!eleicao || eleicao.situacao !== 'AGENDADA') {
          this.estado.set('vazio');
          return;
        }
        this.formulario.setValue({
          dataEleicao: eleicao.dataEleicao.slice(0, 10),
          turno: eleicao.turno,
          horarioAbertura: eleicao.horarioAbertura.slice(0, 5),
          horarioEncerramento: eleicao.horarioEncerramento.slice(0, 5),
        });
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

    const dados = this.formulario.getRawValue();
    const requisicao = this.editando()
      ? this.eleicaoService.alterar(this.id()!, dados)
      : this.eleicaoService.cadastrar(dados);

    this.salvando.set(true);
    requisicao.subscribe({
      next: () => {
        this.salvando.set(false);
        void this.aviso.sucesso(this.editando() ? 'Eleição alterada.' : 'Eleição cadastrada.');
        void this.navegacao.navigateBack('/eleicoes');
      },
      error: (erro) => {
        this.salvando.set(false);
        void this.aviso.erroDaApi(erro);
      },
    });
  }
}
