/*
 * Фото можно хранить в отдельных папках репозитория.
 * Для автоматической загрузки списка файлов используется публичный GitHub Contents API.
 * Поддерживаемые форматы: JPG/JPEG, PNG, GIF, WebP, AVIF, MP4 и WebM (VP9).
 * Папка spoon/ привязана к метке 61.241187, 73.39222.
 */
const REPO_OWNER = "VR3434";
const REPO_NAME = "maps";
const REPO_BRANCH = "fix/fullscreen-map-and-refresh";
const MEDIA_EXTENSIONS = /\.(jpe?g|png|gif|webp|avif|mp4|webm)$/i;

// Приблизительная прямоугольная рабочая область Сургута.
// Она включает существующие метки проекта; это не точный административный контур.
const SURGUT_BOUNDS = L.latLngBounds(
  [61.20, 73.15], // юго-запад
  [61.31, 73.55]  // северо-восток
);

const PLACES = [
  {
    title: "асфальт",
    coordinates: [61.261566, 73.187978],
    description: "место с асфальтом",
    photos: ["P1281853.JPG"],
    audioFile: "poko-koko-choko-ultra-mega-cheri-tikho.mp3"
  },
  {
    title: "ДШИ",
    coordinates: [61.254732, 73.407951],
    description: "Фото и видео автоматически загружаются из папки dshi.",
    photoFolder: "dshi"
  },
  {
    title: "Арт-резиденция",
    coordinates: [61.257462, 73.374987],
    description: "Фото и видео автоматически загружаются из папки art-residency.",
    photoFolder: "art-residency"
  },
  {
    title: "Сургута не существует",
    coordinates: [61.241345, 73.392287],
    description: "",
    photos: []
  },
  {
    title: "Ложка",
    coordinates: [61.241187, 73.39222],
    description: "Фотографии автоматически загружаются из папки spoon.",
    photoFolder: "spoon"
  },
  {
    title: "Филармония",
    coordinates: [61.241281, 73.391467],
    description: "Фото и видео автоматически загружаются из папки philharmonic.",
    photoFolder: "philharmonic"
  },
  {
    title: "Балалайка",
    coordinates: [61.243951, 73.404528],
    description: "Фотографии автоматически загружаются из папки balalaika.",
    photoFolder: "balalaika"
  },
  {
    title: "Матрёшка",
    coordinates: [61.247816, 73.422265],
    description: "Фотографии автоматически загружаются из папки Matryoshka.",
    photoFolder: "Matryoshka"
  },
  {
    title: "корова",
    coordinates: [61.249355, 73.429523],
    description: "Фотографии автоматически загружаются из папки cow.",
    photoFolder: "cow"
  },
  {
    title: "Самовар с чашками",
    coordinates: [61.255151, 73.435025],
    description: "Фотографии автоматически загружаются из папки Samovar with cups.",
    photoFolder: "Samovar with cups"
  },
  {
    title: "shki",
    coordinates: [61.247241, 73.414663],
    description: "Фото и видео автоматически загружаются из папки shki.",
    photoFolder: "shki"
  },
  {
    title: "Лис — fox science",
    coordinates: [61.238029, 73.409426],
    description: "Видео fox_science из папки fox.",
    photoFolder: "fox",
    mediaFile: "fox_science"
  },
  {
    title: "Лис — fox basket",
    coordinates: [61.236895, 73.407528],
    description: "Видео fox_basket из папки fox.",
    photoFolder: "fox",
    mediaFile: "fox_basket"
  },
  {
    title: "Чёрный лис",
    coordinates: [61.236787, 73.407086],
    description: "Видео black_fox из папки fox.",
    photoFolder: "fox",
    mediaFile: "black_fox"
  },
  {
    title: "Длинный лис",
    coordinates: [61.237567, 73.406625],
    description: "Видео long_fox из папки fox.",
    photoFolder: "fox",
    mediaFile: "long_fox"
  }
];

