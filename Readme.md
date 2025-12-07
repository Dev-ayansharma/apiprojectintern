# JSONPlaceholder Mini API

Small Node.js + Express mini-API for the Global Trend API Integration assignment.

## Overview

This app fetches data from JSONPlaceholder (https://jsonplaceholder.typicode.com) and exposes:

- `GET /posts` — list posts with filtering, search, sorting and limit.
- `GET /posts/:id` — show detailed view for a single post including its author and comments.
- `GET /health` — basic health check.

It caches API responses to `cache.json` (file-based caching) with a TTL to reduce upstream requests.

## APIs used (JSONPlaceholder endpoints)
- `/posts` (all posts)
- `/posts/:id` (single post)
- `/users/:id` (user/author)
- `/comments?postId=<id>` (comments for a post)

## Setup

Requirements: Node.js 16+ (Node 18+ recommended)

1. Clone or copy the project files.
2. Install dependencies:
   ```bash
   npm install
```
3. Start the server:
   ```bash
   npm run start
     or 
  npm run dev
  
```


4. Open your browser and navigate to `http://localhost:8000/posts` to see the list of posts.

### Endpoints & Filters


GET /posts

Query parameters:

userid (number) — filter by user id

q (string) — search term matched against title or body (case-insensitive)

limit (number) — return at most this many items

sort (string) — title.asc or title.desc

Examples:

GET /posts — returns all posts (from cache if available)

GET /posts?userid=1 — posts by user 1

GET /posts?q=qui — posts where title/body contains qui

GET /posts?limit=5&sort=title.asc — first 5 posts sorted by title ascending

### Response format:
{
  "count": 10,
  "items": [ { "userId": 1, "id": 1, "title": "...", "body": "..." }, ... ]
}

### Caching

File: cache.json (auto-created)

TTL: 5 minutes (config in src/services/dataService.js)

Cached keys: posts, users, comments (basic merge behavior)

### Error handling

Network and upstream errors are caught and returned as 502 with message.

Timeouts are implemented (8s) and returned as 502.

Bad input triggers 400 with explanation.

### Author 
Ayan sharma
