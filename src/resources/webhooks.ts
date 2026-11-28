import * as crypto from 'crypto';
import { WebhookEvent } from '../types';

export class WebhooksHelper {
  /**
   * Valida a assinatura de um webhook recebido da ZalenPay e decodifica o payload tipado.
   * 
   * @param payload Corpo bruto da requisição HTTP (string ou Buffer)
   * @param signature Assinatura enviada no header `x-zalenpay-signature`
   * @param secret Chave secreta de webhook (obtida no painel)
   * @returns Evento ZalenPay verificado e tipado
   * @throws Error se a assinatura for inválida ou não coincidir
   */
  constructEvent<T = any>(
    payload: string | Buffer,
    signature: string,
    secret: string
  ): WebhookEvent<T> {
    if (!signature) {
      throw new Error('Assinatura do webhook ausente (header x-zalenpay-signature).');
    }

    const payloadString = typeof payload === 'string' ? payload : payload.toString('utf-8');
    const computedSignature = crypto
      .createHmac('sha256', secret)
      .update(payloadString)
      .digest('hex');

    const signatureBuffer = Buffer.from(signature, 'hex');
    const computedBuffer = Buffer.from(computedSignature, 'hex');

    if (
      signatureBuffer.length !== computedBuffer.length ||
      !crypto.timingSafeEqual(signatureBuffer, computedBuffer)
    ) {
      throw new Error('Assinatura de webhook inválida. A requisição pode ter sido adulterada.');
    }

    return JSON.parse(payloadString) as WebhookEvent<T>;
  }
}
