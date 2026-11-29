import { HttpClient } from '../httpClient';
import {
  CreateChargeParams,
  UpdateChargeParams,
  ChargeResponse,
  SimulateSplitParams,
  SimulateSplitResponse
} from '../types';

export class ChargesResource {
  constructor(private http: HttpClient) {}

  /**
   * Cria uma nova cobrança Pix dinâmica com suporte opcional a split e pagador.
   * @param params Dados da cobrança (valor em centavos, descrição, split, etc.)
   */
  async create(params: CreateChargeParams): Promise<ChargeResponse> {
    return this.http.post<ChargeResponse>('/v1/charges', params);
  }

  /**
   * Obtém detalhes de uma cobrança por ID ou TXID.
   * @param idOrTxid UUID da cobrança ou TXID do Pix
   */
  async get(idOrTxid: string): Promise<ChargeResponse> {
    return this.http.get<ChargeResponse>(`/v1/charges/${idOrTxid}`);
  }

  /**
   * Altera uma cobrança ativa (ex: valor ou expiração).
   * @param id ID da cobrança
   * @param params Novos parâmetros
   */
  async update(id: string, params: UpdateChargeParams): Promise<ChargeResponse> {
    return this.http.patch<ChargeResponse>(`/v1/charges/${id}`, params);
  }

  /**
   * Lista cobranças geradas com filtros opcionais.
   * @param params Filtros de status, paginação, etc.
   */
  async list(params?: { limit?: number; status?: string }): Promise<ChargeResponse[]> {
    return this.http.get<ChargeResponse[]>('/v1/charges', params);
  }

  /**
   * Simula a divisão e taxas de um split de pagamento antes de gerar a cobrança.
   * @param params Valor total em centavos e array de regras de split
   */
  async simulateSplit(params: SimulateSplitParams): Promise<SimulateSplitResponse> {
    return this.http.post<SimulateSplitResponse>('/v1/charges/simulate-split', params);
  }

  /**
   * Valida se uma chave ou documento pertence a um recebedor elegível para split.
   * @param identifier CPF, CNPJ ou ID do recebedor
   */
  async checkSplitRecipient(identifier: string): Promise<{ recipient_id: string; eligible: boolean; name?: string }> {
    return this.http.get<{ recipient_id: string; eligible: boolean; name?: string }>(`/v1/charges/split-recipients/${identifier}`);
  }

  /**
   * [Ambiente de Testes / Sandbox] Simula a liquidação imediata de um Pix.
   * @param id ID da cobrança gerada em sandbox
   */
  async simulatePayment(id: string): Promise<{ success: boolean; message: string; charge: ChargeResponse }> {
    return this.http.post<{ success: boolean; message: string; charge: ChargeResponse }>(`/sandbox/charges/${id}/pay`);
  }

  /**
   * Obtém o comprovante de operação Pix detalhado com autenticação bancária.
   * @param id ID ou TXID da cobrança
   */
  async getReceipt(id: string): Promise<any> {
    return this.http.get<any>(`/v1/charges/${id}/receipt`);
  }
}
