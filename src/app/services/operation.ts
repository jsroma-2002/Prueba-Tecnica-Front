import { HttpClient } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { Operation } from '../interfaces/operation';

@Injectable({
  providedIn: 'root',
})
export class OperationService {
  private readonly apiUrl = 'http://localhost:8080/api/fx';

  private readonly _operations = signal<Operation[]>([]);
  readonly operations = this._operations.asReadonly();

  constructor(private http: HttpClient) {}

  getAll(): Observable<Operation[]> {
    return this.http
      .get<Operation[]>(this.apiUrl + '/operaciones')
      .pipe(tap((data) => this._operations.set(data)));
  }

  create(
    operation: Omit<Operation, 'id' | 'montoDestino' | 'fechaOperacion' | 'createdAt' | 'estado'>,
  ): Observable<Operation> {
    return this.http
      .post<Operation>(this.apiUrl + '/operaciones', {
        monedaOrigen: operation.monedaOrigen,
        monedaDestino: operation.monedaDestino,
        montoOrigen: operation.montoOrigen,
        tipoCambio: operation.tipoCambio,
        estado: 'PENDIENTE',
      })
      .pipe(
        tap((created) => {
          this._operations.update((list) => [...list, created]);
        }),
      );
  }

  updateStatus(id: number, status: string): Observable<Operation> {
    return this.http
      .patch<Operation>(`http://localhost:8080/api/${id}/estado`, { estado: status })
      .pipe(
        tap((updated) => {
          this._operations.update((list) => list.map((op) => (op.id === id ? updated : op)));
        }),
      );
  }
}
