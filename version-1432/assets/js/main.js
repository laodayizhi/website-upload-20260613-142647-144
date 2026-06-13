(function () {
    function ready(fn) {
        if (document.readyState !== 'loading') {
            fn();
            return;
        }
        document.addEventListener('DOMContentLoaded', fn);
    }

    function setupMenu() {
        var button = document.querySelector('[data-menu-toggle]');
        var panel = document.querySelector('[data-mobile-panel]');
        if (!button || !panel) {
            return;
        }
        button.addEventListener('click', function () {
            panel.classList.toggle('is-open');
            button.classList.toggle('is-open');
        });
    }

    function setupHero() {
        var hero = document.querySelector('[data-hero]');
        if (!hero) {
            return;
        }
        var slides = Array.prototype.slice.call(hero.querySelectorAll('.hero-slide'));
        var dots = Array.prototype.slice.call(hero.querySelectorAll('[data-hero-dot]'));
        if (!slides.length) {
            return;
        }
        var index = 0;
        var timer = null;
        function setSlide(next) {
            index = (next + slides.length) % slides.length;
            slides.forEach(function (slide, i) {
                slide.classList.toggle('is-active', i === index);
            });
            dots.forEach(function (dot, i) {
                dot.classList.toggle('is-active', i === index);
            });
            var image = slides[index].getAttribute('data-hero-image');
            if (image) {
                hero.style.setProperty('--hero-image', 'url("' + image + '")');
            }
        }
        function start() {
            stop();
            timer = window.setInterval(function () {
                setSlide(index + 1);
            }, 5200);
        }
        function stop() {
            if (timer) {
                window.clearInterval(timer);
                timer = null;
            }
        }
        dots.forEach(function (dot, i) {
            dot.addEventListener('click', function () {
                setSlide(i);
                start();
            });
        });
        hero.addEventListener('mouseenter', stop);
        hero.addEventListener('mouseleave', start);
        setSlide(0);
        start();
    }

    function setupSearchFilter() {
        var input = document.querySelector('[data-filter-input]');
        var form = document.querySelector('[data-filter-form]');
        var cards = Array.prototype.slice.call(document.querySelectorAll('[data-search-card]'));
        var empty = document.querySelector('[data-empty-state]');
        if (!input || !cards.length) {
            return;
        }
        var params = new URLSearchParams(window.location.search);
        var initial = params.get('q') || '';
        if (initial) {
            input.value = initial;
        }
        function applyFilter() {
            var query = input.value.trim().toLowerCase();
            var shown = 0;
            cards.forEach(function (card) {
                var text = card.getAttribute('data-search-text') || '';
                var matched = !query || text.indexOf(query) !== -1;
                card.style.display = matched ? '' : 'none';
                if (matched) {
                    shown += 1;
                }
            });
            if (empty) {
                empty.classList.toggle('is-visible', shown === 0);
            }
        }
        input.addEventListener('input', applyFilter);
        if (form) {
            form.addEventListener('submit', function (event) {
                event.preventDefault();
                var query = input.value.trim();
                var url = new URL(window.location.href);
                if (query) {
                    url.searchParams.set('q', query);
                } else {
                    url.searchParams.delete('q');
                }
                window.history.replaceState(null, '', url.toString());
                applyFilter();
            });
        }
        applyFilter();
    }

    function setupPlayers() {
        var players = Array.prototype.slice.call(document.querySelectorAll('[data-player]'));
        players.forEach(function (player) {
            var video = player.querySelector('video');
            var playButton = player.querySelector('[data-play]');
            if (!video || !playButton) {
                return;
            }
            var stream = video.getAttribute('data-stream-url');
            var attached = false;
            var hls = null;
            function attachStream() {
                if (attached || !stream) {
                    return;
                }
                if (window.Hls && window.Hls.isSupported() && stream.indexOf('.m3u8') !== -1) {
                    hls = new window.Hls({
                        enableWorker: true,
                        lowLatencyMode: true,
                        backBufferLength: 90
                    });
                    hls.loadSource(stream);
                    hls.attachMedia(video);
                    video._hlsPlayer = hls;
                } else {
                    video.src = stream;
                }
                attached = true;
            }
            function playVideo() {
                attachStream();
                playButton.classList.add('is-hidden');
                video.controls = true;
                var promise = video.play();
                if (promise && typeof promise.catch === 'function') {
                    promise.catch(function () {
                        playButton.classList.remove('is-hidden');
                    });
                }
            }
            playButton.addEventListener('click', function (event) {
                event.preventDefault();
                event.stopPropagation();
                playVideo();
            });
            player.addEventListener('click', function (event) {
                if (event.target === video) {
                    return;
                }
                playVideo();
            });
            video.addEventListener('play', function () {
                playButton.classList.add('is-hidden');
            });
            video.addEventListener('pause', function () {
                if (video.currentTime === 0 || video.ended) {
                    playButton.classList.remove('is-hidden');
                }
            });
        });
    }

    ready(function () {
        setupMenu();
        setupHero();
        setupSearchFilter();
        setupPlayers();
    });
}());