const mapStyleButtonCss = document.createElement("style");
mapStyleButtonCss.textContent = `
  .map-style-shuffle {
    border: 0; border-radius: 8px; padding: 9px 12px;
    background: #fff; color: #20252b; box-shadow: 0 1px 5px #0005;
    font: 600 13px/1.2 system-ui, sans-serif; cursor: pointer;
  }
  .map-style-shuffle:hover { background: #f0f3f6; }
  .map-style-shuffle:focus-visible { outline: 3px solid #3478d4; outline-offset: 2px; }
`;
document.head.appendChild(mapStyleButtonCss);

const map = L.map("map", {
  zoomControl: true,
  scrollWheelZoom: true,
  minZoom: 11,
  maxBounds: SURGUT_BOUNDS,
  maxBoundsViscosity: 1.0
}).setView([61.25, 73.40], 12);

// Несколько вариантов оформления базовой карты. Кнопка случайно выбирает один из них.
const MAP_STYLES = [
  {
    name: "Обычная",
    url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  },
  {
    name: "Светлая",
    url: "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png",
    attribution: '&copy; OpenStreetMap contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
  },
  {
    name: "Тёмная",
    url: "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
    attribution: '&copy; OpenStreetMap contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
  },
  {
    name: "Топографическая",
    url: "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",
    attribution: '&copy; OpenStreetMap contributors, SRTM | <a href="https://opentopomap.org">OpenTopoMap</a>'
  }
];

let currentMapStyleIndex = 0;
let baseMapLayer = L.tileLayer(MAP_STYLES[currentMapStyleIndex].url, {
  minZoom: 11,
  maxZoom: 19,
  bounds: SURGUT_BOUNDS,
  noWrap: true,
  attribution: MAP_STYLES[currentMapStyleIndex].attribution
}).addTo(map);

const shuffleMapControl = L.control({ position: "topright" });
shuffleMapControl.onAdd = function () {
  const button = L.DomUtil.create("button", "map-style-shuffle");
  button.type = "button";
  button.textContent = "🎲 Перемешать карту";
  button.title = "Случайно изменить оформление карты";
  button.setAttribute("aria-label", "Перемешать оформление карты");
  L.DomEvent.disableClickPropagation(button);
  L.DomEvent.on(button, "click", function () {
    let nextIndex = currentMapStyleIndex;
    if (MAP_STYLES.length > 1) {
      while (nextIndex === currentMapStyleIndex) {
        nextIndex = Math.floor(Math.random() * MAP_STYLES.length);
      }
    }
    currentMapStyleIndex = nextIndex;
    const style = MAP_STYLES[currentMapStyleIndex];
    map.removeLayer(baseMapLayer);
    baseMapLayer = L.tileLayer(style.url, {
      minZoom: 11,
      maxZoom: 19,
      bounds: SURGUT_BOUNDS,
      noWrap: true,
      attribution: style.attribution
    }).addTo(map);
    button.textContent = "🎲 " + style.name;
  });
  return button;
};
shuffleMapControl.addTo(map);

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function popupContent(place) {
  const initialPhotos = Array.isArray(place.photos) ? place.photos : [];
  const folderAttribute = place.photoFolder ? ' data-folder="' + escapeHtml(place.photoFolder) + '"' : "";
  const fileAttribute = place.mediaFile ? ' data-media-file="' + escapeHtml(place.mediaFile) + '"' : "";
  const photosAttribute = ' data-photos="' + escapeHtml(JSON.stringify(initialPhotos)) + '"';
  const audioPlayer = place.audioFile
    ? '<audio class="place-audio" controls preload="none" src="https://raw.githubusercontent.com/' +
      REPO_OWNER + '/' + REPO_NAME + '/' + REPO_BRANCH + '/' +
      encodeURIComponent(place.audioFile) + '"></audio>'
    : "";
  return '<div class="place-popup"><h3>' + escapeHtml(place.title) +
    '</h3><p>' + escapeHtml(place.description || "") + '</p>' + audioPlayer +
    '<div class="gallery" data-title="' + escapeHtml(place.title) + '"' +
    folderAttribute + fileAttribute + photosAttribute + '><div class="no-photos">Загрузка фотографий…</div></div></div>';
}

