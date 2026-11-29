# <div align="center">ZalenPay — SDK Oficial para Node.js & TypeScript</div>

<div align="center">

[![npm version](https://img.shields.io/npm/v/zalenpay.svg?style=flat-square&color=0070f3)](https://www.npmjs.com/package/zalenpay)
[![npm downloads](https://img.shields.io/npm/dm/zalenpay.svg?style=flat-square&color=28a745)](https://www.npmjs.com/package/zalenpay)
[![TypeScript](https://img.shields.io/badge/TypeScript-Ready-blue.svg?style=flat-square)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](https://opensource.org/licenses/MIT)

**API e SDK de pagamentos Pix de alta performance, baixa latencia e conciliacao instantanea para fintechs, plataformas, marketplaces e SaaS.**

[Documentacao](https://zalenpay.com) • [Painel de Controle](https://zalenpay.com/dashboard) • [Suporte](https://discord.gg/zalenpay)

</div>

---

## Recursos e Diferenciais

- **Confirmacao Instantanea:** Liquidacao e Webhook disparados em milissegundos.
- **Validacao de Chave Pix (DICT):** Verifique se chaves (CPF, CNPJ, E-mail, Telefone, EVP) sao validas antes de transferir.
- **Split de Pagamentos Nativo:** Divida valores entre multiplos recebedores automaticamente no momento do Pix.
- **Subcontas e Recebedores:** Cadastre afiliados e parceiros via API para repasses organizados.
- **Extrato e Metricas:** Acesso programmatico a demonstrativos financeiros e KPIs de conversao.
- **Comprovante Bancario:** Recibo Pix com autenticacao bancaria e versao HTML pronta para impressao.
- **Zero Dependencias Pesadas:** Desenvolvido com cliente HTTP/HTTPS nativo, ultraleve e seguro.
- **TypeScript First:** Tipagem rigorosa com auto-complete total em VSCode e IDEs modernas.
- **Suporte Hibrido:** Compativel com **CommonJS** (`require`), **ES Modules** (`import`) e ambientes serverless.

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

### 1. Criando uma Cobranca Pix Dinamica

```typescript
const charge = await zp.charges.create({
  amount_cents: 2500, // R$ 25,00
  description: "Pedido #9842 - Loja Virtual",
  expires_in_seconds: 3600,
  payer: {
    name: "Joao da Silva",
    document: "12345678909",
    email: "joao.silva@email.com"
  }
});

console.log("PIX Copia e Cola:", charge.pix_copy_paste);
console.log("ID da Cobranca:", charge.id);
```

---

### 2. Validacao de Chave Pix (DICT / SPI Bacen)

Verifique a integridade e formato de uma chave Pix antes de pagar ou salvar:

```typescript
const lookup = await zp.pix.validateKey({
  pix_key: "financeiro@minhaempresa.com"
});

console.log("Valida:", lookup.valid);
console.log("Tipo detectado:", lookup.type); // "email", "cpf", "cnpj", "phone", "evp"
console.log("Chave mascarada:", lookup.details.masked);
```

---

### 3. Consultando Comprovante Pix Oficial

```typescript
const receipt = await zp.charges.getReceipt("ID_OU_TXID_DA_COBRANCA");

console.log("ID do Comprovante:", receipt.receipt_id);
console.log("Autenticacao Bancaria:", receipt.transaction.end_to_end_id);
console.log("Texto compartilhavel:", receipt.shareable_text);
```

*(URL para cliente imprimir comprovante em HTML: `https://api-zalenpay.acq.lat/api/v1/charges/{id}/receipt/html`)*

---

### 4. Gerenciando Recebedores de Split (Subcontas / Marketplace)

```typescript
// Cadastra um vendedor/afiliado
const recipient = await zp.recipients.create({
  name: "Carlos Afiliado",
  document: "12345678909",
  email: "carlos@afiliado.com",
  pix_key: "carlos@afiliado.com",
  pix_key_type: "email",
  split_percent: 80
});

console.log("Recebedor criado:", recipient.id);

// Consulta saldo acumulado do recebedor
const balance = await zp.recipients.getBalance(recipient.id);
console.log("Saldo disponivel do parceiro:", balance.available_formatted);
```

---

### 5. Extrato Financeiro Unificado e Metricas

```typescript
// Extrato consolidado de entradas e saidas
const statement = await zp.statement.get({ limit: 20 });
console.log("Entradas:", statement.entries);
console.log("Total recebido:", statement.summary.total_received_formatted);

// KPIs de faturamento e conversao
const metrics = await zp.statement.getMetrics();
console.log("Taxa de conversao Pix:", metrics.kpis.conversion_rate_percentage + "%");
console.log("Ticket medio:", metrics.kpis.average_ticket_formatted);
console.log("Faturamento hoje:", metrics.today.volume_formatted);
```

---

### 6. Cobranca com Split de Pagamentos

```typescript
const charge = await zp.charges.create({
  amount_cents: 10000, // R$ 100,00
  description: "Curso Online - Venda com Afiliado",
  splits: [
    { recipient_id: "rec_produtor_01", percentage: 70, fee_payer: false },
    { recipient_id: "rec_afiliado_02", percentage: 30, fee_payer: true }
  ]
});
```

---

### 7. Saque Pix (Payout) com PIN de Seguranca

```typescript
const payout = await zp.payouts.create({
  amount_cents: 5000, // R$ 50,00
  pix_key: "financeiro@minhaempresa.com",
  pix_key_type: "email",
  pin: "123456",
  description: "Retirada semanal"
});
```

---

### 8. Webhooks com Verificacao HMAC-SHA256

```typescript
import express from "express";
import { ZalenPay } from "zalenpay";

const app = express();
const zp = new ZalenPay({ apiKey: process.env.ZALENPAY_API_KEY! });

app.post("/webhooks/zalenpay", express.raw({ type: "application/json" }), (req, res) => {
  const signature = req.headers["x-zalenpay-signature"] as string;
  const webhookSecret = process.env.ZALENPAY_WEBHOOK_SECRET!;

  try {
    const event = zp.webhooks.constructEvent(req.body, signature, webhookSecret);
    if (event.event === "charge.paid") {
      console.log(`Pix pago! ID: ${event.data.id}`);
    }
    res.status(200).json({ received: true });
  } catch (err: any) {
    res.status(400).send(`Webhook Error: ${err.message}`);
  }
});
```

---

## Resumo dos Metodos

| Recurso | Metodo | Descricao |
| :--- | :--- | :--- |
| `zp.charges` | `.create(params)` | Cria cobranca Pix com QR Code |
| `zp.charges` | `.get(idOrTxid)` | Consulta status do Pix |
| `zp.charges` | `.getReceipt(id)` | Obtem comprovante Pix com autenticacao |
| `zp.pix` | `.validateKey(params)` | Valida formato e tipo de chave Pix |
| `zp.recipients` | `.create(params)` | Cria recebedor de split / subconta |
| `zp.recipients` | `.list()` | Lista recebedores cadastrados |
| `zp.recipients` | `.getBalance(id)` | Consulta saldo de um recebedor |
| `zp.statement` | `.get(filter)` | Extrato financeiro unificado |
| `zp.statement` | `.getMetrics()` | Resumo de KPIs, conversao e ticket medio |
| `zp.payouts` | `.create(params)` | Envia saque Pix via PIN |
| `zp.balance` | `.get()` | Consulta saldos da conta |
| `zp.webhooks` | `.constructEvent(...)` | Valida HMAC-SHA256 e decodifica o webhook |

---

## Suporte

- **Site:** [zalenpay.com](https://zalenpay.com)
- **Discord:** [discord.gg/zalenpay](https://discord.gg/zalenpay)
- **E-mail:** [suporte@zalenpay.com](mailto:suporte@zalenpay.com)

---

<div align="center">
Desenvolvido pela equipe <b>ZalenPay</b>.
</div>
