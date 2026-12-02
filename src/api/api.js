import { Platform } from 'react-native';

const BASE_URL = 'https://productiveteenbe.hermesmyanmar.com';

export const API_BASE = BASE_URL;
export const CHAT_SOCKET_URL = `${BASE_URL.replace(/^https:/, 'wss:').replace(/^http:/, 'ws:')}/socket`;

export const apiPaths = {
  login: `${API_BASE}/login.php`,
  signup: `${API_BASE}/signup.php`,
  postCreate: `${API_BASE}/post_create.php`,
  postUpdate: `${API_BASE}/post_update.php`,
  postDelete: `${API_BASE}/post_delete.php`,
  postGet: `${API_BASE}/post_get.php`,
  upgradePackage: `${API_BASE}/upgrade_package.php`,
  profile: `${API_BASE}/profile.php`,
  newsfeed: `${API_BASE}/newsfeed.php`,
  postEngagement: `${API_BASE}/post_engagement.php`,
  postReviews: `${API_BASE}/post_reviews.php`,
  postSaves: `${API_BASE}/post_saves.php`,
  conversations: `${API_BASE}/conversations.php`,
  conversationStart: `${API_BASE}/conversation_start.php`,
  conversationMessages: `${API_BASE}/conversation_messages.php`,
  pushToken: `${API_BASE}/push_token.php`,
  regions: `${API_BASE}/regions.php`,
  upload: `${API_BASE}/upload.php`,
};

function isFormData(body) {
  return typeof FormData !== 'undefined' && body instanceof FormData;
}

function httpCall(url, { method = 'GET', headers = {}, body } = {}) {
  // Photo uploads from the phone use XMLHttpRequest. expo/fetch throws on
  // React Native file parts ({ uri, name, type }). JSON calls use fetch.
  if (!(isFormData(body) && Platform.OS !== 'web')) {
    return fetch(url, { method, headers, body });
  }

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(method, url);
    Object.entries(headers).forEach(([key, value]) => {
      if (value != null && value !== '') xhr.setRequestHeader(key, String(value));
    });
    xhr.onload = () => {
      const text = xhr.responseText ?? '';
      resolve({
        ok: xhr.status >= 200 && xhr.status < 300,
        status: xhr.status,
        text: () => Promise.resolve(text),
      });
    };
    xhr.onerror = () => reject(new TypeError('Network request failed'));
    xhr.ontimeout = () => reject(new TypeError('Network request failed'));
    xhr.send(body);
  });
}

async function readResponse(response) {
  let text = '';
  try {
    text = await response.text();
  } catch {
    return { httpOk: response.ok, data: null };
  }
  const cleaned = text.replace(/^\uFEFF/, '').trim();
  if (!cleaned) return { httpOk: response.ok, data: null };
  try {
    return { httpOk: response.ok, data: JSON.parse(cleaned) };
  } catch {
    return { httpOk: response.ok, data: null };
  }
}

async function request(path, { method = 'GET', token, body, query } = {}) {
  const headers = { Accept: 'application/json' };
  if (body) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  try {
    const response = await httpCall(withQuery(path, query), {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
    const parsed = await readResponse(response);
    if (parsed.data && typeof parsed.data === 'object') return parsed.data;
    return { ok: false, error: 'ဆာဗာနှင့် ချိတ်ဆက်၍ မရပါ။' };
  } catch {
    return { ok: false, error: 'ဆာဗာနှင့် ချိတ်ဆက်၍ မရပါ။' };
  }
}

function withQuery(path, query) {
  if (!query) return path;
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      params.append(key, String(value));
    }
  });
  const text = params.toString();
  return text ? `${path}?${text}` : path;
}

export function login({ email, password }) {
  return request(apiPaths.login, { method: 'POST', body: { email, password } });
}

function imagePart(image, fallbackName) {
  const uri = typeof image === 'string' ? image : image?.uri;
  const mime = (typeof image === 'object' && image?.mimeType) || '';
  const named = imageFile(uri || '');
  let name = fallbackName || named.name;
  let type = named.type;
  if (mime.includes('png')) {
    name = name.replace(/\.\w+$/, '.png');
    type = 'image/png';
  } else if (mime.includes('webp')) {
    name = name.replace(/\.\w+$/, '.webp');
    type = 'image/webp';
  }
  return { uri, name, type, file: typeof image === 'object' ? image.file : null };
}

