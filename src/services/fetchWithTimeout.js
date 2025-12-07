import fetch from "node-fetch";

export default async function fetchWithTimeout(url, opts = {}) {
  const timeout = opts.timeout || 8000;
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      ...opts.fetchOptions,
    });
    clearTimeout(id);
    return res;
  } catch (err) {
    clearTimeout(id);
    if (err.name === "AbortError") {
      throw new Error(`Request timeout after ${timeout}ms for ${url}`);
    }
    throw err;
  }
}
