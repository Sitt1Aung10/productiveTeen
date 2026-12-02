import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Image, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../src/context/AuthContext';
import { useListings } from '../src/context/ListingsContext';
import { adPackages, formatKyat, studentPackage } from '../src/data';
import { pickLibraryImages } from '../src/pickProfilePhoto';

function advertiseCopy(pack, listingTitle) {
  const price = formatKyat(pack.price);
  if (pack.id === 'student-search') {
    return [
      `「${pack.name}」 အစီအစဉ်သည် ${price} ဖြစ်ပါသည်။`,
      pack.description,
      'ငွေလွှဲဘောက်ချာ ဓာတ်ပုံကို ပူးတွဲပေးရပါမည်။ စီမံခန့်ခွဲသူက ဘောက်ချာကို စစ်ဆေးပြီး လက်ခံမှ ငွေပေးချေပြီးသားအဖြစ် မှတ်ပါသည်။',
    ];
  }
  const subject = listingTitle || 'ရွေးထားသော သင်တန်း';
  const length = pack.durationDays ? ` ဤအစီအစဉ်သည် ${price} ဖြစ်ပြီး ${pack.durationDays} ရက် ကြာပါသည်။` : ` ဤအစီအစဉ်သည် ${price} ဖြစ်ပါသည်။`;
  return [
    `${subject} ကို 「${pack.name}」 အစီအစဉ်ဖြင့် ကြော်ငြာပါမည်။`,
    `${pack.description}${length}`,
    pack.id === 'banner'
      ? 'ဝယ်ယူပြီးသည်နှင့် သင်တန်းကို ပင်မစာမျက်နှာရှိ အက်ပ်ဘန်နာတွင် ၇ ရက် ဖော်ပြပါသည်။'
      : 'ဝယ်ယူပြီးသည်နှင့် သင်တန်းကို သတ်မှတ်ထားသော လူဦးရေ ၀န်းကျင်ထိ ပို့ဆောင်ပေးပါသည်။',
    'စီမံခန့်ခွဲသူက ဘောက်ချာကို စစ်ဆေးပြီး လက်ခံမှ ငွေပေးချေပြီးသားအဖြစ် မှတ်ပါသည်။ ဤဝယ်ယူမှုသည် Verified(Bluemark) မရပါ။',
  ];
}

function CheckoutSheet({ pack, listingTitle, voucher, buying, onClose, onPick, onClear, onBuy }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={s.backdrop}>
      <Pressable style={s.backdropTap} onPress={buying ? undefined : onClose} accessibilityLabel="ပိတ်ရန်" />
      <View style={[s.sheet, { paddingBottom: Math.max(insets.bottom, 16), maxHeight: '92%' }]}>
        <View style={s.sheetTop}>
          <View style={{ flex: 1 }}>
            <Text style={s.sheetKicker}>ကြော်ငြာအစီအစဉ်</Text>
            <Text style={s.sheetTitle}>{pack.name}</Text>
          </View>
          <Pressable onPress={onClose} disabled={buying} style={s.back} accessibilityRole="button" accessibilityLabel="ပိတ်ရန်">
            <Ionicons name="close" size={22} color="#33384A" />
          </Pressable>
        </View>
        <ScrollView style={s.sheetScroll} contentContainerStyle={s.sheetBody} keyboardShouldPersistTaps="handled">
          <View style={s.priceRow}>
            <Text style={s.sheetPrice}>{formatKyat(pack.price)}</Text>
            {pack.durationDays ? <Text style={s.sheetDuration}>{pack.durationDays} ရက်</Text> : null}
          </View>
          {advertiseCopy(pack, listingTitle).map((line) => (
            <Text key={line} style={s.explain}>{line}</Text>
          ))}
          <Text style={s.featureLabel}>ကြော်ငြာတွင် ပါဝင်သည်</Text>
          {pack.features.map((feature) => (
            <View key={feature} style={s.featureRow}>
              <Ionicons name="checkmark-circle" size={16} color={pack.color} />
              <Text style={s.featureText}>{feature}</Text>
            </View>
          ))}
          <Text style={s.featureLabel}>ငွေလွှဲဘောက်ချာ</Text>
          <Text style={s.explain}>အက်ဒမင် စစ်ဆေးရန် ဘောက်ချာ သို့မဟုတ် ငွေလွှဲပြေစာ ဓာတ်ပုံတစ်ပုံ ပူးတွဲပါ။</Text>
          <Pressable onPress={onPick} disabled={buying} style={s.pick} accessibilityRole="button">
            <Ionicons name="image-outline" size={18} color="#C4622D" />
            <Text style={s.pickText}>{voucher ? 'ဘောက်ချာဓာတ်ပုံ ပြောင်းရန်' : 'ဘောက်ချာဓာတ်ပုံ ရွေးရန်'}</Text>
          </Pressable>
          {voucher?.uri ? (
            <View style={s.previewWrap}>
              <Image source={{ uri: voucher.uri }} style={s.voucherImage} />
              <Pressable onPress={onClear} disabled={buying} accessibilityRole="button" accessibilityLabel="ဘောက်ချာဖယ်ရန်">
                <Text style={s.clearText}>ဖယ်ရန်</Text>
              </Pressable>
            </View>
          ) : null}
          <Pressable onPress={onBuy} disabled={buying} style={[s.checkout, (!voucher || buying) && s.checkoutDisabled]} accessibilityRole="button">
            <Text style={s.checkoutText}>{buying ? 'ပို့နေသည်…' : `ဝယ်ယူရန် · ${formatKyat(pack.price)}`}</Text>
            {buying ? null : <Ionicons name="arrow-forward" size={18} color="#fff" />}
          </Pressable>
          <Text style={s.terms}>ဘောက်ချာဓာတ်ပုံ ပူးတွဲပြီးမှ ဝယ်ယူနိုင်ပါသည်။</Text>
        </ScrollView>
      </View>
    </View>
  );
}

