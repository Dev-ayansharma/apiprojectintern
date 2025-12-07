import fs from "fs";
import path from "path";

const CACHE_FILE = path.resolve(process.cwd(), "cache.json");

export function readCache(Key) {
  try {
    if (!fs.existsSync(CACHE_FILE)) return null;
    const raw = fs.readFileSync(CACHE_FILE, "utf-8");
    if (!raw) return null;
    const parsed_data = JSON.parse(raw);
    return parsed_data[Key] || null;
  } catch (err) {
    console.warn("Failed to read cache", err.message);
    return null;
  }
}

export function writeCache(key, value) {
  try {
    let data = {};
    if (fs.existsSync(CACHE_FILE)) {
      const raw = fs.readFileSync(CACHE_FILE, "utf-8");
      data = raw ? JSON.parse(raw) : {};
    }
    data[key] = value;
    fs.writeFileSync(CACHE_FILE, JSON.stringify(data, null, 2));
  } catch (err) {
    console.warn("failed to write cache", err.message);
  }
}
