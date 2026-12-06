import { Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { IonButton, IonContent, IonInput, IonSpinner, NavController } from '@ionic/angular';

import { AvisoService } from '../../core/services/aviso.service';
import { PartidoService } from '../../core/services/partido.service';
import { mensagemDeErro } from '../../core/utils/mensagem-erro';
import { CabecalhoComponent } from '../../shared/components/cabecalho/cabecalho.component';
import { Estado, EstadoTelaComponent } from '../../shared/components/estado-tela/estado-tela.component';

/**
 * Formulário de partido.
 * - /partidos/novo → cadastra (POST)
 * - /partidos/:id  → altera (PATCH)
 */
@Component({
  selector: 'app-partido-form',
  templateUrl: './partido-form.page.html',
  imports: [
    ReactiveFormsModule,
    CabecalhoComponent,
    EstadoTelaComponent,
    IonContent,
    IonInput,
    IonButton,
    IonSpinner,
  ],
})
export class PartidoFormPage implements OnInit {
  private readonly partidoService = inject(PartidoService);
  private readonly aviso = inject(AvisoService);
  private readonly navegacao = inject(NavController);

  /** Parâmetro :id da rota (vem pelo withComponentInputBinding). */
  readonly id = input<string>();
  readonly editando = computed(() => !!this.id());

  readonly formulario = inject(FormBuilder).nonNullable.group({
    nome: ['', [Validators.required, Validators.maxLength(100)]],
    sigla: ['', [Validators.required, Validators.maxLength(15)]],
  });

  readonly estado = signal<Estado>('pronto');
  readonly mensagemErro = signal('');
  readonly salvando = signal(false);

  ngOnInit(): void {
    if (this.editando()) {
      this.carregarPartido();
    }
  }

  /** A API não tem GET /partidos/{id}, então buscamos na lista. */
  carregarPartido(): void {
    this.estado.set('carregando');
    this.partidoService.listar().subscribe({
      next: (partidos) => {
        const partido = partidos.find((p) => p.id === this.id());
        if (!partido) {
          this.estado.set('vazio');
          return;
        }
        this.formulario.setValue({ nome: partido.nome, sigla: partido.sigla });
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
      ? this.partidoService.alterar(this.id()!, dados)
      : this.partidoService.cadastrar(dados);

    this.salvando.set(true);
    requisicao.subscribe({
      next: () => {
        this.salvando.set(false);
        void this.aviso.sucesso(this.editando() ? 'Partido alterado.' : 'Partido cadastrado.');
        void this.navegacao.navigateBack('/partidos');
      },
      error: (erro) => {
        // Ex.: 409 "Já existe um partido cadastrado com essa sigla."
        this.salvando.set(false);
        void this.aviso.erroDaApi(erro);
      },
    });
  }
}