async function listFolderMedia(folder, exactBaseName) {
  const url = 'https://api.github.com/repos/' + REPO_OWNER + '/' + REPO_NAME +
    '/contents/' + folder.split("/").map(encodeURIComponent).join("/") +
    '?ref=' + encodeURIComponent(REPO_BRANCH);
  const response = await fetch(url, { headers: { Accept: "application/vnd.github+json" } });
  if (!response.ok) throw new Error("GitHub API вернул " + response.status);
  const files = await response.json();
  if (!Array.isArray(files)) return [];
  return files
    .filter(file => {
      if (file.type !== "file" || !MEDIA_EXTENSIONS.test(file.name)) return false;
      if (!exactBaseName) return true;
      const baseName = file.name.replace(/\.[^.]+$/, "");
      return baseName === exactBaseName || baseName.startsWith(exactBaseName + "_");
    })
    .sort((a, b) => a.name.localeCompare(b.name, "ru", { numeric: true }))
    .map(file => ({ url: file.download_url, type: /\.(mp4|webm)$/i.test(file.name) ? "video" : "image" }))
    .filter(file => file.url);
}

function renderGallery(gallery, media, title) {
  gallery.replaceChildren();
  if (!media.length) {
    gallery.innerHTML = '<div class="no-photos">В папке пока нет поддерживаемых фото (в том числе WebP) или видео MP4/WebM.</div>';
    return;
  }
  let current = 0;
  const frame = document.createElement("div");
  frame.className = "gallery-frame";
  const stage = document.createElement("div");
  stage.className = "gallery-stage";
  const prev = document.createElement("button");
  prev.type = "button"; prev.className = "gallery-arrow gallery-prev";
  prev.textContent = "‹"; prev.setAttribute("aria-label", "Предыдущий файл");
  const next = document.createElement("button");
  next.type = "button"; next.className = "gallery-arrow gallery-next";
  next.textContent = "›"; next.setAttribute("aria-label", "Следующий файл");
  const count = document.createElement("div");
  count.className = "gallery-count";
  const expand = document.createElement("button");
  expand.type = "button";
  expand.className = "gallery-expand";
  expand.textContent = "Открыть на весь экран";
  expand.setAttribute("aria-label", "Открыть на весь экран");
  expand.addEventListener("click", event => {
    event.preventDefault();
    event.stopPropagation();
    openLightbox(media, current, title);
  });
  function show(index) {
    current = (index + media.length) % media.length;
    stage.replaceChildren();
    const item = media[current];
    if (item.type === "video") {
      const video = document.createElement("video");
      video.className = "gallery-current";
      video.src = item.url;
      video.controls = true;
      video.controlsList = "nofullscreen";
      video.playsInline = true;
      video.preload = "metadata";
      video.setAttribute("aria-label", title + " — видео " + (current + 1));
      video.addEventListener("dblclick", event => {
        event.preventDefault();
        openLightbox(media, current, title);
      });
      stage.append(video);
    } else {
      const image = document.createElement("img");
      image.className = "gallery-current";
      image.src = item.url;
      image.alt = title + " — фото " + (current + 1);
      image.loading = "lazy";
      image.addEventListener("click", () => openLightbox(media, current, title));
      stage.append(image);
    }
    count.textContent = (current + 1) + " / " + media.length;
    prev.hidden = media.length < 2;
    next.hidden = media.length < 2;
  }
  prev.addEventListener("click", event => { event.preventDefault(); event.stopPropagation(); show(current - 1); });
  next.addEventListener("click", event => { event.preventDefault(); event.stopPropagation(); show(current + 1); });

  // На телефонах можно перелистывать фото и видео свайпом в обе стороны.
  let touchStartX = null;
  frame.addEventListener("touchstart", event => {
    if (event.touches.length === 1) touchStartX = event.touches[0].clientX;
  }, { passive: true });
  frame.addEventListener("touchend", event => {
    if (touchStartX === null || !event.changedTouches.length) return;
    const deltaX = event.changedTouches[0].clientX - touchStartX;
    touchStartX = null;
    if (Math.abs(deltaX) > 45) show(current + (deltaX < 0 ? 1 : -1));
  }, { passive: true });

  frame.append(stage, prev, next, count, expand);
  gallery.append(frame);
  show(0);
}

