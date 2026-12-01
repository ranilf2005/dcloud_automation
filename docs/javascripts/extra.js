/* Lab guide UX helpers: copy feedback, copyable credentials, command colouring,
   collapsible page topics in the left menu, and a show/hide button for the menu. */
(function () {
  "use strict";

  var CHECK_SVG =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 7 9 19l-5.5-5.5 1.41-1.41L9 16.17 19.59 5.59z"/></svg>';
  var COPY_SVG =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 21H8V7h11m0-2H8a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2m-3-4H4a2 2 0 0 0-2 2v14h2V3h12z"/></svg>';
  var MENU_SVG =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18v2H3zm0 5h12v2H3zm0 5h18v2H3z"/></svg>';

  /* ---------- "Successfully copied" toast ---------- */
  var toastTimer;
  var WARN_SVG =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 14h-2V9h2m0 9h-2v-2h2M1 21h22L12 2z"/></svg>';
  function showToast(message, isError) {
    var toast = document.querySelector(".copy-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.className = "copy-toast";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      document.body.appendChild(toast);
    }
    toast.classList.toggle("copy-toast--error", !!isError);
    toast.innerHTML = '<span class="copy-toast__icon">' + (isError ? WARN_SVG : CHECK_SVG) + "</span><span>" + message + "</span>";
    toast.classList.add("copy-toast--visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove("copy-toast--visible");
    }, 2200);
  }

  function markCopied(button) {
    button.classList.add("is-copied");
    setTimeout(function () {
      button.classList.remove("is-copied");
    }, 2000);
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      var ok = document.execCommand("copy");
      document.body.removeChild(area);
      ok ? resolve() : reject(new Error("copy failed"));
    });
  }

  // One delegated listener (survives instant navigation): code-block copy buttons
  // are handled by Material itself; we only add the visual confirmation.
  document.addEventListener("click", function (event) {
    var blockButton = event.target.closest('.md-clipboard, .md-code__button[data-md-type="copy"]');
    if (blockButton) {
      markCopied(blockButton);
      showToast("Successfully copied!");
      return;
    }
    var inlineButton = event.target.closest(".inline-copy");
    if (inlineButton) {
      event.preventDefault();
      copyText(inlineButton.getAttribute("data-copy")).then(
        function () {
          markCopied(inlineButton);
          showToast("Successfully copied: " + inlineButton.getAttribute("data-copy"));
        },
        function () {
          showToast("Copy failed — select the text and press Ctrl+C", true);
        }
      );
    }
  });

  /* ---------- Copy icons for usernames, passwords and URLs ---------- */
  function addInlineCopyButtons(root) {
    root.querySelectorAll(".creds td code").forEach(function (code) {
      if (code.nextElementSibling && code.nextElementSibling.classList.contains("inline-copy")) return;
      var value = code.textContent.trim();
      if (!value) return;
      var button = document.createElement("button");
      button.type = "button";
      button.className = "inline-copy";
      button.setAttribute("data-copy", value);
      button.setAttribute("title", "Copy " + value);
      button.setAttribute("aria-label", "Copy " + value);
      button.innerHTML = '<span class="inline-copy__copy">' + COPY_SVG + '</span><span class="inline-copy__done">' + CHECK_SVG + "</span>";
      code.insertAdjacentElement("afterend", button);
    });
  }

  /* ---------- Colour the command (first word) on each terminal line ---------- */
  function colourCommands(root) {
    root.querySelectorAll(".language-bash.highlight code").forEach(function (code) {
      if (code.dataset.cmdColoured) return;
      code.dataset.cmdColoured = "1";
      var lines = code.querySelectorAll(":scope > span[id^='__span']");
      if (!lines.length) lines = [code];
      lines.forEach(function (line) {
        var node = line.firstChild;
        while (node && node.nodeType === Node.TEXT_NODE && !node.textContent.trim()) node = node.nextSibling;
        if (!node) return;
        if (node.nodeType === Node.ELEMENT_NODE) {
          if (/(^|\s)(c|c1|ch|cm)(\s|$)/.test(node.className)) return; // comment line
          if (!node.querySelector("*")) node.classList.add("cmd");
          return;
        }
        var match = node.textContent.match(/^(\s*)(\S+)([\s\S]*)$/);
        if (!match) return;
        var fragment = document.createDocumentFragment();
        if (match[1]) fragment.appendChild(document.createTextNode(match[1]));
        var span = document.createElement("span");
        span.className = "cmd";
        span.textContent = match[2];
        fragment.appendChild(span);
        if (match[3]) fragment.appendChild(document.createTextNode(match[3]));
        line.replaceChild(fragment, node);
      });
    });
  }

  /* ---------- Collapsible page topics in the left menu ---------- */
  function makeTocCollapsible() {
    var toc = document.querySelector(".md-sidebar--primary .md-nav--secondary");
    if (!toc || toc.dataset.collapsible) return;
    toc.dataset.collapsible = "1";

    toc.querySelectorAll("li.md-nav__item").forEach(function (item) {
      var child = item.querySelector(":scope > nav.md-nav");
      if (!child) return;
      item.classList.add("toc-item--parent", "toc-item--collapsed");
      var toggle = document.createElement("button");
      toggle.type = "button";
      toggle.className = "toc-toggle";
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Expand or collapse this topic");
      toggle.addEventListener("click", function (event) {
        event.preventDefault();
        event.stopPropagation();
        var collapsed = item.classList.toggle("toc-item--collapsed");
        toggle.setAttribute("aria-expanded", String(!collapsed));
      });
      item.insertBefore(toggle, child);
    });

    // Expand / collapse all controls above the topic list.
    var title = toc.querySelector(":scope > .md-nav__title");
    if (title && toc.querySelector(".toc-item--parent")) {
      var bar = document.createElement("div");
      bar.className = "toc-bulk";
      bar.innerHTML =
        '<button type="button" data-toc="expand">Expand all</button>' +
        '<button type="button" data-toc="collapse">Collapse all</button>';
      bar.addEventListener("click", function (event) {
        var action = event.target.getAttribute("data-toc");
        if (!action) return;
        toc.querySelectorAll(".toc-item--parent").forEach(function (item) {
          item.classList.toggle("toc-item--collapsed", action === "collapse");
          var t = item.querySelector(":scope > .toc-toggle");
          if (t) t.setAttribute("aria-expanded", String(action === "expand"));
        });
      });
      title.insertAdjacentElement("afterend", bar);
    }

    // When a heading becomes active while scrolling, open its parent topic.
    new MutationObserver(function () {
      var active = toc.querySelector(".md-nav__link--active");
      if (!active) return;
      var parent = active.closest(".toc-item--collapsed");
      while (parent) {
        parent.classList.remove("toc-item--collapsed");
        var t = parent.querySelector(":scope > .toc-toggle");
        if (t) t.setAttribute("aria-expanded", "true");
        parent = parent.parentElement.closest(".toc-item--collapsed");
      }
    }).observe(toc, { subtree: true, attributes: true, attributeFilter: ["class"] });
  }

  /* ---------- Show / hide the left menu ---------- */
  var SIDEBAR_KEY = "lab-guide-sidebar-hidden";
  function applySidebarState() {
    var hidden = localStorage.getItem(SIDEBAR_KEY) === "1";
    document.documentElement.classList.toggle("sidebar-hidden", hidden);
    var button = document.querySelector(".sidebar-toggle");
    if (button) {
      button.setAttribute("aria-pressed", String(hidden));
      button.setAttribute("title", hidden ? "Show menu" : "Hide menu");
    }
  }

  function addSidebarToggle() {
    if (document.querySelector(".sidebar-toggle")) return applySidebarState();
    var header = document.querySelector(".md-header__inner");
    var logo = header && header.querySelector(".md-header__button.md-logo");
    if (!header || !logo) return;
    var button = document.createElement("button");
    button.type = "button";
    button.className = "md-header__button md-icon sidebar-toggle";
    button.setAttribute("aria-label", "Show or hide the menu");
    button.innerHTML = MENU_SVG;
    button.addEventListener("click", function () {
      var hidden = !document.documentElement.classList.contains("sidebar-hidden");
      localStorage.setItem(SIDEBAR_KEY, hidden ? "1" : "0");
      applySidebarState();
    });
    logo.insertAdjacentElement("afterend", button);
    applySidebarState();
  }

  /* ---------- Clean sidebar: icons for pages and topics, single-line titles ---------- */
  var TOOL_RULE = /python|terraform|ansible/i;
  var ICON_RULES = [
    [/^home$/i, "🏠"],
    [/^lab$/i, "🧪"],
    [/conclusion|related session/i, "🎓"],
    [/^overview$|what you will do/i, "🧭"],
    [/lab guide/i, "📘"],
    [/netdevops|lab 1\b/i, "🛠️"],
    [/secure firewall|security|lab 2\b/i, "🛡️"],
    [/python/i, "🐍"],
    [/terraform/i, "🏗️"],
    [/ansible/i, "🤖"],
    [/hands-on|walkthrough/i, "🧪"],
    [/concept|pipeline|how .*works|how it works|framework|big picture/i, "⚙️"],
    [/topolog|diagram/i, "🗺️"],
    [/credential|cheat|creds/i, "🔑"],
    [/environment|connect|workstation|access|code-server|ide\b/i, "🖥️"],
    [/before you/i, "✅"],
    [/use case/i, "🎯"],
    [/clean ?up|destroy/i, "🧹"],
    [/drift/i, "🌊"],
    [/deploy/i, "🚀"],
    [/verif|checklist|test|confirm/i, "🔍"],
    [/troubleshoot|error|fix/i, "🧰"],
    [/reference|appendix|every file|files/i, "📚"],
    [/summary|achieved|complete|success|learn/i, "🏆"],
    [/variable|prepare|edit/i, "📝"],
    [/initiali[sz]e|init\b|install/i, "⚡"],
    [/preview|plan/i, "👀"],
    [/update|change/i, "✏️"],
    [/create|add\b|build/i, "➕"],
    [/explore|tour|structure/i, "🔎"],
    [/goal|objective|scenario/i, "🎬"],
    [/^part [a-z]\b/i, "📦"],
    [/step/i, "👣"]
  ];

  // Page links may use tool icons (Python/Terraform/Ansible); page topics use task icons.
  function iconFor(text, isTopic) {
    for (var i = 0; i < ICON_RULES.length; i++) {
      if (isTopic && TOOL_RULE.test(ICON_RULES[i][0].source)) continue;
      if (ICON_RULES[i][0].test(text)) return ICON_RULES[i][1];
    }
    return "🔹";
  }

  function decorateLink(link, withIcon, isTopic) {
    var label = link.querySelector(":scope > .md-ellipsis") || link.querySelector(".md-ellipsis");
    if (!label || link.dataset.decorated) return;
    link.dataset.decorated = "1";
    var text = label.textContent.replace(/\s+/g, " ").trim();
    link.setAttribute("title", text);
    if (!withIcon) return;
    var icon = document.createElement("span");
    icon.className = "nav-ico";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = iconFor(text, isTopic);
    label.insertAdjacentElement("beforebegin", icon);
  }

  function decorateSidebar() {
    var sidebar = document.querySelector(".md-sidebar--primary");
    if (!sidebar) return;
    sidebar.classList.add("clean-sidebar");
    sidebar.querySelectorAll(".md-nav--primary .md-nav__link").forEach(function (link) {
      var inToc = link.closest(".md-nav--secondary");
      if (!inToc) return decorateLink(link, true, false);
      var depth = 0;
      var nav = link.closest("nav.md-nav");
      while (nav && nav !== inToc) {
        depth++;
        nav = nav.parentElement.closest("nav.md-nav");
      }
      decorateLink(link, depth === 0, true);
    });
  }

  /* ---------- Collapsible sections and topics in the main content ---------- */
  function isBoundary(el, level) {
    if (!el) return true;
    if (el.matches("nav.page-pager, .md-source-file, aside.md-source-file")) return true;
    var m = /^H([1-6])$/.exec(el.tagName);
    return !!m && Number(m[1]) <= level;
  }

  function wrapSections(container, level) {
    var heads = Array.prototype.filter.call(container.children, function (el) {
      return el.tagName === "H" + level;
    });
    heads.forEach(function (head) {
      var body = document.createElement("div");
      body.className = "sec-body sec-body--h" + level;
      while (head.nextElementSibling && !isBoundary(head.nextElementSibling, level)) {
        body.appendChild(head.nextElementSibling);
      }
      if (!body.children.length) return;
      head.insertAdjacentElement("afterend", body);
      head.classList.add("sec-head");
      head.setAttribute("tabindex", "0");
      head.setAttribute("role", "button");
      head.setAttribute("aria-expanded", "true");
      var chevron = document.createElement("span");
      chevron.className = "sec-chevron";
      chevron.setAttribute("aria-hidden", "true");
      head.insertBefore(chevron, head.firstChild);
      if (level === 2) wrapSections(body, 3);
    });
  }

  function setSection(head, open) {
    head.classList.toggle("sec-head--collapsed", !open);
    head.setAttribute("aria-expanded", String(open));
  }

  function revealTarget(id) {
    if (!id) return;
    var target = document.getElementById(decodeURIComponent(id));
    if (!target) return;
    if (target.classList.contains("sec-head")) setSection(target, true);
    var body = target.closest(".sec-body");
    while (body) {
      var head = body.previousElementSibling;
      if (head && head.classList.contains("sec-head")) setSection(head, true);
      body = body.parentElement.closest(".sec-body");
    }
    var details = target.closest("details");
    while (details) {
      details.open = true;
      details = details.parentElement.closest("details");
    }
  }

  function makeContentCollapsible() {
    var article = document.querySelector("article.md-content__inner");
    if (!article || article.dataset.sections) return;
    article.dataset.sections = "1";
    wrapSections(article, 2);
    var heads = article.querySelectorAll(".sec-head");
    if (!heads.length) return;

    var h1 = article.querySelector("h1");
    var bar = document.createElement("div");
    bar.className = "content-bulk";
    bar.innerHTML =
      '<span class="content-bulk__label">Sections</span>' +
      '<button type="button" data-sec="expand">⊞ Expand all</button>' +
      '<button type="button" data-sec="collapse">⊟ Collapse all</button>';
    bar.addEventListener("click", function (event) {
      var action = event.target.getAttribute("data-sec");
      if (!action) return;
      var open = action === "expand";
      article.querySelectorAll(".sec-head").forEach(function (h) {
        setSection(h, open);
      });
      article.querySelectorAll("details").forEach(function (d) {
        d.open = open;
      });
    });
    (h1 || article.firstElementChild).insertAdjacentElement(h1 ? "afterend" : "beforebegin", bar);

    article.addEventListener("click", function (event) {
      var head = event.target.closest(".sec-head");
      if (!head || event.target.closest("a")) return;
      setSection(head, head.classList.contains("sec-head--collapsed"));
    });
    article.addEventListener("keydown", function (event) {
      var head = event.target.closest(".sec-head");
      if (!head || (event.key !== "Enter" && event.key !== " ")) return;
      event.preventDefault();
      setSection(head, head.classList.contains("sec-head--collapsed"));
    });

    // Start with the main sections collapsed so the page reads as an outline.
    article.querySelectorAll("h2.sec-head").forEach(function (h) {
      setSection(h, false);
    });
    revealTarget(location.hash.slice(1));
  }

  // Following a link to a heading always opens the section that contains it.
  document.addEventListener("click", function (event) {
    var link = event.target.closest('a[href*="#"]');
    if (!link) return;
    var url = new URL(link.href, location.href);
    if (url.pathname === location.pathname && url.hash) revealTarget(url.hash.slice(1));
  }, true);
  window.addEventListener("hashchange", function () {
    revealTarget(location.hash.slice(1));
  });

  function init() {
    var content = document.querySelector(".md-content") || document;
    addInlineCopyButtons(content);
    colourCommands(content);
    makeTocCollapsible();
    decorateSidebar();
    makeContentCollapsible();
    addSidebarToggle();
  }

  if (window.document$ && typeof window.document$.subscribe === "function") {
    window.document$.subscribe(init);
  } else if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
