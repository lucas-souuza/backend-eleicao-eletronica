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
import { mensagemDeErro } from '../../core/utils/mensagem-erro';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrl: './login.page.scss',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    IonContent,
    IonInput,
    IonInputPasswordToggle,
    IonButton,
    IonIcon,
    IonSpinner,
    IonText,
  ],
})
export class LoginPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly formulario = inject(FormBuilder).nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    senha: ['', [Validators.required, Validators.minLength(8)]],
  });

  readonly enviando = signal(false);
  readonly erro = signal<string | null>(null);

  async entrar(): Promise<void> {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    this.enviando.set(true);
    this.erro.set(null);

    try {
      await this.auth.entrar(this.formulario.getRawValue());
      this.formulario.reset();
      await this.router.navigateByUrl('/inicio', { replaceUrl: true });
    } catch (erro) {
      // 401 → "E-mail ou senha inválidos."; status 0 → API fora do ar
      this.erro.set(mensagemDeErro(erro));
    } finally {
      this.enviando.set(false);
    }
  }
}
