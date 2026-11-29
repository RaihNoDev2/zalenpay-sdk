import { HttpClient } from '../httpClient';
import { StatementResponse, MetricsSummaryResponse } from '../types';

export class StatementResource {
  constructor(private http: HttpClient) {}

  /**
   * Obtém o extrato financeiro unificado (Pix recebidos, saques, taxas e splits).
   * @param params Filtros de data e paginação
   */
  async get(params?: { start_date?: string; end_date?: string; page?: number; limit?: number }): Promise<StatementResponse> {
    return this.http.get<StatementResponse>('/v1/statement', params);
  }

  /**
   * Obtém as métricas e KPIs financeiros da conta (Taxa de conversão, Ticket médio, volume total e de hoje).
   */
  async getMetrics(): Promise<MetricsSummaryResponse> {
    return this.http.get<MetricsSummaryResponse>('/v1/metrics/summary');
  }
}
