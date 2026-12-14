// ---------- Config ----------
// One entry per archive year. "slug" is the URL/folder key, "label" is what's shown.
const YEARS = [
  { slug: "05", label: "'05" }, { slug: "06", label: "'06" },
  { slug: "07", label: "'07" }, { slug: "08", label: "'08" },
  { slug: "09", label: "'09" }, { slug: "10", label: "'10" },
  { slug: "11", label: "'11" }, { slug: "12", label: "'12" },
  { slug: "13", label: "'13" }, { slug: "14", label: "'14" },
  { slug: "15", label: "'15" }, { slug: "16", label: "'16" },
  { slug: "17", label: "'17" }, { slug: "18", label: "'18" },
  { slug: "19", label: "'19" }, { slug: "20", label: "'20" },
  { slug: "21", label: "'21" }, { slug: "22", label: "'22" },
  { slug: "23", label: "'23" }, { slug: "24", label: "'24" },
  { slug: "25", label: "'25" }, { slug: "26", label: "'26" },
  // A year whose card isn't ready yet can be marked `comingSoon: true`:
  // its page then shows a "coming soon" note instead of photos.
];

const MAX_PHOTOS_PER_YEAR = 12; // stops trying past this even if all load fine
const PHOTO_EXTENSIONS = ["png", "jpg", "jpeg"]; // tried in this order for each photo number

// Map a year's two-digit slug to a YouTube video ID to embed a video on that
// year's page. Add more entries here as needed, e.g. "05": "dQw4w9WgXcQ".
const VIDEOS = {
  "22": "nhRNWk2Yh4A",
};

// Map a year's slug to an interactive card (a self-contained HTML file) to
// show on that year's page, e.g. a card you can open and flip over.
const CARDS = {
  "18": "images/18/card.html",
  "21": "images/21/card.html",
  "24": "images/24/card.html",
  "25": "images/25/card.html",
  "26": "images/26/card.html",
};

// Map a year's slug to behind-the-scenes clips shown at the bottom of that
// year's page. Each clip is an .mp4 with a poster image (a still from the clip).
// "title" is optional; "label" is read aloud by screen readers, not shown.
const BEHIND_THE_SCENES = {
  "26": {
    note: "No AI on this card, just a lot of editing. Watch each scene come together.",
    clips: [
      { src: "images/26/process/nuns.mp4", poster: "images/26/process/nuns.jpg", label: "Editing the nuns scene" },
      { src: "images/26/process/jail.mp4", poster: "images/26/process/jail.jpg", label: "Editing the jail scene" },
      { src: "images/26/process/truck.mp4", poster: "images/26/process/truck.jpg", label: "Editing the truck scene" },
    ],
  },
};

// ---------- Footer year (every page) ----------
const footerYearEl = document.getElementById("year");
if (footerYearEl) footerYearEl.textContent = new Date().getFullYear();

// ---------- Homepage: recent years strip ----------
const recentWrap = document.getElementById("recent-years");
if (recentWrap) {
  YEARS.slice(-4).reverse().forEach(({ slug, label }) => {
    recentWrap.appendChild(makeYearCard(slug, label));
  });
}

// ---------- Archive page: full year grid ----------
const gridWrap = document.getElementById("year-grid");
if (gridWrap) {
  YEARS.slice().reverse().forEach(({ slug, label }) => {
    gridWrap.appendChild(makeYearCard(slug, label));
  });
}

function makeYearCard(slug, label) {
  const a = document.createElement("a");
  a.className = "year-card";
  a.href = `year.html?y=${slug}`;
  a.textContent = label;
  if (YEARS.find((y) => y.slug === slug)?.comingSoon) {
    a.classList.add("is-coming-soon");
    const tag = document.createElement("span");
    tag.className = "year-card-tag";
    tag.textContent = "Coming soon";
    a.appendChild(tag);
  }
  return a;
}

