import axios from 'axios';

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

/**
 * Every backend endpoint the UI talks to lives in this one object.
 * Only POST /auth/register is confirmed from the API doc preview; if any other path
 * in your API documentation differs, change it here and no page needs to be touched.
 */
export const ROUTES = {
  register: '/auth/register', // POST  { name, email, password, avatar }
  login: '/auth/login', // POST  { email, password }  -> { token, user }
  google: '/auth/google', // POST  { idToken }          -> { token, user }
  profile: '/auth/profile', // GET current user / PUT { name, avatar }
  posts: '/posts', // GET list (?search=&tags=) / POST create (multipart)
  myPosts: '/posts/my', // GET posts of the logged-in user
  post: (id) => `/posts/${id}`, // GET / PUT (multipart) / DELETE
  like: (id) => `/posts/${id}/like`, // POST toggle like
  comments: (id) => `/posts/${id}/comments`, // POST { text }
};

const api = axios.create({ baseURL: API_URL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

/* ----------------------------- helpers ----------------------------- */

export const compact = (obj) =>
  Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v !== undefined && v !== null && v !== '')
  );

export const errorMessage = (err, fallback = 'Something went wrong') =>
  err?.response?.data?.message || err?.response?.data?.error || err?.message || fallback;

const asList = (data) => (Array.isArray(data) ? data : data?.posts || data?.data || []);

/* ---------------------------- normalizers --------------------------- */
// The UI works with one predictable shape; these absorb small differences in the API payloads
// (_id vs id, populated author vs author id, likes array vs count, ...).

export function normalizeUser(raw) {
  if (!raw) return null;
  return {
    id: raw._id || raw.id,
    name: raw.name || '',
    email: raw.email || '',
    avatar: raw.avatar || raw.avatarUrl || '',
    role: raw.role || (raw.isAdmin ? 'admin' : 'user'),
    totalPosts: raw.totalPosts ?? raw.postCount ?? raw.postsCount,
  };
}

const normalizeComment = (c, index) => {
  const who = c.user || c.author;
  return {
    id: c._id || c.id || index,
    text: c.text || c.content || c.comment || '',
    author: who && typeof who === 'object' ? who.name || 'Anonymous' : 'Anonymous',
    createdAt: c.createdAt,
  };
};

export function normalizePost(p) {
  if (!p) return null;
  const rawAuthor = p.author || p.user || p.createdBy || p.owner;
  const author =
    rawAuthor && typeof rawAuthor === 'object' ? rawAuthor : { _id: rawAuthor };
  const likesRaw = p.likes ?? p.likedBy ?? [];
  const comments = Array.isArray(p.comments) ? p.comments : [];
  const tags = Array.isArray(p.tags)
    ? p.tags
    : typeof p.tags === 'string'
      ? p.tags.split(',').map((t) => t.trim()).filter(Boolean)
      : [];

  return {
    id: p._id || p.id,
    title: p.title || '',
    content: p.content || '',
    tags,
    image: p.image || p.imageUrl || '',
    author: { id: author._id || author.id, name: author.name || 'Unknown' },
    likes: Array.isArray(likesRaw)
      ? likesRaw.map((l) => String((l && (l._id || l.id)) || l))
      : [],
    likeCount: Array.isArray(likesRaw) ? likesRaw.length : Number(likesRaw) || p.likesCount || 0,
    comments: comments.map(normalizeComment),
    commentCount: comments.length || p.commentsCount || 0,
    createdAt: p.createdAt,
  };
}

/* ------------------------------- auth ------------------------------- */

export async function registerUser({ name, email, password, avatarFile }) {
  let body = { name, email, password };
  if (avatarFile) {
    // A picked file has to travel as multipart; otherwise plain JSON like the API doc shows.
    body = new FormData();
    body.append('name', name);
    body.append('email', email);
    body.append('password', password);
    body.append('avatar', avatarFile);
  }
  const { data } = await api.post(ROUTES.register, body);
  return data;
}

export async function loginUser({ email, password }) {
  const { data } = await api.post(ROUTES.login, { email, password });
  return data;
}

export async function googleAuth(idToken) {
  const { data } = await api.post(ROUTES.google, { idToken });
  return data;
}

export async function getProfile() {
  const { data } = await api.get(ROUTES.profile);
  const user = normalizeUser(data.user || data.data || data);
  if (data.totalPosts !== undefined) user.totalPosts = data.totalPosts;
  return user;
}

export async function updateProfile({ name, avatar }) {
  const { data } = await api.put(ROUTES.profile, { name, avatar });
  return normalizeUser(data.user || data.data || data);
}

/* ------------------------------- posts ------------------------------ */

export async function fetchPosts({ search = '', tags = '' } = {}) {
  const params = {};
  if (search) params.search = search;
  if (tags) params.tags = tags;
  const { data } = await api.get(ROUTES.posts, { params });
  return asList(data).map(normalizePost);
}

export async function fetchMyPosts(userId) {
  try {
    const { data } = await api.get(ROUTES.myPosts);
    return asList(data).map(normalizePost);
  } catch (err) {
    if (err.response?.status === 401) throw err;
    // No dedicated "my posts" endpoint: take the author's posts from the full list.
    const all = await fetchPosts();
    return all.filter((p) => userId && String(p.author.id) === String(userId));
  }
}

export async function fetchPost(id) {
  const { data } = await api.get(ROUTES.post(id));
  return normalizePost(data.post || data.data || data);
}

const buildPostForm = ({ title, content, tags, imageFile }) => {
  const form = new FormData();
  form.append('title', title);
  form.append('content', content);
  form.append('tags', tags);
  if (imageFile) form.append('image', imageFile);
  return form;
};

export async function createPost(fields) {
  const { data } = await api.post(ROUTES.posts, buildPostForm(fields));
  return data;
}

export async function updatePost(id, fields) {
  const { data } = await api.put(ROUTES.post(id), buildPostForm(fields));
  return data;
}

export async function deletePost(id) {
  await api.delete(ROUTES.post(id));
}

export async function toggleLike(id) {
  await api.post(ROUTES.like(id));
}

export async function addComment(id, text) {
  await api.post(ROUTES.comments(id), { text });
}

export default api;
