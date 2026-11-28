const fs = require('fs');
const path = require('path');

const distDir = path.join(__dirname, 'dist');

function copyWithMjs(dir) {
  if (!fs.existsSync(dir)) return;
  const entries = fs.readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      copyWithMjs(fullPath);
    } else if (entry.name.endsWith('.js')) {
      const mjsPath = fullPath.replace(/\.js$/, '.mjs');
      let content = fs.readFileSync(fullPath, 'utf8');

      // Se for um arquivo ESM simples ou wrapper, garante compatibilidade
      fs.writeFileSync(mjsPath, content, 'utf8');
    }
  }
}

// Cria wrapper ESM para index
const esmWrapper = `
import pkg from './index.js';
export const { ZalenPay, ZalenPayError } = pkg;
export default pkg.default || pkg.ZalenPay || pkg;
`;

copyWithMjs(distDir);
fs.writeFileSync(path.join(distDir, 'index.mjs'), esmWrapper.trim() + '\n', 'utf8');
console.log('Build ESM (.mjs) gerado com sucesso!');
