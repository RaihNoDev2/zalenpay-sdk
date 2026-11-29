import { HttpClient } from '../httpClient';
import { ValidatePixKeyParams, ValidatePixKeyResponse } from '../types';

export class PixResource {
  constructor(private http: HttpClient) {}

  /**
   * Valida uma chave Pix no padrão do Banco Central (DICT/SPI), identificando seu tipo e formatação.
   * @param params Objeto contendo a chave e opcionalmente o tipo esperado
   */
  async validateKey(params: ValidatePixKeyParams): Promise<ValidatePixKeyResponse> {
    return this.http.post<ValidatePixKeyResponse>('/v1/pix/validate-key', params);
  }
}
