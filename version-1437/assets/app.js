(function () {
  function ready(fn) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', fn);
    } else {
      fn();
    }
  }

  function queryAll(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function setupMenu() {
    var button = document.querySelector('[data-menu-toggle]');
    var panel = document.querySelector('[data-mobile-menu]');
    if (!button || !panel) {
      return;
    }
    button.addEventListener('click', function () {
      panel.classList.toggle('is-open');
    });
  }

  function setupSiteSearch() {
    queryAll('[data-site-search]').forEach(function (form) {
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        var input = form.querySelector('input[name="q"]');
        var value = input ? input.value.trim() : '';
        if (value) {
          window.location.href = './search.html?q=' + encodeURIComponent(value);
        }
      });
    });
  }

  function setupHero() {
    var carousel = document.querySelector('[data-hero-carousel]');
    if (!carousel) {
      return;
    }
    var slides = queryAll('[data-hero-slide]');
    var dots = queryAll('[data-hero-dot]');
    var index = 0;
    function show(next) {
      index = (next + slides.length) % slides.length;
      slides.forEach(function (slide, i) {
        slide.classList.toggle('is-active', i === index);
      });
      dots.forEach(function (dot, i) {
        dot.classList.toggle('is-active', i === index);
      });
    }
    dots.forEach(function (dot, i) {
      dot.addEventListener('click', function () {
        show(i);
      });
    });
    if (slides.length > 1) {
      window.setInterval(function () {
        show(index + 1);
      }, 6200);
    }
  }

  function setupFilters() {
    var form = document.querySelector('[data-filter-form]');
    var list = document.querySelector('[data-filter-list]');
    if (!form || !list) {
      return;
    }
    var cards = queryAll('.movie-card', list);
    var keyword = form.querySelector('[data-filter-keyword]');
    var region = form.querySelector('[data-filter-region]');
    var type = form.querySelector('[data-filter-type]');
    var year = form.querySelector('[data-filter-year]');
    var category = form.querySelector('[data-filter-category]');
    var status = document.querySelector('[data-filter-status]');

    function matches(card) {
      var q = keyword.value.trim().toLowerCase();
      var title = (card.dataset.title || '').toLowerCase();
      var okKeyword = !q || title.indexOf(q) !== -1;
      var okRegion = region.value === 'all' || card.dataset.region === region.value;
      var okType = type.value === 'all' || card.dataset.type === type.value;
      var okYear = year.value === 'all' || card.dataset.year === year.value;
      var okCategory = category.value === 'all' || card.dataset.category === category.value;
      return okKeyword && okRegion && okType && okYear && okCategory;
    }

    function update() {
      var shown = 0;
      cards.forEach(function (card) {
        var visible = matches(card);
        card.classList.toggle('is-hidden', !visible);
        if (visible) {
          shown += 1;
        }
      });
      if (status) {
        status.textContent = shown ? '已筛选出 ' + shown + ' 部影片' : '没有匹配的影片';
      }
    }

    ['input', 'change'].forEach(function (eventName) {
      form.addEventListener(eventName, update);
    });
  }

  function cardTemplate(movie) {
    var tags = (movie.tags || []).slice(0, 3).map(function (tag) {
      return '<span>' + escapeHtml(tag) + '</span>';
    }).join('');
    return '<article class="movie-card">' +
      '<a href="./' + movie.file + '" class="card-link">' +
      '<div class="poster-wrap">' +
      '<img src="' + movie.image + '" alt="' + escapeHtml(movie.title) + '" loading="lazy">' +
      '<span class="score-badge">' + movie.score + '</span>' +
      '</div>' +
      '<div class="card-body">' +
      '<div class="meta-row"><span>' + escapeHtml(movie.region) + '</span><span>' + escapeHtml(movie.year) + '</span><span>' + escapeHtml(movie.type) + '</span></div>' +
      '<h3>' + escapeHtml(movie.title) + '</h3>' +
      '<p>' + escapeHtml(movie.oneLine) + '</p>' +
      '<div class="tag-row">' + tags + '</div>' +
      '</div>' +
      '</a>' +
      '</article>';
  }

  function escapeHtml(value) {
    return String(value || '').replace(/[&<>"]/g, function (char) {
      return {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;'
      }[char];
    });
  }

  function setupSearchPage() {
    var form = document.querySelector('[data-search-page-form]');
    var input = document.querySelector('[data-search-input]');
    var results = document.querySelector('[data-search-results]');
    var summary = document.querySelector('[data-search-summary]');
    if (!form || !input || !results || !summary || !window.searchMovies) {
      return;
    }
    var params = new URLSearchParams(window.location.search);
    var initial = params.get('q') || '';
    input.value = initial;

    function render() {
      var q = input.value.trim().toLowerCase();
      if (!q) {
        results.innerHTML = '';
        summary.textContent = '请输入关键词开始搜索';
        return;
      }
      var matched = window.searchMovies.filter(function (movie) {
        var haystack = [movie.title, movie.oneLine, movie.region, movie.type, movie.year, movie.genre, (movie.tags || []).join(' ')].join(' ').toLowerCase();
        return haystack.indexOf(q) !== -1;
      });
      summary.textContent = matched.length ? '找到 ' + matched.length + ' 部相关影片' : '未找到相关影片';
      results.innerHTML = matched.slice(0, 240).map(cardTemplate).join('');
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var q = input.value.trim();
      if (q) {
        history.replaceState(null, '', './search.html?q=' + encodeURIComponent(q));
      }
      render();
    });
    input.addEventListener('input', render);
    render();
  }

  window.startMoviePlayer = function (streamUrl) {
    ready(function () {
      var video = document.querySelector('[data-player-video]');
      var overlay = document.querySelector('[data-player-overlay]');
      var startButton = document.querySelector('[data-player-start]');
      if (!video || !streamUrl) {
        return;
      }
      var attached = false;
      var hlsInstance = null;

      function attach() {
        if (attached) {
          return;
        }
        if (video.canPlayType('application/vnd.apple.mpegurl')) {
          video.src = streamUrl;
          attached = true;
          return;
        }
        if (window.Hls && window.Hls.isSupported()) {
          hlsInstance = new window.Hls({
            enableWorker: true,
            lowLatencyMode: true,
            backBufferLength: 90
          });
          hlsInstance.loadSource(streamUrl);
          hlsInstance.attachMedia(video);
          attached = true;
          return;
        }
        video.src = streamUrl;
        attached = true;
      }

      function play() {
        attach();
        if (overlay) {
          overlay.hidden = true;
        }
        var promise = video.play();
        if (promise && typeof promise.catch === 'function') {
          promise.catch(function () {
            if (overlay) {
              overlay.hidden = false;
            }
          });
        }
      }

      if (overlay) {
        overlay.addEventListener('click', play);
      }
      if (startButton) {
        startButton.addEventListener('click', play);
      }
      video.addEventListener('click', function () {
        if (video.paused) {
          play();
        } else {
          video.pause();
        }
      });
      video.addEventListener('play', function () {
        if (overlay) {
          overlay.hidden = true;
        }
      });
      video.addEventListener('ended', function () {
        if (overlay) {
          overlay.hidden = false;
        }
      });
      window.addEventListener('pagehide', function () {
        if (hlsInstance) {
          hlsInstance.destroy();
          hlsInstance = null;
        }
      });
    });
  };

  ready(function () {
    setupMenu();
    setupSiteSearch();
    setupHero();
    setupFilters();
    setupSearchPage();
  });
})();
