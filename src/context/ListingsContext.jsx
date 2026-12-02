import '../installLocalStorage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { createPost, deletePost, getNewsfeed, getPostSaves, setPostSaved, updatePost, upgradePackage } from '../api/api';
import { useAuth } from './AuthContext';
import { initialListings } from '../data';

const SAVED_KEY = 'loop-local:saved-ids';
const LISTINGS_KEY = 'loop-local:listings';
const PAGE_SIZE = 10;
const ListingsContext = createContext(null);
const listeners = new Set();

let listingsCache = initialListings;
let listingsRaw = null;
let savedCache = [];
let savedRaw = null;

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function storedRaw(key) {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage.getItem(key);
  } catch {
    return null;
  }
}

function remember(key, raw) {
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(key, raw);
  } catch {
    // Keep the current session usable when device storage is unavailable.
  }
}

function currentListings() {
  const raw = storedRaw(LISTINGS_KEY);
  if (raw === listingsRaw) return listingsCache;
  listingsRaw = raw;
  if (!raw) {
    listingsCache = initialListings;
    return listingsCache;
  }
  try {
    const parsed = JSON.parse(raw);
    listingsCache = Array.isArray(parsed) ? parsed : initialListings;
  } catch {
    listingsCache = initialListings;
  }
  return listingsCache;
}

function currentSaved() {
  const raw = storedRaw(SAVED_KEY);
  if (raw === savedRaw) return savedCache;
  savedRaw = raw;
  if (!raw) {
    savedCache = [];
    return savedCache;
  }
  try {
    const parsed = JSON.parse(raw);
    savedCache = Array.isArray(parsed)
      ? parsed.filter((id) => typeof id === 'string' || typeof id === 'number').map(String)
      : [];
  } catch {
    savedCache = [];
  }
  return savedCache;
}

function writeListings(next) {
  const raw = JSON.stringify(next);
  listingsCache = next;
  listingsRaw = raw;
  remember(LISTINGS_KEY, raw);
  emit();
}

function writeSaved(next) {
  const raw = JSON.stringify(next.map(String));
  savedCache = JSON.parse(raw);
  savedRaw = raw;
  remember(SAVED_KEY, raw);
  emit();
}

function persistedListings() {
  return storedRaw(LISTINGS_KEY) === null ? [] : currentListings();
}

function appendUniqueListings(existing, additions) {
  const byId = new Map(existing.map((item) => [String(item.id), item]));
  additions.forEach((item) => byId.set(String(item.id), { ...byId.get(String(item.id)), ...item }));
  return [...byId.values()];
}

function prependUniqueListings(existing, firstPage) {
  const firstPageIds = new Set(firstPage.map((item) => String(item.id)));
  return [...firstPage, ...existing.filter((item) => !firstPageIds.has(String(item.id)))];
}

function offlineSearch({ category, q, page }) {
  const needle = String(q || '').trim().toLocaleLowerCase();
  const matches = currentListings().filter((item) => {
    if (category !== 'All' && item.category !== category) return false;
    if (!needle) return true;
    const haystack = `${item.title || ''} ${item.provider?.name || ''} ${item.category || ''}`.toLocaleLowerCase();
    return haystack.includes(needle);
  });
  const offset = (page - 1) * PAGE_SIZE;
  return {
    ok: true,
    feed: matches.slice(offset, offset + PAGE_SIZE),
    page,
    pageSize: PAGE_SIZE,
    total: matches.length,
    hasMore: offset + PAGE_SIZE < matches.length,
    offline: true,
  };
}

async function requestFirstPage(token) {
  const result = await getNewsfeed({ token, page: 1 });
  if (!result?.ok || !Array.isArray(result.feed)) {
    return { ok: false, error: result?.error || 'ဆာဗာနှင့် ချိတ်ဆက်၍ မရပါ။' };
  }
  return {
    ok: true,
    feed: result.feed,
    featured: Array.isArray(result.featured) ? result.featured : [],
    hasMore: Boolean(result.hasMore),
    page: 1,
  };
}

function enrichProviderListings(feed, user) {
  if (!user?.providerType) return feed;
  return feed.map((item) => String(item.provider?.id) === String(user.id)
    ? { ...item, provider: { ...item.provider, providerType: user.providerType } }
    : item);
}

