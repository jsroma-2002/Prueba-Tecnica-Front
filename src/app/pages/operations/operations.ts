import { Component, effect, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { OperationService } from '../../services/operation';

@Component({
  selector: 'app-operations',
  imports: [ReactiveFormsModule],
  templateUrl: './operations.html',
  styleUrl: './operations.css',
})
export class Operations {
  readonly currencies = ['USD', 'PEN', 'EUR'];

  form: FormGroup;
  newAmmount = signal<number>(0);
  errorMessage = signal<string | null>(null);

  private operationService = inject(OperationService);

  operations = this.operationService.operations;

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({
      monedaOrigen: ['', Validators.required],
      monedaDestino: ['', Validators.required],
      montoOrigen: [null, [Validators.required, Validators.min(0.01)]],
      tipoCambio: [null, [Validators.required, Validators.min(0.01)]],
    });

    this.form.valueChanges.subscribe((v) =>
      this.newAmmount.set((v.montoOrigen ?? 0) * (v.tipoCambio ?? 0)),
    );

    effect(() => {
      this.operationService.getAll().subscribe({
        error: (err: HttpErrorResponse) => this.errorMessage.set(this.parseError(err)),
      });
    });
  }

  onSubmit(): void {
    if (this.form.valid) {
      this.operationService.create(this.form.value).subscribe({
        next: () => {
          this.errorMessage.set(null);
          this.form.reset();
        },
        error: (err: HttpErrorResponse) => this.errorMessage.set(this.parseError(err)),
      });
    } else {
      this.form.markAllAsTouched();
    }
  }

  disableOperation(id: number): void {
    this.operationService.updateStatus(id, 'ANULADA').subscribe({
      next: () => this.errorMessage.set(null),
      error: (err: HttpErrorResponse) => this.errorMessage.set(this.parseError(err)),
    });
  }

  dismissError(): void {
    this.errorMessage.set(null);
  }

  private parseError(err: HttpErrorResponse): string {
    if (err.status === 0) {
      return 'No se pudo conectar con el servidor. Verifique su conexión.';
    }
    const serverMsg = err.error?.message ?? err.error?.error;
    if (serverMsg) return serverMsg;
    const statusMessages: Record<number, string> = {
      400: 'La solicitud contiene datos inválidos.',
      401: 'No autorizado. Inicie sesión nuevamente.',
      403: 'No tiene permisos para realizar esta acción.',
      404: 'El recurso solicitado no fue encontrado.',
      409: 'Conflicto: el recurso ya existe o está en un estado inválido.',
      500: 'Error interno del servidor. Intente más tarde.',
    };
    return statusMessages[err.status] ?? `Error inesperado (${err.status}).`;
  }
}
