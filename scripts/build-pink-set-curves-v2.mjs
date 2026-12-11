import fs from 'node:fs';
import sharp from 'sharp';
const out='outputs/printify-outfit-preflight/black-pink-set-curves-v2';
const pink='#d87b9e';
const source=fs.readFileSync(out+'/playmakers-pink-script.svg','utf8');
const core=source.match(/<g[\s\S]*<\/g>/)[0];
const defs=`<defs><symbol id="script" viewBox="30 145 970 550">${core}</symbol><symbol id="pm" viewBox="0 0 500 700"><g fill="${pink}"><path d="M100 130 70 40 160 80 220 10 275 80 370 35 335 130Z" fill="none" stroke="${pink}" stroke-width="12"/><path d="M105 154H333" stroke="${pink}" stroke-width="10"/><text x="90" y="500" font-family="Times New Roman" font-weight="bold" font-size="420">P</text><text x="220" y="620" font-family="Times New Roman" font-weight="bold" font-size="290">M</text></g></symbol></defs>`;
async function save(name,w,h,body,dpi=300){const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${defs}${body}</svg>`;fs.writeFileSync(`${out}/${name}.svg`,svg); await sharp(Buffer.from(svg)).withMetadata({density:dpi}).png().toFile(`${out}/${name}.png`);await sharp(`${out}/${name}.png`).resize({width:600}).png().toFile(`${out}/${name}-preview.png`);}
await save('hoodie-front',3000,2700,'<use href="#script" x="130" y="110" width="2740" height="1554"/><use href="#pm" x="1150" y="1660" width="700" height="980"/>');
for(const side of ['left','right'])await save(`hoodie-${side}-sleeve`,1050,4200,'<g transform="translate(525,2100) rotate(-90)"><use href="#script" x="-1800" y="-510" width="3600" height="1020"/></g>');
for(const side of ['right','left']){
 const mirror=side==='left'?'translate(3255,0) scale(-1,1)':'';
 // The side band sweeps posteriorly beneath the seat, rather than curling across both front thighs.
 const panel=`<g transform="${mirror}"><path d="M1440 170 L1900 210 C1930 1020 1530 1610 850 2030 L730 1850 C1300 1430 1530 820 1440 170Z" fill="${pink}"/><path d="M1970 220 C2005 1080 1590 1690 900 2120" fill="none" stroke="${pink}" stroke-width="25"/>${side==='left'?`<path d="M1640 1880 C1970 2220 2470 2590 2800 3060" fill="none" stroke="${pink}" stroke-width="22"/>`:''}</g>`;
 const monox=side==='right'?2080:650;
 await save(`leggings-${side}-leg`,3395,6163,`<rect width="3395" height="6163" fill="#08090b"/><g transform="scale(${3395/3255},${6163/5909})">${panel}<use href="#pm" x="${monox}" y="2100" width="430" height="602"/>${side==='right'?'<g transform="translate(1640,4200) rotate(-90)"><use href="#script" x="-1200" y="-310" width="2400" height="620"/></g>':'<use href="#pm" x="1350" y="5180" width="260" height="364"/>'}</g>`,150);
}
fs.writeFileSync(out+'/panel-manifest.json',JSON.stringify({status:'DRAFT FOR OWNER REVIEW; NOT PRODUCTION APPROVED',pink,hoodie:{blueprint:11442,provider:217,model:'Lane Seven LS88001',front:[3000,2700],sleeves:[1050,4200],method:'DTG',notes:['No downloadable supplier template on current editor; dimensions read from Product info.','Early Access: no provider design mockups.','Relaxed cut; reference is fitted. No printed drawstrings.']},leggings:{blueprint:509,provider:48,model:'Colorway Womens Casual Spandex Leggings',canvas:[3395,6163],officialTemplate:[3255,5909],notes:['Official guide normalized proportionately to editor dimensions.','Printed hip panels, not contrasting sewn fabric; no drawstring on supplier garment.']},monogram:'New editable crowned PM draft approximation of owner reference; requires owner approval.',publishing:'Not authorized'},null,2));
console.log('Prepared five editable panels and PNG exports.');
