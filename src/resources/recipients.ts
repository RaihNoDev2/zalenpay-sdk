import { HttpClient } from '../httpClient';
import { CreateRecipientParams, RecipientResponse, RecipientBalanceResponse } from '../types';

export class RecipientsResource {
  constructor(private http: HttpClient) {}

  /**
   * Cadastra um novo recebedor de split / subconta (afiliado ou parceiro).
   * @param params Dados do recebedor (nome, CPF/CNPJ, email, chave Pix, split_percent)
   */
  async create(params: CreateRecipientParams): Promise<RecipientResponse> {
    return this.http.post<RecipientResponse>('/v1/recipients', params);
  }

  /**
   * Lista todos os recebedores cadastrados na conta.
   */
  async list(): Promise<RecipientResponse[]> {
    return this.http.get<RecipientResponse[]>('/v1/recipients');
  }

  /**
   * Consulta o saldo disponível e pendente de um recebedor de split específico.
   * @param id ID do recebedor (ex: rec_...)
   */
  async getBalance(id: string): Promise<RecipientBalanceResponse> {
    return this.http.get<RecipientBalanceResponse>(`/v1/recipients/${id}/balance`);
  }
}
