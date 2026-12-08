import {
  Component,
  inject,
  signal,
} from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import {
  IonButton,
  IonContent,
  IonInput,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonText,
  NavController,
} from '@ionic/angular';

import { AvisoService } from '../../core/services/aviso.service';
import { EleicaoService } from '../../core/services/eleicao.service';
import { CabecalhoComponent } from '../../shared/components/cabecalho/cabecalho.component';

const horariosEmOrdem: ValidatorFn = (
  grupo: AbstractControl,
): ValidationErrors | null => {
  const abertura = grupo.get('horarioAbertura')?.value as string | undefined;
  const encerramento = grupo.get('horarioEncerramento')?.value as string | undefined;

  if (!abertura || !encerramento) {
    return null;
  }

  return abertura < encerramento ? null : { horarioInvalido: true };
};

@Component({
  selector: 'app-eleicao-form',
  templateUrl: './eleicao-form.page.html',
  styles: `
    .formulario { display: flex; flex-direction: column; gap: 20px; padding-top: 12px; }
    .ajuda { margin: 0; color: var(--ion-color-medium); }
    .erro { margin: 0; text-align: center; }
  `,
  imports: [
    ReactiveFormsModule,
    CabecalhoComponent,
    IonContent,
    IonInput,
    IonSelect,
    IonSelectOption,
    IonButton,
    IonSpinner,
    IonText,
  ],
})
export class EleicaoFormPage {
  private readonly eleicaoService = inject(EleicaoService);
  private readonly aviso = inject(AvisoService);
  private readonly navegacao = inject(NavController);

  readonly salvando = signal(false);

  readonly formulario = inject(FormBuilder).nonNullable.group(
    {
      dataEleicao: ['', Validators.required],
      turno: [1, [Validators.required, Validators.min(1), Validators.max(2)]],
      horarioAbertura: ['', Validators.required],
      horarioEncerramento: ['', Validators.required],
    },
    { validators: horariosEmOrdem },
  );

  salvar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    this.salvando.set(true);
    this.eleicaoService.cadastrar(this.formulario.getRawValue()).subscribe({
      next: () => {
        this.salvando.set(false);
        void this.aviso.sucesso('Eleição cadastrada como agendada.');
        void this.navegacao.navigateBack('/inicio');
      },
      error: (erro) => {
        this.salvando.set(false);
        void this.aviso.erroDaApi(erro);
      },
    });
  }
}
