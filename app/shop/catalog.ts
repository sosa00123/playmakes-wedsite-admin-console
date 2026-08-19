export const categories = [
  ["new", "New arrivals"], ["hoodies", "Hoodies"], ["tshirts", "T-shirts"],
  ["joggers", "Joggers"], ["shorts", "Shorts"], ["women", "Women's collection"],
  ["tracksuits", "Men > Tracksuits"], ["accessories", "Accessories"],
] as const;

export type Product = { slug:string; name:string; category:string; price:string; color:string; colorOptions?:string[]; colorGuideImage?:string; colorImages?:Record<string,string>; colorGalleries?:Record<string,string[]>; image?:string; gallery?:string[]; art?:string; isNew?:boolean; description?:string };
const hoodieDescription = "A bold PlayMakers camouflage hoodie and jogger look built for comfort, movement, and making every play count.";
const womensSetDescription = "A premium PlayMakers cropped hoodie and elastic-waist jogger set with the signature all-over playbook pattern and Make Every Play Count details.";
const tracksuitDescription = "A lightweight PlayMakers signature tracksuit with a full-zip hooded jacket, elastic cuffs, adjustable waist, zip pockets, and matching playbook-print joggers built for all-day movement.";
const tracksuitColors = ["Black","Royal Blue","Red","Light Gray"];
const tracksuitGalleries = {"Black":["/tracksuit-black-model.webp","/tracksuit-black-flat.webp"],"Royal Blue":["/tracksuit-blue-model.webp","/tracksuit-blue-flat.webp"],"Red":["/tracksuit-red-model.webp","/tracksuit-red-flat.webp"],"Light Gray":["/tracksuit-gray-model.webp","/tracksuit-gray-flat.webp"]};
const crownSetColors = ["Black / Pink","Black / White","Black / Red"];
const crownSetGalleries = {"Black / Pink":["/crown-set-black-pink.webp","/crown-set-black-pink-detail.webp"],"Black / White":["/crown-set-black-white.webp","/crown-set-color-guide.webp"],"Black / Red":["/crown-set-black-red.webp","/crown-set-color-guide.webp"]};
const duffelDescription = "A premium women's signature duffel in matte black with blush pink accents, rose-gold hardware, quilted side panels, a padded shoulder strap, and organized compartments for shoes, a laptop, cosmetics, and everyday essentials.";
const legacyCollectionDescription = "A premium men's hooded varsity tracksuit from the PlayMakers Legacy Collection, finished with signature P patches, crown graphics, contrast trim, and Make Every Play Count details.";
const xsOsCollectionDescription = "A premium men's black zip-up tracksuit from the PlayMakers X's & O's Collection, covered in hand-drawn playbook graphics with signature crown, P, and PlayMakers details.";
const goatDnaCollectionDescription = "A premium men's performance collection pairing a black-and-gold GOAT DNA hoodie and joggers with a fitted long-sleeve training top, shorts, and compression leggings.";

