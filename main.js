const english = {
  pageTitle: "Fu Jiayin | Video Editing Portfolio",
  skip: "Skip to content",
  brandName: "Fu Jiayin",
  navHome: "Home",
  navWork: "Showreel",
  navServices: "Skills",
  navAbout: "Experience",
  navContact: "Contact",
  menu: "Navigation menu",
  enterSite: "Enter site",
  foldIntro: "I edit video and create motion graphics in Shanghai.",
  foldWork: "Four years in science, interviews and e-commerce ads.",
  heroPrimary: "Play reel",
  heroSecondary: "Contact",
  clips: "Reel highlights",
  playButton: "Play showreel",
  videoTitle: "Editing Showreel",
  videoSourceButton: "View HD original on Baidu Netdisk",
  servicesKicker: "Editing skills",
  introText: "I’m an editor based in Shanghai. On News Classroom, I combined graphics, captions and field footage to explain complex ideas. For brand campaigns, I use stop motion and cut to the beat to showcase products.",
  statOneLabel: "Experience",
  statOneValue: "4 years",
  statTwoLabel: "Clips / month",
  statTwoValue: "≈ 200",
  statThreeLabel: "On time",
  serviceOneTitle: "Story editing",
  serviceOneText: "I shape interviews and science programs into coherent stories and cut key moments into short videos for social platforms.",
  serviceTwoTitle: "Post-production",
  serviceTwoText: "I create titles, charts and motion graphics for broadcast, and handle product showcases, color grading and compositing for ads.",
  serviceThreeTitle: "Editing tools",
  serviceThreeText: "I use Premiere Pro, After Effects and DaVinci Resolve to manage the edit from organizing footage to final delivery.",
  aboutKicker: "Work history",
  datesOne: "Dec 2025 to present",
  timelineOneTitle: "Xinyi (Shanghai) Culture Communication Co., Ltd.",
  jobOne: "Video Producer",
  timelineOneText: "I edit and add effects to around 200 short videos a month across three brands and contribute to scriptwriting.",
  datesTwo: "Aug 2022 to Jan 2025",
  timelineTwoTitle: "Shanghai Yugui Culture Technology Co., Ltd.",
  jobTwo: "Video Editor",
  timelineTwoText: "I edited episodes 76 to 150 of News Classroom from start to finish, averaging two 20-minute programs a week and meeting every delivery deadline.",
  contactKicker: "Get in touch",
  contactTitle: "I’m interested in video editing and post-production roles in Shanghai.",
  footerText: "© 2026 Fu Jiayin",
  footerBack: "Back to top"
};

const header = document.querySelector(".site-header");
const nav = header.querySelector("nav");
const menu = header.querySelector(".menu-toggle");
const languageToggle = header.querySelector("[data-language-toggle]");
const hero = document.querySelector(".hero");
const foldLoop = document.querySelector("#fold-loop");
const studio = document.querySelector("#studio-loop");
const motionToggle = header.querySelector(".studio-toggle");
const indexStrip = document.querySelector(".reel-index");
const video = document.querySelector("[data-video-src]");
const cover = document.querySelector("[data-video-play]");
const statusLine = document.querySelector(".video-status");
const shots = [...document.querySelectorAll(".shot")];
const position = document.querySelector("#position");
const slate = document.querySelector(".slate");
const takeTitle = slate.querySelector(".take-title");
const takeNo = slate.querySelector(".take-no");
const monitor = slate.querySelector(".monitor");
const previewSheet = monitor.querySelector(".frames");
const wavePlay = document.querySelector(".wave-play");
const filmstrip = document.querySelector(".filmstrip");
const scrub = document.querySelector(".scrub-range");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const smallScreen = window.matchMedia("(max-width: 800px)");
const fps = 30;
const reelFrames = +scrub.max + 1;
let isEnglish = false;
let failed = false;
let activeLoop = null;
let motionEnabled = !reduceMotion.matches && !navigator.connection?.saveData;

// The HTML is the Chinese source of truth, including the no-script version.
const labels = [...document.querySelectorAll("[data-i18n]")].map(node => ({
  node, zh: node.textContent, en: english[node.dataset.i18n]
}));
const titles = shots.map(shot => shot.textContent.trim());
let selectedIndex = 0;

previewSheet.addEventListener("error", () => { previewSheet.hidden = true; });
previewSheet.addEventListener("load", () => { previewSheet.hidden = false; });

function timecode(frame) {
  const seconds = Math.floor(frame / fps);
  return [Math.floor(seconds / 60), seconds % 60, frame % fps]
    .map(value => String(value).padStart(2, "0")).join(":");
}

