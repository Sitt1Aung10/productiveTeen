import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Image, Modal, Pressable, ScrollView, Share, StyleSheet, Text, TextInput, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import * as ExpoLinking from 'expo-linking';
import { Bluemark, hasBluemark } from '../../src/components/Bluemark';
import { useAuth } from '../../src/context/AuthContext';
import { useListings } from '../../src/context/ListingsContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { categoryLabels, formatClassPrice } from '../../src/labels';
import { getPost, getPostReviews, recordPostEngagement, savePostReview, startConversation } from '../../src/api/api';

function classPhotos(item) {
  const listed = Array.isArray(item.images) ? item.images.filter((uri) => typeof uri === 'string' && uri) : [];
  if (listed.length > 0) return listed;
  return item.image ? [item.image] : [];
}

export default function ClassDetail() {
  const { id, action } = useLocalSearchParams();
  const { user, token } = useAuth();
  const insets = useSafeAreaInsets();
  const { savedIds, toggleSaved, updateListingMetrics, refreshFeed } = useListings();
  const [remoteResult, setRemoteResult] = useState({ id: '', post: null, loaded: false });
  const item = remoteResult.id === String(id) ? remoteResult.post : null;
  const owns = item && String(item.provider?.id) === String(user?.id);
  const photos = item ? classPhotos(item) : [];
  const [photoIndex, setPhotoIndex] = useState(0);
  const [startingConversation, setStartingConversation] = useState(false);
  const [conversationError, setConversationError] = useState('');
  const [reviewOpen, setReviewOpen] = useState(action === 'review');
  const [reviewLoading, setReviewLoading] = useState(action === 'review');
  const [reviewSaving, setReviewSaving] = useState(false);
  const [reviewError, setReviewError] = useState('');
  const [reviewData, setReviewData] = useState(null);
  const [selectedRating, setSelectedRating] = useState(0);
  const [reviewComment, setReviewComment] = useState('');
  const [shareOpen, setShareOpen] = useState(action === 'share');
  const clickTracked = useRef('');

  useFocusEffect(useCallback(() => {
    if (!id) return undefined;
    let active = true;
    const postId = String(id);
    setRemoteResult((current) => current.id === postId ? current : { id: postId, post: null, loaded: false });
    getPost(token, id).then((result) => {
      if (active) setRemoteResult({ id: postId, post: result?.ok ? result.post : null, loaded: true });
    });
    return () => { active = false; };
  }, [id, token]));

  useEffect(() => {
    if (!item?.id || !token || action || clickTracked.current === String(item.id)) return;
    clickTracked.current = String(item.id);
    recordPostEngagement(token, item.id, 'click').then((result) => {
      if (result?.ok && Number.isFinite(Number(result.viewCount))) {
        updateListingMetrics(item.id, { viewCount: Number(result.viewCount) });
      }
    });
  }, [action, item?.id, token, updateListingMetrics]);

  useEffect(() => {
    if (!reviewOpen || !item?.id) return undefined;
    let active = true;
    getPostReviews(token, item.id).then((result) => {
      if (!active) return;
      if (result?.ok) {
        setReviewData(result);
        setSelectedRating(Number(result.viewerReview?.rating) || 0);
        setReviewComment(result.viewerReview?.comment || '');
      } else {
        setReviewError(result?.error || 'သုံးသပ်ချက်များကို ရယူ၍ မရပါ။');
      }
      setReviewLoading(false);
    });
    return () => { active = false; };
  }, [reviewOpen, item?.id, token]);

  const openReviews = () => {
    setReviewOpen(true);
    setReviewLoading(true);
    setReviewError('');
  };

  const shareUrl = () => ExpoLinking.createURL(`/class/${encodeURIComponent(String(item.id))}`);

  const sharePost = async () => {
    try {
      const url = shareUrl();
      const result = await Share.share({ message: `${item.title}\n${url}`, title: item.title });
      if (result.action === Share.sharedAction && token) recordPostEngagement(token, item.id, 'share');
    } catch {
      Alert.alert('မျှဝေ၍ မရပါ', 'ခဏကြာပြီး ထပ်ကြိုးစားပါ။');
    }
    setShareOpen(false);
  };

  const copyPostLink = async () => {
    try {
      await Clipboard.setStringAsync(shareUrl());
      if (token) recordPostEngagement(token, item.id, 'share');
      setShareOpen(false);
      Alert.alert('လင့်ခ်ကူးပြီးပါပြီ', 'သင်တန်းလင့်ခ်ကို ကူးယူပြီးပါပြီ။');
    } catch {
      Alert.alert('လင့်ခ်ကူး၍ မရပါ', 'ခဏကြာပြီး ထပ်ကြိုးစားပါ။');
    }
  };

  const submitReview = async () => {
    if (!token) {
      setReviewError('သုံးသပ်ချက်ရေးရန် အကောင့်ဝင်ပါ။');
      return;
    }
    if (!selectedRating) {
      setReviewError('ကြယ်အဆင့် ၁ မှ ၅ အတွင်း ရွေးပါ။');
      return;
    }
    setReviewSaving(true);
    setReviewError('');
    try {
      const result = await savePostReview(token, { postId: item.id, rating: selectedRating, comment: reviewComment.trim() });
      if (!result?.ok) {
        setReviewError(result?.error || 'သုံးသပ်ချက်ကို သိမ်းဆည်း၍ မရပါ။');
        return;
      }
      const latestReviews = await getPostReviews(token, item.id);
      const currentReviews = latestReviews?.ok ? latestReviews : result;
      setReviewData(currentReviews);
      setSelectedRating(Number(currentReviews.viewerReview?.rating) || selectedRating);
      setReviewComment(currentReviews.viewerReview?.comment || reviewComment.trim());
      setRemoteResult((current) => current.id === String(item.id) && current.post
        ? { ...current, post: { ...current.post, rating: currentReviews.rating, reviewCount: currentReviews.reviewCount } }
        : current);
      updateListingMetrics(item.id, { rating: currentReviews.rating, reviewCount: currentReviews.reviewCount });
      refreshFeed();
    } catch {
      setReviewError('သုံးသပ်ချက်ကို သိမ်းဆည်း၍ မရပါ။');
    } finally {
      setReviewSaving(false);
    }
  };
  if (!item) {
    if (remoteResult.id !== String(id) || !remoteResult.loaded) {
      return <View style={s.screen}><ActivityIndicator style={s.modalLoading} color="#C4622D" /></View>;
    }
    return (
      <View style={s.screen}>
        <Pressable onPress={() => router.back()}><Text style={s.backText}>‹  နောက်သို့</Text></Pressable>
        <Text style={s.missing}>ဤသင်တန်းကို မတွေ့ရှိပါ။</Text>
      </View>
    );
  }
  const photo = photos[photoIndex] || photos[0];
  const online = item.classMode === 'online';
  const regionLine = [item.stateName, item.regionName].filter(Boolean).join(' · ');
  const place = item.locationDetail
    ? [item.locationDetail, regionLine].filter(Boolean).join(' · ')
    : (item.location && item.location !== regionLine ? item.location : (regionLine || item.location));
  return (
    <View style={s.screen}>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}>
        <View>
          {photo ? <Image source={{ uri: photo }} style={s.image} /> : <View style={s.image} />}
          <Pressable onPress={() => router.back()} style={[s.back,{top:insets.top+10}]}><Ionicons name="arrow-back" size={21} color="#20243A" /></Pressable>
          <Pressable onPress={() => toggleSaved(item.id)} style={s.heart}><Ionicons name={savedIds.includes(String(item.id)) ? 'heart' : 'heart-outline'} size={21} color={savedIds.includes(String(item.id)) ? '#E65674' : '#20243A'} /></Pressable>
        </View>
        {photos.length > 1 ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.filmstrip}>
            {photos.map((uri, index) => (
              <Pressable key={`${uri}-${index}`} onPress={() => setPhotoIndex(index)} accessibilityRole="button" accessibilityLabel={`ဓာတ်ပုံ ${index + 1}`}>
                <Image source={{ uri }} style={[s.film, index === photoIndex && s.filmOn]} />
              </Pressable>
            ))}
          </ScrollView>
        ) : null}
        <View style={s.body}>
          <Text style={s.category}>{categoryLabels[item.category] || item.category}</Text>
          <Text style={s.title}>{item.title}</Text>
          <View style={s.providerRow}>
            <Text style={s.provider}>{item.provider.name}{(item.provider.providerType || (user?.id && String(item.provider.id) === String(user.id) ? user.providerType : null)) ? ` - ${item.provider.providerType || user.providerType}` : ''}</Text>
            <Bluemark visible={hasBluemark(item.provider)} />
            {item.provider.verified ? <Text style={s.provider}>· အတည်ပြုပြီး</Text> : null}
          </View>
          <View style={s.stats}>
            <Text style={s.stat}>★ {item.rating ? Number(item.rating).toFixed(1) : 'အသစ်'} ({item.reviewCount} သုံးသပ်ချက်)</Text>
          </View>
          <View style={s.price}>
            <Text style={s.priceValue}>{formatClassPrice(item)}<Text style={s.priceUnit}> / အတန်း</Text></Text>
            <View style={s.divider} />
            <Text style={s.priceUnit}>အသက် {item.ageMin}–{item.ageMax}</Text>
          </View>
          <Text style={s.section}>သင်တန်းအကြောင်း</Text>
          <Text style={s.description}>{item.description}</Text>
          <View style={s.infoRow}><Ionicons name={online ? 'laptop-outline' : 'business-outline'} size={19} color="#C4622D" /><View><Text style={s.infoTitle}>သင်တန်းပုံစံ</Text><Text style={s.description}>{online ? 'အွန်လိုင်း' : 'နေရာတွင် လာတက်ရမည်'}</Text></View></View>
          <View style={s.infoRow}><Ionicons name="ribbon-outline" size={19} color="#C4622D" /><View><Text style={s.infoTitle}>လက်မှတ်</Text><Text style={s.description}>{item.givesCertification ? 'လက်မှတ်ထုတ်ပေးသည်' : 'လက်မှတ်မထုတ်ပါ'}</Text></View></View>
          <View style={s.infoRow}><Ionicons name="calendar-outline" size={19} color="#C4622D" /><View><Text style={s.infoTitle}>သင်တန်းအချိန်</Text><Text style={s.description}>{item.schedule}</Text></View></View>
          <View style={s.infoRow}><Ionicons name="location-outline" size={19} color="#C4622D" /><View><Text style={s.infoTitle}>နေရာ</Text><Text style={s.description}>{place}</Text></View></View>
          {item.primaryPhone ? <View style={s.infoRow}><Ionicons name="call-outline" size={19} color="#C4622D" /><View><Text style={s.infoTitle}>အဓိက ဖုန်းနံပါတ်</Text><Text style={s.description}>{item.primaryPhone}</Text></View></View> : null}
          {item.secondaryPhone ? <View style={s.infoRow}><Ionicons name="call-outline" size={19} color="#C4622D" /><View><Text style={s.infoTitle}>အရန် ဖုန်းနံပါတ်</Text><Text style={s.description}>{item.secondaryPhone}</Text></View></View> : null}
          {owns ? <Pressable onPress={() => router.push({ pathname: '/edit-class', params: { listingId: item.id } })} style={s.edit}><Ionicons name="create-outline" size={18} color="#C4622D" /><Text style={s.editText}>သင်တန်းအချက်အလက် ပြင်ရန်</Text></Pressable> : null}
          {!owns && user?.role === 'student' ? <>
            <Pressable
              disabled={startingConversation}
              onPress={async () => {
                if (startingConversation) return;
                setStartingConversation(true);
                setConversationError('');
                const result = await startConversation(token, item.id);
                setStartingConversation(false);
                if (!result?.ok || !result.conversation) {
                  setConversationError(result?.error || 'စကားဝိုင်းကို ဖွင့်၍ မရပါ။');
                  return;
                }
                router.push({ pathname: '/chat/[id]', params: { id: result.conversation.id, name: result.conversation.otherUser.name, postTitle: result.conversation.postTitle } });
              }}
              style={[s.message, startingConversation && { opacity: 0.6 }]}
            >
              <Ionicons name="chatbubble-ellipses-outline" size={18} color="#fff" />
              <Text style={s.messageText}>{startingConversation ? 'ဖွင့်နေသည်...' : 'သင်တန်းပေးသူထံ စာပို့ရန်'}</Text>
            </Pressable>
            {conversationError ? <Text style={s.messageError}>{conversationError}</Text> : null}
          </> : null}
          <View style={s.postActions}>
            {!owns ? <Pressable onPress={openReviews} style={s.postAction} accessibilityRole="button"><Ionicons name="star-outline" size={18} color="#C4622D" /><Text style={s.postActionText}>သုံးသပ်ချက် ({item.reviewCount || 0})</Text></Pressable> : null}
            <Pressable onPress={() => setShareOpen(true)} style={s.postAction} accessibilityRole="button"><Ionicons name="share-social-outline" size={18} color="#C4622D" /><Text style={s.postActionText}>မျှဝေရန်</Text></Pressable>
          </View>
          <View style={s.postViews}><Ionicons name="eye-outline" size={15} color="#858B99" /><Text style={s.postViewsText}>{Number(item.viewCount || 0)} ကြည့်ရှုမှု</Text></View>
        </View>
      </ScrollView>

      <Modal visible={reviewOpen} transparent animationType="slide" onRequestClose={() => setReviewOpen(false)}>
        <Pressable style={s.modalBackdrop} onPress={() => setReviewOpen(false)}>
          <Pressable style={s.modalSheet} onPress={() => {}}>
            <View style={s.modalHeader}>
              <Text style={s.modalTitle}>သုံးသပ်ချက်များ</Text>
              <Pressable onPress={() => setReviewOpen(false)} accessibilityRole="button" accessibilityLabel="ပိတ်ရန်"><Ionicons name="close" size={23} color="#4B5060" /></Pressable>
            </View>
            <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
              {reviewLoading ? <ActivityIndicator style={s.modalLoading} color="#C4622D" /> : <>
                <View style={s.ratingSummary}>
                  <Text style={s.averageRating}>{Number(reviewData?.rating ?? 0).toFixed(1)}</Text>
                  <View style={s.ratingSummaryText}>
                    <View style={s.summaryStars}>{[1, 2, 3, 4, 5].map((value) => <Ionicons key={value} name={value <= Math.round(Number(reviewData?.rating || 0)) ? 'star' : 'star-outline'} size={14} color="#E49A37" />)}</View>
                    <Text style={s.summarySub}>{reviewData?.reviewCount ?? 0} သုံးသပ်ချက် · ကြယ်စုစုပေါင်း {reviewData?.totalStars ?? 0}</Text>
                  </View>
                </View>
                {owns ? <Text style={s.modalHint}>မိမိသင်တန်းကို သုံးသပ်ချက် မပေးနိုင်ပါ။</Text> : <>
                  <Text style={s.formLabel}>{reviewData?.viewerReview ? 'သင့်သုံးသပ်ချက်ကို ပြင်ရန်' : 'သင့်ကြယ်အဆင့်'}</Text>
                  <View style={s.starPicker}>{[1, 2, 3, 4, 5].map((value) => <Pressable key={value} onPress={() => setSelectedRating(value)} accessibilityRole="button" accessibilityLabel={`${value} ကြယ်`}><Ionicons name={value <= selectedRating ? 'star' : 'star-outline'} size={30} color="#E49A37" /></Pressable>)}</View>
                  <Text style={s.formLabel}>မှတ်ချက် (ရွေးချယ်နိုင်သည်)</Text>
                  <TextInput value={reviewComment} onChangeText={setReviewComment} maxLength={1000} multiline placeholder="သင်တန်းအကြောင်း သင့်အမြင်ကို ရေးပါ" placeholderTextColor="#9AA0AE" style={s.commentInput} textAlignVertical="top" />
                  <Pressable onPress={submitReview} disabled={reviewSaving} style={[s.submitReview, reviewSaving && s.disabled]}>
                    {reviewSaving ? <ActivityIndicator color="#fff" /> : <Text style={s.submitReviewText}>{reviewData?.viewerReview ? 'သုံးသပ်ချက် ပြင်ဆင်ရန်' : 'သုံးသပ်ချက် တင်ရန်'}</Text>}
                  </Pressable>
                </>}
                {reviewError ? <Text style={s.reviewError}>{reviewError}</Text> : null}
                <Text style={s.reviewsHeading}>အသုံးပြုသူ၏ မှတ်ချက်များ</Text>
                {(reviewData?.reviews || []).length ? reviewData.reviews.map((review, index) => <View key={`${review.name}-${review.updatedAt}-${index}`} style={s.reviewItem}>
                  <View style={s.reviewItemHeader}><Text style={s.reviewName}>{review.name}</Text><Text style={s.reviewStars}>{'★'.repeat(review.rating)}</Text></View>
                  {review.comment ? <Text style={s.reviewComment}>{review.comment}</Text> : <Text style={s.reviewCommentEmpty}>မှတ်ချက်မရေးထားပါ။</Text>}
                </View>) : <Text style={s.modalHint}>သုံးသပ်ချက် မရှိသေးပါ။</Text>}
              </>}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>

      <Modal visible={shareOpen} transparent animationType="fade" onRequestClose={() => setShareOpen(false)}>
        <Pressable style={s.modalBackdrop} onPress={() => setShareOpen(false)}>
          <Pressable style={s.shareSheet} onPress={() => {}}>
            <Text style={s.modalTitle}>သင်တန်းကို မျှဝေရန်</Text>
            <Pressable onPress={sharePost} style={s.shareOption}><Ionicons name="share-social-outline" size={20} color="#C4622D" /><Text style={s.postActionText}>အခြားအက်ပ်ဖြင့် မျှဝေရန်</Text></Pressable>
            <Pressable onPress={copyPostLink} style={s.shareOption}><Ionicons name="copy-outline" size={20} color="#C4622D" /><Text style={s.postActionText}>လင့်ခ်ကူးယူရန်</Text></Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FBF6F2' },
  image: { width: '100%', height: 270, backgroundColor: '#E8EAF2' },
  filmstrip: { gap: 8, paddingHorizontal: 20, paddingTop: 10 },
  film: { width: 72, height: 54, borderRadius: 10, backgroundColor: '#E8EAF2', borderWidth: 2, borderColor: 'transparent' },
  filmOn: { borderColor: '#C4622D' },
  back: { position: 'absolute', left: 18, top: 55, width: 40, height: 40, borderRadius: 14, backgroundColor: '#FFFFFFE8', alignItems: 'center', justifyContent: 'center' },
  heart: { position: 'absolute', right: 18, top: 55, width: 40, height: 40, borderRadius: 20, backgroundColor: '#FFFFFFE8', alignItems: 'center', justifyContent: 'center' },
  body: { padding: 20 },
  category: { fontSize: 10, fontWeight: '900', letterSpacing: 1, color: '#C4622D' },
  title: { fontSize: 25, fontWeight: '900', color: '#20243A', marginTop: 6 },
  providerRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 5, flexWrap: 'wrap' },
  provider: { fontSize: 13, color: '#747B8A' },
  stats: { flexDirection: 'row', gap: 20, marginTop: 13 },
  stat: { fontSize: 12, color: '#5D6372', fontWeight: '700' },
  price: { backgroundColor: '#fff', padding: 15, borderRadius: 15, marginTop: 18, flexDirection: 'row', alignItems: 'center', gap: 14, borderWidth: 1, borderColor: '#ECEEF4' },
  priceValue: { fontSize: 20, fontWeight: '900', color: '#20243A' },
  priceUnit: { fontSize: 12, fontWeight: '600', color: '#858B99' },
  divider: { width: 1, height: 25, backgroundColor: '#E7E9EF' },
  section: { fontSize: 17, fontWeight: '900', color: '#20243A', marginTop: 22, marginBottom: 7 },
  description: { fontSize: 13, lineHeight: 20, color: '#737A89' },
  infoRow: { flexDirection: 'row', gap: 12, alignItems: 'center', paddingVertical: 13, borderBottomWidth: 1, borderColor: '#ECEEF4' },
  infoTitle: { fontSize: 12, fontWeight: '800', color: '#353A4D', marginBottom: 3 },
  edit: { height: 48, borderRadius: 15, marginTop: 20, borderWidth: 1, borderColor: '#E7C8B8', backgroundColor: '#fff', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  editText: { fontSize: 14, fontWeight: '800', color: '#C4622D' },
  message: { backgroundColor: '#C4622D', height: 51, borderRadius: 15, marginTop: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  messageError: { color: '#BA3D3D', fontSize: 12, marginTop: 7, textAlign: 'center' },
  messageText: { fontSize: 14, fontWeight: '800', color: '#fff' },
  postActions: { flexDirection: 'row', gap: 10, marginTop: 22, paddingTop: 16, borderTopWidth: 1, borderColor: '#ECEEF4' },
  postAction: { flex: 1, minHeight: 46, borderRadius: 14, borderWidth: 1, borderColor: '#E7C8B8', backgroundColor: '#fff', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7 },
  postViews: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 12 },
  postViewsText: { fontSize: 12, color: '#858B99' },
  postActionText: { fontSize: 13, fontWeight: '800', color: '#C4622D' },
  modalBackdrop: { flex: 1, backgroundColor: '#17192A70', justifyContent: 'flex-end', padding: 12 },
  modalSheet: { maxHeight: '88%', borderRadius: 22, backgroundColor: '#FBF6F2', padding: 18, paddingBottom: 8 },
  shareSheet: { borderRadius: 22, backgroundColor: '#FBF6F2', padding: 18, marginBottom: 8 },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 13 },
  modalTitle: { fontSize: 19, fontWeight: '900', color: '#20243A', marginBottom: 12 },
  modalLoading: { marginVertical: 28 },
  ratingSummary: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', padding: 15, borderRadius: 16, borderWidth: 1, borderColor: '#ECEEF4', marginBottom: 17 },
  averageRating: { fontSize: 38, fontWeight: '900', color: '#20243A', marginRight: 14 },
  ratingSummaryText: { flex: 1 },
  summaryStars: { flexDirection: 'row', gap: 2 },
  summarySub: { color: '#737A89', fontSize: 11, marginTop: 4 },
  modalHint: { fontSize: 12, color: '#858B99', lineHeight: 19, marginVertical: 8 },
  formLabel: { fontSize: 13, fontWeight: '800', color: '#353A4D', marginTop: 7, marginBottom: 8 },
  starPicker: { flexDirection: 'row', gap: 9, marginBottom: 10 },
  commentInput: { minHeight: 92, maxHeight: 150, borderRadius: 14, borderWidth: 1, borderColor: '#E4E6EC', backgroundColor: '#fff', padding: 12, fontSize: 13, color: '#20243A' },
  submitReview: { minHeight: 46, borderRadius: 14, backgroundColor: '#C4622D', alignItems: 'center', justifyContent: 'center', marginTop: 12 },
  submitReviewText: { color: '#fff', fontSize: 13, fontWeight: '900' },
  disabled: { opacity: 0.6 },
  reviewError: { color: '#BA3D3D', fontSize: 12, marginTop: 8 },
  reviewsHeading: { fontSize: 15, fontWeight: '900', color: '#20243A', marginTop: 20, marginBottom: 8 },
  reviewItem: { backgroundColor: '#fff', padding: 12, borderRadius: 14, marginBottom: 8, borderWidth: 1, borderColor: '#ECEEF4' },
  reviewItemHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  reviewName: { fontSize: 12, fontWeight: '800', color: '#353A4D' },
  reviewStars: { fontSize: 12, color: '#E49A37', letterSpacing: 1 },
  reviewComment: { color: '#737A89', fontSize: 12, lineHeight: 18, marginTop: 6 },
  reviewCommentEmpty: { color: '#9AA0AE', fontSize: 11, marginTop: 6 },
  shareOption: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, marginTop: 7, borderRadius: 14, backgroundColor: '#fff', borderWidth: 1, borderColor: '#ECEEF4' },
  backText: { padding: 22, color: '#C4622D' },
  missing: { margin: 22, color: '#777E8D' },
});
