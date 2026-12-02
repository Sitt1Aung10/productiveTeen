import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Image, ImageBackground, Modal, Pressable, ScrollView, Share, StyleSheet, Text, TextInput, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import * as ExpoLinking from 'expo-linking';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { hasBluemark } from '../../src/components/Bluemark';
import { ClassCard } from '../../src/components/ClassCard';
import { useAuth } from '../../src/context/AuthContext';
import { useListings } from '../../src/context/ListingsContext';
import { categories } from '../../src/labels';
import { recordPostEngagement } from '../../src/api/api';
const cities = [{ value: 'Yangon', label: 'ရန်ကုန်' }, { value: 'Mandalay', label: 'မန္တလေး' }];

function appendUnique(current, additions) {
  const byId = new Map(current.map((item) => [String(item.id), item]));
  additions.forEach((item) => byId.set(String(item.id), { ...byId.get(String(item.id)), ...item }));
  return [...byId.values()];
}

function BannerCarousel({ banners, onLayout, onActiveChange, activeIndex, shouldLoadImages }) {
  const scroller = useRef(null);
  const index = useRef(0);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    index.current = 0;
    onActiveChange?.(0);
    scroller.current?.scrollTo({ x: 0, animated: false });
  }, [banners.length, onActiveChange]);

  useEffect(() => {
    if (banners.length < 2 || width <= 0) return undefined;
    const timer = setInterval(() => {
      index.current = (index.current + 1) % banners.length;
      scroller.current?.scrollTo({ x: index.current * width, animated: true });
      onActiveChange?.(index.current);
    }, 2000);
    return () => clearInterval(timer);
  }, [banners.length, width, onActiveChange]);

  if (banners.length === 0) {
    return (
      <View style={s.bannerEmpty}>
        <Text style={s.bannerEmptyText}>သင့်သင်တန်းကို ဒီမှာ ကြော်ငြာပါ</Text>
      </View>
    );
  }

  return (
    <View onLayout={(event) => {
      const next = Math.round(event.nativeEvent.layout.width);
      if (next > 0 && next !== width) setWidth(next);
      onLayout?.(event);
    }}>
      <ScrollView
        ref={scroller}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(event) => {
          if (width <= 0) return;
          index.current = Math.round(event.nativeEvent.contentOffset.x / width);
          onActiveChange?.(index.current);
        }}
      >
        {banners.map((item, itemIndex) => (
          <Pressable key={item.id} style={[s.bannerSlide, width ? { width } : null]} onPress={() => router.push({ pathname: '/class/[id]', params: { id: item.id } })} accessibilityRole="button" accessibilityLabel={item.title}>
            <ImageBackground source={shouldLoadImages && itemIndex === activeIndex ? { uri: item.image } : undefined} imageStyle={{ borderRadius: 18 }} style={s.featureImage}>
              <View style={s.featureBadge}><Ionicons name="megaphone" size={12} color="#fff" /><Text style={s.featureBadgeText}> ကြော်ငြာ</Text></View>
              <View style={s.featureOverlay}>
                <Text style={s.featureName} numberOfLines={1}>{item.title}</Text>
                <Text style={s.featureDetail} numberOfLines={1}>{item.provider.name}{hasBluemark(item.provider) ? ' ' : ''}{hasBluemark(item.provider) ? <Ionicons name="checkmark-circle" size={12} color="#9EC0FF" /> : null}</Text>
              </View>
            </ImageBackground>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

export default function HomeScreen() {
  const { listings, savedIds, featuredListings, feedHasMore, feedLoadingMore, feedError, loadMoreListings, toggleSaved, searchListings } = useListings();
  const { user, token, signOut } = useAuth();
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [searchItems, setSearchItems] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchLoadingMore, setSearchLoadingMore] = useState(false);
  const [searchHasMore, setSearchHasMore] = useState(false);
  const [imageLoadedIds, setImageLoadedIds] = useState(new Set());
  const [activeBannerIndex, setActiveBannerIndex] = useState(0);
  const [bannerImageVisible, setBannerImageVisible] = useState(false);
  const insets = useSafeAreaInsets();
  const scrollRef = useRef(null);
  const cardLayouts = useRef(new Map());
  const bannerLayout = useRef(null);
  const activeBannerIndexRef = useRef(0);
  const bannersRef = useRef([]);
  const scrollMetrics = useRef({ offset: 0, height: 0 });
  const contentHeight = useRef(0);
  const searchPage = useRef(1);
  const searchHasMoreRef = useRef(false);
  const searchLoadingRef = useRef(false);
  const searchRequestId = useRef(0);
  const [city, setCity] = useState(() => {
    try { return localStorage.getItem('loop-local:city') || 'Yangon'; } catch { return 'Yangon'; }
  });
  const [cityOpen, setCityOpen] = useState(false);
  const cityLabel = cities.find((item) => item.value === city)?.label || city;
  const isSearch = query.trim().length > 0;
  const isFilteredFeed = isSearch || category !== 'All';

  useEffect(() => {
    if (!isFilteredFeed) {
      searchHasMoreRef.current = false;
      searchLoadingRef.current = false;
      return undefined;
    }
    let active = true;
    const requestId = ++searchRequestId.current;
    const q = query.trim();
    searchLoadingRef.current = true;
    searchPage.current = 1;
    searchHasMoreRef.current = false;
    const timer = setTimeout(() => {
      setSearchItems([]);
      setSearchLoading(true);
      setSearchLoadingMore(false);
      searchListings({ category, q, page: 1 }).then((result) => {
        if (!active || requestId !== searchRequestId.current) return;
        setSearchItems(result.ok ? result.feed : []);
        searchPage.current = 1;
        searchHasMoreRef.current = Boolean(result.hasMore);
        setSearchHasMore(Boolean(result.hasMore));
        setSearchLoading(false);
        searchLoadingRef.current = false;
      });
    }, 250);
    return () => {
      active = false;
      clearTimeout(timer);
      searchLoadingRef.current = false;
    };
  }, [category, isFilteredFeed, query, searchListings]);

  const loadMoreSearch = useCallback(async () => {
    if (!isFilteredFeed || !searchHasMoreRef.current || searchLoadingRef.current) return;
    searchLoadingRef.current = true;
    setSearchLoadingMore(true);
    const nextPage = searchPage.current + 1;
    const q = query.trim();
    const requestId = searchRequestId.current;
    const result = await searchListings({ category, q, page: nextPage });
    if (requestId === searchRequestId.current) {
      setSearchItems((current) => appendUnique(current, result.feed || []));
      searchPage.current = nextPage;
      searchHasMoreRef.current = Boolean(result.hasMore);
      setSearchHasMore(Boolean(result.hasMore));
      setSearchLoadingMore(false);
      searchLoadingRef.current = false;
    }
  }, [category, isFilteredFeed, query, searchListings]);

  const evaluateVisibleCards = useCallback(() => {
    const { offset, height } = scrollMetrics.current;
    if (height <= 0) return;
    const visibleIds = new Set();
    cardLayouts.current.forEach((layout, id) => {
      const visible = Math.max(0, Math.min(layout.y + layout.height, offset + height) - Math.max(layout.y, offset));
      if (layout.height > 0 && visible / layout.height >= 0.1) visibleIds.add(String(id));
    });
    setImageLoadedIds((current) => {
      if ([...visibleIds].every((id) => current.has(id))) return current;
      return new Set([...current, ...visibleIds]);
    });
    const activeBanner = bannersRef.current[activeBannerIndexRef.current];
    if (activeBanner && bannerLayout.current) {
      const { y, height: bannerHeight } = bannerLayout.current;
      const visible = Math.max(0, Math.min(y + bannerHeight, offset + height) - Math.max(y, offset));
      const nowVisible = bannerHeight > 0 && visible / bannerHeight >= 0.5;
      setBannerImageVisible((current) => current === nowVisible ? current : nowVisible);
    } else {
      setBannerImageVisible(false);
    }
  }, []);

  const registerCardLayout = (id, layout) => {
    cardLayouts.current.set(String(id), { y: layout.y, height: layout.height });
    evaluateVisibleCards();
  };
  const registerBannerLayout = useCallback((event) => {
    const { y, height } = event.nativeEvent.layout;
    bannerLayout.current = { y, height };
    evaluateVisibleCards();
  }, [evaluateVisibleCards]);
  const updateActiveBanner = useCallback((index) => {
    activeBannerIndexRef.current = index;
    setActiveBannerIndex(index);
    evaluateVisibleCards();
  }, [evaluateVisibleCards]);
  const updateViewport = (event) => {
    scrollMetrics.current.height = event.nativeEvent.layout.height;
    evaluateVisibleCards();
  };
  const updateScroll = (event) => {
    scrollMetrics.current.offset = event.nativeEvent.contentOffset.y;
    scrollMetrics.current.height = event.nativeEvent.layoutMeasurement.height;
    evaluateVisibleCards();
    const remaining = contentHeight.current - scrollMetrics.current.offset - scrollMetrics.current.height;
    if (remaining < 500) {
      if (isFilteredFeed) loadMoreSearch();
      else if (feedHasMore && !feedLoadingMore) loadMoreListings();
    }
  };
  const updateContentSize = (_width, height) => {
    contentHeight.current = height;
    evaluateVisibleCards();
  };
  const chooseCity = (next) => {
    setCity(next);
    try { localStorage.setItem('loop-local:city', next); } catch { /* private mode */ }
    setCityOpen(false);
  };
  const changeQuery = (next) => {
    setQuery(next);
    setSearchItems([]);
    setSearchHasMore(false);
    setSearchLoading(Boolean(next.trim()) || category !== 'All');
    setSearchLoadingMore(false);
    searchHasMoreRef.current = false;
    searchLoadingRef.current = false;
  };
  const changeCategory = (next) => {
    setCategory(next);
    setSearchItems([]);
    setSearchHasMore(false);
    setSearchLoading(Boolean(query.trim()) || next !== 'All');
    setSearchLoadingMore(false);
    searchHasMoreRef.current = false;
    searchLoadingRef.current = false;
  };
  const makePostLink = (item) => ExpoLinking.createURL(`/class/${encodeURIComponent(String(item.id))}`);
  const sharePost = async (item) => {
    try {
      const url = makePostLink(item);
      const result = await Share.share({ message: `${item.title}\n${url}`, title: item.title });
      if (result.action === Share.sharedAction && token) recordPostEngagement(token, item.id, 'share');
    } catch {
      Alert.alert('မျှဝေ၍ မရပါ', 'ခဏကြာပြီး ထပ်ကြိုးစားပါ။');
    }
  };
  const copyPostLink = async (item) => {
    try {
      await Clipboard.setStringAsync(makePostLink(item));
      if (token) recordPostEngagement(token, item.id, 'share');
      Alert.alert('လင့်ခ်ကူးပြီးပါပြီ', 'သင်တန်းလင့်ခ်ကို ကူးယူပြီးပါပြီ။');
    } catch {
      Alert.alert('လင့်ခ်ကူး၍ မရပါ', 'ခဏကြာပြီး ထပ်ကြိုးစားပါ။');
    }
  };

  const filtered = useMemo(() => {
    const source = isFilteredFeed ? searchItems : listings;
    return source.filter((item) => category === 'All' || item.category === category);
  }, [category, isFilteredFeed, listings, searchItems]);
  const banners = featuredListings ?? listings.filter((item) => item.featured);

  useEffect(() => {
    bannersRef.current = banners;
  }, [banners]);

  useEffect(() => {
    const currentIds = new Set(filtered.map((item) => String(item.id)));
    cardLayouts.current.forEach((_layout, id) => {
      if (!currentIds.has(id)) cardLayouts.current.delete(id);
    });
    evaluateVisibleCards();
  }, [evaluateVisibleCards, filtered]);

  return <View style={s.screen}><ScrollView ref={scrollRef} style={s.screen} onLayout={updateViewport} onScroll={updateScroll} scrollEventThrottle={100} onContentSizeChange={updateContentSize} contentContainerStyle={[s.content, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 20 }]} showsVerticalScrollIndicator={false}>
    <View style={s.header}><View style={{ flex: 1, paddingRight: 12 }}><Text style={s.role}>{user?.role === 'provider' ? 'သင်တန်းပေးသူ' : 'ကျောင်းသား'} · {user?.name}{user?.bluemark ? ' ' : ''}{user?.bluemark ? <Ionicons name="checkmark-circle" size={13} color="#2F6FED" /> : null}</Text><Text style={s.greeting}>ကိုယ်နှစ်သက်ရာ သင်တန်းကို ရှာဖွေပါ ✨</Text><Pressable style={s.location} onPress={() => setCityOpen(true)} accessibilityRole="button" accessibilityLabel="မြို့ရွေးရန်"><Ionicons name="location" size={16} color="#C4622D" /><Text style={s.city}>{cityLabel}</Text><Ionicons name="chevron-down" size={15} color="#687080" /></Pressable></View><View style={s.accountSide}><View style={s.avatar}>{user?.photoUri ? <Image source={{ uri: user.photoUri }} style={s.avatarImage} /> : <Text style={s.avatarText}>{(user?.name || 'မ').trim().charAt(0)}</Text>}</View><Pressable onPress={signOut} accessibilityRole="button"><Text style={s.signOut}>ထွက်ရန်</Text></Pressable></View></View>
    <View style={s.search}><Ionicons name="search" size={19} color="#9499A8" /><TextInput value={query} onChangeText={changeQuery} placeholder="သင်တန်း သို့မဟုတ် သင်တန်းကျောင်း ရှာရန်..." placeholderTextColor="#9AA0AE" style={s.searchInput} /></View>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.chips}><Pressable onPress={() => changeCategory('All')} style={[s.chip, category === 'All' && s.chipActive]}><Text style={[s.chipText, category === 'All' && s.chipTextActive]}>အားလုံး</Text></Pressable>{categories.map(({ value, label }) => <Pressable key={value} onPress={() => changeCategory(value)} style={[s.chip, category === value && s.chipActive]}><Text style={[s.chipText, category === value && s.chipTextActive]}>{label}</Text></Pressable>)}</ScrollView>
    <BannerCarousel banners={banners} onLayout={registerBannerLayout} onActiveChange={updateActiveBanner} activeIndex={activeBannerIndex} shouldLoadImages={bannerImageVisible} />
    <View style={[s.sectionHead, { marginTop: 26 }]}><Text style={s.sectionSub}>{(isFilteredFeed && searchLoading) ? 'ရှာဖွေနေသည်…' : `သင်တန်း ${isFilteredFeed ? searchItems.length : listings.length} ခု`}</Text></View>
    {filtered.map(item => <ClassCard key={item.id} item={item} shouldLoadImage={imageLoadedIds.has(String(item.id))} saved={savedIds.includes(String(item.id))} onLayout={(event) => registerCardLayout(item.id, event.nativeEvent.layout)} onSave={() => toggleSaved(item.id)} onReview={() => router.push({ pathname: '/class/[id]', params: { id: item.id, action: 'review' } })} onShare={() => sharePost(item)} onCopyLink={() => copyPostLink(item)} onPress={() => router.push({ pathname: '/class/[id]', params: { id: item.id } })} />)}
    {filtered.length === 0 && !(isFilteredFeed && searchLoading) && <Text style={s.empty}>သင်ရှာနေသော သင်တန်း မတွေ့ပါ။ အခြားအမျိုးအစားကို ရွေးကြည့်ပါ။</Text>}
    {(searchLoadingMore || (!isFilteredFeed && feedLoadingMore)) ? <ActivityIndicator style={{ marginVertical: 16 }} color="#C4622D" /> : null}
    {(isFilteredFeed ? searchHasMore : feedHasMore) ? <Text style={s.moreHint}>အောက်သို့ဆွဲ၍ နောက်ထပ်သင်တန်းများကြည့်ပါ</Text> : null}
    {feedError && !isFilteredFeed ? <Text style={s.loadError}>{feedError}</Text> : null}
  </ScrollView>
    <Modal visible={cityOpen} transparent animationType="fade" onRequestClose={() => setCityOpen(false)}>
      <Pressable style={s.cityBackdrop} onPress={() => setCityOpen(false)}>
        <Pressable style={s.citySheet} onPress={() => { }}>
          <Text style={s.cityTitle}>မြို့ရွေးရန်</Text>
          <Text style={s.cityHint}>အနီးအနားရှိ သင်တန်းများအတွက် မြို့ကို ရွေးပါ။</Text>
          {cities.map((item) => { const selected = item.value === city; return <Pressable key={item.value} onPress={() => chooseCity(item.value)} style={[s.cityOption, selected && s.cityOptionSelected]} accessibilityRole="button"><Ionicons name="location" size={16} color={selected ? '#C4622D' : '#8B91A1'} /><Text style={[s.cityOptionText, selected && s.cityOptionTextSelected]}>{item.label}</Text>{selected ? <Ionicons name="checkmark" size={18} color="#C4622D" /> : null}</Pressable>; })}
        </Pressable>
      </Pressable>
    </Modal>
  </View>
}
const s = StyleSheet.create({ screen: { flex: 1, backgroundColor: '#FBF6F2' }, content: { paddingHorizontal: 20 }, header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 21 }, role: { fontSize: 12, fontWeight: '800', color: '#C4622D', marginBottom: 4 }, greeting: { fontSize: 21, fontWeight: '900', color: '#20243A' }, location: { flexDirection: 'row', gap: 5, alignItems: 'center', marginTop: 7 }, city: { fontSize: 13, fontWeight: '700', color: '#53596B' }, accountSide: { alignItems: 'center' }, avatar: { width: 42, height: 42, borderRadius: 21, backgroundColor: '#F3D4C4', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }, avatarImage: { width: 42, height: 42 }, avatarText: { fontSize: 18, fontWeight: '800', color: '#C4622D' }, signOut: { marginTop: 6, fontSize: 11, fontWeight: '800', color: '#C4622D' }, search: { height: 50, backgroundColor: '#fff', borderRadius: 15, borderColor: '#ECEEF4', borderWidth: 1, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, gap: 10 }, searchInput: { flex: 1, fontSize: 13, color: '#20243A' }, chips: { gap: 8, paddingVertical: 17 }, chip: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 22, backgroundColor: '#fff', borderWidth: 1, borderColor: '#ECEEF4' }, chipActive: { backgroundColor: '#C4622D', borderColor: '#C4622D' }, chipText: { fontWeight: '700', fontSize: 12, color: '#6B7180' }, chipTextActive: { color: '#fff' }, sectionHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8, marginBottom: 13 }, sectionTitle: { fontWeight: '900', fontSize: 19, color: '#20243A' }, sectionSub: { fontSize: 12, color: '#9196A5', marginTop: 4 }, seeAll: { fontSize: 12, color: '#C4622D', fontWeight: '800' }, bannerEmpty: { height: 160, borderRadius: 18, backgroundColor: '#F8EBE3', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24, marginBottom: 8 }, bannerEmptyText: { fontSize: 16, fontWeight: '900', color: '#C4622D', textAlign: 'center', lineHeight: 24 }, bannerSlide: { height: 160 }, featureImage: { flex: 1, justifyContent: 'space-between', padding: 12, backgroundColor: '#F8EBE3' }, featureBadge: { alignSelf: 'flex-start', backgroundColor: '#FF8A4C', flexDirection: 'row', paddingHorizontal: 9, paddingVertical: 6, borderRadius: 14 }, featureBadgeText: { fontSize: 9, color: '#fff', fontWeight: '900' }, featureOverlay: { backgroundColor: '#17192AB8', padding: 10, borderRadius: 12 }, featureName: { color: '#fff', fontSize: 14, fontWeight: '900' }, featureDetail: { color: '#EEE', fontSize: 11, marginTop: 4 }, empty: { padding: 24, textAlign: 'center', color: '#828899' }, moreHint: { padding: 14, textAlign: 'center', fontSize: 11, color: '#969BA8' }, loadError: { padding: 14, textAlign: 'center', fontSize: 12, color: '#BA3D3D' }, cityBackdrop: { flex: 1, backgroundColor: '#17192A66', justifyContent: 'flex-end', padding: 16 }, citySheet: { backgroundColor: '#fff', borderRadius: 20, padding: 18, marginBottom: 8 }, cityTitle: { fontSize: 18, fontWeight: '900', color: '#20243A' }, cityHint: { marginTop: 6, marginBottom: 14, fontSize: 13, lineHeight: 19, color: '#898F9E' }, cityOption: { minHeight: 48, borderRadius: 14, borderWidth: 1, borderColor: '#ECEEF4', paddingHorizontal: 14, marginBottom: 8, flexDirection: 'row', alignItems: 'center', gap: 10 }, cityOptionSelected: { borderColor: '#C4622D', backgroundColor: '#FBF4EF' }, cityOptionText: { flex: 1, fontSize: 14, fontWeight: '700', color: '#3A4054' }, cityOptionTextSelected: { color: '#C4622D' } });
