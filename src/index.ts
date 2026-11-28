import { HttpClient } from './httpClient';
import { ChargesResource } from './resources/charges';
import { PayoutsResource } from './resources/payouts';
import { BalanceResource } from './resources/balance';
import { WebhooksHelper } from './resources/webhooks';
import { ZalenPayConfig } from './types';

export class ZalenPay {
  public charges: ChargesResource;
  public payouts: PayoutsResource;
  public balance: BalanceResource;
  public webhooks: WebhooksHelper;

  private http: HttpClient;

  /**
   * Instancia o cliente da ZalenPay.
   * 
   * @example
   * ```ts
   * import { ZalenPay } from 'zalenpay';
   * 
   * const zp = new ZalenPay({
   *   apiKey: 'zp_sec_live_abcdef123456789'
   * });
   * 
   * const charge = await zp.charges.create({
   *   amount_cents: 1500, // R$ 15,00
   *   description: 'Pedido #1234'
   * });
   * console.log(charge.pix_copy_paste);
   * ```
   */
  constructor(config: ZalenPayConfig) {
    if (!config || !config.apiKey) {
      throw new Error('É obrigatório informar a chave de API (apiKey) ao instanciar ZalenPay.');
    }

    this.http = new HttpClient(config);
    this.charges = new ChargesResource(this.http);
    this.payouts = new PayoutsResource(this.http);
    this.balance = new BalanceResource(this.http);
    this.webhooks = new WebhooksHelper();
  }
}

// Exportações nomeadas de recursos e tipos úteis
export * from './types';
export { ZalenPayError } from './httpClient';
export default ZalenPay;