function showStatus() {
  const message = isEnglish
    ? "The video couldn’t load. Try again or open the HD original on Baidu Netdisk."
    : "视频加载失败，请重试或通过下方百度网盘查看原片。";
  statusLine.textContent = failed ? message : "";
  if (failed) cover.setAttribute("aria-label", isEnglish ? "Retry playback" : "重新播放");
  else cover.removeAttribute("aria-label");
}

function applyLanguage() {
  document.documentElement.lang = isEnglish ? "en" : "zh-CN";
  updateMotionButton();
  labels.forEach(({ node, zh, en }) => {
    node.textContent = isEnglish ? en || zh : zh;
  });
  nav.setAttribute("aria-label", isEnglish ? "Main navigation" : "主导航");
  document.querySelector(".intro-grid img").alt = isEnglish ? "Fu Jiayin by the sea" : "傅嘉寅在海边";
  languageToggle.querySelector("span").textContent = isEnglish ? "中" : "EN";
  languageToggle.setAttribute("aria-label", isEnglish ? "切换到中文" : "Switch to English");
  wavePlay.title = isEnglish ? "Play full reel" : "播放完整作品集";
  wavePlay.setAttribute("aria-label", wavePlay.title);
  scrub.setAttribute("aria-label", isEnglish ? "Showreel start time" : "作品播放起点");
  shots.forEach((shot, i) => {
    const name = isEnglish ? shot.dataset.en : titles[i];
    const time = timecode(+shot.dataset.frame).slice(0, 5);
    shot.querySelector(".sr-only").textContent = name;
    shot.setAttribute("aria-label", isEnglish ? `Play ${name} at ${time}` : `从 ${time} 播放${name}`);
  });
  selectShot(selectedIndex);
  showStatus();
}

try {
  isEnglish = localStorage.getItem("portfolio-language") === "en";
} catch {
  // Storage can be unavailable in private browsing or local file previews.
}
applyLanguage();

languageToggle.addEventListener("click", () => {
  isEnglish = !isEnglish;
  applyLanguage();
  try {
    localStorage.setItem("portfolio-language", isEnglish ? "en" : "zh");
  } catch {
    // Keep the selected language for this page even when persistence is blocked.
  }
});

function setMenu(open) {
  header.classList.toggle("menu-open", open);
  menu.setAttribute("aria-expanded", String(open));
  if (open) nav.querySelector("a[aria-current]").focus();
}

menu.addEventListener("click", () => setMenu(!header.classList.contains("menu-open")));
document.addEventListener("click", event => {
  if (!header.contains(event.target) || event.target.closest("a")) setMenu(false);
});
document.addEventListener("focusin", event => {
  if (!header.contains(event.target)) setMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && header.classList.contains("menu-open")) {
    setMenu(false);
    menu.focus();
  }
});
smallScreen.addEventListener("change", () => setMenu(false));

function selectShot(index) {
  const shot = shots[index];
  shots[selectedIndex].removeAttribute("aria-current");
  selectedIndex = index;
  shot.setAttribute("aria-current", "true");
  takeTitle.textContent = isEnglish ? shot.dataset.en : titles[index];
  takeNo.textContent = `${String(index + 1).padStart(2, "0")} / ${shots.length}`;
  slate.title = shot.getAttribute("aria-label");
  slate.setAttribute("aria-label", slate.title);

  // Keep the matching thumbnail behind the motion preview while its sheet loads.
  monitor.style.setProperty("--frame", shot.style.getPropertyValue("--frame"));
  monitor.dataset.frame = shot.dataset.frame;
  const src = `assets/images/previews/${shot.dataset.frame}.webp`;
  if (previewSheet.getAttribute("src") !== src) {
    previewSheet.hidden = true;
    previewSheet.loading = "eager";
    previewSheet.src = src;
  }
  markTime(+shot.dataset.frame);
}

function markTime(frame) {
  indexStrip.style.setProperty("--played", Math.min(1, frame / reelFrames));
  position.textContent = timecode(frame);
  scrub.value = frame;
  scrub.setAttribute("aria-valuetext", position.textContent);
}

function playbackFailed() {
  failed = true;
  video.controls = false;
  cover.hidden = false;
  showStatus();
}

