const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.join(__dirname, "..");
const source = fs.readFileSync(path.join(root, "site.js"), "utf8");
const originalData = JSON.parse(fs.readFileSync(path.join(root, "data.json"), "utf8"));

async function render(url, data, statusCode = 200) {
  const status = {
    attributes: {},
    setAttribute(name, value) { this.attributes[name] = value; }
  };
  const document = {
    body: { innerHTML: "", prepend() {} },
    getElementById() { return status; },
    querySelector(selector) {
      return selector === ".surprise-button" ? { addEventListener() {} } : null;
    }
  };
  const errors = [];
  const context = {
    document,
    location: new URL(url, "http://localhost/"),
    URLSearchParams,
    fetch: async () => ({ ok: statusCode === 200, status: statusCode, json: async () => data }),
    console: { error(...args) { errors.push(args); } }
  };
  vm.runInNewContext(source, context);
  await new Promise(setImmediate);
  return { document, status, errors };
}

test("existing pages, posts, and projects render from the data", async () => {
  const entries = [
    ...Object.keys(originalData.pages),
    "blog.html",
    "portfolio.html",
    ...originalData.blog.posts.map((post) => "blog-post.html?id=" + encodeURIComponent(post.slug)),
    ...originalData.portfolio.projects.map((project) => "project.html?id=" + encodeURIComponent(project.slug))
  ];
  for (const entry of entries) {
    assert.ok(fs.existsSync(path.join(root, entry.split("?")[0])), `missing entry point ${entry}`);
    const result = await render("/" + entry, originalData);
    assert.match(result.document.body.innerHTML, /<table/);
    assert.doesNotMatch(result.document.body.innerHTML, /Page not found/);
    assert.equal(result.errors.length, 0, entry);
  }
  const blog = await render("/blog.html", originalData);
  for (const post of originalData.blog.posts) {
    assert.ok(blog.document.body.innerHTML.includes("blog-post.html?id=" + encodeURIComponent(post.slug)));
    const page = await render("/blog-post.html?id=" + encodeURIComponent(post.slug), originalData);
    assert.ok(page.document.body.innerHTML.includes(post.paragraphs[0]));
  }
  const portfolio = await render("/portfolio.html", originalData);
  for (const project of originalData.portfolio.projects) {
    assert.ok(portfolio.document.body.innerHTML.includes("project.html?id=" + encodeURIComponent(project.slug)));
    const page = await render("/project.html?id=" + encodeURIComponent(project.slug), originalData);
    assert.ok(page.document.body.innerHTML.includes(project.html.join("\n")));
  }
});

test("new posts and projects appear in listings and open without extra HTML files", async () => {
  const data = structuredClone(originalData);
  data.blog.posts.unshift({
    slug: "new-post", date: "December 19, 2026", readingTime: "1 min read",
    title: "A & B", subtitle: "New post", tags: ["example"], paragraphs: ["<p>Article body</p>"]
  });
  data.portfolio.projects.unshift({
    slug: "new-project", title: "New project", subtitle: "Example", tags: ["web"],
    year: "2026", listingHtml: ["Summary"], image: null, html: ["<p>Project body</p>"]
  });
  const blog = await render("/blog.html", data);
  assert.match(blog.document.body.innerHTML, /blog-post\.html\?id=new-post/);
  assert.match(blog.document.body.innerHTML, /A &amp; B/);
  const post = await render("/blog-post.html?id=new-post", data);
  assert.match(post.document.body.innerHTML, /<p>Article body<\/p>/);
  const portfolio = await render("/portfolio.html", data);
  assert.match(portfolio.document.body.innerHTML, /project\.html\?id=new-project/);
  const project = await render("/project.html?id=new-project", data);
  assert.match(project.document.body.innerHTML, /<p>Project body<\/p>/);
});

test("missing entries and failed data requests show an error", async () => {
  const missing = await render("/blog-post.html?id=unknown", originalData);
  assert.match(missing.document.body.innerHTML, /Page not found/);
  const failed = await render("/blog.html", originalData, 500);
  assert.equal(failed.status.attributes.role, "alert");
  assert.match(failed.status.textContent, /could not be loaded/);
  assert.equal(failed.errors.length, 1);
});

test("songs table does not include a genre column", async () => {
  const songs = await render("/songs.html", originalData);
  assert.doesNotMatch(songs.document.body.innerHTML, />Genre</);
  assert.match(songs.document.body.innerHTML, /<th[^>]*>.*Title.*<\/th><th[^>]*>.*Project.*<\/th><th[^>]*>.*Year.*<\/th><\/tr>/);
});

test("home page has no location or work shortcuts", async () => {
  const home = await render("/index.html", originalData);
  assert.doesNotMatch(home.document.body.innerHTML, /Cambridge, UK/);
  assert.doesNotMatch(home.document.body.innerHTML, />View Work</);
  assert.doesNotMatch(home.document.body.innerHTML, />Read CV</);
  assert.match(home.document.body.innerHTML, /class="profile-last-name">Thiel<\/span>/);
  assert.match(home.document.body.innerHTML, /class="profile-note"/);
});
