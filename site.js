(function () {
  "use strict";

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (character) {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      }[character];
    });
  }

  function itemUrl(item, page) {
    return page + "?id=" + encodeURIComponent(item.slug);
  }

  function blogListing(blog) {
    var entries = blog.posts.map(function (post) {
      return '<p>\n<font face="Courier New, Courier, monospace" size="2">' +
        escapeHtml(post.date) + " - " + escapeHtml(post.readingTime) +
        '</font><br>\n<b><a href="' + escapeHtml(itemUrl(post, "blog-post.html")) + '">' +
        escapeHtml(post.title) + '</a></b><br>\n<i>' + escapeHtml(post.subtitle) +
        '</i>\n</p>\n<hr width="100%" size="1">';
    }).join("\n");
    return '<center><font face="Arial, Helvetica, sans-serif" size="5" color="#000080"><b>Thoughts</b></font><br><i>' +
      escapeHtml(blog.intro) + '</i></center>\n<hr width="60%">\n' + entries;
  }

  function blogPost(post) {
    var response = post.responseHtml ? "<p>In response to: " + post.responseHtml + "</p>\n" : "";
    var image = post.image ? '<img src="' + escapeHtml(post.image.src) + '" alt="' +
      escapeHtml(post.image.alt) + '" width="220" align="right" hspace="10" vspace="6">\n' : "";
    return '<a href="blog.html">&lt;&lt; Back to Blog</a>\n<br><br>\n' +
      '<font face="Courier New, Courier, monospace" size="2">' + escapeHtml(post.date) +
      " - " + escapeHtml(post.readingTime) + '</font><br>\n' +
      '<font face="Arial, Helvetica, sans-serif" size="5" color="#000080"><b>' +
      escapeHtml(post.title) + '</b></font><br>\n<i>' + escapeHtml(post.subtitle) +
      '</i><br>\n<font size="2">Tags: ' + escapeHtml(post.tags.join(", ")) +
      '</font>\n' + response + '<hr width="100%" size="1">\n' + image + post.paragraphs.join("\n");
  }

  function portfolioListing(portfolio) {
    var rows = portfolio.projects.map(function (project) {
      var url = escapeHtml(itemUrl(project, "project.html"));
      var image = project.image ?
        '<a href="' + url + '"><img src="' + escapeHtml(project.image.src) + '" alt="' +
          escapeHtml(project.image.alt) + '" width="130"></a>' :
        '<font size="2"><i>(no screenshot)</i></font>';
      return '<tr>\n<td width="140" valign="top" align="center">' + image +
        '</td>\n<td valign="top">\n<b><a href="' + url + '">' + escapeHtml(project.title) +
        '</a></b> (' + escapeHtml(project.year) + ')<br>\n<i>' + escapeHtml(project.subtitle) +
        '</i><br>\n' + project.listingHtml.join("\n") + '\n</td>\n</tr>';
    }).join("\n");
    return '<center><font face="Arial, Helvetica, sans-serif" size="5" color="#000080"><b>Portfolio</b></font><br><i>' +
      escapeHtml(portfolio.intro) + '</i></center>\n<hr width="60%">\n' +
      '<table width="100%" border="1" cellspacing="0" cellpadding="6" bordercolor="#808080">\n' +
      rows + "\n</table>";
  }

  function projectPage(project) {
    return '<a href="portfolio.html">&lt;&lt; Back to Portfolio</a>\n<br><br>\n' +
      '<font face="Arial, Helvetica, sans-serif" size="5" color="#000080"><b>' +
      escapeHtml(project.title) + '</b></font><br>\n<i>' + escapeHtml(project.subtitle) +
      '</i><br>\n<font size="2">Tags: ' + escapeHtml(project.tags.join(", ")) +
      '</font>\n<hr width="100%" size="1">\n' + project.html.join("\n");
  }

  function resolvePage(data) {
    var path = location.pathname.split("/").pop() || "index.html";
    var id = new URLSearchParams(location.search).get("id");
    var post = data.blog.posts.find(function (item) {
      return path === "blog-post.html" && item.slug === id;
    });
    if (post) return { title: "Thoughts", active: "Thoughts", html: blogPost(post) };
    var project = data.portfolio.projects.find(function (item) {
      return path === "project.html" && item.slug === id;
    });
    if (project) return { title: "Projects", active: "Projects", html: projectPage(project) };
    if (path === "blog.html") return { title: "Thoughts", active: "Thoughts", html: blogListing(data.blog) };
    if (path === "portfolio.html") return { title: "Projects", active: "Projects", html: portfolioListing(data.portfolio) };
    if (Object.prototype.hasOwnProperty.call(data.pages, path)) {
      var page = data.pages[path];
      return { title: page.title, active: page.active, html: page.html.join("\n") };
    }
    return { title: "Not Found", active: "", html: '<p>Page not found. <a href="index.html">Back to the home page</a></p>' };
  }

  function render(data) {
    var page = resolvePage(data);
    var nav = data.site.navigation.map(function (item) {
      return item.title === page.active ? "<b>" + escapeHtml(item.title) + "</b>" :
        '<a href="' + escapeHtml(item.href) + '">' + escapeHtml(item.title) + "</a>";
    }).join(" | ");
    document.title = page.title + " | " + data.site.name;
    document.body.innerHTML =
      '<center>\n<table width="90%" border="0" cellspacing="0" cellpadding="0"><tr><td bgcolor="#000080" align="center">\n<br>\n' +
      '<font face="Arial, Helvetica, sans-serif" size="6" color="#FFFFFF"><b>' + escapeHtml(data.site.name) + '</b></font><br>\n' +
      '<font face="Arial, Helvetica, sans-serif" size="2" color="#FFFF00">' + escapeHtml(data.site.tagline) + '</font>\n' +
      '<details class="window-menu"><summary aria-label="Open menu">▾</summary><button type="button" class="surprise-button">Surprise me!</button></details>\n<br><br>\n</td></tr></table>\n<br>\n' +
      '<font face="Courier New, Courier, monospace" size="2">[ ' + nav + ' ]</font>\n</center>\n<hr noshade>\n' +
      '<table width="100%" border="0" cellspacing="0" cellpadding="8"><tr><td>\n' +
      '<font face="Times New Roman, Times, serif" size="3">\n' + page.html +
      '\n</font>\n</td></tr></table>\n<hr noshade>\n<center>\n' +
      '<font face="Courier New, Courier, monospace" size="1">Copyright &copy; ' + new Date().getFullYear() +
      " " + escapeHtml(data.site.name) + ". " + escapeHtml(data.site.footer) +
      '<br>\n<a href="impressum.html">Impressum</a>\n</font>\n</center>';
    initGallery();
    var destinations = data.blog.posts.map(function (post) {
      return itemUrl(post, "blog-post.html");
    }).concat(data.pages["songs.html"].html.map(function (line) {
      var match = line.match(/^<tr id="(song-[a-z0-9-]+)"/);
      return match ? "songs.html#" + match[1] : null;
    }).filter(Boolean));
    var surprise = document.querySelector(".surprise-button");
    surprise.disabled = destinations.length === 0;
    surprise.addEventListener("click", function () {
      location.href = destinations[Math.floor(Math.random() * destinations.length)];
    });
    if (location.hash) {
      var target = document.getElementById(location.hash.slice(1));
      if (target) target.scrollIntoView();
    }
  }

  function initGallery() {
    var gallery = document.querySelector(".music-gallery");
    if (!gallery) return;
    var slides = Array.prototype.slice.call(gallery.querySelectorAll(".music-gallery__slide"));
    var buttons = gallery.querySelectorAll(".music-gallery__button");
    var count = gallery.querySelector(".music-gallery__count");
    var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    var current = 0;
    var timer = null;

    function showSlide(index) {
      current = (index + slides.length) % slides.length;
      slides.forEach(function (slide, i) {
        var active = i === current;
        slide.hidden = !active;
        slide.setAttribute("aria-hidden", String(!active));
      });
      count.textContent = "Photo " + (current + 1) + " of " + slides.length;
    }

    function stopRotation() {
      if (timer !== null) {
        window.clearInterval(timer);
        timer = null;
      }
    }

    function startRotation() {
      stopRotation();
      if (slides.length < 2 || reducedMotion.matches || document.hidden ||
          gallery.matches(":hover") || gallery.contains(document.activeElement)) return;
      timer = window.setInterval(function () { showSlide(current + 1); }, 5000);
    }

    buttons[0].addEventListener("click", function () { showSlide(current - 1); });
    buttons[1].addEventListener("click", function () { showSlide(current + 1); });
    gallery.addEventListener("mouseenter", stopRotation);
    gallery.addEventListener("mouseleave", startRotation);
    gallery.addEventListener("focusin", stopRotation);
    gallery.addEventListener("focusout", function (event) {
      if (!gallery.contains(event.relatedTarget)) startRotation();
    });
    document.addEventListener("visibilitychange", startRotation);
    if (reducedMotion.addEventListener) reducedMotion.addEventListener("change", startRotation);
    else reducedMotion.addListener(startRotation);
    showSlide(0);
    startRotation();
  }

  fetch("data.json")
    .then(function (response) {
      if (!response.ok) throw new Error("Could not load data.json (HTTP " + response.status + ")");
      return response.json();
    })
    .then(render)
    .catch(function (error) {
      console.error("Could not render the site:", error);
      var status = document.getElementById("site-status");
      if (!status) {
        status = document.createElement("p");
        status.id = "site-status";
        document.body.prepend(status);
      }
      status.setAttribute("role", "alert");
      status.textContent = "Sorry, this page could not be loaded. Please try again later.";
    });
})();