let playRequest = 0;
async function startReel(frame = 0) {
  const request = ++playRequest;
  const retry = failed;
  failed = false;
  showStatus();
  if (!video.src || retry) video.src = video.dataset.videoSrc;
  cover.hidden = true;
  video.controls = true;
  video.focus({ preventScroll: true });
  try {
    video.currentTime = frame / fps;
    await video.play();
  } catch (error) {
    if (request === playRequest && error.name !== "AbortError") playbackFailed();
  }
}

function openReel(frame) {
  endPreview();
  // Land on the player before a short cut has time to finish.
  if (location.hash !== "#work") history.pushState(null, "", "#work");
  document.querySelector("#work").scrollIntoView({ behavior: "instant" });
  startReel(frame);
}

slate.addEventListener("click", () => openReel(+shots[selectedIndex].dataset.frame));
document.querySelectorAll("[data-start]").forEach(button => {
  button.addEventListener("click", () => openReel(0));
});
cover.addEventListener("click", () => startReel());
video.addEventListener("contextmenu", event => event.preventDefault());
video.addEventListener("error", playbackFailed);
video.addEventListener("timeupdate", () => {
  if (!slate.classList.contains("is-preview") && !indexStrip.classList.contains("is-scrubbing")) {
    markTime(Math.round(video.currentTime * fps));
  }
});
video.addEventListener("ended", () => {
  cover.hidden = false;
  video.controls = false;
});

// The opening film and the studio share a pause preference, not a playback clock.
function updateMotionButton() {
  motionToggle.hidden = !activeLoop || Boolean(activeLoop.error);
  if (!activeLoop) return;
  const playing = !activeLoop.paused;
  const label = isEnglish
    ? (playing ? "Pause background animation" : "Play background animation")
    : (playing ? "暂停背景动画" : "播放背景动画");
  motionToggle.classList.toggle("is-playing", playing);
  motionToggle.setAttribute("aria-controls", activeLoop.id);
  motionToggle.setAttribute("aria-label", label);
  motionToggle.title = label;
}

function syncMotion() {
  const media = activeLoop;
  if (!media || !motionEnabled || document.hidden || media.error) {
    media?.pause();
  } else if (media.paused) {
    media.play().catch(() => {
      // Autoplay may be blocked; keep the poster and the manual play action.
      if (media === activeLoop) updateMotionButton();
    });
  }
  updateMotionButton();
}

for (const media of [foldLoop, studio]) {
  media.addEventListener("playing", () => media.classList.add("has-frame"));
  media.addEventListener("play", updateMotionButton);
  media.addEventListener("pause", updateMotionButton);
  media.addEventListener("error", () => {
    media.classList.remove("has-frame");
    updateMotionButton();
  });
}
motionToggle.addEventListener("click", () => {
  if (!activeLoop) return;
  motionEnabled = activeLoop.paused;
  syncMotion();
});
document.addEventListener("visibilitychange", syncMotion);
reduceMotion.addEventListener("change", () => {
  motionEnabled = !reduceMotion.matches && !navigator.connection?.saveData;
  syncMotion();
});

function previewShot(index) {
  if (index === selectedIndex && slate.classList.contains("is-preview")) return;
  indexStrip.classList.remove("is-scrubbing");
  selectShot(index);
  slate.classList.add("is-preview");
}

function endPreview() {
  slate.classList.remove("is-preview");
  indexStrip.classList.remove("is-scrubbing");
  markTime(+shots[selectedIndex].dataset.frame);
}

shots.forEach((shot, index) => {
  shot.style.setProperty("--order", index);
  shot.addEventListener("pointerenter", event => {
    if (event.pointerType !== "touch") previewShot(index);
  });
  shot.addEventListener("focus", () => previewShot(index));
  shot.addEventListener("click", event => {
    if (!swiped || event.detail === 0) openReel(+shot.dataset.frame);
  });
});
filmstrip.addEventListener("pointerleave", event => {
  if (event.pointerType !== "touch") endPreview();
});
filmstrip.addEventListener("focusout", event => {
  if (!filmstrip.contains(event.relatedTarget)) endPreview();
});
filmstrip.addEventListener("keydown", event => {
  if (event.key === "Escape") endPreview();
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  event.preventDefault();
  const index = shots.indexOf(event.target);
  shots[index + (event.key === "ArrowLeft" ? -1 : 1)]?.focus();
});

