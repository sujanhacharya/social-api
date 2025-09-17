const express = require("express");
const fs = require("fs");
const path = require("path");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3000;

// Data file
const DATA_DIR = path.join(__dirname, "data");
const FILE = path.join(DATA_DIR, "posts.json");

// Middleware
app.use(express.json());
app.use(cors());

// Ensure file exists
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR);
if (!fs.existsSync(FILE)) fs.writeFileSync(FILE, "[]");

// Helper functions
function readPosts() {
  try {
    return JSON.parse(fs.readFileSync(FILE, "utf8"));
  } catch {
    return [];
  }
}

function savePosts(posts) {
  fs.writeFileSync(FILE, JSON.stringify(posts, null, 2));
}

// ✅ Task 1: Create Post
app.post("/api/posts", (req, res) => {
  const { content, author, tags } = req.body;

  // Validation
  if (!content || !author) {
    return res.status(400).json({ error: "Content and author are required" });
  }
  if (content.length < 1 || content.length > 280) {
    return res.status(400).json({ error: "Content must be 1-280 characters" });
  }
  if (tags && (!Array.isArray(tags) || tags.length > 5)) {
    return res.status(400).json({ error: "Tags must be an array of max 5 items" });
  }

  const newPost = {
    postId: Date.now().toString(),
    content,
    author,
    tags: tags || [],
    createdAt: new Date().toISOString(),
    likes: 0,
    status: "published"
  };

  const posts = readPosts();
  posts.push(newPost);
  savePosts(posts);

  res.status(201).json(newPost);
});

// ✅ Task 2:  Get All Posts
app.get("/api/posts", (req, res) => {
  try {
    const posts = readPosts();
    // Sort newest first
    posts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json(posts);
  } catch {
    res.status(500).json({ error: "Could not read posts" });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 SocialConnect API running on http://localhost:${PORT}`);
});
