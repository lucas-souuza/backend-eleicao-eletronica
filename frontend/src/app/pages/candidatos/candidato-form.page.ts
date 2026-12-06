import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { IonButton, IonContent, IonInput, IonSpinner, NavController } from '@ionic/angular';

import { AvisoService } from '../../core/services/aviso.service';
import { CadastrosService } from '../../core/services/cadastros.service';
import { CabecalhoComponent } from '../../shared/components/cabecalho/cabecalho.component';

@Component({
  selector: 'app-candidato-form',
  templateUrl: './candidato-form.page.html',
  styles: `
    .formulario { display: flex; flex-direction: column; gap: 20px; padding-top: 12px; }
  `,
  imports: [ReactiveFormsModule, CabecalhoComponent, IonContent, IonInput, IonButton, IonSpinner],
})
export class CandidatoFormPage {
  private readonly cadastros = inject(CadastrosService);
  private readonly aviso = inject(AvisoService);
  private readonly navegacao = inject(NavController);
  readonly salvando = signal(false);

  readonly formulario = inject(FormBuilder).nonNullable.group({
    nome: ['', [Validators.required, Validators.maxLength(150)]],
    cpf: ['', [Validators.required, Validators.pattern(/^\d{11}$/)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(150)]],
    senha: ['', [Validators.required, Validators.minLength(8)]],
    telefone: ['', Validators.maxLength(20)],
  });

  salvar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }
    const valor = this.formulario.getRawValue();
    const dados = { ...valor, telefone: valor.telefone || undefined };
    this.salvando.set(true);
    this.cadastros.cadastrarCandidato(dados).subscribe({
      next: () => {
        this.salvando.set(false);
        void this.aviso.sucesso('Candidato cadastrado. Agora associe-o a uma candidatura.');
        void this.navegacao.navigateBack('/candidatos');
      },
      error: (erro) => {
        this.salvando.set(false);
        void this.aviso.erroDaApi(erro);
      },
    });
  }
}