// A tap starts playback. A horizontal swipe previews shots without hijacking vertical scroll.
let touch;
let swiped = false;
filmstrip.addEventListener("pointerdown", event => {
  swiped = false;
  if (!event.isPrimary || event.pointerType !== "touch") return;
  const index = shots.indexOf(event.target.closest(".shot"));
  if (index < 0) return;
  touch = { x: event.clientX, y: event.clientY, id: event.pointerId };
  previewShot(index);
});
filmstrip.addEventListener("pointermove", event => {
  if (touch?.id !== event.pointerId) return;
  if (!swiped && Math.abs(event.clientX - touch.x) < 9) return;
  swiped = true;
  const shot = document.elementFromPoint(event.clientX, touch.y)?.closest(".shot");
  if (shot) previewShot(shots.indexOf(shot));
});
filmstrip.addEventListener("pointerup", event => {
  if (touch?.id !== event.pointerId) return;
  touch = null;
});
filmstrip.addEventListener("pointercancel", () => {
  touch = null;
  endPreview();
});
document.addEventListener("pointerdown", event => {
  if (slate.classList.contains("is-preview") && !filmstrip.contains(event.target)) endPreview();
});
window.addEventListener("blur", endPreview);
window.addEventListener("resize", endPreview);
reduceMotion.addEventListener("change", endPreview);

// The waveform covers the full reel, including gaps between the ten featured cuts.
function scrubTo(frame) {
  slate.classList.remove("is-preview");
  indexStrip.classList.add("is-scrubbing");
  markTime(frame);
}

function frameUnderPointer(event) {
  const rect = scrub.getBoundingClientRect();
  const ratio = (event.clientX - rect.left) / rect.width;
  return Math.min(reelFrames - 1, Math.max(0, Math.round(ratio * reelFrames)));
}

scrub.addEventListener("pointermove", event => {
  if (event.pointerType === "mouse") scrubTo(frameUnderPointer(event));
});
scrub.addEventListener("input", () => scrubTo(scrub.valueAsNumber));
scrub.addEventListener("click", event => {
  openReel(event.detail ? frameUnderPointer(event) : scrub.valueAsNumber);
});
scrub.addEventListener("keydown", event => {
  if (event.key === "Escape") endPreview();
  if (event.key !== "Enter" && event.key !== " ") return;
  event.preventDefault();
  openReel(scrub.valueAsNumber);
});
scrub.addEventListener("blur", endPreview);
scrub.addEventListener("pointerleave", () => {
  if (!scrub.matches(":focus-visible")) endPreview();
});

const links = [...nav.querySelectorAll("a")];
const sections = links.map(link => document.querySelector(link.hash));
let current = 0;
let ticking = false;

function smoothStep(value) {
  const t = Math.min(1, Math.max(0, value));
  return t * t * (3 - 2 * t);
}

function updateScroll() {
  ticking = false;
  const { top, height, bottom } = hero.getBoundingClientRect();
  const headerHeight = header.offsetHeight;
  const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  const marker = window.scrollY + headerHeight + window.innerHeight * 0.22;
  let next = 0;
  sections.forEach((section, i) => {
    if (atEnd || section.offsetTop <= marker) next = i;
  });
  // Several anchors can share the final scroll position on tall screens.
  if (atEnd) {
    const target = links.findIndex(link => link.hash === location.hash);
    if (target > 0 && sections[target].offsetTop >= window.scrollY + header.offsetHeight - 2) next = target;
  }
  if (next !== current) {
    links[current].removeAttribute("aria-current");
    links[next].setAttribute("aria-current", "location");
    current = next;
  }
  header.classList.toggle("on-cover", top > headerHeight);
  header.classList.toggle("is-scrolled", window.scrollY > 18 && (top > 1 || top < -18));

  const nextLoop = top > window.innerHeight / 2 ? foldLoop : bottom > headerHeight + 1 ? studio : null;
  if (activeLoop !== nextLoop) {
    activeLoop?.pause();
    activeLoop = nextLoop;
    syncMotion();
  }

  const veil = reduceMotion.matches ? 0 : smoothStep(top / (window.innerHeight * 0.4));
  const eased = reduceMotion.matches ? 0 : smoothStep(-top / height);
  hero.style.setProperty("--studio-veil", veil.toFixed(3));
  hero.style.setProperty("--hero-image-opacity", (1 - eased * 0.85).toFixed(3));
}

function scheduleScroll() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(updateScroll);
}

window.addEventListener("scroll", scheduleScroll, { passive: true });
window.addEventListener("resize", scheduleScroll);
window.addEventListener("hashchange", scheduleScroll);
reduceMotion.addEventListener("change", scheduleScroll);
languageToggle.addEventListener("click", scheduleScroll);
updateScroll();

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.1 });
  document.querySelectorAll(".video-card, .intro-grid, .service-grid article, .timeline article, .contact")
    .forEach(section => observer.observe(section));
}
