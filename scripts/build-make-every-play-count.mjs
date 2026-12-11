import fs from 'node:fs';
import sharp from 'sharp';
const root='outputs/printify-outfit-preflight';
const out=root+'/make-every-play-count';
fs.mkdirSync(out,{recursive:true});
const logo=fs.readFileSync(root+'/black-pink-set-draft/playmakers-pink-script.svg','utf8').match(/<g[\s\S]*<\/g>/)[0];
const camo=fs.readFileSync(root+'/pants-black-camo-draft-v2/right_leg.svg','utf8').match(/<pattern[\s\S]*?<\/pattern>/)[0];
const palettes={
 'black-pink':['#131216','#ec2589','#faf5f7'],
 'black-red':['#131216','#e32635','#faf5f7'],
 'black-gold':['#131216','#e9aa25','#faf5f7'],
 'pink-camo':['#e773a6','#201721','#fff0f8',['#ec84b4','#bd477b','#f6b5d3','#a73966']],
 'green-camo':['#4c5034','#fff9ee','#fff9ee',['#4c5034','#342c23','#746045','#191d19']],
 'white-pink':['#fbf3f7','#e62c87','#211820']
};
const panels={
 joggers:[['right-leg',8002,8002],['left-leg',8002,8002],['pocket',5002,5002],['waistband',8002,2002]],
 leggings:[['right-leg',3395,6163],['left-leg',3395,6163]],
 shorts:[['right-leg',3294,2635],['left-leg',3294,2635],['front-waistband',2810,1605],['back-waistband',2810,1605],['gusset',586,508]],
 bra:[['front',1808,1847],['back',1762,1807]],
 hoodie:[['front',4000,4052],['back',3994,4034],['right-sleeve',3539,3462],['left-sleeve',3539,3462],['pocket',2759,1467],['waistband',7050,900],['right-hood',2174,2584],['left-hood',2174,2584],['right-cuff-panel',1575,900],['left-cuff-panel',1575,900]]
};
const assortment={
 joggers:Object.keys(palettes), leggings:['black-red','pink-camo'], shorts:['black-pink','black-gold'], bra:['pink-camo'], hoodie:Object.keys(palettes)
};
function artwork(type,panel,w,h,palette){
 const [base,accent,ink,camoColors]=palette;
 const tile=Math.round(Math.min(w,h)*.13);
 const camoDef=camoColors?camo.replaceAll('1400',String(tile*2)).replaceAll('#24272a',camoColors[0]).replaceAll('#15181a',camoColors[1]).replaceAll('#303336',camoColors[2]).replaceAll('#0b0d0f',camoColors[3]):'';
 const brand=logo.replaceAll('#d87b9e',ink);
 const flat=/waistband|gusset|cuff/.test(panel);
 let motifs='';
 if(!flat){
  let n=0;
  for(let y=tile*.45;y<h+tile;y+=tile){
   for(let x=tile*.33;x<w+tile;x+=tile){
    n++;
    const cx=x+tile*.24*Math.sin(n*2.12), cy=y+tile*.23*Math.cos(n*3.36);
    const r=tile*(n%5===0?.22:.12+(n%4)*.013);
    const c=n%4===0?ink:accent;
    motifs+=`<g transform="translate(${cx},${cy}) rotate(${(n*19)%75-37})" fill="none" stroke="${c}" stroke-width="${r*.15}" opacity="${n%6===0?.62:.92}">${n%4===0?`<circle r="${r}"/>`:`<path d="M${-r},${-r}L${r},${r}M${r},${-r}L${-r},${r}"/>`}</g>`;
   }
  }
 }
 const logoAt=(x,y,width,height,rotation=0)=>`<g transform="translate(${x*w},${y*h}) rotate(${rotation})"><use href="#brand" x="${-width/2}" y="${-height/2}" width="${width}" height="${height}"/></g>`;
 const textAt=(x,y,size,words,c=accent)=>`<text x="${w*x}" y="${h*y}" text-anchor="middle" font-family="Segoe Script,cursive" font-style="italic" font-weight="bold" font-size="${size}" fill="${c}" stroke="${base}" stroke-width="${size*.035}" paint-order="stroke">${words}</text>`;
 let marks='';
 if(type==='hoodie'||type==='bra'){
   if(panel==='front')marks=logoAt(.5,type==='bra'?.57:.48,w*.60,w*.34);
   if(panel==='back')marks=textAt(.5,type==='bra'?.57:.45,w*.22,'PM');
 } else if(panel.endsWith('leg')){
   const left=panel.startsWith('left');
   const front=type==='leggings'?(left?.27:.73):(left?.335:.67);
   const back=type==='leggings'?(left?.73:.27):.66;
   if(left&&type!=='shorts')marks=logoAt(front,.55,h*.205,w*.123,-90);
   if(!left)marks=textAt(front,type==='shorts'?.49:.30,w*.072,'PM',ink);
   if(left&&type!=='shorts')marks+=textAt(back,.22,w*.035,'Make Every')+textAt(back,.27,w*.035,'Play Count');
 } else if(type==='shorts'&&panel==='back-waistband')marks=textAt(.5,.48,w*.06,'Make Every Play Count');
 return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs>${camoDef}<symbol id="brand" viewBox="30 145 970 550">${brand}</symbol></defs><rect width="100%" height="100%" fill="${!flat&&camoColors?'url(#camo)':base}"/>${motifs}${marks}</svg>`;
}
for(const [type,colors] of Object.entries(assortment)){
 for(const color of colors){
  for(const [panel,w,h] of panels[type]){
   const svg=artwork(type,panel,w,h,palettes[color]);
   const file=`${out}/${type}-${color}-${panel}`;
   fs.writeFileSync(file+'.svg',svg);
   await sharp(Buffer.from(svg),{limitInputPixels:false}).withMetadata({density:150}).png().toFile(file+'.png');
  }
  console.log(type,color,'prepared');
 }
}

