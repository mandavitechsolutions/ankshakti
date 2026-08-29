export const PRODUCTS = [
  { slug:"free", name:"Free Report", price:0, description:"Core numbers, harmony score, compatibility, and recommended totals.", featured:false },
  { slug:"basic", name:"Basic Report", price:99, description:"Free report plus strengths, practical guidance, lucky days, and colours.", featured:false },
  { slug:"detailed", name:"Detailed Report", price:199, description:"Everything in Basic plus deeper patterns, timing, and an action plan.", featured:true }
] as const;
export type ProductSlug = (typeof PRODUCTS)[number]["slug"];
export const productBySlug = (slug:string) => PRODUCTS.find(product => product.slug === slug);