const lightboxStyle = document.createElement("style");
lightboxStyle.textContent = `
  .place-popup .gallery { display: block; width: 100%; }
  .gallery-frame { position: relative; width: 100%; overflow: hidden; border-radius: 9px; background: #eef0f2; }
  .gallery-current { display: block; width: 100%; height: 160px; object-fit: contain; background: #111; }\n  img.gallery-current { object-fit: cover; cursor: zoom-in; }
  .gallery-arrow, .lightbox-arrow {
    position: absolute; top: 50%; transform: translateY(-50%); z-index: 2;
    display: flex; align-items: center; justify-content: center;
    width: 38px; height: 46px; padding: 0; appearance: none; border: 0; border-radius: 9px;
    background: rgba(0,0,0,.72); color: white; font: 30px/1 sans-serif; cursor: pointer;
    pointer-events: auto;
  }
  .gallery-prev { left: 6px; } .gallery-next { right: 6px; }
  .gallery-expand { position: absolute; top: 6px; right: 6px; z-index: 3;
    display: flex; align-items: center; justify-content: center;
    min-height: 34px; padding: 7px 10px; border: 0; border-radius: 8px;
    background: rgba(0,0,0,.72); color: white; font: 13px/1.2 sans-serif; cursor: pointer; }
  .gallery-count { position: absolute; bottom: 6px; left: 50%; transform: translateX(-50%);
    padding: 3px 8px; border-radius: 12px; background: #0009; color: white; font: 12px sans-serif; }
  .gallery-arrow[hidden], .lightbox-arrow[hidden] { display: none; }
  .photo-lightbox { position: fixed; inset: 0; z-index: 10000; display: flex;
    align-items: center; justify-content: center; padding: 54px 56px 28px;
    box-sizing: border-box; background: rgba(0,0,0,.95); }
  .photo-lightbox[hidden] { display: none; }
  .lightbox-media { display: flex; align-items: center; justify-content: center;
    width: 100%; height: 100%; min-width: 0; min-height: 0; }
  .photo-lightbox img, .photo-lightbox video { display: block; max-width: 100%; max-height: 100%;
    width: auto; height: auto; object-fit: contain; background: #000; }
  .photo-lightbox video { width: min(90vw, 1600px); max-height: 88vh; }
  .photo-lightbox-close { position: absolute; top: 10px; right: 14px; z-index: 3;
    width: 44px; height: 44px; border: 0; border-radius: 50%; color: #fff;
    background: rgba(255,255,255,.16); font: 32px/1 sans-serif; cursor: pointer; }
  .lightbox-arrow { width: 46px; height: 58px; font-size: 42px; }
  .lightbox-prev { left: 10px; } .lightbox-next { right: 10px; }
  .lightbox-count { position: absolute; bottom: 12px; left: 50%; transform: translateX(-50%);
    color: white; background: #0009; border-radius: 14px; padding: 5px 10px; font: 14px sans-serif; }
  @media (max-width: 480px) {
    .photo-lightbox { padding-left: 44px; padding-right: 44px; }
    .lightbox-arrow { width: 34px; height: 48px; }
  }
`;
document.head.appendChild(lightboxStyle);

const lightbox = document.createElement("div");
lightbox.className = "photo-lightbox";
lightbox.hidden = true;
lightbox.setAttribute("role", "dialog");
lightbox.setAttribute("aria-modal", "true");
lightbox.setAttribute("aria-label", "Просмотр фото и видео");
lightbox.innerHTML = '<button type="button" class="photo-lightbox-close" aria-label="Закрыть просмотр">×</button>' +
  '<button type="button" class="lightbox-arrow lightbox-prev" aria-label="Предыдущий файл">‹</button>' +
  '<div class="lightbox-media"></div><button type="button" class="lightbox-arrow lightbox-next" aria-label="Следующий файл">›</button>' +
  '<div class="lightbox-count"></div>';
document.body.appendChild(lightbox);

