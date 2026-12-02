import { getRegions } from './api/api';

// Same ids and names as teen-BE regions. Used when GET /regions.php is offline.
export const fallbackRegions = [
  {
    id: 1,
    name: 'ရန်ကုန်တိုင်း',
    states: [
      { id: 1, name: 'ကမာရွတ်' },
      { id: 2, name: 'ဗဟန်း' },
      { id: 3, name: 'စမ်းချောင်း' },
      { id: 4, name: 'လှိုင်' },
      { id: 5, name: 'အင်းစိန်' },
    ],
  },
  {
    id: 2,
    name: 'မန္တလေးတိုင်း',
    states: [
      { id: 6, name: 'ချမ်းအေးသာစံ' },
      { id: 7, name: 'မဟာအောင်မြေ' },
      { id: 8, name: 'အမရပူရ' },
    ],
  },
  {
    id: 3,
    name: 'နေပြည်တော်',
    states: [
      { id: 9, name: 'ဇမ္ဗူသီရိ' },
      { id: 10, name: 'ဥတ္တရသီရိ' },
      { id: 11, name: 'ဒက္ခိဏသီရိ' },
    ],
  },
  {
    id: 4,
    name: 'ရှမ်းပြည်နယ်',
    states: [
      { id: 12, name: 'တောင်ကြီး' },
      { id: 13, name: 'လားရှိုး' },
      { id: 14, name: 'ကလော' },
    ],
  },
];

function normalizeRegions(regions) {
  return regions
    .filter((region) => region && region.id != null && region.name)
    .map((region) => ({
      id: region.id,
      name: region.name,
      states: Array.isArray(region.states)
        ? region.states
          .filter((state) => state && state.id != null && state.name)
          .map((state) => ({ id: state.id, name: state.name }))
        : [],
    }));
}

export async function loadRegions() {
  const result = await getRegions();
  const regions = Array.isArray(result?.regions) ? normalizeRegions(result.regions) : [];
  if (result?.ok && regions.length > 0) {
    return { ok: true, regions };
  }
  return {
    ok: false,
    regions: fallbackRegions,
    error: result?.error || 'ဆာဗာနှင့် ချိတ်ဆက်၍ မရပါ။',
  };
}
