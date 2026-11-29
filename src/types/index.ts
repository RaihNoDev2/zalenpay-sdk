export interface ZalenPayConfig {
  apiKey: string;
  baseUrl?: string;
  timeout?: number;
}

export interface PayerInfo {
  name: string;
  document: string;
  email?: string;
}

export interface SplitItem {
  recipient_id?: string;
  recipient_document?: string;
  percentage?: number;
  fixed_amount_cents?: number;
  fee_payer?: boolean;
}

export interface CreateChargeParams {
  amount_cents: number;
  description?: string;
  expires_in_seconds?: number;
  payer?: PayerInfo;
  splits?: SplitItem[];
  metadata?: Record<string, any>;
}

export interface UpdateChargeParams {
  amount_cents?: number;
  expires_in_seconds?: number;
  description?: string;
}

export interface ChargeResponse {
  id: string;
  txid?: string;
  status: 'pending' | 'completed' | 'expired' | 'failed' | 'cancelled';
  amount_cents: number;
  fee_cents: number;
  net_amount_cents: number;
  pix_copy_paste: string;
  qr_code_url?: string;
  description?: string;
  created_at: string;
  expires_at: string;
  paid_at?: string;
  metadata?: Record<string, any>;
  splits?: Array<{
    recipient_id: string;
    amount_cents: number;
    fee_cents: number;
    net_cents: number;
  }>;
}

export interface SimulateSplitParams {
  amount_cents: number;
  splits: SplitItem[];
}

export interface SimulateSplitResponse {
  total_amount_cents: number;
  platform_fee_cents: number;
  net_amount_cents: number;
  recipients: Array<{
    recipient_id: string;
    name?: string;
    amount_cents: number;
    fee_cents: number;
    net_cents: number;
  }>;
}

export interface RequestPayoutParams {
  amount_cents: number;
  pix_key: string;
  pix_key_type: 'cpf' | 'cnpj' | 'email' | 'phone' | 'evp';
  pin: string;
  description?: string;
}

export interface PayoutResponse {
  id: string;
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';
  amount_cents: number;
  fee_cents: number;
  pix_key: string;
  pix_key_type: string;
  created_at: string;
  completed_at?: string;
  error_reason?: string;
}

export interface BalanceResponse {
  currency: string;
  available_cents: number;
  pending_cents: number;
  blocked_cents: number;
  total_cents: number;
}

export interface WebhookEvent<T = any> {
  event: string;
  data: T;
  timestamp: string;
}

export interface ValidatePixKeyParams {
  pix_key: string;
  pix_key_type?: 'cpf' | 'cnpj' | 'email' | 'phone' | 'evp';
}

export interface ValidatePixKeyResponse {
  valid: boolean;
  key: string;
  type: 'cpf' | 'cnpj' | 'email' | 'phone' | 'evp';
  details: {
    masked: string;
    clean: string;
    can_receive_instant_payment: boolean;
    network: string;
  };
}

export interface StatementEntry {
  id: string;
  entry_type: 'pix_credit' | 'payout_debit';
  description: string;
  amount_cents: number;
  amount_formatted: string;
  fee_cents: number;
  net_amount_cents: number;
  net_amount_formatted: string;
  status: string;
  created_at: string;
  settled_at: string;
}

export interface StatementResponse {
  entries: StatementEntry[];
  pagination: {
    page: number;
    limit: number;
    count: number;
  };
  summary: {
    total_received_cents: number;
    total_received_formatted: string;
    total_fees_cents: number;
    total_fees_formatted: string;
    total_net_cents: number;
    total_net_formatted: string;
    total_withdrawn_cents: number;
    total_withdrawn_formatted: string;
  };
}

export interface MetricsSummaryResponse {
  kpis: {
    conversion_rate_percentage: number;
    average_ticket_cents: number;
    average_ticket_formatted: string;
    total_charges_created: number;
    total_charges_paid: number;
    total_charges_pending: number;
    total_charges_expired: number;
    total_volume_cents: number;
    total_volume_formatted: string;
  };
  today: {
    charges_created: number;
    charges_paid: number;
    volume_cents: number;
    volume_formatted: string;
  };
}

export interface CreateRecipientParams {
  name: string;
  document: string;
  email: string;
  pix_key?: string;
  pix_key_type?: 'cpf' | 'cnpj' | 'email' | 'phone' | 'evp';
  split_percent?: number;
}

export interface RecipientResponse {
  id: string;
  name: string;
  document: string;
  email: string;
  split_percent: number;
  status: string;
  balance_cents: number;
  balance_formatted?: string;
  created_at: string;
}

export interface RecipientBalanceResponse {
  id: string;
  name: string;
  status: string;
  available_cents: number;
  available_formatted: string;
  pending_cents: number;
  pending_formatted: string;
}

// -------------------------------------------------------------
// Produtos & Checkout Seguro
// -------------------------------------------------------------

export interface CreateProductParams {
  title: string;
  price_cents: number;
  description?: string;
  category?: 'digital' | 'physical' | 'service';
  image_url?: string;
  stock?: number;
  delivery_type?: 'instant_content' | 'redirect_url' | 'file_download';
  delivery_content?: string;
}

export interface UpdateProductParams {
  title?: string;
  price_cents?: number;
  description?: string;
  stock?: number;
  status?: 'active' | 'inactive';
  delivery_type?: 'instant_content' | 'redirect_url' | 'file_download';
  delivery_content?: string;
  image_url?: string;
}

export interface ProductResponse {
  id: string;
  title: string;
  description: string | null;
  price_cents: number;
  price_formatted: string;
  category: string;
  image_url: string | null;
  stock: number;
  delivery_type: string;
  delivery_content?: string;
  status: string;
  created_at: string;
}

export interface PaginatedProductsResponse {
  success: boolean;
  data: ProductResponse[];
  pagination: {
    page: number;
    limit: number;
    total_items: number;
    total_pages: number;
    has_next_page: boolean;
    has_prev_page: boolean;
  };
}

export interface CheckoutPayParams {
  product_id: string;
  customer_name: string;
  customer_email: string;
  customer_cpf?: string;
  customer_phone?: string;
}

export interface CheckoutPayResponse {
  success: boolean;
  data: {
    order_id: string;
    charge_id: string;
    status: string;
    product: {
      id: string;
      title: string;
      amount_cents: number;
      amount_formatted: string;
    };
    pix: {
      copy_paste: string;
      qr_code_url: string;
      expires_at: string;
      expires_in_seconds: number;
    };
  };
}

export interface OrderStatusResponse {
  success: boolean;
  data: {
    order_id: string;
    status: 'pending' | 'completed' | 'expired';
    delivered: boolean;
    paid_at?: string;
    product: {
      title: string;
      delivery_type: string;
    };
    delivery: {
      type: string;
      content: string;
      delivered_at: string;
    } | null;
  };
}
