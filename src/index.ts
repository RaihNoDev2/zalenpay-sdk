import { HttpClient } from './httpClient';
import { ChargesResource } from './resources/charges';
import { PayoutsResource } from './resources/payouts';
import { BalanceResource } from './resources/balance';
import { WebhooksHelper } from './resources/webhooks';
import { PixResource } from './resources/pix';
import { StatementResource } from './resources/statement';
import { RecipientsResource } from './resources/recipients';
import { ProductsResource, CheckoutResource } from './resources/products';
import { ZalenPayConfig } from './types';

export class ZalenPay {
  public charges: ChargesResource;
  public payouts: PayoutsResource;
  public balance: BalanceResource;
  public webhooks: WebhooksHelper;
  public pix: PixResource;
  public statement: StatementResource;
  public recipients: RecipientsResource;
  public products: ProductsResource;
  public checkout: CheckoutResource;

  private http: HttpClient;

  /**
   * Instancia o cliente da ZalenPay.
   * 
   * @example
   * ```ts
   * import { ZalenPay } from "zalenpay";
   * 
   * const zp = new ZalenPay({
   *   apiKey: "zp_sec_live_abcdef123456789"
   * });
   * 
   * const product = await zp.products.create({
   *   title: "Curso Avançado de TypeScript",
   *   price_cents: 9700, // R$ 97,00
   *   delivery_type: "instant_content",
   *   delivery_content: "https://minhaescola.com/acesso-secreto"
   * });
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
    this.pix = new PixResource(this.http);
    this.statement = new StatementResource(this.http);
    this.recipients = new RecipientsResource(this.http);
    this.products = new ProductsResource(this.http);
    this.checkout = new CheckoutResource(this.http);
  }
}

// Exportações nomeadas de recursos e tipos úteis
export * from './types';
export { ZalenPayError } from './httpClient';
export default ZalenPay;
