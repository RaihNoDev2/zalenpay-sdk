import { HttpClient } from '../httpClient';
import {
  CreateProductParams,
  UpdateProductParams,
  ProductResponse,
  PaginatedProductsResponse,
  CheckoutPayParams,
  CheckoutPayResponse,
  OrderStatusResponse
} from '../types';

export class ProductsResource {
  constructor(private http: HttpClient) {}

  /**
   * Cria um produto para venda com entrega automática no Checkout.
   * @param params Dados do produto (title, price_cents, delivery_type, delivery_content, etc.)
   */
  async create(params: CreateProductParams): Promise<ProductResponse> {
    return this.http.post<ProductResponse>('/v1/products', params);
  }

  /**
   * Lista os produtos do lojista com suporte a paginação e busca.
   * @param params Filtros de página, limite e status
   */
  async list(params?: { page?: number; limit?: number; status?: string; search?: string }): Promise<PaginatedProductsResponse> {
    return this.http.get<PaginatedProductsResponse>('/v1/products', params);
  }

  /**
   * Consulta os dados de um produto específico por ID.
   * @param id ID do produto (ex: prod_...)
   */
  async get(id: string): Promise<ProductResponse> {
    return this.http.get<ProductResponse>(`/v1/products/${id}`);
  }

  /**
   * Atualiza dados de um produto (preço, estoque, conteúdo de entrega).
   * @param id ID do produto
   * @param params Campos para atualizar
   */
  async update(id: string, params: UpdateProductParams): Promise<ProductResponse> {
    return this.http.patch<ProductResponse>(`/v1/products/${id}`, params);
  }

  /**
   * Remove um produto.
   * @param id ID do produto
   */
  async delete(id: string): Promise<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(`/v1/products/${id}`);
  }
}

export class CheckoutResource {
  constructor(private http: HttpClient) {}

  /**
   * Gera uma cobrança Pix no Checkout para um cliente final.
   * @param params Dados da compra (product_id, customer_name, customer_email, etc.)
   */
  async pay(params: CheckoutPayParams): Promise<CheckoutPayResponse> {
    return this.http.post<CheckoutPayResponse>('/v1/checkout/pay', params);
  }

  /**
   * Consulta o status do pedido no Checkout e obtém a entrega do produto caso pago.
   * @param orderId ID do pedido retornado em .pay()
   */
  async getOrderStatus(orderId: string): Promise<OrderStatusResponse> {
    return this.http.get<OrderStatusResponse>(`/v1/checkout/orders/${orderId}/status`);
  }
}
