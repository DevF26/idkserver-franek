(() => {
  const cfg = window.FRANEK_CONFIG || {};
  const THEME_KEY = "idkserver_theme";
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const ICONS = {
    spark: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2L12 3z"/></svg>`,
    wallet: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M16 12h.01M3 10h18"/></svg>`,
    phone: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/></svg>`,
    terminal: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg>`,
  };

  function applyConfig() {
    const domains = cfg.domains || {};
    document.querySelectorAll("[data-domain]").forEach((el) => {
      const key = el.getAttribute("data-domain");
      if (key && key !== "franek" && domains[key]) {
        el.setAttribute("href", domains[key]);
      }
    });

    // Optional profile photo (only loaded if explicitly configured — zero 404s)
    if (cfg.photoUrl) {
      const img = document.getElementById("profilePhoto");
      const mono = document.getElementById("avatarMonogram");
      if (img && mono) {
        img.src = cfg.photoUrl;
        img.addEventListener("load", () => {
          img.hidden = false;
          mono.hidden = true;
        });
      }
    }

    // Hydrate featured projects
    const p = cfg.projects || {};
    applyProject("ww", "mediaWarnworld", p.warnworld);
    applyProject("ic", "mediaIdkcorp", p.idkcorp);

    // Render archive cards
    renderArchive(cfg.archive || []);
  }

  function applyProject(prefix, mediaId, data) {
    if (!data) return;
    const setText = (id, val) => {
      const el = document.getElementById(id);
      if (el && val) el.textContent = val;
    };
    setText(`${prefix}Category`, data.category);
    setText(`${prefix}Title`, data.title);
    setText(`${prefix}Desc`, data.description);
    setText(`${prefix}CtaLabel`, data.ctaLabel);

    const link = document.getElementById(`${prefix}Link`);
    if (link && data.url) link.href = data.url;

    const tagsEl = document.getElementById(`${prefix}Tags`);
    if (tagsEl && Array.isArray(data.tags)) {
      tagsEl.innerHTML = "";
      data.tags.forEach((tag) => {
        const span = document.createElement("span");
        span.className = "m3-chip";
        span.textContent = tag;
        tagsEl.appendChild(span);
      });
    }

    if (data.coverImage) {
      const media = document.getElementById(mediaId);
      if (media) {
        const badge = media.querySelector(".media-badge");
        const img = document.createElement("img");
        img.src = data.coverImage;
        img.alt = data.title || "Project preview";
        media.innerHTML = "";
        media.appendChild(img);
        if (badge) media.appendChild(badge);
      }
    }
  }

  function renderArchive(items) {
    const container = document.getElementById("archiveList");
    if (!container || !Array.isArray(items)) return;

    container.innerHTML = "";
    items.forEach((item, i) => {
      const card = document.createElement("a");
      card.className = "archive-card reveal";
      card.style.setProperty("--delay", `${(i % 4) * 60}ms`);
      card.href = item.url || "https://github.com/Franek2011";
      card.target = "_blank";
      card.rel = "noopener noreferrer";

      const icon = document.createElement("div");
      icon.className = "archive-icon";
      icon.innerHTML = ICONS[item.icon] || ICONS.terminal;

      const body = document.createElement("div");
      body.className = "archive-body";

      const topRow = document.createElement("div");
      topRow.className = "archive-top-row";

      const name = document.createElement("h3");
      name.className = "archive-name";
      name.textContent = item.name;

      const arrow = document.createElement("span");
      arrow.className = "archive-arrow";
      arrow.setAttribute("aria-hidden", "true");
      arrow.textContent = "↗";

      topRow.append(name, arrow);

      const summary = document.createElement("p");
      summary.className = "archive-summary";
      summary.textContent = item.summary || "";

      const tags = document.createElement("div");
      tags.className = "archive-tags";
      (item.tags || []).forEach((t) => {
        const chip = document.createElement("span");
        chip.className = "archive-chip";
        chip.textContent = t;
        tags.appendChild(chip);
      });

      body.append(topRow, summary, tags);
      card.append(icon, body);
      container.appendChild(card);
    });
  }

  async function fetchGitHubProfile(username, cacheKey, ttlMs) {
    try {
      const raw = localStorage.getItem(cacheKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Date.now() - parsed.fetchedAt < ttlMs) return parsed;
      }
    } catch {}

    try {
      const headers = { Accept: "application/vnd.github+json" };
      const [uRes, rRes] = await Promise.all([
        fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, { headers }),
        fetch(`https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&sort=pushed`, { headers }),
      ]);
      if (!uRes.ok || !rRes.ok) return null;
      const [profile, repos] = await Promise.all([uRes.json(), rRes.json()]);
      const payload = { fetchedAt: Date.now(), profile, repos };
      try {
        localStorage.setItem(cacheKey, JSON.stringify(payload));
      } catch {}
      return payload;
    } catch {
      return null;
    }
  }

  async function loadGitHubStats() {
    const gh = cfg.github || {};
    const currentUser = gh.current || "DevF26";
    const archiveUser = gh.archive || "Franek2011";
    const ttlMs = (gh.cacheMinutes ?? 30) * 60 * 1000;

    const [curr, arch] = await Promise.all([
      fetchGitHubProfile(currentUser, `franek_gh_${currentUser}`, ttlMs),
      fetchGitHubProfile(archiveUser, `franek_gh_${archiveUser}`, ttlMs),
    ]);

    if (curr) {
      const repos = Array.isArray(curr.repos) ? curr.repos.filter((r) => !r.fork) : [];
      const count = curr.profile?.public_repos ?? repos.length;
      const stars = repos.reduce((s, r) => s + (r.stargazers_count || 0), 0);
      setStat("currentRepos", "currentReposLbl", count, "Public Repo", "Public Repos");
      setStat("currentStars", "currentStarsLbl", stars, "Star", "Stars");
      renderLiveRepos(repos);
    }

    if (arch) {
      const repos = Array.isArray(arch.repos) ? arch.repos.filter((r) => !r.fork) : [];
      const count = arch.profile?.public_repos ?? repos.length;
      const stars = repos.reduce((s, r) => s + (r.stargazers_count || 0), 0);
      setStat("archiveRepos", "archiveReposLbl", count, "Public Repo", "Public Repos");
      setStat("archiveStars", "archiveStarsLbl", stars, "Star", "Stars");
    }
  }

  function setStat(valId, lblId, count, singular, plural) {
    const v = document.getElementById(valId);
    const l = document.getElementById(lblId);
    if (v) v.textContent = String(count);
    if (l) l.textContent = count === 1 ? singular : plural;
  }

  function renderLiveRepos(repos) {
    const wrap = document.getElementById("liveReposWrap");
    const grid = document.getElementById("liveReposGrid");
    if (!wrap || !grid || !Array.isArray(repos) || repos.length === 0) return;

    grid.innerHTML = "";
    repos.slice(0, 6).forEach((repo) => {
      const a = document.createElement("a");
      a.className = "repo-mini-card";
      a.href = repo.html_url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";

      const title = document.createElement("div");
      title.className = "repo-mini-title";
      title.textContent = repo.name;

      const desc = document.createElement("p");
      desc.className = "repo-mini-desc";
      desc.textContent = repo.description || "Public repository on GitHub.";

      const meta = document.createElement("span");
      meta.className = "repo-mini-meta";
      const parts = [];
      if (repo.language) parts.push(repo.language);
      if (repo.stargazers_count > 0) parts.push(`★ ${repo.stargazers_count}`);
      parts.push("GitHub ↗");
      meta.textContent = parts.join(" · ");

      a.append(title, desc, meta);
      grid.appendChild(a);
    });

    wrap.hidden = false;
  }

  function initQrModal() {
    const dialog = document.getElementById("qrDialog");
    const closeBtn = document.getElementById("qrDialogClose");
    const titleEl = document.getElementById("qrDialogTitle");
    const imgEl = document.getElementById("qrDialogImg");
    const linkEl = document.getElementById("qrDialogLink");
    if (!dialog) return;

    document.querySelectorAll(".qr-trigger").forEach((btn) => {
      btn.addEventListener("click", () => {
        const handle = btn.getAttribute("data-qr-handle") || "@DevF26";
        const url = btn.getAttribute("data-qr-url") || "https://github.com/DevF26";
        if (titleEl) titleEl.textContent = handle;
        if (linkEl) linkEl.href = url;
        if (imgEl) {
          imgEl.src = `https://quickchart.io/qr?text=${encodeURIComponent(
            url
          )}&size=260&margin=1&dark=161B26&light=F7F9FF`;
          imgEl.alt = `QR code for ${handle}`;
        }
        dialog.showModal();
      });
    });

    if (closeBtn) closeBtn.addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (e) => {
      if (e.target === dialog) dialog.close();
    });
  }

  function initTheme() {
    const root = document.documentElement;
    const meta = document.getElementById("metaThemeColor");
    const btn = document.getElementById("themeToggleBtn");

    function updateMeta(theme) {
      if (meta) meta.setAttribute("content", theme === "dark" ? "#10131C" : "#F7F9FF");
      if (btn) btn.setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
    }

    let current = root.getAttribute("data-theme") || cfg.defaultTheme || "light";
    updateMeta(current);

    if (btn) {
      btn.addEventListener("click", () => {
        current = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
        root.setAttribute("data-theme", current);
        updateMeta(current);
        try {
          localStorage.setItem(THEME_KEY, current);
        } catch {}
      });
    }
  }

  function initReveals() {
    const nodes = document.querySelectorAll(".reveal");
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      nodes.forEach((n) => n.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );

    nodes.forEach((n) => observer.observe(n));
  }

  function initMobileDockScrollSpy() {
    const dockLinks = Array.from(document.querySelectorAll(".mobile-dock .dock-item"));
    if (dockLinks.length === 0) return;

    const sections = dockLinks
      .map((a) => {
        const id = a.getAttribute("href")?.slice(1);
        return { link: a, el: id ? document.getElementById(id) : null };
      })
      .filter((s) => s.el);

    function updateActive() {
      const y = window.scrollY + 180;
      let active = sections[0];
      for (const s of sections) {
        if (s.el.offsetTop <= y) active = s;
      }
      dockLinks.forEach((l) => l.classList.toggle("is-active", l === active.link));
    }

    window.addEventListener("scroll", updateActive, { passive: true });
    updateActive();
  }

  document.addEventListener("DOMContentLoaded", () => {
    applyConfig();
    initTheme();
    initQrModal();
    initReveals();
    initMobileDockScrollSpy();
    loadGitHubStats();
  });
})();
