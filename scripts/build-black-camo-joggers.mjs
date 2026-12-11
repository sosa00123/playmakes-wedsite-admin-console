// Native vector artwork revision from the existing camouflage EPS and brand SVG.
// Local files only. Does not upload, create a provider product or publish.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const base = path.join(root, 'outputs/printify-outfit-preflight');
const out = path.join(base, 'pants-black-camo-draft-v2');
fs.mkdirSync(out, { recursive: true });

// The EPS uses Illustrator's simple m/L/c/f paths and Xa color operators.
const eps = fs.readFileSync(path.join(base, 'originals/47391.eps'), 'utf8');
const lines = eps.slice(eps.indexOf('%%EndSetup')).split(/\r\n|\r|\n/);
const colors = new Map(), palette = ['#24272a','#15181a','#303336','#0b0d0f'];
let fill = palette[0], d = '', shapes = [];
for (const raw of lines) {
  const line = raw.trim();
  if (/^[\d. -]+ Xa$/.test(line)) {
    const key = line.slice(0,-3).trim();
    if (!colors.has(key)) colors.set(key, palette[colors.size]);
    fill = colors.get(key);
    if (!fill) throw new Error('Unexpected camouflage color.');
    continue;
  }
  const match = line.match(/^([\d. -]+) (m|L|l|c|C)$/);
  if (match) { d += `${match[2].toUpperCase()}${match[1]} `; continue; }
  if (line === 'h') { d += 'Z '; continue; }
  if (line === 'n') { d = ''; continue; }
  if (line === 'f' || line === 'F') { if (d) shapes.push(`<path fill="${fill}" d="${d}Z"/>`); d = ''; }
}
if (colors.size !== 4 || shapes.length < 20) throw new Error('Incomplete vector camouflage conversion.');
const camouflage = `<svg xmlns="http://www.w3.org/2000/svg" width="450" height="450" viewBox="0 0 450 450"><g transform="scale(1,-1)">${shapes.join('')}</g></svg>`;
fs.writeFileSync(path.join(out,'black-camouflage-vector.svg'), camouflage);
await sharp(Buffer.from(camouflage)).resize(900).png().toFile(path.join(out,'black-camouflage-preview.png'));