const lightboxMedia = lightbox.querySelector(".lightbox-media");
const lightboxCount = lightbox.querySelector(".lightbox-count");
let lightboxPhotos = [];
let lightboxIndex = 0;
let lightboxTitle = "";
function showLightboxPhoto(index) {
  if (!lightboxPhotos.length) return;
  lightboxIndex = (index + lightboxPhotos.length) % lightboxPhotos.length;
  lightboxMedia.replaceChildren();
  const item = lightboxPhotos[lightboxIndex];
  if (item.type === "video") {
    const video = document.createElement("video");
    video.src = item.url;
    video.controls = true;
    video.controlsList = "nofullscreen";
    video.autoplay = true;
    video.playsInline = true;
    video.preload = "metadata";
    lightboxMedia.append(video);
  } else {
    const image = document.createElement("img");
    image.src = item.url;
    image.alt = lightboxTitle + " — фото " + (lightboxIndex + 1);
    lightboxMedia.append(image);
  }
  lightboxCount.textContent = (lightboxIndex + 1) + " / " + lightboxPhotos.length;
  lightbox.querySelector(".lightbox-prev").hidden = lightboxPhotos.length < 2;
  lightbox.querySelector(".lightbox-next").hidden = lightboxPhotos.length < 2;
}
function openLightbox(media, index, title) {
  lightboxPhotos = media;
  lightboxTitle = title;
  showLightboxPhoto(index);
  lightbox.hidden = false;
  lightbox.querySelector(".photo-lightbox-close").focus();

  // Открываем просмотр поверх всей страницы без перехода браузера
  // в системный Fullscreen API: остаются видны стрелки и кнопка закрытия.
}
function closeLightbox() {
  lightbox.hidden = true;
  lightboxMedia.replaceChildren();
  if (document.fullscreenElement && document.exitFullscreen) {
    document.exitFullscreen().catch(() => {});
  }
}
lightbox.querySelector(".photo-lightbox-close").addEventListener("click", closeLightbox);
lightbox.querySelector(".lightbox-prev").addEventListener("click", () => showLightboxPhoto(lightboxIndex - 1));
lightbox.querySelector(".lightbox-next").addEventListener("click", () => showLightboxPhoto(lightboxIndex + 1));
lightbox.addEventListener("click", event => { if (event.target === lightbox) closeLightbox(); });
document.addEventListener("keydown", event => {
  if (lightbox.hidden) return;
  if (event.key === "Escape") closeLightbox();
  if (event.key === "ArrowLeft") showLightboxPhoto(lightboxIndex - 1);
  if (event.key === "ArrowRight") showLightboxPhoto(lightboxIndex + 1);
});

PLACES.forEach(place => {
  if (!Array.isArray(place.coordinates) || place.coordinates.length !== 2 ||
      !Number.isFinite(place.coordinates[0]) || !Number.isFinite(place.coordinates[1])) {
    console.warn("Пропущена метка с неверными координатами:", place);
    return;
  }
  const marker = L.marker(place.coordinates).addTo(map);
  marker.bindPopup(popupContent(place), { maxWidth: 280 });
  marker.on("popupopen", async event => {
    const popupElement = event.popup.getElement();
    const gallery = popupElement && popupElement.querySelector(".place-popup .gallery");
    if (!gallery || gallery.dataset.loaded === "true" || gallery.dataset.loading === "true") return;
    gallery.dataset.loading = "true";
    try {
      let photos = [];
      if (gallery.dataset.folder) {
        photos = await listFolderMedia(gallery.dataset.folder, gallery.dataset.mediaFile);
      } else {
        photos = JSON.parse(gallery.dataset.photos || "[]").map(url => ({ url, type: "image" }));
      }
      gallery.dataset.loaded = "true";
      renderGallery(gallery, photos, gallery.dataset.title || place.title);
    } catch (error) {
      console.error("Не удалось загрузить фотографии:", error);
      gallery.innerHTML = '<div class="no-photos">Не удалось загрузить медиафайлы. Проверьте, что папка существует в репозитории.</div>';
    } finally {
      delete gallery.dataset.loading;
    }
  });
});
