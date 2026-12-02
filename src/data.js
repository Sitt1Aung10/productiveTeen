export function formatKyat(amount) {
  const value = Number(amount);
  const formatted = Number.isFinite(value) ? value.toLocaleString('en-US') : String(amount);
  return `${formatted} ကျပ်`;
}

export const adPackages = [
  { id: 'basic', name: 'အခြေခံ', price: 3000, durationDays: 3, scoreBoost: 20, description: 'Boost this post’s engagement score by +20. Up to 30% more appearances near the top of the feed for 3 days.', features: ['+20 engagement score', 'Up to 30% more top-feed appearances', '3 days'], color: '#6C63FF' },
  { id: 'pro', name: 'ပရို', price: 7000, durationDays: 7, scoreBoost: 40, description: 'Boost this post’s engagement score by +40. Up to 60% more appearances and banner display for 7 days.', features: ['+40 engagement score', 'Up to 60% more appearances', 'Banner display for 7 days'], color: '#FF8A4C' },
  { id: 'local-hero', name: 'ပရီမီယံ', price: 15000, description: 'သင့်သင်တန်းပို့စ်ကို လူ ၁၂၀၀ ခန့် မြင်တွေ့ပါမည်', features: ['လူ ၁၂၀၀ ခန့် မြင်တွေ့နိုင်ခြင်း'], color: '#12A889' },
  { id: 'banner', name: 'အက်ပ်ဘန်နာ', price: 50000, durationDays: 7, description: 'အက်ပ်ဘန်နာတွင် ၇ ရက် ဖော်ပြပါမည်', features: ['ပင်မစာမျက်နှာ ဘန်နာတွင် ဖော်ပြခြင်း', '၇ ရက်'], color: '#C4622D' },
];

export const studentPackage = {
  id: 'student-search',
  name: 'သင်တန်းများ ပိုမိုရှာဖွေရန်',
  price: 3000,
  description: 'သင်တန်းများ ပိုမိုရှာဖွေနိုင်ပါသည်',
  features: ['သင်တန်းများ ပိုမိုရှာဖွေခြင်း'],
  color: '#2F6FED',
};
export const initialListings = [
 { id:'1', title:'ဘတ်စကက်ဘော ကျွမ်းကျင်မှုသင်တန်း', description:'ခြေလှမ်းလှုပ်ရှားမှု၊ ယုံကြည်မှုနှင့် အသင်းလိုက်ကစားနည်းများကို ပျော်ရွှင်စွာ လေ့ကျင့်ပါ။', category:'Sports', provider:{id:'p1',name:'အရှေ့ပိုင်း ဘတ်စကက်ဘောကလပ်',verified:true,bluemark:true}, image:'https://images.unsplash.com/photo-1519861531473-9200262188bf?w=900',location:'ရန်ကုန်မြို့',distanceMiles:0.8,rating:4.9,reviewCount:42,price:18000,currency:'MMK',ageMin:13,ageMax:18,schedule:'အင်္ဂါနေ့ · ညနေ ၅:၃၀',featured:true,createdAt:'2026-10-01' },
 { id:'2', title:'ဂစ်တာအတူတီးဝိုင်း', description:'နှစ်သက်ရာသီချင်းများကို သင်ယူပြီး အခြားဂီတဝါသနာရှင်များနှင့် အတူတီးခတ်ပါ။', category:'Music', provider:{id:'p2',name:'အသံလှိုင်း စတူဒီယို',verified:true,bluemark:true}, image:'https://images.unsplash.com/photo-1510915361894-db8b60106cb1?w=900',location:'ရန်ကုန်မြို့',distanceMiles:1.2,rating:4.8,reviewCount:28,price:8,currency:'USD',ageMin:13,ageMax:19,schedule:'ဗုဒ္ဓဟူးနေ့ · ညနေ ၄:၀၀',featured:true,createdAt:'2026-10-02' },
 { id:'3', title:'ဖန်တီးမှု ပရိုဂရမ်ရေးဆွဲခြင်း', description:'အတွေ့အကြုံမလိုဘဲ ဂိမ်းများဖန်တီးရင်း ပရိုဂရမ်ရေးသားနည်းကို သင်ယူပါ။', category:'Tech', provider:{id:'p3',name:'ပစ်ဇယ် အကယ်ဒမီ',verified:true,bluemark:true}, image:'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=900',location:'ရန်ကုန်မြို့',distanceMiles:2.1,rating:4.7,reviewCount:19,price:25000,currency:'MMK',ageMin:14,ageMax:19,schedule:'စနေနေ့ · မနက် ၁၁:၀၀',createdAt:'2026-10-03' },
 { id:'4', title:'ပန်းချီနှင့် လက်မှုအနုပညာ', description:'အရောင်များနှင့် ပစ္စည်းအမျိုးမျိုးကို အသုံးပြုပြီး စိတ်ကူးစိတ်သန်းများကို ဖော်ထုတ်ပါ။', category:'Arts', provider:{id:'p4',name:'ဖန်တီးသူများနေရာ',verified:false,bluemark:false}, image:'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=900',location:'ရန်ကုန်မြို့',distanceMiles:2.8,rating:4.9,reviewCount:31,price:0,currency:'MMK',isFree:true,ageMin:13,ageMax:17,schedule:'သောကြာနေ့ · ညနေ ၄:၃၀',createdAt:'2026-10-04' },
 { id:'5', title:'ခေတ်ပေါ်အက အခြေခံသင်တန်း', description:'သံစဉ်နှင့် လှုပ်ရှားမှုကို လေ့လာပြီး စိတ်လှုပ်ရှားဖွယ် အကပုံစံများကို လေ့ကျင့်ပါ။', category:'Dance', provider:{id:'p5',name:'အကလှုပ်ရှားမှု စတူဒီယို',verified:true,bluemark:true}, image:'https://images.unsplash.com/photo-1504609813442-a8924e83f76e?w=900',location:'ရန်ကုန်မြို့',distanceMiles:3.4,rating:4.8,reviewCount:24,price:20000,currency:'MMK',ageMin:13,ageMax:19,schedule:'တနင်္လာနေ့ · ညနေ ၆:၀၀',createdAt:'2026-10-05' },
];
