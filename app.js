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

  // 3. Cursor-reactive tech spotlight on cards
  const glowCards = document.querySelectorAll(".glow-card");
  const supportsHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  if (supportsHover) {
    glowCards.forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty("--mx", `${x}px`);
        card.style.setProperty("--my", `${y}px`);
      });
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
      }, 260);

      if (typeof openSalamOnReady === "function") {
        window.setTimeout(openSalamOnReady, 220);
      }
    };
  })();

  const minSkeletonMs = 650;
  const loadStart = performance.now();

  const scheduleFinish = () => {
    const elapsed = performance.now() - loadStart;
    const remaining = Math.max(0, minSkeletonMs - elapsed);
    window.setTimeout(finishSkeleton, remaining);
  };

  if (document.readyState === "complete") {
    scheduleFinish();
  } else {
    window.addEventListener("load", scheduleFinish, { once: true });
    window.setTimeout(finishSkeleton, 1600);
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
