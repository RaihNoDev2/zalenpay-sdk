# <div align="center">ZalenPay — SDK Oficial para Node.js & TypeScript</div>

<div align="center">

[![npm version](https://img.shields.io/npm/v/zalenpay.svg?style=flat-square&color=0070f3)](https://www.npmjs.com/package/zalenpay)
[![npm downloads](https://img.shields.io/npm/dm/zalenpay.svg?style=flat-square&color=28a745)](https://www.npmjs.com/package/zalenpay)
[![TypeScript](https://img.shields.io/badge/TypeScript-Ready-blue.svg?style=flat-square)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](https://opensource.org/licenses/MIT)

**API e SDK de pagamentos Pix de alta performance, checkout integrado e entrega automatica de produtos digitais para SaaS, plataformas e marketplaces.**

[Documentacao](https://zalenpay.com) • [Painel de Controle](https://zalenpay.com/dashboard) • [Suporte](https://discord.gg/zalenpay)

</div>

---

## Recursos e Diferenciais

- **Checkout com Entrega Automatica:** Venda produtos fisicos ou digitais e entregue acessos/arquivos assim que o Pix for pago.
- **Paginacao Completa:** Listagem de produtos, pedidos, cobrancas e extrato financeiro com metadados de paginacao.
- **Confirmacao Instantanea:** Liquidacao e Webhook disparados em milissegundos.
- **Validacao de Chave Pix (DICT):** Verifique se chaves (CPF, CNPJ, E-mail, Telefone, EVP) sao validas antes de transferir.
- **Split de Pagamentos Nativo:** Divida valores entre multiplos recebedores automaticamente.
- **Comprovante Bancario:** Recibo Pix com autenticacao bancaria e versao HTML imprimivel.
- **TypeScript First:** Tipagem rigorosa com auto-complete total em VSCode e IDEs modernas.

---

## Instalacao

```bash
npm install zalenpay
```

---

## Inicializacao

```typescript
import { ZalenPay } from "zalenpay";

const zp = new ZalenPay({
  apiKey: "zp_sec_live_suaChaveSecretaAqui"
});
```

---

## Guia de Uso

### 1. Criando um Produto para Venda no Checkout

Cadastre um produto com regra de entrega automatica (link de acesso, chave de ativacao ou instrucoes):

```typescript
const product = await zp.products.create({
  title: "Acesso Vitalicio VIP",
  description: "Acesso a area de membros exclusiva com suporte prioritario.",
  price_cents: 9700, // R$ 97,00
  delivery_type: "instant_content",
  delivery_content: "https://comunidade.vip/convite?token=abc123xyz"
});

console.log("Produto criado:", product.id);
console.log("Link de Checkout:", `https://api-zalenpay.acq.lat/api/v1/checkout/p/${product.id}`);
```

---

### 2. Listando Produtos com Paginacao

```typescript
const response = await zp.products.list({ page: 1, limit: 10 });

console.log("Produtos:", response.data);
console.log("Total de paginas:", response.pagination.total_pages);
console.log("Tem proxima pagina?:", response.pagination.has_next_page);
```

---

### 3. Gerando Pagamento no Checkout e Entregando o Produto

```typescript
// 1. Gera o pedido e Pix para o cliente
const order = await zp.checkout.pay({
  product_id: "prod_1234567890",
  customer_name: "Guilherme Santos",
  customer_email: "guilherme@email.com",
  customer_cpf: "12345678909"
});

console.log("Pix Copia e Cola:", order.data.pix.copy_paste);
console.log("Link do QR Code:", order.data.pix.qr_code_url);

// 2. Consulta se foi pago e entrega o produto
const status = await zp.checkout.getOrderStatus(order.data.order_id);

if (status.data.delivered) {
  console.log("Produto entregue!", status.data.delivery.content);
}
```

---

### 4. Validacao de Chave Pix (DICT / SPI Bacen)

```typescript
const lookup = await zp.pix.validateKey({
  pix_key: "financeiro@minhaempresa.com"
});

console.log("Valida:", lookup.valid);
console.log("Tipo:", lookup.type); // "email", "cpf", "cnpj", "phone", "evp"
```

---

### 5. Extrato Financeiro Unificado e Metricas

```typescript
const statement = await zp.statement.get({ limit: 50 });
const metrics = await zp.statement.getMetrics();

console.log("Taxa de conversao:", metrics.kpis.conversion_rate_percentage + "%");
console.log("Faturamento hoje:", metrics.today.volume_formatted);
```

---

## Resumo dos Metodos

| Recurso | Metodo | Descricao |
| :--- | :--- | :--- |
| `zp.products` | `.create(params)` | Cadastra produto para venda com entrega |
| `zp.products` | `.list(filter)` | Lista produtos com paginacao |
| `zp.products` | `.get(id)` | Obtem detalhes do produto |
| `zp.products` | `.update(id, params)` | Atualiza preco, estoque ou conteudo |
| `zp.products` | `.delete(id)` | Remove um produto |
| `zp.checkout` | `.pay(params)` | Gera Pix e pedido no Checkout |
| `zp.checkout` | `.getOrderStatus(id)` | Consulta status e entrega do produto |
| `zp.charges` | `.create(params)` | Cria cobranca Pix direta |
| `zp.charges` | `.getReceipt(id)` | Obtem comprovante Pix com autenticacao |
| `zp.pix` | `.validateKey(params)` | Valida formato e tipo de chave Pix |
| `zp.statement` | `.get(filter)` | Extrato unificado paginado |
| `zp.statement` | `.getMetrics()` | Resumo de KPIs e conversao |
| `zp.payouts` | `.create(params)` | Envia saque Pix via PIN |
| `zp.balance` | `.get()` | Consulta saldos da conta |
| `zp.webhooks` | `.constructEvent(...)` | Valida HMAC-SHA256 e decodifica |

---

## Suporte

- **Site:** [zalenpay.com](https://zalenpay.com)
- **Discord:** [discord.gg/zalenpay](https://discord.gg/zalenpay)
- **E-mail:** [suporte@zalenpay.com](mailto:suporte@zalenpay.com)

---

<div align="center">
Desenvolvido pela equipe <b>ZalenPay</b>.
</div>
