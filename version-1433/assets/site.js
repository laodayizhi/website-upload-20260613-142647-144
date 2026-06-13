(function () {
  function all(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function one(selector, root) {
    return (root || document).querySelector(selector);
  }

  function initMenu() {
    var toggle = one('[data-menu-toggle]');
    var menu = one('[data-mobile-menu]');
    if (!toggle || !menu) {
      return;
    }
    toggle.addEventListener('click', function () {
      menu.classList.toggle('is-open');
    });
  }

  function initHero() {
    var root = one('[data-hero]');
    if (!root) {
      return;
    }
    var slides = all('[data-hero-slide]', root);
    var dots = all('[data-hero-dot]', root);
    var prev = one('[data-hero-prev]', root);
    var next = one('[data-hero-next]', root);
    var index = 0;
    var timer = null;

    function show(nextIndex) {
      if (!slides.length) {
        return;
      }
      index = (nextIndex + slides.length) % slides.length;
      slides.forEach(function (slide, slideIndex) {
        slide.classList.toggle('is-active', slideIndex === index);
      });
      dots.forEach(function (dot, dotIndex) {
        dot.classList.toggle('is-active', dotIndex === index);
      });
    }

    function play() {
      stop();
      timer = window.setInterval(function () {
        show(index + 1);
      }, 5200);
    }

    function stop() {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
    }

    if (prev) {
      prev.addEventListener('click', function () {
        show(index - 1);
        play();
      });
    }

    if (next) {
      next.addEventListener('click', function () {
        show(index + 1);
        play();
      });
    }

    dots.forEach(function (dot, dotIndex) {
      dot.addEventListener('click', function () {
        show(dotIndex);
        play();
      });
    });

    root.addEventListener('mouseenter', stop);
    root.addEventListener('mouseleave', play);
    show(0);
    play();
  }

  function initSearch() {
    all('[data-search-scope]').forEach(function (scope) {
      var input = one('[data-search-input]', scope);
      var region = one('[data-filter-region]', scope);
      var year = one('[data-filter-year]', scope);
      var type = one('[data-filter-type]', scope);
      var cards = all('[data-card]', scope);
      var empty = one('[data-empty]', scope);

      function value(control) {
        return control ? control.value.trim().toLowerCase() : '';
      }

      function run() {
        var query = value(input);
        var regionValue = value(region);
        var yearValue = value(year);
        var typeValue = value(type);
        var shown = 0;

        cards.forEach(function (card) {
          var text = [
            card.getAttribute('data-title'),
            card.getAttribute('data-region'),
            card.getAttribute('data-year'),
            card.getAttribute('data-type'),
            card.getAttribute('data-genre'),
            card.getAttribute('data-tags')
          ].join(' ').toLowerCase();
          var matched = true;
          if (query && text.indexOf(query) === -1) {
            matched = false;
          }
          if (regionValue && String(card.getAttribute('data-region')).toLowerCase() !== regionValue) {
            matched = false;
          }
          if (yearValue && String(card.getAttribute('data-year')).toLowerCase() !== yearValue) {
            matched = false;
          }
          if (typeValue && String(card.getAttribute('data-type')).toLowerCase() !== typeValue) {
            matched = false;
          }
          card.hidden = !matched;
          if (matched) {
            shown += 1;
          }
        });

        if (empty) {
          empty.hidden = shown !== 0;
        }
      }

      [input, region, year, type].forEach(function (control) {
        if (control) {
          control.addEventListener('input', run);
          control.addEventListener('change', run);
        }
      });
    });
  }

  function initPlayers() {
    all('[data-player]').forEach(function (box) {
      var video = one('video', box);
      var overlay = one('[data-play-overlay]', box);
      var stream = video ? video.getAttribute('data-video') : '';
      var prepared = false;
      var hlsInstance = null;

      function prepare() {
        if (!video || prepared || !stream) {
          return;
        }
        prepared = true;
        if (video.canPlayType('application/vnd.apple.mpegurl')) {
          video.src = stream;
        } else if (window.Hls && window.Hls.isSupported()) {
          hlsInstance = new window.Hls({ enableWorker: true, lowLatencyMode: true });
          hlsInstance.loadSource(stream);
          hlsInstance.attachMedia(video);
        } else {
          video.src = stream;
        }
        video.controls = true;
      }

      function start() {
        if (!video) {
          return;
        }
        prepare();
        if (overlay) {
          overlay.classList.add('is-hidden');
        }
        var result = video.play();
        if (result && typeof result.catch === 'function') {
          result.catch(function () {});
        }
      }

      if (overlay) {
        overlay.addEventListener('click', start);
      }
      if (video) {
        video.addEventListener('click', function () {
          if (!prepared || video.paused) {
            start();
          }
        });
        video.addEventListener('play', function () {
          if (overlay) {
            overlay.classList.add('is-hidden');
          }
        });
      }
      window.addEventListener('beforeunload', function () {
        if (hlsInstance) {
          hlsInstance.destroy();
        }
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initMenu();
    initHero();
    initSearch();
    initPlayers();
  });
})();
