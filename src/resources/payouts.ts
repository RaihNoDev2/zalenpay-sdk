import { HttpClient } from '../httpClient';
import { RequestPayoutParams, PayoutResponse } from '../types';

export class PayoutsResource {
  constructor(private http: HttpClient) {}

  /**
   * Solicita um saque/transferência Pix para uma chave Pix externa.
   * Requer o PIN de segurança cadastrado na conta.
   * @param params Dados do saque (valor_cents, pix_key, pix_key_type, pin)
   */
  async create(params: RequestPayoutParams): Promise<PayoutResponse> {
    return this.http.post<PayoutResponse>('/v1/withdrawals', params);
  }

  /**
   * Consulta os dados e status de um saque específico.
   * @param id ID do saque
   */
  async get(id: string): Promise<PayoutResponse> {
    return this.http.get<PayoutResponse>(`/v1/withdrawals/${id}`);
  }

  /**
   * Lista o histórico de saques realizados.
   * @param params Filtros opcionais
   */
  async list(params?: { limit?: number; status?: string }): Promise<PayoutResponse[]> {
    return this.http.get<PayoutResponse[]>('/v1/withdrawals', params);
  }
}