export function ListingsProvider({ children }) {
  const { token, user } = useAuth();
  const userId = user?.id;
  const providerType = user?.providerType;
  const listings = useSyncExternalStore(subscribe, currentListings, () => initialListings);
  const savedIds = useSyncExternalStore(subscribe, currentSaved, () => []);
  const [featuredListings, setFeaturedListings] = useState(null);
  const [feedHasMore, setFeedHasMore] = useState(false);
  const [feedLoadingMore, setFeedLoadingMore] = useState(false);
  const [feedError, setFeedError] = useState('');
  const feedPage = useRef(1);
  const hasMoreRef = useRef(false);
  const loadingMoreRef = useRef(false);

  const refreshFeed = useCallback(async () => {
    const result = await requestFirstPage(token);
    if (result.ok) {
      writeListings(prependUniqueListings(persistedListings(), enrichProviderListings(result.feed, { id: userId, providerType })));
      setFeaturedListings(result.featured);
      feedPage.current = 1;
      hasMoreRef.current = result.hasMore;
      setFeedHasMore(result.hasMore);
      setFeedError('');
    }
    return result;
  }, [token, userId, providerType]);

  useEffect(() => {
    let active = true;
    requestFirstPage(token).then((result) => {
      if (!active || !result.ok) return;
      writeListings(prependUniqueListings(persistedListings(), enrichProviderListings(result.feed, { id: userId, providerType })));
      setFeaturedListings(result.featured);
      feedPage.current = 1;
      hasMoreRef.current = result.hasMore;
      setFeedHasMore(result.hasMore);
      setFeedError('');
    });
    return () => { active = false; };
  }, [token, userId, providerType]);

  useEffect(() => {
    if (!token) return;
    let active = true;
    getPostSaves(token).then((result) => {
      if (active && result?.ok && Array.isArray(result.postIds)) writeSaved(result.postIds);
    });
    return () => { active = false; };
  }, [token, user?.id]);

  const loadMoreListings = useCallback(async () => {
    if (!hasMoreRef.current || loadingMoreRef.current) return;
    loadingMoreRef.current = true;
    setFeedLoadingMore(true);
    setFeedError('');
    const nextPage = feedPage.current + 1;
    const result = await getNewsfeed({ token, page: nextPage });
    if (result?.ok && Array.isArray(result.feed)) {
      feedPage.current = nextPage;
      hasMoreRef.current = Boolean(result.hasMore);
      setFeedHasMore(Boolean(result.hasMore));
      writeListings(appendUniqueListings(currentListings(), result.feed));
    } else {
      setFeedError(result?.error || 'နောက်ထပ်သင်တန်းများကို ရယူ၍ မရပါ။');
    }
    loadingMoreRef.current = false;
    setFeedLoadingMore(false);
  }, [token]);

  const searchListings = useCallback(async ({ category = 'All', q = '', page = 1 } = {}) => {
    const result = await getNewsfeed({ category, q, token, page });
    if (result?.ok && Array.isArray(result.feed)) return result;
    return offlineSearch({ category, q, page });
  }, [token]);

  const toggleSaved = useCallback((id) => {
    const key = String(id);
    const current = currentSaved();
    const saved = !current.includes(key);
    writeSaved(saved ? [...current, key] : current.filter((savedId) => savedId !== key));
    if (token) setPostSaved(token, key, saved);
  }, [token]);

  const updateListingMetrics = useCallback((id, metrics) => {
    const key = String(id);
    writeListings(currentListings().map((item) => String(item.id) === key ? { ...item, ...metrics } : item));
  }, []);

  const addListing = useCallback(async (input) => {
    if (!token) return { ok: false, error: 'အကောင့်ဝင်ထားရန် လိုအပ်ပါသည်။' };
    const result = await createPost(token, input);
    if (!result?.ok || !result.post) {
      return { ok: false, error: result?.error || 'ဆာဗာနှင့် ချိတ်ဆက်၍ မရပါ။' };
    }
    await refreshFeed();
    return { ok: true, id: result.post.id, post: result.post };
  }, [refreshFeed, token]);

  const updateListing = useCallback(async ({ id, schedule, primaryPhone, secondaryPhone, givesCertification, classMode }) => {
    if (!token) return { ok: false, error: 'အကောင့်ဝင်ထားရန် လိုအပ်ပါသည်။' };
    const result = await updatePost(token, { id, schedule, primaryPhone, secondaryPhone, givesCertification, classMode });
    if (!result?.ok || !result.post) {
      return { ok: false, error: result?.error || 'ဆာဗာနှင့် ချိတ်ဆက်၍ မရပါ။' };
    }
    await refreshFeed();
    return { ok: true, post: result.post };
  }, [refreshFeed, token]);

  const removeListing = useCallback(async (id) => {
    if (!token) return { ok: false, error: 'အကောင့်ဝင်ထားရန် လိုအပ်ပါသည်။' };
    const result = await deletePost(token, id);
    if (!result?.ok) {
      return { ok: false, error: result?.error || 'ဆာဗာနှင့် ချိတ်ဆက်၍ မရပါ။' };
    }
    writeListings(currentListings().filter((item) => String(item.id) !== String(id)));
    await refreshFeed();
    return { ok: true };
  }, [refreshFeed, token]);

  const applyBoost = useCallback(async (id, packageId, voucher) => {
    if (!token) return { ok: false, error: 'အကောင့်ဝင်ထားရန် လိုအပ်ပါသည်။' };
    const result = await upgradePackage(token, { listingId: id, packageId, voucher });
    if (!result?.ok) {
      return { ok: false, error: result?.error || 'ဆာဗာနှင့် ချိတ်ဆက်၍ မရပါ။' };
    }
    await refreshFeed();
    return { ok: true, post: result.post };
  }, [refreshFeed, token]);

  const value = useMemo(
    () => ({ listings, savedIds, featuredListings, feedHasMore, feedLoadingMore, feedError, loadMoreListings, refreshFeed, toggleSaved, updateListingMetrics, addListing, updateListing, removeListing, applyBoost, searchListings }),
    [listings, savedIds, featuredListings, feedHasMore, feedLoadingMore, feedError, loadMoreListings, refreshFeed, toggleSaved, updateListingMetrics, addListing, updateListing, removeListing, applyBoost, searchListings],
  );
  return <ListingsContext.Provider value={value}>{children}</ListingsContext.Provider>;
}

export function useListings() {
  const value = useContext(ListingsContext);
  if (!value) throw new Error('useListings must be used inside ListingsProvider');
  return value;
}
