(function () {
  function normalize(value) {
    return (value || "").toString().toLowerCase().trim();
  }

  function bindMenu() {
    var button = document.querySelector("[data-menu-button]");
    var panel = document.querySelector("[data-nav-panel]");
    if (!button || !panel) {
      return;
    }
    button.addEventListener("click", function () {
      panel.classList.toggle("is-open");
    });
  }

  function bindHero() {
    var hero = document.querySelector("[data-hero]");
    if (!hero) {
      return;
    }
    var slides = Array.prototype.slice.call(hero.querySelectorAll(".hero-slide"));
    var dots = Array.prototype.slice.call(hero.querySelectorAll(".hero-dot"));
    var prev = hero.querySelector("[data-hero-prev]");
    var next = hero.querySelector("[data-hero-next]");
    var index = 0;
    var timer = null;

    function show(nextIndex) {
      if (!slides.length) {
        return;
      }
      index = (nextIndex + slides.length) % slides.length;
      slides.forEach(function (slide, i) {
        slide.classList.toggle("active", i === index);
      });
      dots.forEach(function (dot, i) {
        dot.classList.toggle("active", i === index);
      });
    }

    function restart() {
      if (timer) {
        clearInterval(timer);
      }
      timer = setInterval(function () {
        show(index + 1);
      }, 5200);
    }

    dots.forEach(function (dot, i) {
      dot.addEventListener("click", function () {
        show(i);
        restart();
      });
    });

    if (prev) {
      prev.addEventListener("click", function () {
        show(index - 1);
        restart();
      });
    }

    if (next) {
      next.addEventListener("click", function () {
        show(index + 1);
        restart();
      });
    }

    show(0);
    restart();
  }

  function bindFilters() {
    var blocks = Array.prototype.slice.call(document.querySelectorAll("[data-filter-block]"));
    blocks.forEach(function (block) {
      var input = block.querySelector("[data-filter-input]");
      var year = block.querySelector("[data-filter-year]");
      var region = block.querySelector("[data-filter-region]");
      var type = block.querySelector("[data-filter-type]");
      var cards = Array.prototype.slice.call(block.querySelectorAll("[data-movie-card]"));
      var empty = block.querySelector("[data-filter-empty]");

      function apply() {
        var q = normalize(input ? input.value : "");
        var selectedYear = year ? year.value : "";
        var selectedRegion = region ? region.value : "";
        var selectedType = type ? type.value : "";
        var visible = 0;

        cards.forEach(function (card) {
          var text = normalize(card.getAttribute("data-search"));
          var ok = true;
          if (q && text.indexOf(q) === -1) {
            ok = false;
          }
          if (selectedYear && card.getAttribute("data-year") !== selectedYear) {
            ok = false;
          }
          if (selectedRegion && card.getAttribute("data-region") !== selectedRegion) {
            ok = false;
          }
          if (selectedType && card.getAttribute("data-type") !== selectedType) {
            ok = false;
          }
          card.style.display = ok ? "" : "none";
          if (ok) {
            visible += 1;
          }
        });

        if (empty) {
          empty.classList.toggle("show", visible === 0);
        }
      }

      [input, year, region, type].forEach(function (field) {
        if (!field) {
          return;
        }
        field.addEventListener("input", apply);
        field.addEventListener("change", apply);
      });

      var params = new URLSearchParams(window.location.search);
      var q = params.get("q");
      if (q && input) {
        input.value = q;
      }

      apply();
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    bindMenu();
    bindHero();
    bindFilters();
  });
})();

function initMoviePlayer(videoUrl) {
  var player = document.getElementById("playerBox");
  var video = document.getElementById("movieVideo");
  var button = document.getElementById("playerStart");
  if (!player || !video || !button || !videoUrl) {
    return;
  }

  var prepared = false;
  var requested = false;
  var hls = null;

  function hideButton() {
    button.classList.add("is-hidden");
  }

  function showButton() {
    if (video.paused) {
      button.classList.remove("is-hidden");
    }
  }

  function playVideo() {
    hideButton();
    var result = video.play();
    if (result && typeof result.catch === "function") {
      result.catch(function () {
        showButton();
      });
    }
  }

  function prepare() {
    if (prepared) {
      return;
    }
    prepared = true;

    if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = videoUrl;
      video.addEventListener("loadedmetadata", function () {
        if (requested) {
          playVideo();
        }
      }, { once: true });
      return;
    }

    if (window.Hls && window.Hls.isSupported()) {
      hls = new window.Hls({
        enableWorker: true,
        lowLatencyMode: true
      });
      hls.loadSource(videoUrl);
      hls.attachMedia(video);
      hls.on(window.Hls.Events.MANIFEST_PARSED, function () {
        if (requested) {
          playVideo();
        }
      });
      return;
    }

    video.src = videoUrl;
    video.addEventListener("loadedmetadata", function () {
      if (requested) {
        playVideo();
      }
    }, { once: true });
  }

  function start() {
    requested = true;
    prepare();
    if (video.readyState > 0) {
      playVideo();
    }
  }

  button.addEventListener("click", start);
  video.addEventListener("click", function () {
    if (video.paused) {
      start();
    }
  });
  player.addEventListener("click", function (event) {
    if (event.target === player) {
      start();
    }
  });
  video.addEventListener("playing", hideButton);
  video.addEventListener("pause", showButton);
  video.addEventListener("ended", showButton);

  window.addEventListener("pagehide", function () {
    if (hls) {
      hls.destroy();
      hls = null;
    }
  });
}
