import { Platform } from 'react-native';

const host = Platform.OS === 'android' ? '10.0.2.2' : 'localhost';

export const API_BASE = `http://${host}/teen-BE`;

export const apiPaths = {
  login: `${API_BASE}/login.php`,
  signup: `${API_BASE}/signup.php`,
  postCreate: `${API_BASE}/post_create.php`,
  postDelete: `${API_BASE}/post_delete.php`,
  upgradePackage: `${API_BASE}/upgrade_package.php`,
  profile: `${API_BASE}/profile.php`,
  newsfeed: `${API_BASE}/newsfeed.php`,
};

async function request(path, { method = 'GET', token, body, query } = {}) {
  const headers = { Accept: 'application/json' };
  if (body) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  try {
    const response = await fetch(withQuery(path, query), {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
    return await response.json();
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

export function signup({ name, email, password, role }) {
  return request(apiPaths.signup, { method: 'POST', body: { name, email, password, role } });
}

export function createPost(token, body) {
  return request(apiPaths.postCreate, { method: 'POST', token, body });
}

export function deletePost(token, id) {
  return request(apiPaths.postDelete, { method: 'POST', token, body: { id } });
}

export function upgradePackage(token, { listingId, packageId }) {
  return request(apiPaths.upgradePackage, { method: 'POST', token, body: { listingId, packageId } });
}

export function getProfile(token) {
  return request(apiPaths.profile, { token });
}

export function updateProfile(token, body) {
  return request(apiPaths.profile, { method: 'POST', token, body });
}

export function getNewsfeed({ category = 'All', q = '' } = {}) {
  return request(apiPaths.newsfeed, { query: { category, q } });
}
