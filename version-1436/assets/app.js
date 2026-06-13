(function () {
    function qs(selector, root) {
        return (root || document).querySelector(selector);
    }

    function qsa(selector, root) {
        return Array.prototype.slice.call((root || document).querySelectorAll(selector));
    }

    var menuButton = qs('[data-menu-button]');
    var mobilePanel = qs('[data-mobile-panel]');

    if (menuButton && mobilePanel) {
        menuButton.addEventListener('click', function () {
            mobilePanel.classList.toggle('is-open');
        });
    }

    var hero = qs('[data-hero]');

    if (hero) {
        var slides = qsa('[data-hero-slide]', hero);
        var dots = qsa('[data-hero-dot]', hero);
        var current = 0;
        var timer = null;

        function showSlide(index) {
            current = (index + slides.length) % slides.length;
            slides.forEach(function (slide, idx) {
                slide.classList.toggle('is-active', idx === current);
            });
            dots.forEach(function (dot, idx) {
                dot.classList.toggle('is-active', idx === current);
            });
        }

        function startTimer() {
            if (slides.length < 2) {
                return;
            }
            timer = window.setInterval(function () {
                showSlide(current + 1);
            }, 5200);
        }

        function stopTimer() {
            if (timer) {
                window.clearInterval(timer);
                timer = null;
            }
        }

        dots.forEach(function (dot, idx) {
            dot.addEventListener('click', function () {
                stopTimer();
                showSlide(idx);
                startTimer();
            });
        });

        hero.addEventListener('mouseenter', stopTimer);
        hero.addEventListener('mouseleave', startTimer);
        startTimer();
    }

    function normalize(value) {
        return (value || '').toString().trim().toLowerCase();
    }

    function applyFilters(root) {
        var localSearch = qs('[data-local-search]', root || document);
        var typeFilter = qs('[data-type-filter]', root || document);
        var cards = qsa('[data-card]', root || document);
        var term = normalize(localSearch && localSearch.value);
        var type = normalize(typeFilter && typeFilter.value);

        cards.forEach(function (card) {
            var searchText = normalize(card.getAttribute('data-search'));
            var cardType = normalize(card.getAttribute('data-type'));
            var matchTerm = !term || searchText.indexOf(term) !== -1;
            var matchType = !type || cardType.indexOf(type) !== -1;
            card.classList.toggle('is-hidden', !(matchTerm && matchType));
        });
    }

    qsa('[data-filter-bar]').forEach(function (bar) {
        var localSearch = qs('[data-local-search]', bar.parentNode);
        var typeFilter = qs('[data-type-filter]', bar.parentNode);

        if (localSearch) {
            localSearch.addEventListener('input', function () {
                applyFilters(bar.parentNode);
            });
        }

        if (typeFilter) {
            typeFilter.addEventListener('change', function () {
                applyFilters(bar.parentNode);
            });
        }
    });

    var params = new URLSearchParams(window.location.search);
    var query = params.get('q') || '';
    var pageInput = qs('[data-page-search-input]');
    var searchFilter = qs('[data-local-search]');

    if (pageInput && query) {
        pageInput.value = query;
    }

    if (searchFilter && query && document.body.contains(searchFilter)) {
        searchFilter.value = query;
        applyFilters(searchFilter.closest('.container') || document);
    }

    qsa('[data-player]').forEach(function (player) {
        var video = qs('video', player);
        var button = qs('[data-play-button]', player);
        var videoUrl = player.getAttribute('data-video');
        var prepared = false;
        var hlsInstance = null;

        function prepareVideo() {
            if (!video || !videoUrl || prepared) {
                return;
            }

            prepared = true;

            if (video.canPlayType('application/vnd.apple.mpegurl')) {
                video.src = videoUrl;
                return;
            }

            if (window.Hls && window.Hls.isSupported()) {
                hlsInstance = new window.Hls({
                    enableWorker: true,
                    lowLatencyMode: true
                });
                hlsInstance.loadSource(videoUrl);
                hlsInstance.attachMedia(video);
                return;
            }

            video.src = videoUrl;
        }

        function startVideo() {
            prepareVideo();
            player.classList.add('is-playing');
            var playPromise = video.play();

            if (playPromise && typeof playPromise.catch === 'function') {
                playPromise.catch(function () {
                    player.classList.remove('is-playing');
                });
            }
        }

        if (button) {
            button.addEventListener('click', startVideo);
        }

        if (video) {
            video.addEventListener('click', function () {
                if (video.paused) {
                    startVideo();
                }
            });

            video.addEventListener('play', function () {
                player.classList.add('is-playing');
            });

            video.addEventListener('pause', function () {
                if (video.currentTime === 0) {
                    player.classList.remove('is-playing');
                }
            });
        }

        window.addEventListener('beforeunload', function () {
            if (hlsInstance) {
                hlsInstance.destroy();
            }
        });
    });
})();
