// Generates build/ha-meal-attendance-card-dev.js from the released card file.
// The dev copy registers as custom:meal-attendance-card-dev, so it can run in
// the same Home Assistant as the installed card.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const source = new URL('dist/ha-meal-attendance-card.js', root);
const target = new URL('build/ha-meal-attendance-card-dev.js', root);

let code = readFileSync(source, 'utf8');

function rewrite(name, change) {
  const line = new RegExp(`^const ${name} = '([^']*)';$`, 'm');
  if (!line.test(code)) throw new Error(`${name} not found in ${source.pathname}`);
  code = code.replace(line, (_, value) => `const ${name} = '${change(value)}';`);
}

// The build time in the label shows whether the browser loaded the latest copy
const builtAt = new Date().toLocaleString('sv-SE');

rewrite('CARD_VERSION', value => `${value}-dev, ${builtAt}`);
rewrite('CARD_TYPE', value => `${value}-dev`);
rewrite('CARD_NAME', value => `${value} (dev)`);

mkdirSync(new URL('./', target), { recursive: true });
writeFileSync(target, code);
console.log(`build/ha-meal-attendance-card-dev.js (built ${builtAt})`);
