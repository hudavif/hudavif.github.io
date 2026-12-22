(function () {
  // 1. Theme toggle (Light / Dark) with persistence
  const themeToggle = document.querySelector(".theme-toggle");
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  const applyTheme = (theme) => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
    const isLight = theme === "light";
    if (themeToggle) {
      themeToggle.setAttribute("aria-pressed", String(isLight));
      themeToggle.setAttribute(
        "aria-label",
        isLight ? "Beralih ke mode gelap" : "Beralih ke mode terang"
      );
    }
    if (themeMeta) {
      themeMeta.setAttribute("content", isLight ? "#f7f1e8" : "#18100b");
    }
  };

  if (themeToggle) {
    const currentTheme = document.documentElement.getAttribute("data-theme") || "dark";
    applyTheme(currentTheme);

    themeToggle.addEventListener("click", () => {
      const active = document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light";
      applyTheme(active);
    });
  }

  // 2. Mobile menu toggle & Responsive Layanan submenu
  const menuToggle = document.querySelector(".menu-toggle");
  const mainNav = document.querySelector("#main-nav");
  const dropdowns = document.querySelectorAll(".nav-dropdown");

  const closeAllDropdowns = () => {
    dropdowns.forEach((dd) => {
      dd.classList.remove("is-open");
      const btn = dd.querySelector(".nav-dropdown-toggle");
      if (btn) btn.setAttribute("aria-expanded", "false");
    });
  };

  dropdowns.forEach((dd) => {
    const btn = dd.querySelector(".nav-dropdown-toggle");
    if (!btn) return;
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = !dd.classList.contains("is-open");
      closeAllDropdowns();
      dd.classList.toggle("is-open", willOpen);
      btn.setAttribute("aria-expanded", String(willOpen));
    });
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".nav-dropdown")) {
      closeAllDropdowns();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeAllDropdowns();
    }
  });

  if (menuToggle && mainNav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = mainNav.classList.toggle("is-open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.setAttribute(
        "aria-label",
        isOpen ? "Tutup menu navigasi" : "Buka menu navigasi"
      );
      if (!isOpen) closeAllDropdowns();
    });

    mainNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mainNav.classList.remove("is-open");
        closeAllDropdowns();
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Buka menu navigasi");
      });
    });
  }

  // 2.5 Build 3 stacked mobile pricelist cards from each .price-table (single source of truth)
  document.querySelectorAll(".price-table-card").forEach((tableCard) => {
    const table = tableCard.querySelector(".price-table");
    if (!table) return;

    const headerCells = Array.from(table.querySelectorAll("thead th"));
    const bodyRows = Array.from(table.querySelectorAll("tbody tr"));
    if (headerCells.length < 2) return;

    const mobileContainer = document.createElement("div");
    mobileContainer.className = "price-cards-mobile";
    mobileContainer.setAttribute("aria-label", table.getAttribute("aria-label") || "Daftar paket harga");

    for (let colIdx = 1; colIdx < headerCells.length; colIdx++) {
      const th = headerCells[colIdx];
      const isPopular = th.classList.contains("col-popular");

      const card = document.createElement("article");
      card.className = isPopular ? "card glow-card price-card-m is-popular" : "card glow-card price-card-m";

      // Header
      const head = document.createElement("div");
      head.className = "price-card-m-head";

      const popularBadge = th.querySelector(".popular-pill");
      if (popularBadge) {
        head.appendChild(popularBadge.cloneNode(true));
      }

      const nameEl = th.querySelector(".pkg-name");
      if (nameEl) {
        head.appendChild(nameEl.cloneNode(true));
      }

      const priceRow = document.createElement("div");
      priceRow.className = "price-card-m-price-row";
      const priceEl = th.querySelector(".pkg-price");
      const unitEl = th.querySelector(".pkg-unit");
      if (priceEl) priceRow.appendChild(priceEl.cloneNode(true));
      if (unitEl) priceRow.appendChild(unitEl.cloneNode(true));
      head.appendChild(priceRow);

      card.appendChild(head);

      // Features list
      const list = document.createElement("ul");
      list.className = "price-card-m-features";

      let footerBtn = null;

      bodyRows.forEach((row) => {
        const cells = row.querySelectorAll("td");
        if (cells.length <= colIdx) return;

        const labelText = cells[0].textContent.trim();
        const valCell = cells[colIdx];
        const btn = valCell.querySelector("button[data-wa-package]");

        if (btn) {
          footerBtn = btn.cloneNode(true);
          footerBtn.classList.add("price-card-m-btn");
          return;
        }

        const li = document.createElement("li");
        const checkYes = valCell.querySelector(".check-yes");
        const checkNo = valCell.querySelector(".check-no");

        if (checkYes || checkNo) {
          li.className = checkYes ? "feature-bool" : "feature-bool is-muted";
          const iconClone = (checkYes || checkNo).cloneNode(true);
          const spanLabel = document.createElement("span");
          spanLabel.textContent = labelText;
          li.appendChild(iconClone);
          li.appendChild(spanLabel);
        } else {
          li.className = "feature-kv";
          const spanLabel = document.createElement("span");
          spanLabel.className = "feature-label";
          spanLabel.textContent = labelText;
          const strongVal = document.createElement("strong");
          strongVal.className = "feature-value";
          strongVal.textContent = valCell.textContent.trim();
          li.appendChild(spanLabel);
          li.appendChild(strongVal);
        }

        list.appendChild(li);
      });

      card.appendChild(list);

      if (footerBtn) {
        const footer = document.createElement("div");
        footer.className = "price-card-m-footer";
        footer.appendChild(footerBtn);
        card.appendChild(footer);
      }

      mobileContainer.appendChild(card);
    }

    const footnoteText = tableCard.querySelector(".table-footnote > span:first-child");
    if (footnoteText) {
      const footnote = document.createElement("p");
      footnote.className = "price-cards-footnote";
      footnote.textContent = footnoteText.textContent.trim();
      mobileContainer.appendChild(footnote);
    }

    tableCard.parentNode.insertBefore(mobileContainer, tableCard.nextSibling);
  });

  // 2.6 Build Article List, Search/Filter, Latest Preview & Article Detail
  const articles = Array.isArray(window.ARTICLES) ? window.ARTICLES : [];

  const createArticleCard = (article) => {
    const link = document.createElement("a");
    link.href = `detail-artikel.html?slug=${encodeURIComponent(article.slug)}`;
    link.className = "card glow-card article-card reveal";

    const cover = document.createElement("div");
    cover.className = `article-card-cover ${article.accent || "accent-warm"}`;
    cover.setAttribute("aria-hidden", "true");

    const grid = document.createElement("div");
    grid.className = "article-cover-grid";
    cover.appendChild(grid);

    const icon = document.createElement("iconify-icon");
    icon.setAttribute("icon", article.icon || "solar:document-text-bold-duotone");
    icon.setAttribute("width", "40");
    icon.setAttribute("height", "40");
    cover.appendChild(icon);

    const badge = document.createElement("span");
    badge.className = "article-cat-badge";
    badge.textContent = article.category;
    cover.appendChild(badge);

    const body = document.createElement("div");
    body.className = "article-card-body";

    const meta = document.createElement("div");
    meta.className = "article-card-meta";

    const dateSpan = document.createElement("span");
    const dateIcon = document.createElement("iconify-icon");
    dateIcon.setAttribute("icon", "solar:calendar-bold-duotone");
    dateIcon.setAttribute("width", "14");
    dateIcon.setAttribute("height", "14");
    dateSpan.appendChild(dateIcon);
    const dateText = document.createElement("span");
    dateText.textContent = article.date;
    dateSpan.appendChild(dateText);

    const timeSpan = document.createElement("span");
    const timeIcon = document.createElement("iconify-icon");
    timeIcon.setAttribute("icon", "solar:clock-circle-bold-duotone");
    timeIcon.setAttribute("width", "14");
    timeIcon.setAttribute("height", "14");
    timeSpan.appendChild(timeIcon);
    const timeText = document.createElement("span");
    timeText.textContent = article.readTime;
    timeSpan.appendChild(timeText);

    meta.appendChild(dateSpan);
    meta.appendChild(timeSpan);

    const title = document.createElement("h3");
    title.className = "article-card-title";
    title.textContent = article.title;

    const excerpt = document.createElement("p");
    excerpt.className = "article-card-excerpt";
    excerpt.textContent = article.excerpt;

    const readMore = document.createElement("span");
    readMore.className = "quick-link-meta article-read-more";
    const readLabel = document.createElement("span");
    readLabel.textContent = "Baca selengkapnya";
    const readArrow = document.createElement("iconify-icon");
    readArrow.setAttribute("icon", "solar:arrow-right-up-outline");
    readArrow.setAttribute("width", "16");
    readArrow.setAttribute("height", "16");
    readMore.appendChild(readLabel);
    readMore.appendChild(readArrow);

    body.appendChild(meta);
    body.appendChild(title);
    body.appendChild(excerpt);
    body.appendChild(readMore);

    link.appendChild(cover);
    link.appendChild(body);
    return link;
  };

  // Attach cursor spotlight helper for dynamically inserted cards
  const bindGlowCard = (card) => {
    const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!canHover) return;
    card.addEventListener("pointermove", (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      card.style.setProperty("--my", `${e.clientY - rect.top}px`);
    });
  };

  // A. Latest Articles Preview (index.html)
  const latestContainer = document.querySelector("[data-latest-articles]");
  if (latestContainer && articles.length > 0) {
    const limit = parseInt(latestContainer.getAttribute("data-latest-articles"), 10) || 2;
    articles.slice(0, limit).forEach((article) => {
      const card = createArticleCard(article);
      latestContainer.appendChild(card);
    });
  }

  // B. Full Articles List Page (artikel.html)
  const articleListEl = document.querySelector("#article-list");
  if (articleListEl && articles.length > 0) {
    const filterWrap = document.querySelector("#article-filters");
    const searchInput = document.querySelector("#article-search");
    const countEl = document.querySelector("#article-count");
    const emptyEl = document.querySelector("#article-empty");
    const resetBtn = document.querySelector("#article-reset");

    let activeCategory = "Semua";
    let searchQuery = "";

    // Build unique category filter pills
    const categories = Array.from(new Set(articles.map((a) => a.category)));
    if (filterWrap) {
      categories.forEach((cat) => {
        const pill = document.createElement("button");
        pill.type = "button";
        pill.className = "filter-pill";
        pill.setAttribute("data-category", cat);
        pill.textContent = cat;
        filterWrap.appendChild(pill);
      });
    }

    const renderArticles = (markVisibleNow) => {
      const q = searchQuery.trim().toLowerCase();
      const filtered = articles.filter((a) => {
        const catMatch = activeCategory === "Semua" || a.category === activeCategory;
        if (!catMatch) return false;
        if (!q) return true;
        const haystack = [a.title, a.excerpt, a.category, ...(a.tags || [])].join(" ").toLowerCase();
        return haystack.includes(q);
      });

      articleListEl.innerHTML = "";
      if (countEl) {
        countEl.textContent = `Menampilkan ${filtered.length} dari ${articles.length} artikel`;
      }

      if (filtered.length === 0) {
        if (emptyEl) emptyEl.hidden = false;
        articleListEl.hidden = true;
        return;
      }

      if (emptyEl) emptyEl.hidden = true;
      articleListEl.hidden = false;

      filtered.forEach((article) => {
        const card = createArticleCard(article);
        if (markVisibleNow) card.classList.add("is-visible");
        bindGlowCard(card);
        articleListEl.appendChild(card);
      });
    };

    renderArticles(false);

    if (filterWrap) {
      filterWrap.addEventListener("click", (e) => {
        const btn = e.target.closest(".filter-pill");
        if (!btn) return;
        activeCategory = btn.getAttribute("data-category") || "Semua";
        filterWrap.querySelectorAll(".filter-pill").forEach((p) => {
          p.classList.toggle("is-active", p === btn);
        });
        renderArticles(true);
      });
    }

    if (searchInput) {
      searchInput.addEventListener("input", () => {
        searchQuery = searchInput.value;
        renderArticles(true);
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        activeCategory = "Semua";
        searchQuery = "";
        if (searchInput) searchInput.value = "";
        if (filterWrap) {
          filterWrap.querySelectorAll(".filter-pill").forEach((p) => {
            p.classList.toggle("is-active", p.getAttribute("data-category") === "Semua");
          });
        }
        renderArticles(true);
      });
    }
  }

  // C. Article Detail Page (detail-artikel.html)
  const detailWrap = document.querySelector("#detail-article-wrap");
  if (detailWrap && articles.length > 0) {
    const params = new URLSearchParams(window.location.search);
    const requestedSlug = params.get("slug");
    const currentIndex = requestedSlug
      ? articles.findIndex((a) => a.slug === requestedSlug)
      : 0;

    const notFoundEl = document.querySelector("#detail-not-found");
    const heroSection = document.querySelector(".article-detail-hero");
    const authorCard = document.querySelector("#detail-author-card");
    const pagerEl = document.querySelector("#detail-pager");
    const relatedSection = document.querySelector("#detail-related-section");
    const relatedContainer = document.querySelector("#detail-related");

    if (currentIndex === -1) {
      detailWrap.hidden = true;
      if (heroSection) heroSection.hidden = true;
      if (authorCard) authorCard.hidden = true;
      if (pagerEl) pagerEl.hidden = true;
      if (relatedSection) relatedSection.hidden = true;
      if (notFoundEl) notFoundEl.hidden = false;
      document.title = "Artikel Tidak Ditemukan — M. Darul Huda Al Avif";
    } else {
      const article = articles[currentIndex];
      document.title = `${article.title} — M. Darul Huda Al Avif`;

      const breadcrumbEl = document.querySelector("#detail-breadcrumb");
      const categoryEl = document.querySelector("#detail-category");
      const titleEl = document.querySelector("#detail-title");
      const dateEl = document.querySelector("#detail-date");
      const readTimeEl = document.querySelector("#detail-read-time");
      const coverEl = document.querySelector("#detail-cover");
      const coverIconEl = document.querySelector("#detail-cover-icon");
      const bodyEl = document.querySelector("#detail-body");
      const tagsEl = document.querySelector("#detail-tags");
      const shareWaEl = document.querySelector("#share-wa-link");
      const copyBtn = document.querySelector("#copy-link-btn");
      const copyFeedback = document.querySelector("#copy-feedback");

      if (breadcrumbEl) breadcrumbEl.textContent = article.category;
      if (categoryEl) categoryEl.textContent = article.category;
      if (titleEl) titleEl.textContent = article.title;
      if (dateEl) dateEl.textContent = article.date;
      if (readTimeEl) readTimeEl.textContent = article.readTime;
      if (coverEl) coverEl.className = `article-detail-cover ${article.accent || "accent-warm"}`;
      if (coverIconEl) coverIconEl.setAttribute("icon", article.icon || "solar:document-text-bold-duotone");

      if (bodyEl) {
        bodyEl.innerHTML = "";
        (article.content || []).forEach((block) => {
          if (block.type === "p") {
            const p = document.createElement("p");
            p.textContent = block.text;
            bodyEl.appendChild(p);
          } else if (block.type === "h2") {
            const h2 = document.createElement("h2");
            h2.textContent = block.text;
            bodyEl.appendChild(h2);
          } else if (block.type === "ul" && Array.isArray(block.items)) {
            const ul = document.createElement("ul");
            block.items.forEach((itemText) => {
              const li = document.createElement("li");
              li.textContent = itemText;
              ul.appendChild(li);
            });
            bodyEl.appendChild(ul);
          } else if (block.type === "quote") {
            const bq = document.createElement("blockquote");
            bq.textContent = block.text;
            bodyEl.appendChild(bq);
          }
        });
      }

      if (tagsEl && Array.isArray(article.tags)) {
        tagsEl.innerHTML = "";
        article.tags.forEach((tag) => {
          const span = document.createElement("span");
          span.className = "article-tag";
          span.textContent = `#${tag}`;
          tagsEl.appendChild(span);
        });
      }

      if (shareWaEl) {
        const shareText = `${article.title}\n${window.location.href}`;
        shareWaEl.href = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
      }

      if (copyBtn && copyFeedback) {
        copyBtn.addEventListener("click", async () => {
          const url = window.location.href;
          try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
              await navigator.clipboard.writeText(url);
            } else {
              const temp = document.createElement("input");
              temp.value = url;
              document.body.appendChild(temp);
              temp.select();
              document.execCommand("copy");
              document.body.removeChild(temp);
            }
            copyFeedback.textContent = "Tautan artikel berhasil disalin.";
            copyFeedback.className = "copy-feedback is-success";
            window.setTimeout(() => {
              copyFeedback.textContent = "";
              copyFeedback.className = "copy-feedback";
            }, 2600);
          } catch (err) {
            copyFeedback.textContent = "Tidak dapat menyalin otomatis. Salin dari bilah alamat browser.";
            copyFeedback.className = "copy-feedback is-error";
          }
        });
      }

      // Prev / Next pager
      if (pagerEl) {
        pagerEl.innerHTML = "";
        const prevArticle = articles[currentIndex - 1];
        const nextArticle = articles[currentIndex + 1];

        const makePagerLink = (href, smallLabel, strongLabel, iconName, isNext) => {
          const a = document.createElement("a");
          a.href = href;
          a.className = isNext ? "pager-link pager-next" : "pager-link";
          const icon = document.createElement("iconify-icon");
          icon.setAttribute("icon", iconName);
          icon.setAttribute("width", "20");
          icon.setAttribute("height", "20");
          const wrap = document.createElement("div");
          const sm = document.createElement("small");
          sm.textContent = smallLabel;
          const st = document.createElement("strong");
          st.textContent = strongLabel;
          wrap.appendChild(sm);
          wrap.appendChild(st);
          if (isNext) {
            a.appendChild(wrap);
            a.appendChild(icon);
          } else {
            a.appendChild(icon);
            a.appendChild(wrap);
          }
          return a;
        };

        if (prevArticle) {
          pagerEl.appendChild(
            makePagerLink(
              `detail-artikel.html?slug=${encodeURIComponent(prevArticle.slug)}`,
              "Artikel sebelumnya",
              prevArticle.title,
              "solar:arrow-left-linear",
              false
            )
          );
        } else {
          pagerEl.appendChild(
            makePagerLink("artikel.html", "Kembali ke", "Daftar Artikel", "solar:arrow-left-linear", false)
          );
        }

        if (nextArticle) {
          pagerEl.appendChild(
            makePagerLink(
              `detail-artikel.html?slug=${encodeURIComponent(nextArticle.slug)}`,
              "Artikel selanjutnya",
              nextArticle.title,
              "solar:arrow-right-linear",
              true
            )
          );
        } else {
          pagerEl.appendChild(
            makePagerLink("artikel.html", "Lihat semua", "Daftar Artikel", "solar:arrow-right-linear", true)
          );
        }
      }

      // Related articles (2 other articles)
      if (relatedContainer) {
        relatedContainer.innerHTML = "";
        articles
          .filter((a) => a.slug !== article.slug)
          .slice(0, 2)
          .forEach((rel) => {
            relatedContainer.appendChild(createArticleCard(rel));
          });
      }
    }
  }

  // 3. Cursor-reactive tech spotlight on cards
  const glowCards = document.querySelectorAll(".glow-card");
  const supportsHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  if (supportsHover) {
    glowCards.forEach((card) => {
      let rafId = 0;
      let lastX = 0;
      let lastY = 0;
      card.addEventListener(
        "pointermove",
        (e) => {
          lastX = e.clientX;
          lastY = e.clientY;
          if (rafId) return;
          rafId = window.requestAnimationFrame(() => {
            const rect = card.getBoundingClientRect();
            card.style.setProperty("--mx", `${lastX - rect.left}px`);
            card.style.setProperty("--my", `${lastY - rect.top}px`);
            rafId = 0;
          });
        },
        { passive: true }
      );
    });
  }

  // 4. Skeleton loading 1:1 + Topbar loading & scroll progress bar
  const mainEl = document.querySelector("main");
  const revealItems = document.querySelectorAll(".reveal");
  const topProgress = document.querySelector("#top-progress");
  const topProgressBar = document.querySelector("#top-progress-bar");

  let progressValue = 8;
  const setProgress = (value) => {
    progressValue = Math.min(100, Math.max(progressValue, value));
    if (topProgressBar) {
      topProgressBar.style.width = `${progressValue}%`;
    }
  };

  setProgress(18);
  const progressTimer = window.setInterval(() => {
    if (progressValue < 88) {
      const step = progressValue < 50 ? 14 : progressValue < 75 ? 6 : 2;
      setProgress(progressValue + step);
    }
  }, 100);

  const startScrollReveal = () => {
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1, rootMargin: "0px 0px -24px 0px" }
      );

      revealItems.forEach((item) => observer.observe(item));
    } else {
      revealItems.forEach((item) => item.classList.add("is-visible"));
    }
  };

  let isScrollTracking = false;
  let scrollTicking = false;

  const updateScrollProgress = () => {
    if (!isScrollTracking || !topProgressBar || !topProgress) return;
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, scrollTop / maxScroll)) : 0;
    const percent = ratio * 100;
    topProgressBar.style.width = `${percent.toFixed(2)}%`;
    topProgress.classList.toggle("is-empty", percent < 0.2);
  };

  const onScrollOrResize = () => {
    if (!isScrollTracking || scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(() => {
      updateScrollProgress();
      scrollTicking = false;
    });
  };

  window.addEventListener("scroll", onScrollOrResize, { passive: true });
  window.addEventListener("resize", onScrollOrResize, { passive: true });

  let openSalamOnReady = null;

  const finishSkeleton = (() => {
    let done = false;
    return () => {
      if (done) return;
      done = true;
      window.clearInterval(progressTimer);
      setProgress(100);
      document.body.classList.remove("is-loading");
      document.body.classList.add("skeleton-done");
      if (mainEl) mainEl.setAttribute("aria-busy", "false");
      startScrollReveal();

      window.setTimeout(() => {
        isScrollTracking = true;
        if (topProgress) topProgress.classList.add("is-scroll-mode");
        updateScrollProgress();
      }, 120);

      if (typeof openSalamOnReady === "function") {
        window.setTimeout(openSalamOnReady, 150);
      }
    };
  })();

  const minSkeletonMs = 80;
  const loadStart = performance.now();

  const scheduleFinish = () => {
    const elapsed = performance.now() - loadStart;
    const remaining = Math.max(0, minSkeletonMs - elapsed);
    window.setTimeout(finishSkeleton, remaining);
  };

  if (document.readyState !== "loading") {
    scheduleFinish();
  } else {
    document.addEventListener("DOMContentLoaded", scheduleFinish, { once: true });
    window.setTimeout(finishSkeleton, 450);
  }

  // 5. Floating WhatsApp Chat Modal
  const chatFab = document.querySelector("#chat-fab");
  const chatModal = document.querySelector("#chat-modal");
  const chatBackdrop = document.querySelector("#chat-backdrop");
  const chatClose = document.querySelector("#chat-close");
  const chatForm = document.querySelector("#chat-form");
  const chatNameInput = document.querySelector("#chat-name");
  const chatMessageInput = document.querySelector("#chat-message");
  const chatFeedback = document.querySelector("#chat-feedback");
  const waNumber = "6285792412090";

  const setChatOpen = (open) => {
    if (!chatFab || !chatModal || !chatBackdrop) return;
    chatModal.classList.toggle("is-open", open);
    chatBackdrop.classList.toggle("is-open", open);
    chatFab.classList.toggle("is-open", open);
    chatFab.setAttribute("aria-expanded", String(open));
    chatFab.setAttribute(
      "aria-label",
      open ? "Tutup chat WhatsApp" : "Buka chat WhatsApp"
    );
    chatModal.setAttribute("aria-hidden", String(!open));
    chatBackdrop.setAttribute("aria-hidden", String(!open));

    if (open && chatNameInput) {
      if (chatFeedback) {
        chatFeedback.textContent = "";
        chatFeedback.className = "chat-feedback";
      }
      window.setTimeout(() => chatNameInput.focus(), 180);
    }
  };

  if (chatFab) {
    chatFab.addEventListener("click", () => {
      const isOpen = chatModal ? chatModal.classList.contains("is-open") : false;
      setChatOpen(!isOpen);
    });
  }

  if (chatClose) {
    chatClose.addEventListener("click", () => setChatOpen(false));
  }

  if (chatBackdrop) {
    chatBackdrop.addEventListener("click", () => setChatOpen(false));
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && chatModal && chatModal.classList.contains("is-open")) {
      setChatOpen(false);
    }
  });

  if (chatForm && chatNameInput && chatMessageInput && chatFeedback) {
    chatForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = chatNameInput.value.trim();
      const message = chatMessageInput.value.trim();

      if (!name || !message) {
        chatFeedback.textContent = "Mohon lengkapi nama dan pesan terlebih dahulu.";
        chatFeedback.className = "chat-feedback is-error";
        if (!name) {
          chatNameInput.focus();
        } else {
          chatMessageInput.focus();
        }
        return;
      }

      const text = `Assalamu'alaikum, saya *${name}*.\n\n${message}`;
      const waUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(text)}`;

      chatFeedback.textContent = "Mengalihkan ke WhatsApp...";
      chatFeedback.className = "chat-feedback is-success";

      window.open(waUrl, "_blank", "noopener,noreferrer");

      window.setTimeout(() => {
        chatForm.reset();
        setChatOpen(false);
      }, 650);
    });
  }

  // 6. Service Package Buttons -> Open WhatsApp Modal Pre-filled
  document.querySelectorAll("[data-wa-package]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const pkg = btn.getAttribute("data-wa-package") || "";
      if (chatMessageInput && pkg) {
        chatMessageInput.value = `Saya tertarik memesan layanan *${pkg}*. Mohon info ketersediaan dan detail selanjutnya.`;
      }
      setChatOpen(true);
    });
  });

  // 7. Islamic Welcome Greeting Popup (Salam Modal)
  const salamModal = document.querySelector("#salam-modal");
  const salamBackdrop = document.querySelector("#salam-backdrop");
  const salamClose = document.querySelector("#salam-close");
  const salamEnter = document.querySelector("#salam-enter");
  const salamLayanan = document.querySelector("#salam-layanan");
  const salamStorageKey = "salam_popup_dismissed";

  const setSalamOpen = (open) => {
    if (!salamModal || !salamBackdrop) return;
    salamModal.classList.toggle("is-open", open);
    salamBackdrop.classList.toggle("is-open", open);
    document.body.classList.toggle("salam-open", open);
    salamModal.setAttribute("aria-hidden", String(!open));
    salamBackdrop.setAttribute("aria-hidden", String(!open));

    if (open && salamEnter) {
      window.setTimeout(() => salamEnter.focus(), 180);
    } else if (!open) {
      try {
        sessionStorage.setItem(salamStorageKey, "1");
      } catch (_) {
        // Ignore storage errors in restricted environments
      }
    }
  };

  openSalamOnReady = () => {
    if (!salamModal) return;
    let dismissed = false;
    try {
      dismissed = sessionStorage.getItem(salamStorageKey) === "1";
    } catch (_) {
      dismissed = false;
    }
    if (!dismissed) {
      setSalamOpen(true);
    }
  };

  if (salamClose) {
    salamClose.addEventListener("click", () => setSalamOpen(false));
  }

  if (salamEnter) {
    salamEnter.addEventListener("click", () => setSalamOpen(false));
  }

  if (salamLayanan) {
    salamLayanan.addEventListener("click", () => setSalamOpen(false));
  }

  if (salamBackdrop) {
    salamBackdrop.addEventListener("click", () => setSalamOpen(false));
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && salamModal && salamModal.classList.contains("is-open")) {
      setSalamOpen(false);
    }
  });
})();
