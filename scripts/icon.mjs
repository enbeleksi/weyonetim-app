// Sitedeki beyaz logo sembolünü (logo-white) alıp lacivert zemin üzerine 1024px ikon üretir.
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
const html = await (await fetch('https://www.weyonetim.com.tr/')).text();
const m = html.match(/<symbol[^>]*id="logo-white"[^>]*>([\s\S]*?)<\/symbol>/);
if (!m) throw new Error('logo-white sembolü bulunamadı');
const vb = (m[0].match(/viewBox="([^"]+)"/) || [])[1] || '0 0 70.8661 23.5219';
const [, , w, h] = vb.split(/\s+/).map(Number);
const S = 1024, lw = S * 0.74, lh = lw * h / w;
const logo = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="${vb}" width="${lw}" height="${lh}">${m[1]}</svg>`;
const bg = `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}"><rect width="100%" height="100%" fill="#14245A"/></svg>`;
mkdirSync('assets', { recursive: true });
const logoPng = await sharp(Buffer.from(logo)).png().toBuffer();
const base = sharp(Buffer.from(bg));
await base.clone().composite([{ input: logoPng, gravity: 'center' }]).png().toFile('assets/icon-only.png');
// Android uyarlanabilir ikon: ön plan küçük (güvenli alan), arka plan düz lacivert
const fgW = Math.round(S * 0.56), fg = await sharp(Buffer.from(logo)).resize(fgW).png().toBuffer();
await sharp({ create: { width: S, height: S, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
  .composite([{ input: fg, gravity: 'center' }]).png().toFile('assets/icon-foreground.png');
await base.clone().png().toFile('assets/icon-background.png');
await base.clone().resize(2732, 2732).composite([{ input: await sharp(Buffer.from(logo)).resize(900).png().toBuffer(), gravity: 'center' }]).png().toFile('assets/splash.png');
await sharp('assets/splash.png').toFile('assets/splash-dark.png');
console.log('ikonlar hazır');
