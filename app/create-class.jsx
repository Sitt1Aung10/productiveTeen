import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Alert, Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { isProviderBanned, useAuth } from '../src/context/AuthContext';
import { useListings } from '../src/context/ListingsContext';
import { categories, toWesternDigits } from '../src/labels';
import { fallbackRegions, loadRegions } from '../src/locations';
import { pickLibraryImages } from '../src/pickProfilePhoto';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function CreateClass() {
  const { addListing, listings } = useListings();
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const existingCategory = (() => { try { return localStorage.getItem('loop-local:category:' + user?.id); } catch { return null; } })() || listings.find((item) => String(item.provider?.id) === String(user?.id))?.category || null;
  const banned = isProviderBanned(user);
  const [step, setStep] = useState(1);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(existingCategory || 'Music');
  const [ages, setAges] = useState('13–19');
  const [schedule, setSchedule] = useState('စနေနေ့ · မနက် ၁၁:၀၀');
  const [price, setPrice] = useState('20000');
  const [currency, setCurrency] = useState('MMK');
  const [isFree, setIsFree] = useState(false);
  const [primaryPhone, setPrimaryPhone] = useState('');
  const [secondaryPhone, setSecondaryPhone] = useState('');
  const [regions, setRegions] = useState(fallbackRegions);
  const [regionId, setRegionId] = useState(null);
  const [stateId, setStateId] = useState(null);
  const [locationDetail, setLocationDetail] = useState('');
  const [usingSeed, setUsingSeed] = useState(false);
  const [newListingId, setNewListingId] = useState(null);
  const [images, setImages] = useState([]);
  const [givesCertification, setGivesCertification] = useState(false);
  const [classMode, setClassMode] = useState('physical');
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);
  const selectedRegion = regions.find((region) => String(region.id) === String(regionId)) ?? null;
  const selectedState = selectedRegion?.states?.find((state) => String(state.id) === String(stateId)) ?? null;

  useEffect(() => {
    let active = true;
    loadRegions().then((result) => {
      if (!active) return;
      setRegions(result.regions);
      setUsingSeed(!result.ok);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (newListingId) {
      router.replace({ pathname: '/boost', params: { listingId: newListingId } });
    }
  }, [newListingId]);

  const chooseImage = async () => {
    const picked = await pickLibraryImages({ multiple: true, limit: 8 });
    if (!picked.ok) {
      if (!picked.canceled && picked.error) Alert.alert('ဓာတ်ပုံ', picked.error);
      return;
    }
    setImages((current) => {
      const next = [...current];
      picked.images.forEach((image) => {
        if (next.length >= 8 || next.some((item) => item.uri === image.uri)) return;
        next.push(image);
      });
      return next;
    });
  };

  const next = async () => {
    if (savingRef.current || saving) return;
    if (banned) {
      Alert.alert('အကောင့်ပိတ်ထားသည်', 'ဤသင်တန်းပေးသူအကောင့်ကို ယာယီပိတ်ထားသဖြင့် သင်တန်းတင်၍ မရပါ။');
      return;
    }
    if (step === 1 && (!title.trim() || !description.trim())) {
      Alert.alert('အချက်အလက် ဖြည့်ပါ', 'သင်တန်းအမည်နှင့် ဖော်ပြချက်ကို ဖြည့်ပေးပါ။');
      return;
    }
    if (step === 2 && (!selectedRegion || !selectedState)) {
      Alert.alert('နေရာရွေးပါ', 'သင်တန်းရှိရာ တိုင်းဒေသနှင့် မြို့နယ်ကို ရွေးပါ။');
      return;
    }
    if (step === 2 && classMode === 'physical' && !locationDetail.trim()) {
      Alert.alert('နေရာအသေးစိတ် ဖြည့်ပါ', 'လမ်း၊ ရပ်ကွက် သို့မဟုတ် အနီးအနား အဆောက်အအုံကို ဖြည့်ပါ။');
      return;
    }
    const numericPrice = Number(toWesternDigits(price));
    if (step === 3 && (!schedule.trim() || (!isFree && (!Number.isFinite(numericPrice) || numericPrice <= 0)))) {
      Alert.alert('အချိန်နှင့် ဈေးနှုန်း စစ်ဆေးပါ', 'သင်တန်းအချိန်နှင့် ဈေးနှုန်းကို မှန်ကန်စွာ ဖြည့်ပေးပါ။');
      return;
    }
    if (step < 5) {
      setStep(step + 1);
      return;
    }
    if (!primaryPhone.trim()) {
      Alert.alert('အဓိက ဖုန်းနံပါတ် ဖြည့်ပါ', 'ဆက်သွယ်ရန် အဓိက ဖုန်းနံပါတ် လိုအပ်ပါသည်။');
      return;
    }
    if (!selectedRegion || !selectedState) {
      Alert.alert('နေရာရွေးပါ', 'သင်တန်းရှိရာ တိုင်းဒေသနှင့် မြို့နယ်ကို ရွေးပါ။');
      setStep(2);
      return;
    }
    if (classMode === 'physical' && !locationDetail.trim()) {
      Alert.alert('နေရာအသေးစိတ် ဖြည့်ပါ', 'လမ်း၊ ရပ်ကွက် သို့မဟုတ် အနီးအနား အဆောက်အအုံကို ဖြည့်ပါ။');
      setStep(2);
      return;
    }
    const ageValues = toWesternDigits(ages).match(/\d+/g)?.map(Number) ?? [13, 19];
    savingRef.current = true;
    setSaving(true);
    const result = await addListing({
      title: title.trim(), description: description.trim(), category, providerType: user?.providerType || null,
      ageMin: ageValues[0] ?? 13, ageMax: ageValues[1] ?? 19,
      schedule: schedule.trim(), price: isFree ? 0 : numericPrice, currency,
      isFree, primaryPhone: primaryPhone.trim(), secondaryPhone: secondaryPhone.trim(),
      regionId: selectedRegion.id, stateId: selectedState.id,
      regionName: selectedRegion.name, stateName: selectedState.name,
      locationDetail: locationDetail.trim(),
      location: [locationDetail.trim(), selectedState.name, selectedRegion.name].filter(Boolean).join(' · '),
      givesCertification, classMode,
      ...(images.length ? { images, image: images[0] } : {}),
    });
    if (result?.ok || result?.id || result?.post?.id) {
      try { localStorage.setItem('loop-local:category:' + user?.id, category); } catch {}
      setNewListingId(result.id || result.post?.id);
      return;
    }
    savingRef.current = false;
    setSaving(false);
    Alert.alert('သင်တန်းတင်၍ မရပါ', result?.error || 'ဆာဗာနှင့် ချိတ်ဆက်၍ မရပါ။');
  };

  return <KeyboardAvoidingView style={s.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
    <View style={[s.top,{paddingTop:insets.top+10}]}>
      <Pressable onPress={() => step > 1 ? setStep(step - 1) : router.back()} style={s.back}><Ionicons name="arrow-back" size={21} color="#33384A" /></Pressable>
      <Text style={s.topTitle}>သင်တန်းအသစ်တင်ရန်</Text><Text style={s.stepText}>{step}/5</Text>
    </View>
    <View style={s.progress}><View style={[s.progressFill, { width: `${step * 20}%` }]} /></View>
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.body}>
      {banned ? <Text style={s.note}>ဤသင်တန်းပေးသူအကောင့်ကို ယာယီပိတ်ထားသဖြင့် သင်တန်းတင်၍ မရပါ။</Text> : null}
      {step === 1 && <>
        <Text style={s.title}>သင်တန်းအကြောင်း</Text><Text style={s.subtitle}>ကျောင်းသားများ သိလိုသည့် အချက်အလက်များ ဖြည့်ပါ။</Text>
        <Text style={s.label}>သင်တန်းအမည်</Text><TextInput value={title} onChangeText={setTitle} placeholder="ဥပမာ - အခြေခံ ဂစ်တာသင်တန်း" style={s.input} maxLength={60} />
        <Text style={s.label}>ဖော်ပြချက်</Text><TextInput value={description} onChangeText={setDescription} placeholder="သင်တန်းတွင် ဘာတွေ သင်ယူရမလဲ?" style={[s.input, s.multiline]} multiline textAlignVertical="top" maxLength={400} />
        <Text style={s.label}>Which category best fits your class?</Text><View style={s.categories}>{categories.map((item) => { const locked = Boolean(existingCategory && item.value !== existingCategory); return <Pressable key={item.value} onPress={() => { if (locked) { Alert.alert('Category locked', 'Your free plan includes one class category. Buy a package to post in another category.', [{text:'Not now',style:'cancel'},{text:'View packages',onPress:()=>router.push('/boost')}]); return; } setCategory(item.value); }} style={[s.category, category === item.value && s.categorySelected, locked && s.lockedCategory]} accessibilityRole="button" accessibilityState={{disabled:locked}}><View style={s.categoryLabel}>{locked ? <Ionicons name="lock-closed-outline" size={13} color="#858B99" /> : null}<Text style={[s.categoryText, category === item.value && s.categoryTextSelected]}>{item.label}</Text></View></Pressable>; })}</View>{existingCategory ? <Text style={s.freeHint}>Free category: {categories.find((item)=>item.value===existingCategory)?.label || existingCategory}. Other categories require a package.</Text> : <Text style={s.freeHint}>Choose one category. Other categories will require a package next time.</Text>}
        <Text style={s.label}>အသက်အရွယ်</Text><TextInput value={ages} onChangeText={setAges} placeholder="၁၃–၁၉" style={s.input} />
        <Text style={s.label}>သင်တန်းပုံစံ</Text>
        <View style={s.currencyRow}>{[['physical', 'နေရာတွင် လာတက်ရမည်'], ['online', 'အွန်လိုင်း']].map(([value, label]) => <Pressable key={value} onPress={() => setClassMode(value)} style={[s.currencyOption, classMode === value && s.currencySelected]}><Text style={[s.categoryText, classMode === value && s.categoryTextSelected]}>{label}</Text></Pressable>)}</View>
        <Pressable onPress={() => setGivesCertification((current) => !current)} style={s.freeOption}><View style={[s.checkbox, givesCertification && s.checkboxActive]}>{givesCertification ? <Ionicons name="checkmark" size={14} color="#fff" /> : null}</View><View><Text style={s.freeTitle}>လက်မှတ်ထုတ်ပေးသည်</Text><Text style={s.freeHint}>{givesCertification ? 'ဤသင်တန်းက လက်မှတ်ထုတ်ပေးသည်' : 'ဤသင်တန်းက လက်မှတ်မထုတ်ပါ'}</Text></View></Pressable>
      </>}
      {step === 2 && <>
        <Text style={s.title}>သင်တန်းရှိရာ နေရာ</Text><Text style={s.subtitle}>တိုင်းဒေသကို ရွေးပြီးမှ မြို့နယ်ကို ရွေးပါ။</Text>
        {usingSeed ? <Text style={s.note}>နမူနာ တိုင်းဒေသနှင့် မြို့နယ်များကို ပြထားသည်။</Text> : null}
        <Text style={s.label}>တိုင်းဒေသ</Text>
        <View style={s.categories}>{regions.map((region) => <Pressable key={String(region.id)} onPress={() => { setRegionId(region.id); setStateId(null); }} style={[s.category, String(regionId) === String(region.id) && s.categorySelected]}><Text style={[s.categoryText, String(regionId) === String(region.id) && s.categoryTextSelected]}>{region.name}</Text></Pressable>)}</View>
        <Text style={s.label}>မြို့နယ်</Text>
        {selectedRegion ? <View style={s.categories}>{selectedRegion.states.map((state) => <Pressable key={String(state.id)} onPress={() => setStateId(state.id)} style={[s.category, String(stateId) === String(state.id) && s.categorySelected]}><Text style={[s.categoryText, String(stateId) === String(state.id) && s.categoryTextSelected]}>{state.name}</Text></Pressable>)}{selectedRegion.states.length === 0 ? <Text style={s.freeHint}>ဤတိုင်းဒေသတွင် မြို့နယ် မရှိသေးပါ။</Text> : null}</View> : <Text style={s.freeHint}>တိုင်းဒေသကို အရင်ရွေးပါ။</Text>}
        <Text style={s.label}>နေရာအသေးစိတ်{classMode === 'physical' ? ' *' : ''}</Text>
        <TextInput value={locationDetail} onChangeText={setLocationDetail} placeholder="ဥပမာ - အမှတ် ၁၂၊ ဗိုလ်ချုပ်လမ်း၊ ဈေးအနီး" style={[s.input, s.multiline]} multiline textAlignVertical="top" maxLength={200} />
        <Text style={s.freeHint}>{classMode === 'physical' ? 'လာတက်မည့်သူများ ရှာနိုင်ရန် လမ်း၊ ရပ်ကွက် သို့မဟုတ် မှတ်တိုင်ကို ရေးပါ။' : 'အွန်လိုင်းသင်တန်းဖြစ်ပါက နေရာအသေးစိတ်ကို ရွေးချယ်ဖြည့်နိုင်ပါသည်။'}</Text>
      </>}
      {step === 3 && <>
        <Text style={s.title}>အချိန်နှင့် ဈေးနှုန်း</Text><Text style={s.subtitle}>တက်ရောက်မည့်သူများ အချိန်နှင့် ကုန်ကျစရိတ်ကို သိနိုင်ရန် ဖြည့်ပါ။</Text>
        <Text style={s.label}>သင်တန်းအချိန်</Text><TextInput value={schedule} onChangeText={setSchedule} placeholder="ဥပမာ - စနေနေ့ · မနက် ၁၁:၀၀" style={s.input} />
        <Text style={s.label}>ငွေကြေးအမျိုးအစား</Text><View style={s.currencyRow}>{[['MMK', 'မြန်မာကျပ် (MMK)'], ['USD', 'အမေရိကန်ဒေါ်လာ (USD)']].map(([value, label]) => <Pressable key={value} onPress={() => setCurrency(value)} style={[s.currencyOption, currency === value && s.currencySelected]}><Text style={[s.categoryText, currency === value && s.categoryTextSelected]}>{label}</Text></Pressable>)}</View>
        <Pressable onPress={() => setIsFree(!isFree)} style={s.freeOption}><View style={[s.checkbox, isFree && s.checkboxActive]}>{isFree && <Ionicons name="checkmark" size={14} color="#fff" />}</View><View><Text style={s.freeTitle}>အခမဲ့ သင်တန်း</Text><Text style={s.freeHint}>အခမဲ့ဖြစ်ပါက ဈေးနှုန်း မလိုအပ်ပါ။</Text></View></Pressable>
        {!isFree && <><Text style={s.label}>တစ်ကြိမ်စာ ဈေးနှုန်း ({currency})</Text><View style={s.priceInput}><Text style={s.dollar}>{currency === 'MMK' ? 'ကျပ်' : '$'}</Text><TextInput value={price} onChangeText={setPrice} keyboardType="decimal-pad" placeholder={currency === 'MMK' ? '၂၀၀၀၀' : '20'} style={{ flex: 1, color: '#20243A', fontSize: 15 }} /></View></>}
        <View style={s.hint}><Ionicons name="information-circle-outline" size={18} color="#C4622D" /><Text style={s.hintText}>တင်ပြီးနောက် သင်တန်းအချိန်နှင့် ဈေးနှုန်းကို ပြင်ဆင်နိုင်ပါသည်။</Text></View>
      </>}
      {step === 4 && <>
        <Text style={s.title}>သင်တန်းဓာတ်ပုံ</Text><Text style={s.subtitle}>ဓာတ်ပုံတစ်ပုံထက် ပိုရွေးနိုင်ပါသည်။ ပထမဓာတ်ပုံကို မျက်နှာဖုံးအဖြစ် ပြပါမည်။</Text>
        <Pressable style={s.upload} onPress={chooseImage} accessibilityRole="button" accessibilityLabel="သင်တန်းဓာတ်ပုံ ရွေးရန်"><View style={s.uploadIcon}><Ionicons name="images-outline" size={28} color="#C4622D" /></View><Text style={s.uploadTitle}>{images.length ? `ဓာတ်ပုံ ${images.length} ပုံ ရွေးပြီးပါပြီ` : 'သင်တန်းဓာတ်ပုံ ထည့်ရန်'}</Text><Text style={s.uploadSub}>{images.length ? 'နောက်ထပ်ဓာတ်ပုံ ထပ်ရွေးနိုင်ပါသည်' : 'နောက်မှလည်း ထည့်နိုင်ပါသည်'}</Text><Text style={s.uploadButton}>{images.length ? 'ဓာတ်ပုံထပ်ရွေးရန်' : 'ဓာတ်ပုံရွေးရန်'}</Text></Pressable>
        {images.length ? <View style={s.thumbRow}>{images.map((image, index) => <View key={image.uri} style={s.thumbWrap}><Image source={{ uri: image.uri }} style={s.thumb} /><Pressable onPress={() => setImages((current) => current.filter((item) => item.uri !== image.uri))} style={s.thumbRemove} accessibilityRole="button" accessibilityLabel="ဓာတ်ပုံဖယ်ရန်"><Ionicons name="close" size={14} color="#fff" /></Pressable>{index === 0 ? <Text style={s.coverTag}>မျက်နှာဖုံး</Text> : null}</View>)}</View> : null}
        <View style={s.hint}><Ionicons name="shield-checkmark-outline" size={18} color="#12A889" /><Text style={s.hintText}>အသက် ၁၃–၁၉ နှစ်အရွယ် လူငယ်များအတွက် သင့်လျော်သော ဓာတ်ပုံကိုသာ အသုံးပြုပါ။</Text></View>
      </>}
      {step === 5 && <>
        <Text style={s.title}>ဆက်သွယ်ရန် ဖုန်းနံပါတ်</Text><Text style={s.subtitle}>သင်တန်းအကြောင်း မေးမြန်းရန် ဆက်သွယ်နိုင်မည့် နံပါတ်များ ဖြည့်ပါ။</Text>
        <Text style={s.label}>အဓိက ဖုန်းနံပါတ် *</Text><TextInput value={primaryPhone} onChangeText={setPrimaryPhone} placeholder="ဥပမာ - 09 123 456 789" style={s.input} keyboardType="phone-pad" />
        <Text style={s.label}>အရန် ဖုန်းနံပါတ် (ရွေးချယ်နိုင်သည်)</Text><TextInput value={secondaryPhone} onChangeText={setSecondaryPhone} placeholder="ဥပမာ - 09 987 654 321" style={s.input} keyboardType="phone-pad" />
        <View style={s.hint}><Ionicons name="information-circle-outline" size={18} color="#C4622D" /><Text style={s.hintText}>အဓိကဖုန်းနံပါတ် မဖြစ်မနေလိုအပ်ပြီး အရန်နံပါတ်မှာ ရွေးချယ်နိုင်ပါသည်။</Text></View>
      </>}
    </ScrollView>
    <View style={[s.footer,{paddingBottom:Math.max(insets.bottom,16)}]}><Pressable onPress={next} style={[s.next, saving && { opacity: 0.7 }]} disabled={saving}><Text style={s.nextText}>{saving ? 'တင်နေသည်…' : step === 5 ? 'သင်တန်းတင်ပြီး ဆက်လုပ်ရန်' : 'ဆက်လုပ်ရန်'}</Text><Ionicons name="arrow-forward" size={18} color="#fff" /></Pressable></View>
  </KeyboardAvoidingView>;
}

const s = StyleSheet.create({screen:{flex:1,backgroundColor:'#FBF6F2'},top:{paddingHorizontal:20,paddingBottom:16,flexDirection:'row',alignItems:'center',gap:12},back:{width:38,height:38,borderRadius:13,backgroundColor:'#fff',alignItems:'center',justifyContent:'center'},topTitle:{fontSize:16,fontWeight:'800',color:'#20243A',flex:1},stepText:{color:'#828899',fontSize:12,fontWeight:'700'},progress:{height:4,backgroundColor:'#E8E9F0'},progressFill:{height:4,backgroundColor:'#C4622D'},body:{padding:22,paddingBottom:30},title:{fontSize:25,fontWeight:'900',color:'#20243A'},subtitle:{fontSize:13,color:'#898F9E',marginTop:6,marginBottom:25},note:{fontSize:12,color:'#9A5B32',lineHeight:18,marginBottom:12},label:{fontSize:12,fontWeight:'800',color:'#696F7E',marginBottom:8,marginTop:16},input:{backgroundColor:'#fff',borderRadius:14,borderWidth:1,borderColor:'#ECEEF4',paddingHorizontal:14,paddingVertical:14,fontSize:14,color:'#20243A'},multiline:{height:115,paddingTop:13},categories:{flexDirection:'row',flexWrap:'wrap',gap:8},category:{backgroundColor:'#fff',paddingVertical:10,paddingHorizontal:13,borderRadius:18,borderWidth:1,borderColor:'#ECEEF4'},categorySelected:{backgroundColor:'#C4622D',borderColor:'#C4622D'},lockedCategory:{opacity:0.6},categoryLabel:{flexDirection:'row',alignItems:'center',gap:4},categoryText:{fontSize:12,fontWeight:'700',color:'#686E7D'},categoryTextSelected:{color:'#fff'},currencyRow:{flexDirection:'row',gap:8},currencyOption:{flex:1,backgroundColor:'#fff',paddingHorizontal:10,paddingVertical:13,borderRadius:14,borderWidth:1,borderColor:'#ECEEF4',alignItems:'center'},currencySelected:{backgroundColor:'#C4622D',borderColor:'#C4622D'},freeOption:{marginTop:16,backgroundColor:'#fff',padding:13,borderRadius:14,borderWidth:1,borderColor:'#ECEEF4',flexDirection:'row',alignItems:'center',gap:10},checkbox:{width:21,height:21,borderWidth:1.5,borderColor:'#B9BECA',borderRadius:6,alignItems:'center',justifyContent:'center'},checkboxActive:{backgroundColor:'#12A889',borderColor:'#12A889'},freeTitle:{fontSize:13,fontWeight:'800',color:'#34394D'},freeHint:{fontSize:11,color:'#858B99',marginTop:3},priceInput:{backgroundColor:'#fff',borderRadius:14,borderWidth:1,borderColor:'#ECEEF4',paddingHorizontal:14,height:52,flexDirection:'row',alignItems:'center',gap:8},dollar:{fontSize:13,fontWeight:'700',color:'#7E8493'},hint:{backgroundColor:'#F8EBE3',padding:13,borderRadius:13,marginTop:20,flexDirection:'row',gap:9,alignItems:'flex-start'},hintText:{flex:1,fontSize:12,color:'#62687A',lineHeight:18},upload:{backgroundColor:'#fff',borderWidth:1,borderColor:'#E7E8F1',borderStyle:'dashed',borderRadius:20,padding:25,alignItems:'center',marginTop:8},uploadIcon:{height:58,width:58,borderRadius:18,backgroundColor:'#F8EBE3',alignItems:'center',justifyContent:'center'},uploadTitle:{fontSize:15,fontWeight:'800',color:'#20243A',marginTop:12},uploadSub:{fontSize:11,color:'#9298A5',marginTop:5},uploadButton:{marginTop:15,paddingHorizontal:18,paddingVertical:10,backgroundColor:'#F8EBE3',borderRadius:20,color:'#C4622D',fontSize:12,fontWeight:'800',overflow:'hidden'},preview:{width:'100%',height:180,borderRadius:14,backgroundColor:'#E8EAF2'},thumbRow:{flexDirection:'row',flexWrap:'wrap',gap:8,marginTop:12},thumbWrap:{width:104,height:78,borderRadius:12,overflow:'hidden',backgroundColor:'#E8EAF2'},thumb:{width:'100%',height:'100%'},thumbRemove:{position:'absolute',top:4,right:4,width:22,height:22,borderRadius:11,backgroundColor:'#20243ACC',alignItems:'center',justifyContent:'center'},coverTag:{position:'absolute',left:4,bottom:4,backgroundColor:'#C4622D',color:'#fff',fontSize:9,fontWeight:'800',paddingHorizontal:6,paddingVertical:2,borderRadius:8,overflow:'hidden'},footer:{padding:18,paddingBottom:16,backgroundColor:'#fff',borderTopWidth:1,borderColor:'#ECEEF4'},next:{height:53,borderRadius:15,backgroundColor:'#C4622D',alignItems:'center',justifyContent:'center',flexDirection:'row',gap:9},nextText:{color:'#fff',fontSize:14,fontWeight:'800'}});
