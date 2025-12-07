import express from "express";
import {
  fetchPostDetails,
  fetchPostsWithCache,
} from "./services/dataservices.js";
import { loadEnvFile } from "node:process";
loadEnvFile();
const app = express();

app.use(express.json());

app.get("/posts", async (req, res) => {
  try {
    const { userid, limit, sort, q } = req.query;
    const parseduserid = userid ? Number(userId) : undefined;
    const parsedlimit = limit ? Number(limit) : undefined;
    if (userid && Number.isNaN(parseduserid)) {
      return res
        .status(400)
        .json({ error: "Invalid userId (must be a number)" });
    }
    if (limit && (Number.isNaN(parsedlimit) || parsedlimit <= 0)) {
      return res
        .status(400)
        .json({ error: "Invalid limit (must be a positive number)" });
    }

    const posts = await fetchPostsWithCache();
    let out = posts.slice();
    if (parseduserid !== undefined) {
      out = out.filter((p) => p.userid === parseduserid);
    }

    if (q) {
      const term = q.toLowerCase();
      out = out.filter(
        (p) =>
          (p.title && p.title.toLowerCase().includes(term)) ||
          (p.body && p.body.toLowerCase().includes(term)),
      );
    }
    if (sort) {
      const [field, dir] = sort.split(".");
      if (field === "title") {
        out.sort((a, b) => {
          const A = (a.title || "").localeCompare(b.title || "");
          return dir === "desc" ? -A : A;
        });
      } else {
        return res.status(400).json({
          error: "Unsupported sort field. Supported: title.asc|title.desc",
        });
      }
    }
    if (parsedlimit !== undefined) {
      out = out.slice(0, parsedlimit);
    }

    res.json({
      count: out.length,
      items: out,
    });
  } catch (err) {
    console.error("GET /posts error:", err);
    res.status(502).json({ error: "Failed to fetch posts" });
  }
});

app.get("/posts/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id))
    return res.status(400).json({ error: "Invalid post id" });

  try {
    const detail = await fetchPostDetails(id);
    if (!detail) return res.status(404).json({ error: "Post not found" });
    res.json(detail);
  } catch (err) {
    console.error(`GET /posts/${id} error:`, err);
    res.status(502).json({ error: "Failed to fetch post detail" });
  }
});
app.get("/health", (_, res) =>
  res.json({ status: "ok", timestamp: Date.now() }),
);
const PORT = process.env.PORT;
app.listen(PORT, () => {
  console.log(`your server is running at ${PORT}`);
});
