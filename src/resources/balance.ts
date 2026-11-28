import { HttpClient } from '../httpClient';
import { BalanceResponse } from '../types';

export class BalanceResource {
  constructor(private http: HttpClient) {}

  /**
   * Consulta os saldos da conta: disponível para saque, a liberar (pendente) e bloqueado.
   */
  async get(): Promise<BalanceResponse> {
    return this.http.get<BalanceResponse>('/v1/balance');
  }
}