async function appendImage(form, field, image, fallbackName) {
  const part = imagePart(image, fallbackName);
  if (Platform.OS === 'web') {
    if (part.file) {
      form.append(field, part.file, part.file.name || part.name);
      return;
    }
    const fileResponse = await fetch(part.uri);
    const blob = await fileResponse.blob();
    const type = blob.type || part.type;
    form.append(field, new File([blob], part.name, { type }));
    return;
  }
  form.append(field, { uri: part.uri, name: part.name, type: part.type });
}

export async function signup({ name, email, password, role, proofs, license, ownerPhoto, providerType }) {
  const proofList = Array.isArray(proofs) ? proofs.filter((item) => item?.uri) : [];
  const hasFiles = role === 'provider' && (proofList.length > 0 || license?.uri || ownerPhoto?.uri);
  if (!hasFiles) {
    return request(apiPaths.signup, { method: 'POST', body: { name, email, password, role, provider_type: providerType || null } });
  }

  try {
    const form = new FormData();
    form.append('name', name);
    form.append('email', email);
    form.append('password', password);
    form.append('role', role);
    if (providerType) form.append('provider_type', providerType);
    for (let index = 0; index < proofList.length; index += 1) {
      await appendImage(form, 'proofs[]', proofList[index], `proof-${index + 1}.jpg`);
    }
    if (license?.uri) await appendImage(form, 'license', license, 'license.jpg');
    if (ownerPhoto?.uri) await appendImage(form, 'owner_photo', ownerPhoto, 'owner-photo.jpg');

    const response = await httpCall(apiPaths.signup, {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: form,
    });
    const parsed = await readResponse(response);
    if (parsed.data && typeof parsed.data === 'object') return parsed.data;
    return { ok: false, error: 'ဆာဗာနှင့် ချိတ်ဆက်၍ မရပါ။' };
  } catch {
    return { ok: false, error: 'ဆာဗာနှင့် ချိတ်ဆက်၍ မရပါ။' };
  }
}

function imageFile(uri) {
  const lower = uri.split('?')[0].toLowerCase();
  if (lower.endsWith('.png')) return { name: 'class.png', type: 'image/png' };
  if (lower.endsWith('.webp')) return { name: 'class.webp', type: 'image/webp' };
  return { name: 'class.jpg', type: 'image/jpeg' };
}

function listedImages(body) {
  const raw = Array.isArray(body?.images) && body.images.length > 0
    ? body.images
    : (body?.image ? [body.image] : []);
  return raw.map((item) => {
    if (typeof item === 'string') return { uri: item, file: null, mimeType: '' };
    if (item && typeof item.uri === 'string') return item;
    return null;
  }).filter(Boolean);
}

function uploadedUrl(data) {
  if (!data || typeof data !== 'object' || data.ok === false) return '';
  const candidates = [data.url, data.image];
  if (Array.isArray(data.urls)) candidates.push(...data.urls);
  const url = candidates.find((value) => typeof value === 'string' && /^https?:\/\//i.test(value));
  return url || '';
}

export async function uploadPostImage(token, image) {
  const form = new FormData();
  const part = imagePart(image, 'class.jpg');
  if (!part.uri && !part.file) return { ok: false, error: 'ဓာတ်ပုံတင်၍ မရပါ။' };

  if (Platform.OS === 'web') {
    try {
      if (part.file) {
        form.append('image', part.file, part.file.name || part.name);
      } else {
        const fileResponse = await fetch(part.uri);
        const blob = await fileResponse.blob();
        const type = blob.type || part.type;
        const name = type.includes('png') ? 'class.png' : type.includes('webp') ? 'class.webp' : 'class.jpg';
        form.append('image', new File([blob], name, { type }));
      }
    } catch {
      return { ok: false, error: 'ဓာတ်ပုံတင်၍ မရပါ။' };
    }
  } else {
    form.append('image', { uri: part.uri, name: part.name, type: part.type });
  }

  try {
    const response = await httpCall(apiPaths.upload, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: form,
    });
    const parsed = await readResponse(response);
    const url = uploadedUrl(parsed.data);
    if (url && (parsed.httpOk || parsed.data?.ok === true)) {
      return { ok: true, url };
    }
    if (parsed.data?.ok === false) {
      return { ok: false, error: parsed.data.error || 'ဓာတ်ပုံတင်၍ မရပါ။' };
    }
    return { ok: false, error: parsed.data?.error || 'ဓာတ်ပုံတင်၍ မရပါ။' };
  } catch {
    return { ok: false, error: 'ဓာတ်ပုံတင်၍ မရပါ။' };
  }
}

