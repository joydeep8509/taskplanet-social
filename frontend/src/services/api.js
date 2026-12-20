const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');
const TOKEN_KEY = 'tp_social_token';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

async function request(endpoint, { method = 'GET', body, isFormData = false, signal } = {}) {
  const headers = {};
  const token = getStoredToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let payload;
  if (body !== undefined) {
    if (isFormData) {
      payload = body;
    } else {
      headers['Content-Type'] = 'application/json';
      payload = JSON.stringify(body);
    }
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    method,
    headers,
    body: payload,
    signal,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.message || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }

  return data;
}

export const authAPI = {
  signup: (payload) => request('/auth/signup', { method: 'POST', body: payload }),
  login: (payload) => request('/auth/login', { method: 'POST', body: payload }),
  me: (signal) => request('/auth/me', { signal }),
  suggested: (signal) => request('/auth/suggested', { signal }),
  toggleFollow: (userId) => request(`/auth/follow/${userId}`, { method: 'POST' }),
};

export const postsAPI = {
  list: ({ page = 1, limit = 8, filter = 'all', search = '', signal } = {}) => {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
      filter,
    });
    if (search.trim()) params.set('search', search.trim());
    return request(`/posts?${params.toString()}`, { signal });
  },
  create: ({ text, imageFile, imageUrl, category, isBoosted }) => {
    const formData = new FormData();
    if (text) formData.append('text', text);
    if (imageFile) formData.append('image', imageFile);
    if (imageUrl) formData.append('imageUrl', imageUrl);
    formData.append('category', category || 'all');
    formData.append('isBoosted', String(Boolean(isBoosted)));
    return request('/posts', { method: 'POST', body: formData, isFormData: true });
  },
  toggleLike: (postId) => request(`/posts/${postId}/like`, { method: 'POST' }),
  addComment: (postId, text) =>
    request(`/posts/${postId}/comment`, { method: 'POST', body: { text } }),
  editComment: (postId, commentId, text) =>
    request(`/posts/${postId}/comment/${commentId}`, { method: 'PATCH', body: { text } }),
  deleteComment: (postId, commentId) =>
    request(`/posts/${postId}/comment/${commentId}`, { method: 'DELETE' }),
  share: (postId) => request(`/posts/${postId}/share`, { method: 'POST' }),
  remove: (postId) => request(`/posts/${postId}`, { method: 'DELETE' }),
};
