// node build.mjs <каталог image/catalog/sportline>
// Рендерит изображения товаров и пишет ../catalog.json для scripts/seed.php
import fs from 'fs';
import {createCanvas, loadImage} from '@napi-rs/canvas';
import {COLORS, CATS, PRODUCTS} from './catalog.mjs';

const out = process.argv[2];
if (!out) throw new Error('Укажите каталог назначения');
for (const d of ['products', 'swatch']) fs.mkdirSync(`${out}/${d}`, {recursive: true});

for (const [k, [, h]] of Object.entries(COLORS)) {
  const c = createCanvas(50, 50), x = c.getContext('2d');
  x.fillStyle = h; x.fillRect(0, 0, 50, 50);
  fs.writeFileSync(`${out}/swatch/${k}.png`, c.toBuffer('image/png'));
}

const res = [], all = []; let bytes = 0;
const save = (cv, f, q) => { const b = cv.toBuffer('image/jpeg', q); fs.writeFileSync(`${out}/${f}`, b); bytes += b.length; };

for (const p of PRODUCTS) {
  const images = []; let detail;
  (p.colors || [null]).forEach((c, i) => {
    globalThis.__or = c == 'orange' || c == 'berry'; // на тёплых цветах логотип одноцветный
    const cv = p.r(c), f = `products/${p.slug}${c ? '-' + c : ''}.jpg`;
    save(cv, f, 86); images.push(f); all.push(cv);
    if (i == 0) {
      const z = createCanvas(1000, 1000), x = z.getContext('2d');
      x.imageSmoothingQuality = 'high'; x.drawImage(cv, 240, 230, 540, 540, 0, 0, 1000, 1000);
      detail = `products/${p.slug}-detail.jpg`; save(z, detail, 84);
    }
  });
  const {r, ...q} = p;
  res.push({...q, images, detail});
}

fs.writeFileSync(new URL('../catalog.json', import.meta.url), JSON.stringify({colors: COLORS, categories: CATS, products: res}, null, 1));

if (process.argv[3]) { // контрольный лист
  const n = 12, c = createCanvas(n * 170, Math.ceil(all.length / n) * 170), x = c.getContext('2d');
  all.forEach((im, i) => x.drawImage(im, (i % n) * 170, Math.floor(i / n) * 170, 170, 170));
  fs.writeFileSync(process.argv[3], c.toBuffer('image/jpeg', 88));
}
console.log(res.length, 'товаров,', all.length, 'вариантов,', Math.round(bytes / 1024), 'КБ');
