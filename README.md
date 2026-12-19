# leonhenrik.github.io

Personal website with a retro HTML look. Content lives in `data.json`, the shared
page templates and gallery behavior in `site.js`, and styling in `style.css`.
The browser loads the JSON and renders each page; there is no build step.

## Editing content

Edit `data.json` using valid JSON: strings use double quotes, quotes inside
strings must be escaped as `\"`, and entries are separated by commas without a
trailing comma. The order of posts and projects in their arrays is the order
shown on the site.

To add a blog post, add an object to `blog.posts`, for example:

```json
{
  "slug": "my-new-post",
  "date": "December 19, 2026",
  "readingTime": "2 min read",
  "title": "My new post",
  "subtitle": "A short introduction",
  "tags": ["example", "thoughts"],
  "image": { "src": "images/example.png", "alt": "Description of the image" },
  "paragraphs": [
    "<p>The first paragraph.</p>",
    "<p>The second paragraph, with a <a href=\"https://example.com\">link</a>.</p>"
  ]
}
```

The image is optional; add the image file to `images/` when using one. A post
can also have `responseHtml` for a source link. The listing and article appear
automatically, with the URL `blog-post.html?id=my-new-post`. Each slug must be
unique.

To add a project, add an object to `portfolio.projects`:

```json
{
  "slug": "my-project",
  "title": "My project",
  "subtitle": "A short description",
  "tags": ["web"],
  "year": "2026",
  "listingHtml": ["A description shown in the portfolio."],
  "image": { "src": "images/example.png", "alt": "Screenshot of the project" },
  "html": ["<p>More about the project.</p>"]
}
```

Use `null` for `image` if there is no screenshot. New projects use
`project.html?id=my-project`. `listingHtml` and `html` are arrays of HTML fragments, just like
the HTML paragraphs in a post. Other pages are under `pages`, with their
content in an `html` array. The site header and navigation are under `site`.
Only put trusted content in HTML fields, which are inserted as markup.

The HTML files are shared page entry points; edit content in `data.json`, not
in those files. The standalone `404.html`
remains static so it can also work when data or JavaScript cannot load.

## Preview and test

Run `python -m http.server` in the repository root and open
`http://localhost:8000/`. Opening an HTML file directly may block loading JSON.
Run `node --test tests/site.test.cjs` for renderer tests.

JavaScript and a working `data.json` request are required to view rendered
pages. This browser-rendered approach can also be less reliable for search
engines and social-media previews than pre-rendered HTML.
