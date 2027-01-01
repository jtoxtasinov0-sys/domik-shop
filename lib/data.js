import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const read = (f) => JSON.parse(readFileSync(join(process.cwd(), 'public', f), 'utf8'));
export const products = read('products.json');
export const shop = read('shop.json');