export default function BoostScreen() {
  const { listingId: initialId } = useLocalSearchParams();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { listings, applyBoost } = useListings();
  const isStudent = user?.role === 'student';
  const packages = isStudent ? [studentPackage] : adPackages;
  const own = listings.filter((item) => String(item.provider?.id) === String(user?.id));
  const choices = own.length ? own : listings;
  const [listingId, setListingId] = useState(initialId ?? own[0]?.id ?? listings[0]?.id);
  const [openId, setOpenId] = useState(null);
  const [voucher, setVoucher] = useState(null);
  const [buying, setBuying] = useState(false);
  const [checkoutDone, setCheckoutDone] = useState(false);
  const pack = packages.find((item) => item.id === openId) ?? null;
  const listing = choices.find((item) => String(item.id) === String(listingId));

  useEffect(() => {
    if (checkoutDone) router.replace(isStudent ? '/(tabs)/profile' : '/(tabs)/provider');
  }, [checkoutDone, isStudent]);

  const openPackage = (id) => {
    setVoucher(null);
    setOpenId(id);
  };

  const chooseVoucher = async () => {
    const picked = await pickLibraryImages({ multiple: false, limit: 1 });
    if (!picked.ok) {
      if (!picked.canceled && picked.error) Alert.alert('ဓာတ်ပုံ', picked.error);
      return;
    }
    setVoucher(picked.images[0]);
  };

  const buy = async () => {
    if (buying || !pack) return;
    if (!isStudent && !listingId) {
      Alert.alert('သင်တန်းကို ရွေးပါ', 'ကြော်ငြာမြှင့်တင်ရန် သင်တန်းအသစ်တင်ပါ။');
      return;
    }
    if (!voucher) {
      Alert.alert('ဘောက်ချာလိုအပ်သည်', 'ငွေလွှဲဘောက်ချာ ဓာတ်ပုံကို ပူးတွဲပါ။');
      return;
    }
    setBuying(true);
    const result = await applyBoost(isStudent ? null : listingId, pack.id, voucher);
    setBuying(false);
    if (!result?.ok) {
      Alert.alert('မြှင့်တင်၍ မရပါ', result?.error || 'ဆာဗာနှင့် ချိတ်ဆက်၍ မရပါ။');
      return;
    }
    Alert.alert(
      'ဘောက်ချာ ပို့ပြီးပါပြီ',
      `${pack.name} · ${formatKyat(pack.price)}${pack.durationDays ? ` · ${pack.durationDays} ရက်` : ''}။ စီမံခန့်ခွဲသူက ဘောက်ချာကို စစ်ဆေးပြီး လက်ခံမှ ငွေပေးချေပြီးသား ဖြစ်ပါမည်။`,
      [{ text: 'ကောင်းပါပြီ', onPress: () => setCheckoutDone(true) }],
    );
  };

  return (
    <View style={s.screen}>
      <View style={[s.top,{paddingTop:insets.top+10}]}>
        <Pressable onPress={() => router.back()} style={s.back} accessibilityRole="button" accessibilityLabel="ပိတ်ရန်">
          <Ionicons name="close" size={22} color="#33384A" />
        </Pressable>
        <Text style={s.topTitle}>{isStudent ? 'သင်တန်းများ ပိုမိုရှာဖွေရန်' : 'သင်တန်းကို ကြော်ငြာမြှင့်တင်ရန်'}</Text>
        <View style={{ width: 38 }} />
      </View>
      <ScrollView contentContainerStyle={[s.body,{paddingBottom:insets.bottom+28}]}>
        <View style={s.hero}>
          <View style={s.heroIcon}><Ionicons name="flash" size={25} color="#FF8A4C" /></View>
          <Text style={s.title}>{isStudent ? 'သင်တန်းများ ပိုမိုရှာဖွေပါ' : 'ဒေသတွင်းတွင် ပိုမိုထင်ရှားပါ'}</Text>
          <Text style={s.subtitle}>{isStudent ? 'သင်တန်းများ ပိုမိုရှာဖွေရန် အစီအစဉ်ကို နှိပ်ပြီး ဘောက်ချာပူးတွဲကာ ဝယ်ယူပါ။' : 'သင့်အနီးအနားရှိ လူငယ်များနှင့် မိသားစုများထံ သင်တန်းကို ပိုမိုရောက်ရှိစေပါ။ အစီအစဉ်ကို နှိပ်ပြီး ဘောက်ချာပူးတွဲကာ ဝယ်ယူပါ။'}</Text>
        </View>
        {isStudent ? null : (
          <>
            <Text style={s.label}>မြှင့်တင်မည့် သင်တန်းကို ရွေးပါ</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              {choices.map((item) => (
                <Pressable key={item.id} onPress={() => setListingId(item.id)} style={[s.listing, String(listingId) === String(item.id) && s.listingSelected]}>
                  <Text numberOfLines={1} style={[s.listingText, String(listingId) === String(item.id) && { color: '#C4622D' }]}>{item.title}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </>
        )}
        <Text style={[s.label, { marginTop: 22 }]}>{isStudent ? 'ကျောင်းသားအစီအစဉ်' : 'ကြော်ငြာအစီအစဉ်'}</Text>
        {packages.map((item) => (
          <Pressable key={item.id} disabled onPress={() => openPackage(item.id)} style={[s.package, s.packageLocked]} accessibilityRole="button" accessibilityLabel={`${item.name} အစီအစဉ် · Coming Soon`} accessibilityState={{ disabled: true }}>
            <View style={[s.tierIcon, { backgroundColor: `${item.color}18` }]}>
              <Ionicons name={item.id === 'basic' ? 'megaphone' : item.id === 'pro' ? 'rocket' : item.id === 'banner' ? 'image' : item.id === 'student-search' ? 'search' : 'trophy'} size={18} color={item.color} />
            </View>
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
                <Text style={s.packageName}>{item.name}</Text>
                {item.id === 'pro' ? <Text style={s.popular}>လူကြိုက်များ</Text> : null}
              </View>
              <Text style={s.packageDesc}>{item.description}{item.durationDays ? ` · ${item.durationDays} ရက်` : ''}</Text>
              <Text style={s.features}>{item.features.join('  ·  ')}</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={s.packagePrice}>{formatKyat(item.price)}</Text>
              <View style={s.comingSoon}>
                <Ionicons name="lock-closed" size={11} color="#9A5A38" />
                <Text style={s.comingSoonText}>Coming Soon</Text>
              </View>
            </View>
          </Pressable>
        ))}
      </ScrollView>
      <Modal visible={pack !== null} animationType="slide" transparent onRequestClose={() => { if (!buying) setOpenId(null); }}>
        <SafeAreaProvider style={s.modalRoot}>
          {pack ? (
            <CheckoutSheet
              pack={pack}
              listingTitle={listing?.title}
              voucher={voucher}
              buying={buying}
              onClose={() => setOpenId(null)}
              onPick={chooseVoucher}
              onClear={() => setVoucher(null)}
              onBuy={buy}
            />
          ) : null}
        </SafeAreaProvider>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FBF6F2' },
  top: { paddingHorizontal: 20, paddingBottom: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  back: { width: 38, height: 38, borderRadius: 13, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center' },
  topTitle: { fontSize: 16, fontWeight: '800', color: '#20243A' },
  body: { paddingHorizontal: 20, paddingBottom: 28 },
  hero: { alignItems: 'center', paddingVertical: 12 },
  heroIcon: { height: 55, width: 55, borderRadius: 18, backgroundColor: '#FFF0E6', alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 22, fontWeight: '900', color: '#20243A', marginTop: 11 },
  subtitle: { fontSize: 12, color: '#898F9E', marginTop: 5, textAlign: 'center', maxWidth: 300, lineHeight: 18 },
  label: { fontSize: 10, fontWeight: '900', letterSpacing: 1, color: '#737989', marginTop: 11, marginBottom: 9 },
  listing: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12, backgroundColor: '#fff', borderWidth: 1, borderColor: '#ECEEF4', maxWidth: 190 },
  listingSelected: { borderColor: '#C4622D', backgroundColor: '#F0EFFF' },
  listingText: { fontSize: 12, fontWeight: '700', color: '#626879' },
  package: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#ECEEF4', borderRadius: 17, padding: 13, marginBottom: 9, flexDirection: 'row', alignItems: 'center', gap: 10 },
  packageLocked: { opacity: 0.78 },
  comingSoon: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6, paddingHorizontal: 7, paddingVertical: 5, borderRadius: 8, backgroundColor: '#FFF1E9' },
  comingSoonText: { fontSize: 9, fontWeight: '800', color: '#9A5A38' },
  tierIcon: { width: 39, height: 39, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  packageName: { fontSize: 14, fontWeight: '900', color: '#25293D' },
  popular: { backgroundColor: '#FFF0E6', color: '#E97D3D', fontSize: 8, fontWeight: '900', paddingHorizontal: 6, paddingVertical: 3, borderRadius: 8 },
  packageDesc: { fontSize: 11, color: '#777E8D', marginTop: 4 },
  features: { fontSize: 9, color: '#999EAA', marginTop: 5 },
  packagePrice: { fontSize: 13, fontWeight: '900', color: '#25293D', textAlign: 'right', maxWidth: 88 },
  modalRoot: { flex: 1 },
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(32, 36, 58, 0.45)' },
  backdropTap: { flex: 1 },
  sheet: { backgroundColor: '#fff', borderTopLeftRadius: 22, borderTopRightRadius: 22, width: '100%', maxWidth: 520, alignSelf: 'center' },
  sheetScroll: { flexShrink: 1 },
  sheetTop: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 18, paddingTop: 16, paddingBottom: 8 },
  sheetKicker: { fontSize: 11, fontWeight: '800', color: '#737989' },
  sheetTitle: { fontSize: 20, fontWeight: '900', color: '#20243A', marginTop: 2 },
  sheetBody: { paddingHorizontal: 18, paddingBottom: 8 },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 10, marginBottom: 8 },
  sheetPrice: { fontSize: 22, fontWeight: '900', color: '#20243A' },
  sheetDuration: { fontSize: 13, fontWeight: '800', color: '#C4622D' },
  explain: { fontSize: 13, color: '#4E5568', lineHeight: 20, marginBottom: 8 },
  featureLabel: { fontSize: 12, fontWeight: '900', color: '#20243A', marginTop: 6, marginBottom: 8 },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  featureText: { flex: 1, fontSize: 13, color: '#34394D', lineHeight: 18 },
  pick: { minHeight: 48, borderRadius: 14, borderWidth: 1, borderColor: '#E7C3B0', backgroundColor: '#FFF6F1', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 10 },
  pickText: { color: '#C4622D', fontWeight: '800', fontSize: 14 },
  previewWrap: { marginBottom: 12 },
  voucherImage: { width: '100%', height: 180, borderRadius: 14, backgroundColor: '#F3F4F8' },
  clearText: { color: '#D14343', fontWeight: '800', fontSize: 12, marginTop: 8 },
  checkout: { height: 52, borderRadius: 15, backgroundColor: '#C4622D', alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 9, marginTop: 8 },
  checkoutDisabled: { opacity: 0.45 },
  checkoutText: { color: '#fff', fontSize: 14, fontWeight: '900' },
  terms: { textAlign: 'center', fontSize: 11, color: '#9298A5', marginTop: 9, lineHeight: 16 },
});
