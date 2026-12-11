// Builds local print-layout candidates from existing vector branding and source
// camouflage. No generation, provider upload, product write, order or deployment.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const preflight = path.join(root, 'outputs/printify-outfit-preflight');
const out = path.join(preflight, 'pants-production-draft-v1');
fs.mkdirSync(out, { recursive: true });
const camo = fs.readFileSync(path.join(preflight, 'originals/47391.jpg'));
const logoSource = fs.readFileSync(path.join(preflight, 'originals/playmakers_logo.svg'), 'utf8');
const logo = logoSource.replace(/<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replaceAll('fill="#000000"', 'fill="#ffffff"');
const tile = 3000; // Downsamples the 4500px source; no raster upscaling.
const panels = [
  { name: 'right_leg', template: 'Right Leg', width: 8002, height: 8002, templateWidth: 8001, templateHeight: 8001,
    logos: [{x:2350,y:1500,size:1100},{x:2425,y:4200,size:750},{x:4750,y:1500,size:1100},{x:4950,y:4200,size:750}] },
  { name: 'left_leg', template: 'Left Leg', width: 8002, height: 8002, templateWidth: 8001, templateHeight: 8001,
    logos: [{x:2120,y:1500,size:1100},{x:2310,y:4200,size:750},{x:4520,y:1500,size:1100},{x:4790,y:4200,size:750}] },
  { name: 'pocket', template: 'Pockets', width: 5002, height: 5002, templateWidth: 5001, templateHeight: 5001, logos: [] },
  { name: 'waistband', template: 'Waistband', width: 8002, height: 2002, templateWidth: 8001, templateHeight: 2001, logos: [] },
];
const manifest = [];
for (const p of panels) {
  const sx = p.width / p.templateWidth, sy = p.height / p.templateHeight;
  const placements = p.logos.map(l => `<use href="#brand" x="${l.x*sx}" y="${l.y*sy}" width="${l.size*sx}" height="${l.size*sy}"/>`).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${p.width}" height="${p.height}" viewBox="0 0 ${p.width} ${p.height}"><title>PlayMakers ${p.name} — local production draft</title><desc>API-sized candidate. No guide lines or watermarks in artwork. Supplier proof, fit, color, license and sample review required.</desc><defs><pattern id="camo" width="${tile}" height="${tile}" patternUnits="userSpaceOnUse"><image width="${tile}" height="${tile}" href="data:image/jpeg;base64,${camo.toString('base64')}"/></pattern><symbol id="brand" viewBox="0 0 1024 1024">${logo}</symbol></defs><rect width="${p.width}" height="${p.height}" fill="url(#camo)"/>${placements}</svg>`;
  fs.writeFileSync(path.join(out, `${p.name}.svg`), svg);
  const png = path.join(out, `${p.name}.png`);
  await sharp(Buffer.from(svg), { limitInputPixels: false }).withMetadata({ density: 300 }).png().toFile(png);
  await sharp(png).resize({ width: 900 }).png().toFile(path.join(out, `${p.name}-preview.png`));
  const metadata = await sharp(png).metadata();
  if (metadata.width !== p.width || metadata.height !== p.height) throw new Error('Incorrect output dimensions.');
  manifest.push({ ...p, file: `${p.name}.png`, sha256: crypto.createHash('sha256').update(fs.readFileSync(png)).digest('hex'), bytes: fs.statSync(png).size });
  console.log(`Prepared ${p.name}: ${metadata.width} x ${metadata.height} pixels.`);
}
fs.writeFileSync(path.join(out, 'manifest.json'), JSON.stringify({
  status: 'LOCAL CANDIDATES — NOT APPROVED FOR PRODUCTION',
  provider: 'Subliminator', blueprintId: 591, printProviderId: 83,
  sizes: ['S','M','L','XL','2XL','3XL'],
  source: {camouflage: 'originals/47391.jpg (4500 x 4500)', brand: 'originals/playmakers_logo.svg (vector)', tilePixels: tile},
  mapping: 'Normalize supplier PSD artboard to current API placeholder size (1px larger). Physical scale and size grading require Product Creator proof.',
  limitations: ['Standard provider cut does not certify the baggy AI concept fit.', 'Hoodie and pants differ in fabric and provider; color match requires sample.', 'Camouflage archive contains free/premium license terms; applicable merchandise rights and attribution must be confirmed before sale.', 'API placeholders do not name cuff separately; cuff locations are included in leg-template artboards.', 'No XS jogger variant.'],
  panels: manifest,
}, null, 2));
