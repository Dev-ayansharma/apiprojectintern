import { readCache, writeCache } from "./filecache.js";
import fetchWithTimeout from "./fetchWithTimeout.js";

const BASE = "https://jsonplaceholder.typicode.com";
const POSTS_URL = `${BASE}/posts`;
const USERS_URL = `${BASE}/users`;
const COMMENTS_URL = `${BASE}/comments`;

const CACHE_KEY = "jsonplaceholder";
const TTL_MS = 1000 * 60 * 5;

async function fetchJson(url) {
  const res = await fetchWithTimeout(url, { timeout: 8000 });
  if (!res.ok) {
    const txt = await res.text().catch(() => "");
    throw new Error(`Upstream returned ${res.status} for ${url} - ${txt}`);
  }

  const json = await res.json();
  if (!json) throw new Error("Invalid JSON response");
  return json;
}

export async function fetchPostsWithCache() {
  const cached = readCache(CACHE_KEY);
  const now = Date.now();
  if (
    cached &&
    cached.timestamp &&
    now - cached.timestamp < TTL_MS &&
    Array.isArray(cached.posts)
  ) {
    return cached.posts;
  }
  const posts = await fetchJson(POSTS_URL);
  if (!Array.isArray(posts)) throw new Error("unexpected posts response");

  const towrite = {
    timestamp: now,
    posts,
    users: cached?.users || null,
    comments: cached?.comments || null,
  };

  writeCache(CACHE_KEY, towrite);
  return posts;
}

export async function fetchPostDetails(postid) {
  const cached = readCache(CACHE_KEY) || {};
  const now = Date.now();
  let post;
  if (
    cached.posts &&
    Array.isArray(cached.posts) &&
    now - cached.timestamp < TTL_MS
  ) {
    post = cached.posts.find((p) => Number(p.id) === Number(postid));
  }

  if (!post) {
    post = await fetchJson(`${POSTS_URL}/${postid}`).catch((err) => {
      // If upstream 404, return null to represent not found
      if (err.message && err.message.includes("404")) return null;
      throw err;
    });
    if (!post) return null;
  }

  let user =
    cached.users && Array.isArray(cached.users)
      ? cached.users.find((u) => u.id === post.userId)
      : null;
  if (!user) {
    user = await fetchJson(`${USERS_URL}/${post.userId}`).catch(() => null);
  }

  let comments = Array.isArray(cached.comments)
    ? cached.comments.filter((c) => c.postId === post.id)
    : null;
  if (!comments) {
    comments = await fetchJson(`${COMMENTS_URL}?postId=${post.id}`).catch(
      () => [],
    );
  }
  const newCache = {
    timestamp: cached.timestamp || now,
    posts: cached.posts || null,
    users: cached.users || (user ? [user] : null),
    comments: cached.comments || comments,
  };
  writeCache(CACHE_KEY, newCache);

  return {
    post,
    user,
    comments,
  };
}
