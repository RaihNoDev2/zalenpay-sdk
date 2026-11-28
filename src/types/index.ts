export interface ZalenPayConfig {
  apiKey: string;
  baseUrl?: string;
  timeout?: number;
}

export interface SplitRule {
  recipient_user_id: string;
  percent?: number;
  amount_cents?: number;
}

export interface PayerInfo {
  name?: string;
  document?: string;
}

export interface CreateChargeParams {
  amount_cents: number;
  description?: string;
  reference?: string;
  expires_in_seconds?: number;
  payer?: PayerInfo;
  splits?: SplitRule[];
}

export interface ChargeResponse {
  id: string;
  txid: string;
  status: 'pending' | 'paid' | 'expired' | 'failed';
  amount_cents: number;
  amount_formatted: string;
  fee_cents: number;
  net_amount_cents: number;
  pix: {
    copy_and_paste: string;
    qrcode_base64: string | null;
  };
  reference: string;
  expires_at: string;
  paid_at?: string | null;
  created_at?: string;
}

export interface UpdateChargeParams {
  description?: string;
  expires_in_seconds?: number;
}

export interface SimulateSplitParams {
  amount_cents: number;
  recipients: Array<{
    recipient_id: string;
    percent?: number;
    amount_cents?: number;
  }>;
}

export interface SimulateSplitResponse {
  gross_amount_cents: number;
  zalen_fee_cents: number;
  net_amount_cents: number;
  splits: Array<{
    recipient_id: string;
    recipient_name: string;
    recipient_email: string;
    percent?: number;
    amount_cents: number;
    amount_formatted: string;
  }>;
  merchant_remaining_cents: number;
  merchant_remaining_formatted: string;
}

export interface RequestPayoutParams {
  amount_cents: number;
  pix_key: string;
  pix_key_type: 'cpf' | 'cnpj' | 'email' | 'telefone' | 'aleatoria' | 'phone' | 'random';
  pin?: string;
}

export interface PayoutResponse {
  id: string;
  amount_cents: number;
  status: string;
  pix_key: string;
  pix_key_type: string;
}

export interface BalanceResponse {
  available_balance_cents: number;
  available_balance_formatted: string;
  frozen_balance_cents: number;
  frozen_balance_formatted: string;
  total_balance_cents: number;
  total_balance_formatted: string;
}

export interface WebhookEvent<T = any> {
  event: string;
  data: T;
  timestamp: string;
  signature?: string;
}