// ---------- Year page: dynamic photo loading ----------
const photoWall = document.getElementById("photo-wall");
if (photoWall) {
  const params = new URLSearchParams(window.location.search);
  const slug = params.get("y") || YEARS[YEARS.length - 1].slug;
  const index = YEARS.findIndex((y) => y.slug === slug);
  const year = YEARS[index] || YEARS[YEARS.length - 1];

  document.getElementById("year-heading").textContent = `20${year.slug}`;
  document.getElementById("page-title").textContent = `20${year.slug} | Duvall Christmas`;
  photoWall.classList.add(`year-${year.slug}`);

  const videoId = VIDEOS[year.slug];
  if (videoId) {
    const videoWrap = document.getElementById("year-video-wrap");
    const videoFrame = document.getElementById("year-video-frame");
    if (videoWrap && videoFrame) {
      videoFrame.src = `https://www.youtube.com/embed/${videoId}`;
      videoWrap.hidden = false;
    }
  }

  const cardSrc = CARDS[year.slug];
  if (cardSrc) {
    const cardWrap = document.getElementById("year-card-wrap");
    const cardFrame = document.getElementById("year-card-frame");
    if (cardWrap && cardFrame) {
      cardWrap.classList.add(`year-${year.slug}`);
      cardFrame.src = cardSrc;
      cardWrap.hidden = false;
    }
  }

  const bts = BEHIND_THE_SCENES[year.slug];
  const btsWrap = document.getElementById("bts");
  if (bts && btsWrap) {
    const btsTitle = document.getElementById("bts-title");
    if (bts.title) btsTitle.textContent = bts.title;
    else btsTitle.hidden = true;
    document.getElementById("bts-note").textContent = bts.note;
    const grid = document.getElementById("bts-grid");
    bts.clips.forEach(({ src, poster, label }) => {
      const fig = document.createElement("figure");
      fig.className = "bts-clip";
      const video = document.createElement("video");
      video.src = src;
      video.poster = poster;
      video.controls = true;
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.preload = "none";
      if (label) video.setAttribute("aria-label", label);
      fig.append(video);
      grid.appendChild(fig);
    });
    btsWrap.hidden = false;
  }

  const emptyState = document.getElementById("empty-state");
  const emptyPath = document.getElementById("empty-path");
  if (emptyPath) emptyPath.textContent = `images/${year.slug}/`;

  if (year.comingSoon) {
    const comingSoon = document.getElementById("coming-soon");
    if (comingSoon) {
      document.getElementById("coming-soon-year").textContent = `20${year.slug}`;
      comingSoon.hidden = false;
    }
  } else {
    // Years with an interactive card don't need photos, so skip the "no photos" note.
    loadPhotosForYear(year.slug, photoWall, cardSrc ? null : emptyState);
  }

  // Prev / next navigation
  const prevLink = document.getElementById("prev-year");
  const nextLink = document.getElementById("next-year");
  const prevYear = YEARS[index - 1];
  const nextYear = YEARS[index + 1];

  if (prevYear) {
    prevLink.href = `year.html?y=${prevYear.slug}`;
  } else {
    prevLink.style.visibility = "hidden";
  }
  if (nextYear) {
    nextLink.href = `year.html?y=${nextYear.slug}`;
  } else {
    nextLink.style.visibility = "hidden";
  }
}

function loadPhotosForYear(slug, wall, emptyState) {
  // Results are stored by photo number first, then rendered in order once
  // everything has resolved — this avoids photos appearing out of order
  // just because some load faster than others.
  const results = new Array(MAX_PHOTOS_PER_YEAR + 1).fill(null); // index 0 unused
  let checked = 0;

  for (let i = 1; i <= MAX_PHOTOS_PER_YEAR; i++) {
    tryExtensions(slug, i, 0, (src) => {
      results[i] = src;
      checked++;
      maybeRender();
    }, () => {
      results[i] = null;
      checked++;
      maybeRender();
    });
  }

  function maybeRender() {
    if (checked !== MAX_PHOTOS_PER_YEAR) return;

    let found = 0;
    for (let i = 1; i <= MAX_PHOTOS_PER_YEAR; i++) {
      const src = results[i];
      if (!src) continue;
      found++;

      const card = document.createElement("div");
      card.className = "photo-card";
      card.style.setProperty("--tilt", `${(i % 2 === 0 ? 1 : -1) * (0.6 + (i % 3))}deg`);
      const shown = new Image();
      shown.src = src;
      shown.alt = `Duvall family Christmas card, 20${slug}, photo ${i}`;
      shown.addEventListener("click", () => openLightbox(src, shown.alt));
      card.appendChild(shown);
      wall.appendChild(card);
    }

    if (found === 0 && emptyState) {
      emptyState.hidden = false;
    }
  }
}

// Tries each extension in PHOTO_EXTENSIONS in order for a given photo number,
// calling onSuccess(src) on the first one that loads, or onFail() if none do.
function tryExtensions(slug, photoNumber, extIndex, onSuccess, onFail) {
  if (extIndex >= PHOTO_EXTENSIONS.length) {
    onFail();
    return;
  }

  const src = `images/${slug}/${photoNumber}.${PHOTO_EXTENSIONS[extIndex]}`;
  const img = new Image();

  img.onload = () => onSuccess(src);
  img.onerror = () => tryExtensions(slug, photoNumber, extIndex + 1, onSuccess, onFail);

  img.src = src;
}

// ---------- Lightbox (click any photo to zoom) ----------
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightbox-img");
const lightboxClose = document.getElementById("lightbox-close");

function openLightbox(src, alt) {
  if (!lightbox || !lightboxImg) return;
  lightboxImg.src = src;
  lightboxImg.alt = alt || "";
  lightbox.hidden = false;
}

function closeLightbox() {
  if (!lightbox) return;
  lightbox.hidden = true;
  lightboxImg.src = "";
}

if (lightbox) {
  lightboxClose.addEventListener("click", closeLightbox);
  // Click the dark backdrop (not the image itself) to close
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeLightbox();
  });
}
