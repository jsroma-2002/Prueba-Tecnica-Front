export interface Operation {
  id: number;

  monedaOrigen: string;
  monedaDestino: string;

  montoOrigen: number;
  tipoCambio: number;

  montoDestino: number;

  fechaOperacion: string; // ISO date (YYYY-MM-DD)
  estado: string;

  createdAt: string; // ISO timestamp
}
