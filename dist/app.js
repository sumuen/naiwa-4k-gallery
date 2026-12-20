(() => {
  const TAG_ORDER = ["全部", "暗调", "极简", "治愈", "电影感", "荒诞", "云海", "黑白", "插画"];
  const STORE_COLS_KEY = "naiwa_gallery_cols";

  const state = {
    all: [],
    filtered: [],
    activeTag: "全部",
    query: "",
    cols: "4",
    lbIndex: -1,
    desktopPreview: false,
    toastTimer: null,
  };

  const els = {
    filterTabs: document.getElementById("filterTabs"),
    resultCounter: document.getElementById("resultCounter"),
    galleryGrid: document.getElementById("galleryGrid"),
    emptyState: document.getElementById("emptyState"),
    searchInput: document.getElementById("searchInput"),
    searchKbd: document.getElementById("searchKbd"),
    searchClear: document.getElementById("searchClear"),
    resetFilterBtn: document.getElementById("resetFilterBtn"),
    randomBtn: document.getElementById("randomBtn"),
    specBtn: document.getElementById("specBtn"),
    specDialog: document.getElementById("specDialog"),
    specCloseBtn: document.getElementById("specCloseBtn"),
    toTopBtn: document.getElementById("toTopBtn"),
    densityBtns: Array.from(document.querySelectorAll(".density-btn")),
    lightbox: document.getElementById("lightbox"),
    lbCode: document.getElementById("lbCode"),
    lbTitle: document.getElementById("lbTitle"),
    lbPixel: document.getElementById("lbPixel"),
    lbStatusText: document.getElementById("lbStatusText"),
    lbPreviewBtn: document.getElementById("lbPreviewBtn"),
    lbCopyBtn: document.getElementById("lbCopyBtn"),
    lbDownloadBtn: document.getElementById("lbDownloadBtn"),
    lbDlSize: document.getElementById("lbDlSize"),
    lbCloseBtn: document.getElementById("lbCloseBtn"),
    lbPrevBtn: document.getElementById("lbPrevBtn"),
    lbNextBtn: document.getElementById("lbNextBtn"),
    lbFrame: document.getElementById("lbFrame"),
    lbImgThumb: document.getElementById("lbImgThumb"),
    lbImgFull: document.getElementById("lbImgFull"),
    desktopMock: document.getElementById("desktopMock"),
    lbTags: document.getElementById("lbTags"),
    lbMeta: document.getElementById("lbMeta"),
    toast: document.getElementById("toast"),
  };

  function showToast(text) {
    if (state.toastTimer) clearTimeout(state.toastTimer);
    els.toast.textContent = text;
    els.toast.hidden = false;
    state.toastTimer = setTimeout(() => {
      els.toast.hidden = true;
    }, 2000);
  }

  function applyCols(cols) {
    state.cols = cols === "3" ? "3" : "4";
    els.galleryGrid.dataset.cols = state.cols;
    els.densityBtns.forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.cols === state.cols));
    });
    try {
      localStorage.setItem(STORE_COLS_KEY, state.cols);
    } catch (_) {}
  }

  function downloadFile(item) {
    const a = document.createElement("a");
    a.href = item.file;
    a.download = `naiwa_${item.code}_16x9_4k.jpg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    showToast(`开始下载 #${item.code} ${item.title} (${item.sizeLabel})`);
  }

  function renderTabs() {
    const counts = { "全部": state.all.length };
    for (const item of state.all) {
      for (const tag of item.tags) {
        counts[tag] = (counts[tag] || 0) + 1;
      }
    }
    const tags = TAG_ORDER.filter((t) => counts[t] > 0);
    for (const k of Object.keys(counts)) {
      if (!tags.includes(k)) tags.push(k);
    }

    const frag = document.createDocumentFragment();
    for (const tag of tags) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tab-btn";
      btn.setAttribute("aria-pressed", String(state.activeTag === tag));
      btn.innerHTML = `<span>${tag}</span><span class="tab-count">${counts[tag]}</span>`;
      btn.addEventListener("click", () => {
        state.activeTag = tag;
        renderTabs();
        applyFilter();
      });
      frag.appendChild(btn);
    }
    els.filterTabs.innerHTML = "";
    els.filterTabs.appendChild(frag);
  }

  function applyFilter() {
    const q = state.query.trim().toLowerCase();
    state.filtered = state.all.filter((item) => {
      if (state.activeTag !== "全部" && !item.tags.includes(state.activeTag)) {
        return false;
      }
      if (!q) return true;
      return (
        item.code.includes(q) ||
        `#${item.code}`.includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q))
      );
    });

    els.resultCounter.textContent = `显示 ${state.filtered.length} / ${state.all.length}`;
    els.searchKbd.hidden = q.length > 0;
    els.searchClear.hidden = q.length === 0;
    renderGrid();
  }

  function renderGrid() {
    const frag = document.createDocumentFragment();
    state.filtered.forEach((item, idx) => {
      const card = document.createElement("article");
      card.className = "card";

      const mediaBtn = document.createElement("button");
      mediaBtn.type = "button";
      mediaBtn.className = "card-media";
      mediaBtn.style.backgroundColor = item.color || "#fffaef";
      mediaBtn.setAttribute("aria-label", `查看大图 #${item.code} ${item.title}`);
      mediaBtn.addEventListener("click", () => openLightbox(idx));

      const img = document.createElement("img");
      img.src = item.thumb;
      img.alt = `奶蛙壁纸 #${item.code} ${item.title}`;
      img.loading = idx < 12 ? "eager" : "lazy";
      img.decoding = "async";
      img.width = 640;
      img.height = 360;
      if (img.complete) {
        img.classList.add("is-loaded");
      } else {
        img.addEventListener("load", () => img.classList.add("is-loaded"), { once: true });
      }
      mediaBtn.appendChild(img);

      const codeBadge = document.createElement("span");
      codeBadge.className = "card-code-sticker";
      codeBadge.textContent = `#${item.code}`;
      mediaBtn.appendChild(codeBadge);

      const dlBtn = document.createElement("button");
      dlBtn.type = "button";
      dlBtn.className = "card-quick-dl";
      dlBtn.textContent = "↓ 4K";
      dlBtn.title = `下载 4K 原图 (${item.sizeLabel})`;
      dlBtn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        downloadFile(item);
      });

      const body = document.createElement("div");
      body.className = "card-body";

      const titleBtn = document.createElement("button");
      titleBtn.type = "button";
      titleBtn.className = "card-title-btn";
      titleBtn.textContent = item.title;
      titleBtn.addEventListener("click", () => openLightbox(idx));

      const right = document.createElement("div");
      right.className = "card-right";

      if (item.tags[0]) {
        const tagBtn = document.createElement("button");
        tagBtn.type = "button";
        tagBtn.className = "card-tag-mini";
        tagBtn.textContent = item.tags[0];
        tagBtn.addEventListener("click", () => {
          state.activeTag = item.tags[0];
          renderTabs();
          applyFilter();
          window.scrollTo({ top: 0, behavior: "smooth" });
        });
        right.appendChild(tagBtn);
      }

      const sizeSpan = document.createElement("span");
      sizeSpan.className = "card-size";
      sizeSpan.textContent = item.sizeLabel;
      right.appendChild(sizeSpan);

      body.appendChild(titleBtn);
      body.appendChild(right);

      card.appendChild(mediaBtn);
      card.appendChild(dlBtn);
      card.appendChild(body);
      frag.appendChild(card);
    });

    els.galleryGrid.innerHTML = "";
    els.galleryGrid.appendChild(frag);
    els.emptyState.hidden = state.filtered.length > 0;
  }

  function updateDeepLink(item) {
    const url = new URL(window.location.href);
    if (item) {
      url.searchParams.set("id", item.code);
    } else {
      url.searchParams.delete("id");
    }
    history.replaceState(null, "", url.pathname + url.search);
  }

  function preloadNeighbor(index) {
    if (!state.filtered.length) return;
    const target = state.filtered[(index + state.filtered.length) % state.filtered.length];
    if (!target) return;
    const img = new Image();
    img.src = target.file;
  }

  function openLightbox(idx) {
    if (!state.filtered.length) return;
    state.lbIndex = (idx + state.filtered.length) % state.filtered.length;
    const item = state.filtered[state.lbIndex];

    els.lbCode.textContent = `#${item.code}`;
    els.lbTitle.textContent = item.title;
    els.lbDlSize.textContent = item.sizeLabel;
    els.lbDownloadBtn.href = item.file;
    els.lbDownloadBtn.download = `naiwa_${item.code}_16x9_4k.jpg`;
    els.lbMeta.textContent = `${state.lbIndex + 1} / ${state.filtered.length} · ${item.w}×${item.h} JPG · ${item.sizeLabel}`;

    els.lbPixel.dataset.presence = "busy";
    els.lbStatusText.textContent = "加载 4K 原图...";

    els.lbImgThumb.src = item.thumb;
    els.lbImgThumb.alt = `奶蛙壁纸 #${item.code} ${item.title}`;

    els.lbImgFull.classList.remove("is-loaded");
    const currentCode = item.code;
    els.lbImgFull.onload = () => {
      if (state.lbIndex >= 0 && state.filtered[state.lbIndex]?.code === currentCode) {
        els.lbImgFull.classList.add("is-loaded");
        els.lbPixel.dataset.presence = "online";
        els.lbStatusText.textContent = "4K 原图已就绪";
      }
    };
    els.lbImgFull.onerror = () => {
      if (state.lbIndex >= 0 && state.filtered[state.lbIndex]?.code === currentCode) {
        els.lbPixel.dataset.presence = "error";
        els.lbStatusText.textContent = "原图加载失败，可重试下载";
      }
    };
    els.lbImgFull.src = item.file;
    els.lbImgFull.alt = `奶蛙壁纸 #${item.code} ${item.title} 4K`;

    els.lbTags.innerHTML = "";
    item.tags.forEach((tag) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "lb-tag";
      btn.textContent = `# ${tag}`;
      btn.addEventListener("click", () => {
        closeLightbox();
        state.activeTag = tag;
        state.query = "";
        els.searchInput.value = "";
        renderTabs();
        applyFilter();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
      els.lbTags.appendChild(btn);
    });

    els.lightbox.hidden = false;
    document.body.classList.add("modal-open");
    updateDeepLink(item);
    preloadNeighbor(state.lbIndex + 1);
  }

  function closeLightbox() {
    els.lightbox.hidden = true;
    state.lbIndex = -1;
    els.lbImgFull.src = "";
    document.body.classList.remove("modal-open");
    updateDeepLink(null);
  }

  function toggleDesktopPreview() {
    state.desktopPreview = !state.desktopPreview;
    els.desktopMock.hidden = !state.desktopPreview;
    els.lbPreviewBtn.setAttribute("aria-pressed", String(state.desktopPreview));
    els.lbPreviewBtn.classList.toggle("btn-yellow", state.desktopPreview);
  }

  function openRandom() {
    const pool = state.filtered.length ? state.filtered : state.all;
    if (!pool.length) return;
    if (!state.filtered.length) {
      state.activeTag = "全部";
      state.query = "";
      els.searchInput.value = "";
      renderTabs();
      applyFilter();
    }
    const idx = Math.floor(Math.random() * state.filtered.length);
    openLightbox(idx);
  }

  function openSpecDialog() {
    els.specDialog.hidden = false;
    document.body.classList.add("modal-open");
  }

  function closeSpecDialog() {
    els.specDialog.hidden = true;
    if (els.lightbox.hidden) document.body.classList.remove("modal-open");
  }

  // Event bindings
  els.searchInput.addEventListener("input", (e) => {
    state.query = e.target.value;
    applyFilter();
  });

  els.searchClear.addEventListener("click", () => {
    state.query = "";
    els.searchInput.value = "";
    applyFilter();
    els.searchInput.focus();
  });

  els.resetFilterBtn.addEventListener("click", () => {
    state.activeTag = "全部";
    state.query = "";
    els.searchInput.value = "";
    renderTabs();
    applyFilter();
  });

  els.densityBtns.forEach((btn) => {
    btn.addEventListener("click", () => applyCols(btn.dataset.cols));
  });

  els.randomBtn.addEventListener("click", openRandom);
  els.specBtn.addEventListener("click", openSpecDialog);
  els.specCloseBtn.addEventListener("click", closeSpecDialog);
  els.specDialog.addEventListener("click", (e) => {
    if (e.target === els.specDialog) closeSpecDialog();
  });

  els.lbCloseBtn.addEventListener("click", closeLightbox);
  els.lbPrevBtn.addEventListener("click", () => openLightbox(state.lbIndex - 1));
  els.lbNextBtn.addEventListener("click", () => openLightbox(state.lbIndex + 1));
  els.lbPreviewBtn.addEventListener("click", toggleDesktopPreview);
  els.lbCopyBtn.addEventListener("click", async () => {
    const item = state.filtered[state.lbIndex];
    if (!item) return;
    const shareUrl = window.location.href;
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast(`已复制 #${item.code} 直链`);
    } catch (_) {
      showToast("复制失败，请直接复制地址栏");
    }
  });
  els.lightbox.addEventListener("click", (e) => {
    if (e.target === els.lightbox) closeLightbox();
  });

  // Mobile swipe support inside lightbox
  let touchStartX = null;
  els.lbFrame.addEventListener("touchstart", (e) => {
    touchStartX = e.touches[0].clientX;
  }, { passive: true });
  els.lbFrame.addEventListener("touchend", (e) => {
    if (touchStartX === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    touchStartX = null;
    if (Math.abs(dx) > 48) {
      openLightbox(dx < 0 ? state.lbIndex + 1 : state.lbIndex - 1);
    }
  }, { passive: true });

  // Back to top button
  window.addEventListener("scroll", () => {
    els.toTopBtn.hidden = window.scrollY < 500;
  }, { passive: true });
  els.toTopBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // Keyboard shortcuts
  document.addEventListener("keydown", (e) => {
    const tag = document.activeElement?.tagName;
    const inInput = tag === "INPUT" || tag === "TEXTAREA";

    if (e.key === "Escape") {
      if (!els.specDialog.hidden) closeSpecDialog();
      else if (!els.lightbox.hidden) closeLightbox();
      else if (inInput) els.searchInput.blur();
      return;
    }

    if (inInput) return;

    if (e.key === "/") {
      e.preventDefault();
      els.searchInput.focus();
      return;
    }

    if (e.key === "r" || e.key === "R") {
      openRandom();
      return;
    }

    if (!els.lightbox.hidden) {
      if (e.key === "ArrowLeft") openLightbox(state.lbIndex - 1);
      else if (e.key === "ArrowRight") openLightbox(state.lbIndex + 1);
      else if (e.key === "p" || e.key === "P") toggleDesktopPreview();
      else if (e.key === "d" || e.key === "D") {
        const item = state.filtered[state.lbIndex];
        if (item) downloadFile(item);
      }
    }
  });

  // Boot
  try {
    const saved = localStorage.getItem(STORE_COLS_KEY);
    if (saved === "3" || saved === "4") applyCols(saved);
  } catch (_) {}

  fetch("./manifest.json")
    .then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.json();
    })
    .then((data) => {
      state.all = data;
      renderTabs();
      applyFilter();

      const params = new URLSearchParams(window.location.search);
      const idParam = params.get("id");
      if (idParam) {
        const padded = idParam.padStart(3, "0");
        const idx = state.filtered.findIndex((x) => x.code === padded);
        if (idx >= 0) openLightbox(idx);
      }
    })
    .catch((err) => {
      els.galleryGrid.innerHTML = "";
      els.emptyState.hidden = false;
      els.emptyState.querySelector("h3").textContent = "图库清单加载失败";
      els.emptyState.querySelector("p").textContent = String(err);
    });
})();