const brand = fs.readFileSync(path.join(base, 'originals/playmakers_logo.svg'), 'utf8');
const brandPaths = [...brand.matchAll(/<path\b[^>]*\bd="([^"]+)"[^>]*>/g)].map(m=>m[1]);
if (brandPaths.length !== 35) throw new Error('Brand SVG changed; inspect before selecting artwork.');
// Existing crown + PlayMakers script/underline only. Scattered X/O marks are separate.
const core = [0,1,2,4,5].map(i=>`<path d="${brandPaths[i]}"/>`).join('');
const coreLogo = `<g transform="translate(0,1024) scale(.1,-.1)" fill="#fff">${core}</g>`;
const tile = 1400;
const motif = (kind,x,y,size,angle=0) => `<g transform="translate(${x},${y}) rotate(${angle})" fill="none" stroke="#fff" stroke-width="${size*.062}" stroke-linecap="round">${kind==='O' ? `<ellipse rx="${size*.37}" ry="${size*.45}"/>` : `<path d="M${-size*.35},${-size*.35} L${size*.35},${size*.35} M${size*.35},${-size*.35} L${-size*.35},${size*.35}"/>`}</g>`;
const layouts = {
  right_leg: [ ['O',2550,1400,390,-12],['X',3150,2150,350,5],['O',3000,2850,380,15],['X',2500,3650,320,-10],['O',2600,4700,350,-8],['X',2700,5400,280,8],['O',2650,6000,280,12], ['O',5300,1400,390,12],['X',5700,2200,350,-5],['O',5050,3000,370,-10],['X',5200,4000,320,6],['O',5300,4900,320,10],['X',5350,5600,280,-5],['O',5400,6100,260,-12] ],
  left_leg: [ ['O',2300,1350,390,-12],['X',3050,2100,350,8],['O',2900,2800,370,12],['X',2500,3300,300,-8],['O',2470,5700,300,-12],['X',2680,6000,220,5], ['O',4850,1400,390,12],['X',5600,2200,340,-6],['O',5200,2800,360,-10],['X',5000,3500,320,8],['O',5150,4400,330,10],['X',5250,5200,290,-8],['O',5200,5900,270,-12] ],
};
const panels = [
  {name:'right_leg',template:'Right Leg',width:8002,height:8002,tw:8001,th:8001},
  {name:'left_leg',template:'Left Leg',width:8002,height:8002,tw:8001,th:8001},
  {name:'pocket',template:'Pockets',width:5002,height:5002,tw:5001,th:5001},
  {name:'waistband',template:'Waistband',width:8002,height:2002,tw:8001,th:2001},
];
const manifest=[];
for(const p of panels) {
  const sx=p.width/p.tw, sy=p.height/p.th;
  const markings=(layouts[p.name]??[]).map(m=>motif(...m)).join('');
  // One primary vertical logo on the front of the wearer's left lower leg.
  const vertical=p.name==='left_leg' ? `<g transform="translate(2650,4400) rotate(-90)"><use href="#core" x="-700" y="-397" width="1400" height="794"/></g>` : '';
  const cuffs=p.name.endsWith('_leg') ? '<rect x="2950" y="6700" width="2300" height="1301" fill="#101214"/>' : '';
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${p.width}" height="${p.height}" viewBox="0 0 ${p.width} ${p.height}"><title>PlayMakers Black Camo ${p.name} — draft v2</title><desc>Native vector artwork inspired by owner reference. Supplier fit and proof approval pending.</desc><defs><pattern id="camo" width="${tile}" height="${tile}" patternUnits="userSpaceOnUse"><svg width="${tile}" height="${tile}" viewBox="0 0 450 450"><g transform="scale(1,-1)">${shapes.join('')}</g></svg></pattern><symbol id="core" viewBox="30 145 970 550">${coreLogo}</symbol></defs><rect width="${p.width}" height="${p.height}" fill="${p.name==='waistband'?'#101214':'url(#camo)'}"/><g transform="scale(${sx},${sy})">${cuffs}${p.name.endsWith('_leg')?motif('X',4000,7250,250,5):''}${markings}${vertical}</g></svg>`;
  fs.writeFileSync(path.join(out,p.name+'.svg'),svg);
  const file=path.join(out,p.name+'.png');
  await sharp(Buffer.from(svg),{limitInputPixels:false}).withMetadata({density:150}).png().toFile(file);
  await sharp(file).resize({width:900}).png().toFile(path.join(out,p.name+'-preview.png'));
  const m=await sharp(file).metadata();if(m.width!==p.width||m.height!==p.height)throw new Error('Incorrect output dimensions.');
  manifest.push({...p,motifs:layouts[p.name]??[],verticalLogo:p.name==='left_leg',sha256:crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')});
  console.log(`Prepared black camo ${p.name}: ${m.width} x ${m.height}.`);
}
fs.writeFileSync(path.join(out,'manifest.json'),JSON.stringify({status:'LOCAL DRAFT — NOT APPROVED FOR PRODUCTION',reference:'ChatGPT Image Jul 24, 2026, 10_28_57 PM.png',style:'Black/charcoal camo, sparse white X/O, one vertical script/crown logo on left front lower leg, black waistband/cuffs',provider:'Subliminator',blueprintId:591,printProviderId:83,sizes:['S','M','L','XL','2XL','3XL'],source:'Existing camouflage EPS recolored as vector; existing brand SVG paths reused. No AI model image used as print art.',camouflagePathCount:shapes.length,palette,tilePixels:tile,panels:manifest,limitations:['Supplier standard cut is not the exact reference fit.','Placement and scale need supplier proof and owner approval.','No provider upload, account product save, publication or order for this revision.','Source camouflage license entitlement/attribution remains to be confirmed before sale.']},null,2));
