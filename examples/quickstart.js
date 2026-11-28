const { ZalenPay } = require('../dist/index.js');

async function main() {
  const zp = new ZalenPay({
    apiKey: 'zp_sec_live_demo_123456789'
  });

  console.log('SDK ZalenPay inicializado com sucesso!');
  console.log('Recursos disponíveis:', Object.keys(zp));
}

main().catch(console.error);
