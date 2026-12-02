export const categories = [
  { value: 'Music', label: 'ဂီတ' },
  { value: 'Sports', label: 'အားကစား' },
  { value: 'Tech', label: 'နည်းပညာ' },
  { value: 'Arts', label: 'အနုပညာ' },
  { value: 'Dance', label: 'အက' },
  { value: 'Languages', label: 'ဘာသာစကားများ' },
  { value: 'Nursing', label: 'သူနာပြု' },
  { value: 'Hospitality', label: 'ဧည့်ဝတ်ပြုရေး' },
  { value: 'Business Management', label: 'စီးပွားရေးစီမံခန့်ခွဲမှု' },
];

export const categoryLabels = Object.fromEntries(categories.map(({ value, label }) => [value, label]));

export function toWesternDigits(value) {
  return String(value).replace(/[၀-၉]/g, (digit) => String('၀၁၂၃၄၅၆၇၈၉'.indexOf(digit)));
}

export function formatClassPrice(item) {
  if (item.isFree || Number(item.price) === 0) return 'အခမဲ့';
  const amount = Number(item.price).toLocaleString('en-US');
  return item.currency === 'MMK' ? `${amount} ကျပ်` : `$${amount} USD`;
}