export const catalog: Product[] = [
  { slug:"aqua-zip-romper", name:"PlayMakers Zip Romper", category:"women", price:"$88", color:"Black", colorOptions:["Black","Pink","White"], colorGuideImage:"/romper-color-guide-new.webp", colorImages:{"Black":"/romper-black-model.webp","Pink":"/romper-pink-model.webp","White":"/romper-white-model.webp"}, image:"/romper-black-model.webp", art:"aqua", isNew:true, description:"A sculpted rib-knit romper with a flattering zip front, short sleeves, and signature PlayMakers graphics." },
  { slug:"royal-flare-set", name:"Royal Flare Set", category:"women", price:"$118", color:"Royal Blue", image:"/royal-flare-set.png", art:"royal", isNew:true },
  { slug:"womens-crown-crop-set", name:"PlayMakers Crown Crop Set — Black / Pink", category:"women", price:"Price coming soon", color:"Black / Pink", colorOptions:crownSetColors, colorGuideImage:"/crown-set-color-guide.webp", colorGalleries:crownSetGalleries, image:"/crown-set-black-pink.webp", gallery:crownSetGalleries["Black / Pink"], isNew:true, description:"A sculpted PlayMakers cropped hoodie and high-rise legging set with contrast piping, crown details, and signature script graphics." },
  { slug:"signature-tracksuit-black", name:"PlayMakers Signature Tracksuit — Black / White", category:"tracksuits", price:"Price coming soon", color:"Black", colorOptions:tracksuitColors, colorGuideImage:"/tracksuit-color-guide.webp", colorGalleries:tracksuitGalleries, image:"/tracksuit-black-model.webp", gallery:tracksuitGalleries.Black, description:tracksuitDescription, isNew:true },
  { slug:"mens-legacy-collection-tracksuit", name:"PlayMakers Men's Legacy Collection Tracksuit", category:"tracksuits", price:"Price coming soon", color:"Black / Gold", colorOptions:["Black / Gold","Cream / Green / Gold"], colorGuideImage:"/mens-legacy-collection.png", colorImages:{"Black / Gold":"/mens-legacy-collection.png","Cream / Green / Gold":"/mens-legacy-collection.png"}, image:"/mens-legacy-collection.png", description:legacyCollectionDescription, isNew:true },
  { slug:"mens-xs-and-os-collection-tracksuit", name:"PlayMakers Men's X's & O's Collection Tracksuit", category:"tracksuits", price:"Price coming soon", color:"Black / White", image:"/mens-xs-and-os-collection.png", description:xsOsCollectionDescription, isNew:true },
  { slug:"mens-goat-dna-collection", name:"PlayMakers Men's GOAT DNA Collection", category:"tracksuits", price:"Price coming soon", color:"Black / Gold", image:"/mens-goat-dna-collection.png", description:goatDnaCollectionDescription, isNew:true },
  { slug:"womens-crop-set-black-pink-white", name:"PlayMakers Women's Crop Set — Black / Pink / White", category:"women", price:"Price coming soon", color:"Black / Pink / White", image:"/womens-black-pink-white.png", description:womensSetDescription },
  { slug:"womens-crop-set-black-red-white", name:"PlayMakers Women's Crop Set — Black / Red / White", category:"women", price:"Price coming soon", color:"Black / Red / White", image:"/womens-black-red-white.png", description:womensSetDescription },
  { slug:"womens-crop-set-black-gold-white", name:"PlayMakers Women's Crop Set — Black / Gold / White", category:"women", price:"Price coming soon", color:"Black / Gold / White", image:"/womens-black-gold-white.png", description:womensSetDescription },
  { slug:"womens-crop-set-black-white-grey", name:"PlayMakers Women's Crop Set — Black / White / Grey", category:"women", price:"Price coming soon", color:"Black / White / Grey", image:"/womens-black-white-grey.png", description:womensSetDescription },
  { slug:"womens-crop-set-green-camo-white", name:"PlayMakers Women's Crop Set — Green Camo / White", category:"women", price:"Price coming soon", color:"Green Camo / White", image:"/womens-green-camo-white.png", description:womensSetDescription },
  { slug:"womens-crop-set-pink-camo-black", name:"PlayMakers Women's Crop Set — Pink Camo / Black", category:"women", price:"Price coming soon", color:"Pink Camo / Black", image:"/womens-pink-camo-black.png", description:womensSetDescription },
  { slug:"womens-crop-set-white-black-pink", name:"PlayMakers Women's Crop Set — White / Black / Pink", category:"women", price:"Price coming soon", color:"White / Black / Pink", image:"/womens-white-black-pink.png", description:womensSetDescription },
  { slug:"womens-crop-set-white-pink-black", name:"PlayMakers Women's Crop Set — White / Pink / Black", category:"women", price:"Price coming soon", color:"White / Pink / Black", image:"/womens-white-pink-black.png", description:womensSetDescription },
  { slug:"play-count-camo-hoodie", name:"Play Count Camo Hoodie", category:"hoodies", price:"$108", color:"Field Camo", image:"/camo-play-count-hoodie.png", art:"camo", isNew:true },
  { slug:"black-camo-hoodie", name:"Black Camo Hoodie", category:"hoodies", price:"$108", color:"Black Camo", image:"/black-camo-hoodie.png", art:"blackCamo" },
  { slug:"playmakers-hoodie-red-black", name:"PlayMakers Hoodie — Red & Black", category:"hoodies", price:"Price coming soon", color:"Red & Black", image:"/hoodie-red-black.png", description:hoodieDescription },
  { slug:"playmakers-hoodie-orange-black", name:"PlayMakers Hoodie — Orange & Black", category:"hoodies", price:"Price coming soon", color:"Orange & Black", image:"/hoodie-orange-black.png", description:hoodieDescription },
  { slug:"playmakers-hoodie-black-orange", name:"PlayMakers Hoodie — Black & Orange", category:"hoodies", price:"Price coming soon", color:"Black & Orange", image:"/hoodie-black-orange.png", description:hoodieDescription },
  { slug:"playmakers-hoodie-sunset-fade", name:"PlayMakers Hoodie — Sunset Fade", category:"hoodies", price:"Price coming soon", color:"Sunset Fade", image:"/hoodie-sunset-fade.png", description:hoodieDescription },
  { slug:"playmakers-hoodie-neon-green-black", name:"PlayMakers Hoodie — Neon Green & Black", category:"hoodies", price:"Price coming soon", color:"Neon Green & Black", image:"/hoodie-neon-green-black.png", description:hoodieDescription },
  { slug:"playmakers-hoodie-electric-blue", name:"PlayMakers Hoodie — Electric Blue", category:"hoodies", price:"Price coming soon", color:"Electric Blue", image:"/hoodie-electric-blue.png", description:hoodieDescription },
  { slug:"playmakers-hoodie-hot-pink-black", name:"PlayMakers Hoodie — Hot Pink & Black", category:"hoodies", price:"Price coming soon", color:"Hot Pink & Black", image:"/hoodie-hot-pink-black.png", description:hoodieDescription },
  { slug:"playmakers-hoodie-volt-yellow", name:"PlayMakers Hoodie — Volt Yellow", category:"hoodies", price:"Price coming soon", color:"Volt Yellow", image:"/hoodie-volt-yellow.png", description:hoodieDescription },
  { slug:"midnight-play-hoodie", name:"Midnight Play Hoodie", category:"hoodies", price:"$98", color:"Midnight Black", art:"hoodieBlack" },
  { slug:"starting-five-tee", name:"Starting Five Tee", category:"tshirts", price:"$48", color:"Chalk", art:"teeChalk", isNew:true },
  { slug:"play-count-crop-tee", name:"Play Count Crop Tee", category:"tshirts", price:"$46", color:"Power Pink", art:"teePink" },
  { slug:"fourth-quarter-jogger", name:"Fourth Quarter Jogger", category:"joggers", price:"$82", color:"Midnight Black", art:"joggerBlack" },
  { slug:"camo-game-jogger", name:"Camo Game Jogger", category:"joggers", price:"$88", color:"Field Camo", art:"joggerCamo", isNew:true },
  { slug:"black-gold-court-short", name:"Black / Gold Court Short", category:"shorts", price:"$64", color:"Black + Gold", art:"shortGold", isNew:true },
  { slug:"aqua-motion-short", name:"Aqua Motion Short", category:"shorts", price:"$58", color:"Playmaker Aqua", art:"shortAqua" },
  { slug:"womens-signature-duffel", name:"PlayMakers Women's Signature Duffel", category:"accessories", price:"Price coming soon", color:"Matte Black / Blush Pink", image:"/womens-signature-duffel.png", description:duffelDescription },
  { slug:"pm-crown-cap", name:"PM Crown Cap", category:"accessories", price:"$36", color:"Black", art:"cap" },
  { slug:"playbook-tote", name:"Playbook Tote", category:"accessories", price:"$42", color:"Natural Canvas", art:"tote" },
];