export async function createPost(token, body) {
  const next = { ...body };
  delete next.images;
  const urls = [];
  for (const image of listedImages(body)) {
    if (/^https?:\/\//i.test(image.uri)) {
      urls.push(image.uri);
      continue;
    }
    const uploaded = await uploadPostImage(token, image);
    if (!uploaded?.ok || !uploaded.url) {
      return { ok: false, error: uploaded?.error || 'ဓာတ်ပုံတင်၍ မရပါ။' };
    }
    urls.push(uploaded.url);
  }
  if (urls.length > 0) {
    next.images = urls;
    next.image = urls[0];
  } else {
    delete next.image;
  }
  const created = await request(apiPaths.postCreate, { method: 'POST', token, body: next });
  if (created?.ok && created.post) return created;
  return created?.ok === false ? created : { ok: false, error: created?.error || 'ဆာဗာနှင့် ချိတ်ဆက်၍ မရပါ။' };
}

export function updatePost(token, body) {
  return request(apiPaths.postUpdate, { method: 'POST', token, body });
}

export function deletePost(token, id) {
  return request(apiPaths.postDelete, { method: 'POST', token, body: { id } });
}

export async function upgradePackage(token, { listingId, packageId, voucher }) {
  let voucherUrl = '';
  if (typeof voucher === 'string') {
    voucherUrl = voucher;
  } else if (voucher && typeof voucher.uri === 'string') {
    if (/^https?:\/\//i.test(voucher.uri)) {
      voucherUrl = voucher.uri;
    } else {
      const uploaded = await uploadPostImage(token, voucher);
      if (!uploaded?.ok || !uploaded.url) {
        return { ok: false, error: uploaded?.error || 'ဓာတ်ပုံတင်၍ မရပါ။' };
      }
      voucherUrl = uploaded.url;
    }
  }
  if (!voucherUrl) {
    return { ok: false, error: 'ငွေလွှဲဘောက်ချာ ဓာတ်ပုံကို ပူးတွဲပါ။' };
  }
  return request(apiPaths.upgradePackage, {
    method: 'POST',
    token,
    body: { listingId, packageId, voucherUrl },
  });
}

export function getProfile(token) {
  return request(apiPaths.profile, { token });
}

export function getPost(token, postId) {
  return request(apiPaths.postGet, { token, query: { postId } });
}

export function updateProfile(token, body) {
  return request(apiPaths.profile, { method: 'POST', token, body });
}

export function getNewsfeed({ category = 'All', q = '', token, page = 1 } = {}) {
  return request(apiPaths.newsfeed, { token, query: { category, q, page } });
}

export function recordPostEngagement(token, postId, kind) {
  return request(apiPaths.postEngagement, {
    method: 'POST',
    token,
    body: { postId, kind },
  });
}

export function getPostReviews(token, postId) {
  return request(apiPaths.postReviews, { token, query: { postId } });
}

export function savePostReview(token, { postId, rating, comment }) {
  return request(apiPaths.postReviews, { method: 'POST', token, body: { postId, rating, comment } });
}

export function setPostSaved(token, postId, saved) {
  return request(apiPaths.postSaves, { method: 'POST', token, body: { postId, saved } });
}

export function getPostSaves(token) {
  return request(apiPaths.postSaves, { token });
}

export function getRegions() {
  return request(apiPaths.regions);
}

export function getConversations(token) {
  return request(apiPaths.conversations, { token });
}

export function startConversation(token, postId) {
  return request(apiPaths.conversationStart, { method: 'POST', token, body: { postId } });
}

export function getConversationMessages(token, conversationId) {
  return request(apiPaths.conversationMessages, { token, query: { conversationId } });
}

export function registerPushToken(token, expoPushToken, platform) {
  return request(apiPaths.pushToken, { method: 'POST', token, body: { expoPushToken, platform } });
}

export function unregisterPushToken(token, expoPushToken) {
  return request(apiPaths.pushToken, { method: 'POST', token, body: { expoPushToken, remove: true } });
}
