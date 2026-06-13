const ready = (callback) => {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", callback);
  } else {
    callback();
  }
};

ready(() => {
  const mobileToggle = document.querySelector("[data-mobile-toggle]");
  const mobileNav = document.querySelector("[data-mobile-nav]");

  if (mobileToggle && mobileNav) {
    mobileToggle.addEventListener("click", () => {
      mobileNav.classList.toggle("is-open");
    });
  }

  document.querySelectorAll("[data-search-form]").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const input = form.querySelector("input[name='q']");
      const root = form.getAttribute("data-root") || "";
      const value = input ? input.value.trim() : "";

      if (value) {
        window.location.href = `${root}search.html?q=${encodeURIComponent(value)}`;
      }
    });
  });

  const slider = document.querySelector("[data-hero-slider]");

  if (slider) {
    const slides = Array.from(slider.querySelectorAll("[data-hero-slide]"));
    const dots = Array.from(slider.querySelectorAll("[data-hero-dot]"));
    let active = 0;

    const show = (index) => {
      active = (index + slides.length) % slides.length;
      slides.forEach((slide, current) => {
        slide.classList.toggle("is-active", current === active);
      });
      dots.forEach((dot, current) => {
        dot.classList.toggle("is-active", current === active);
      });
    };

    dots.forEach((dot, index) => {
      dot.addEventListener("click", () => show(index));
    });

    if (slides.length > 1) {
      window.setInterval(() => show(active + 1), 5600);
    }
  }

  const filterList = document.querySelector("[data-filter-list]");

  if (filterList) {
    const cards = Array.from(filterList.querySelectorAll("[data-movie-card]"));
    const keywordInput = document.querySelector("[data-filter-keyword]");
    const typeSelect = document.querySelector("[data-filter-type]");
    const yearSelect = document.querySelector("[data-filter-year]");

    const applyFilter = () => {
      const keyword = keywordInput ? keywordInput.value.trim().toLowerCase() : "";
      const typeValue = typeSelect ? typeSelect.value : "all";
      const yearValue = yearSelect ? yearSelect.value : "all";

      cards.forEach((card) => {
        const haystack = [
          card.dataset.title,
          card.dataset.year,
          card.dataset.type,
          card.dataset.region,
          card.dataset.genre,
          card.dataset.tags
        ].join(" ").toLowerCase();
        const year = Number(card.dataset.year || 0);
        const typeText = card.dataset.type || "";
        const keywordMatched = !keyword || haystack.includes(keyword);
        const typeMatched = typeValue === "all" || typeText.includes(typeValue);
        let yearMatched = true;

        if (yearValue !== "all") {
          const yearNumber = Number(yearValue);
          if (yearNumber === 2026) {
            yearMatched = year >= 2026;
          } else if (yearNumber === 2020) {
            yearMatched = year <= 2020;
          } else {
            yearMatched = year === yearNumber;
          }
        }

        card.classList.toggle("is-hidden", !(keywordMatched && typeMatched && yearMatched));
      });
    };

    [keywordInput, typeSelect, yearSelect].forEach((control) => {
      if (control) {
        control.addEventListener("input", applyFilter);
        control.addEventListener("change", applyFilter);
      }
    });
  }

  const results = document.querySelector("[data-search-results]");

  if (results && Array.isArray(window.MOVIE_INDEX)) {
    const params = new URLSearchParams(window.location.search);
    const query = (params.get("q") || "").trim();
    const input = document.getElementById("search-page-input");
    const heading = document.getElementById("search-heading");
    const summary = document.getElementById("search-summary");

    if (input) {
      input.value = query;
    }

    const source = window.MOVIE_INDEX;
    const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
    const matched = terms.length
      ? source.filter((movie) => {
          const haystack = [
            movie.title,
            movie.year,
            movie.region,
            movie.type,
            movie.genre,
            movie.tags,
            movie.oneLine
          ].join(" ").toLowerCase();

          return terms.every((term) => haystack.includes(term));
        })
      : source.slice(0, 60);

    if (heading) {
      heading.textContent = query ? `“${query}”相关影片` : "热门影片检索";
    }

    if (summary) {
      summary.textContent = query ? "以下影片可直接进入详情页观看。" : "输入关键词可查找片名、地区、类型和标签。";
    }

    const buildCard = (movie) => {
      const article = document.createElement("article");
      article.className = "movie-card";

      const posterLink = document.createElement("a");
      posterLink.className = "poster-link";
      posterLink.href = movie.url;

      const posterFrame = document.createElement("span");
      posterFrame.className = "poster-frame";

      const img = document.createElement("img");
      img.src = movie.poster;
      img.alt = `${movie.title}海报`;
      img.loading = "lazy";

      const shine = document.createElement("span");
      shine.className = "poster-shine";

      const play = document.createElement("span");
      play.className = "poster-play";
      play.textContent = "▶";

      posterFrame.append(img, shine, play);
      posterLink.append(posterFrame);

      const body = document.createElement("div");
      body.className = "card-body";

      const meta = document.createElement("div");
      meta.className = "movie-meta";
      [movie.year, movie.region, movie.type].forEach((item) => {
        const span = document.createElement("span");
        span.textContent = item;
        meta.append(span);
      });

      const title = document.createElement("h3");
      const titleLink = document.createElement("a");
      titleLink.href = movie.url;
      titleLink.textContent = movie.title;
      title.append(titleLink);

      const desc = document.createElement("p");
      desc.textContent = movie.oneLine;

      const tags = document.createElement("div");
      tags.className = "tag-row";
      String(movie.genre || "").split(/[，,、/\s]+/).filter(Boolean).slice(0, 4).forEach((term) => {
        const span = document.createElement("span");
        span.textContent = term;
        tags.append(span);
      });

      body.append(meta, title, desc, tags);
      article.append(posterLink, body);
      return article;
    };

    results.innerHTML = "";
    matched.slice(0, 120).forEach((movie) => {
      results.append(buildCard(movie));
    });
  }
});
