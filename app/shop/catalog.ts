export const categories = [
  ["new", "New arrivals"], ["hoodies", "Hoodies"], ["tshirts", "T-shirts"],
  ["joggers", "Joggers"], ["shorts", "Shorts"], ["women", "Women's collection"],
  ["accessories", "Accessories"],
] as const;

export type Product = { slug:string; name:string; category:string; price:string; color:string; image?:string; art?:string; isNew?:boolean; description?:string };
const hoodieDescription = "A bold PlayMakers camouflage hoodie and jogger look built for comfort, movement, and making every play count.";

export const catalog: Product[] = [
  { slug:"aqua-zip-romper", name:"Aqua Zip Romper", category:"women", price:"$88", color:"Playmaker Aqua", image:"/aqua-zip-romper.png", art:"aqua", isNew:true },
  { slug:"royal-flare-set", name:"Royal Flare Set", category:"women", price:"$118", color:"Royal Blue", image:"/royal-flare-set.png", art:"royal", isNew:true },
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
  { slug:"pm-crown-cap", name:"PM Crown Cap", category:"accessories", price:"$36", color:"Black", art:"cap" },
  { slug:"playbook-tote", name:"Playbook Tote", category:"accessories", price:"$42", color:"Natural Canvas", art:"tote" },
];
