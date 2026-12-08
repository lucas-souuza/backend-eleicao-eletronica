import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  IonButton,
  IonContent,
  IonIcon,
  IonInput,
  IonInputPasswordToggle,
  IonSpinner,
  IonText,
} from '@ionic/angular';

import { AuthService } from '../../core/services/auth.service';
import { AvisoService } from '../../core/services/aviso.service';
import { mensagemDeErro } from '../../core/utils/mensagem-erro';

@Component({
  selector: 'app-cadastro',
  templateUrl: './cadastro.page.html',
  styleUrl: './cadastro.page.scss',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    IonContent,
    IonButton,
    IonIcon,
    IonInput,
    IonInputPasswordToggle,
    IonSpinner,
    IonText,
  ],
})
export class CadastroPage {
  private readonly auth = inject(AuthService);
  private readonly aviso = inject(AvisoService);
  private readonly router = inject(Router);

  readonly enviando = signal(false);
  readonly erro = signal<string | null>(null);

  readonly formulario = inject(FormBuilder).nonNullable.group({
    nome: ['', [Validators.required, Validators.maxLength(150)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(150)]],
    senha: ['', [Validators.required, Validators.minLength(8)]],
    cpf: ['', [Validators.required, Validators.pattern(/^\d{11}$/)]],
    titulo: ['', [Validators.required, Validators.pattern(/^\d{12}$/)]],
    telefone: ['', Validators.maxLength(20)],
  });

  cadastrar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    const valor = this.formulario.getRawValue();
    const dados = { ...valor, telefone: valor.telefone.trim() || undefined };
    this.enviando.set(true);
    this.erro.set(null);

    this.auth.cadastrarEleitor(dados).subscribe({
      next: () => {
        this.enviando.set(false);
        void this.aviso.sucesso('Cadastro realizado. Agora entre com seu e-mail e senha.');
        void this.router.navigateByUrl('/login', { replaceUrl: true });
      },
      error: (erro) => {
        this.enviando.set(false);
        this.erro.set(mensagemDeErro(erro));
      },
    });
  }
}
