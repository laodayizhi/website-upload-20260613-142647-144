import { H as Hls } from "./hls-module.js";

export function initMoviePlayer(source) {
  const video = document.querySelector("[data-player]");
  const cover = document.querySelector("[data-play-cover]");
  let prepared = false;

  if (!video || !source) {
    return;
  }

  const prepare = () => {
    if (prepared) {
      return;
    }

    prepared = true;

    if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = source;
    } else if (Hls.isSupported()) {
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: true
      });
      hls.loadSource(source);
      hls.attachMedia(video);
    } else {
      video.src = source;
    }
  };

  const start = () => {
    prepare();
    video.controls = true;

    if (cover) {
      cover.classList.add("hidden");
    }

    const playTask = video.play();

    if (playTask && typeof playTask.catch === "function") {
      playTask.catch(() => {});
    }
  };

  if (cover) {
    cover.addEventListener("click", start);
  }

  video.addEventListener("click", () => {
    if (!prepared) {
      start();
    }
  });
}
