# <div align="center">ZalenPay — SDK Oficial para Node.js & TypeScript</div>

<div align="center">

[![npm version](https://img.shields.io/npm/v/zalenpay.svg?style=flat-square&color=0070f3)](https://www.npmjs.com/package/zalenpay)
[![npm downloads](https://img.shields.io/npm/dm/zalenpay.svg?style=flat-square&color=28a745)](https://www.npmjs.com/package/zalenpay)
[![TypeScript](https://img.shields.io/badge/TypeScript-Ready-blue.svg?style=flat-square)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](https://opensource.org/licenses/MIT)

**API e SDK de pagamentos Pix de alta performance, baixa latencia e conciliacao instantanea para fintechs, plataformas, marketplaces e SaaS.**

[Documentacao](https://zalenpay.com.br) • [Painel de Controle](https://zalenpay.com.br/dashboard) • [Suporte](https://discord.gg/zalenpay)

</div>

---

## Recursos e Diferenciais

- **Confirmacao Instantanea:** Liquidacao e Webhook disparados em milissegundos.
- **Split de Pagamentos Nativo:** Divida valores entre multiplos recebedores automaticamente no momento do Pix.
- **Saques Pix Automatizados (Payout):** Envie transferencias Pix em lote ou sob demanda protegidas por PIN.
- **Zero Dependencias Pesadas:** Desenvolvido com cliente HTTP/HTTPS nativo, ultraleve e seguro.
- **TypeScript First:** Tipagem rigorosa com auto-complete total em VSCode e IDEs modernas.
- **Suporte Hibrido:** Compativel com **CommonJS** (`require`), **ES Modules** (`import`) e ambientes serverless (Vercel, AWS Lambda, Cloudflare Workers).

---

## Instalacao

```bash
npm install zalenpay
```

Ou utilizando outros gerenciadores:

```bash
yarn add zalenpay
pnpm add zalenpay
bun add zalenpay
```

---

## Inicializacao

Obtenha sua Chave de API no Painel ZalenPay (`zp_sec_live_...` para producao ou chave de testes):

```typescript
import { ZalenPay } from "zalenpay";

const zp = new ZalenPay({
  apiKey: "zp_sec_live_suaChaveSecretaAqui"
});
```

*(No CommonJS: `const { ZalenPay } = require("zalenpay");`)*

---

## Guia de Uso

### 1. Criando uma Cobranca Pix Dinamica

Crie um QR Code Pix com valor em centavos (`amount_cents`), informacoes do pagador e expiracao customizada:

```typescript
import { ZalenPay } from "zalenpay";

const zp = new ZalenPay({
  apiKey: "zp_sec_live_suaChaveSecretaAqui"
});

async function criarPix() {
  const charge = await zp.charges.create({
    amount_cents: 2500, // R$ 25,00
    description: "Pedido #9842 - Loja Virtual",
    expires_in_seconds: 3600, // 1 hora de validade
    payer: {
      name: "Joao da Silva",
      document: "12345678909",
      email: "joao.silva@email.com"
    },
    metadata: {
      order_id: "9842",
      customer_id: "usr_abc123"
    }
  });

  console.log("PIX Copia e Cola:", charge.pix_copy_paste);
  console.log("Link do QR Code:", charge.qr_code_url);
  console.log("ID da Cobranca:", charge.id);
  console.log("Expira em:", charge.expires_at);
}

criarPix();
```

---

### 2. Cobranca com Split de Pagamentos (Marketplace)

Divida o valor da venda entre a sua plataforma e outros recebedores ou afiliados. Voce pode definir quem arca com a taxa de processamento (`fee_payer`):

```typescript
const charge = await zp.charges.create({
  amount_cents: 10000, // R$ 100,00
  description: "Curso Online - Venda com Afiliado",
  splits: [
    {
      recipient_id: "rec_produtor_01",
      percentage: 70, // Recebe 70%
      fee_payer: false
    },
    {
      recipient_id: "rec_afiliado_02",
      percentage: 30, // Recebe 30%
      fee_payer: true // Arca com a taxa do gateway
    }
  ]
});

console.log("Cobranca com split gerada:", charge.id);
```

---

### 3. Simulando a Divisao do Split Antes de Cobrar

Calcule exatamente quanto cada participante recebera e quanto a plataforma contera em taxas antes de gerar a transacao:

```typescript
const simulacao = await zp.charges.simulateSplit({
  amount_cents: 15000, // R$ 150,00
  splits: [
    { recipient_id: "rec_produtor_01", percentage: 80 },
    { recipient_id: "rec_afiliado_02", percentage: 20 }
  ]
});

console.log("Taxa total da ZalenPay:", simulacao.platform_fee_cents);
console.log("Liquido a ser distribuido:", simulacao.net_amount_cents);
console.log("Detalhamento por recebedor:", simulacao.recipients);
```

---

### 4. Consultando o Status da Cobranca

Verifique se um Pix foi pago pelo cliente:

```typescript
const charge = await zp.charges.get("ID_DA_COBRANCA_OU_TXID");

if (charge.status === "completed") {
  console.log("Pagamento confirmado com sucesso!");
  console.log("Data do pagamento:", charge.paid_at);
  console.log("Valor liquido creditado:", charge.net_amount_cents / 100);
} else if (charge.status === "pending") {
  console.log("Aguardando pagamento pelo cliente...");
} else if (charge.status === "expired") {
  console.log("Cobranca expirou sem pagamento.");
}
```

---

### 5. Consultando Saldo da Conta

Visualize o saldo disponivel para saque imediato, saldo em processamento e eventuais bloqueios de seguranca:

```typescript
const balance = await zp.balance.get();

console.log("Saldo Disponivel: R$", (balance.available_cents / 100).toFixed(2));
console.log("Saldo Pendente: R$", (balance.pending_cents / 100).toFixed(2));
console.log("Saldo Bloqueado: R$", (balance.blocked_cents / 100).toFixed(2));
console.log("Saldo Total: R$", (balance.total_cents / 100).toFixed(2));
```

---

### 6. Realizando Saque Pix (Payout / Transferencia)

Envie transferencias Pix para qualquer chave (CPF, CNPJ, E-mail, Telefone ou Chave Aleatoria).  
> **Seguranca:** Requer o PIN numerico de 6 digitos configurado na sua conta ZalenPay.

```typescript
const payout = await zp.payouts.create({
  amount_cents: 5000, // R$ 50,00
  pix_key: "financeiro@minhaempresa.com.br",
  pix_key_type: "email", // "cpf" | "cnpj" | "email" | "phone" | "evp"
  pin: "123456", // PIN de 6 digitos da sua conta
  description: "Retirada de lucros da semana"
});

console.log("Saque registrado com ID:", payout.id);
console.log("Status:", payout.status); // "processing" ou "completed"
```

---

### 7. Recebendo Webhooks de Forma Segura

A ZalenPay assina todas as notificacoes HTTP com HMAC-SHA256 no header `x-zalenpay-signature`.  
O SDK valida essa assinatura em tempo constante (`timingSafeEqual`) contra ataques de timing e adulteracao:

```typescript
import express from "express";
import { ZalenPay } from "zalenpay";

const app = express();
const zp = new ZalenPay({ apiKey: process.env.ZALENPAY_API_KEY! });

// IMPORTANTE: Utilize express.raw() para manter o corpo bruto original
app.post(
  "/webhooks/zalenpay",
  express.raw({ type: "application/json" }),
  (req, res) => {
    const signature = req.headers["x-zalenpay-signature"] as string;
    const webhookSecret = process.env.ZALENPAY_WEBHOOK_SECRET!;

    try {
      const event = zp.webhooks.constructEvent(req.body, signature, webhookSecret);

      switch (event.event) {
        case "charge.paid":
          const charge = event.data;
          console.log(`Pix pago com sucesso! ID: ${charge.id}, Valor: R$ ${charge.amount_cents / 100}`);
          break;

        case "charge.expired":
          console.log(`Pix expirou: ${event.data.id}`);
          break;

        case "payout.completed":
          console.log(`Saque Pix enviado com sucesso! ID: ${event.data.id}`);
          break;

        default:
          console.log(`Evento recebido: ${event.event}`);
      }

      res.status(200).json({ received: true });
    } catch (err: any) {
      console.error("Falha na validacao do webhook:", err.message);
      res.status(400).send(`Webhook Error: ${err.message}`);
    }
  }
);

app.listen(3000, () => console.log("Servidor ouvindo webhooks na porta 3000"));
```

---

## Ambiente de Testes (Sandbox)

No ambiente de testes voce pode simular a liquidacao imediata de um Pix sem gastar dinheiro real:

```typescript
const charge = await zp.charges.create({
  amount_cents: 1500,
  description: "Teste Sandbox"
});

const resultado = await zp.charges.simulatePayment(charge.id);
console.log("Resultado da simulacao:", resultado.message);
```

---

## Tratamento de Erros

Todos os erros retornados pela API sao instancias tipadas de `ZalenPayError`:

```typescript
import { ZalenPay, ZalenPayError } from "zalenpay";

const zp = new ZalenPay({ apiKey: "sua_chave" });

try {
  await zp.charges.create({
    amount_cents: 10 // Valor abaixo do minimo (R$ 0,40)
  });
} catch (error) {
  if (error instanceof ZalenPayError) {
    console.error("Status HTTP:", error.status); // Ex: 400
    console.error("Codigo do Erro:", error.code);   // Ex: "invalid_amount"
    console.error("Mensagem:", error.message);
    console.error("Detalhes Tecnicos:", error.details);
  } else {
    console.error("Erro inesperado:", error);
  }
}
```

---

## Resumo dos Metodos

| Recurso | Metodo | Descricao |
| :--- | :--- | :--- |
| `zp.charges` | `.create(params)` | Cria uma nova cobranca Pix com QR Code |
| `zp.charges` | `.get(idOrTxid)` | Consulta detalhes e status do Pix |
| `zp.charges` | `.update(id, params)` | Atualiza valor ou expiracao do Pix |
| `zp.charges` | `.list(filter)` | Lista as cobrancas geradas |
| `zp.charges` | `.simulateSplit(params)` | Simula calculo de split e taxas antes de cobrar |
| `zp.charges` | `.checkSplitRecipient(id)` | Verifica se um recebedor esta apto para split |
| `zp.charges` | `.simulatePayment(id)` | Simula o pagamento no ambiente sandbox |
| `zp.payouts` | `.create(params)` | Envia uma transferencia Pix via PIN |
| `zp.payouts` | `.get(id)` | Consulta o status de um saque |
| `zp.payouts` | `.list(filter)` | Lista o historico de saques |
| `zp.balance` | `.get()` | Consulta saldos disponivel, pendente e bloqueado |
| `zp.webhooks` | `.constructEvent(...)` | Valida HMAC-SHA256 e decodifica o webhook |

---

## Suporte

- **Site:** [zalenpay.com.br](https://zalenpay.com.br)
- **Discord:** [discord.gg/zalenpay](https://discord.gg/zalenpay)
- **E-mail:** [suporte@zalenpay.com.br](mailto:suporte@zalenpay.com.br)

---

<div align="center">
Desenvolvido pela equipe <b>ZalenPay</b>.
</div>
