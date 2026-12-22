const byId = id => document.getElementById(id);
const origin = 'https://www.tiktok.com';
const card = byId('card');
const surface = byId('surface');
const player = byId('player');
const skipButton = byId('skip');
const remixButton = byId('remix');
const handoff = byId('tiktok-handoff');
const appLink = byId('tiktok-app-link');
let index = 0;
let drag;
let animation;

function renderTrend() {
  const videoUrl = origin + '/player/v1/' + videos[index].id + '?autoplay=1&loop=1&music_info=1&description=1&controls=1&volume_control=1&play_button=0&progress_bar=0&timestamp=0&fullscreen_button=0&closed_caption=0';
  if (player.src !== videoUrl) player.src = videoUrl;
}

function swipeThreshold() {
  return Math.min(86, card.offsetWidth * .25);
}

function translateCard(x, transition = '') {
  card.style.transition = transition;
  card.style.transform = x ? 'translateX(' + x + 'px) rotate(' + x * .085 + 'deg)' : '';
}

function updateSwipeButtons(x) {
  const progress = Math.min(1, Math.abs(x) / swipeThreshold());
  skipButton.style.setProperty('--swipe-progress', x < 0 ? progress : 0);
  remixButton.style.setProperty('--swipe-progress', x > 0 ? progress : 0);
}

function resetGesture() {
  if (drag && surface.hasPointerCapture(drag.id)) surface.releasePointerCapture(drag.id);
  drag = null;
  clearTimeout(animation);
  animation = null;
  translateCard(0);
  updateSwipeButtons(0);
}

function nextTrend() {
  if (animation) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  translateCard(-Math.min(innerWidth, 520), 'transform 190ms ease-in');
  animation = setTimeout(() => {
    animation = null;
    index = (index + 1) % videos.length;
    translateCard(0);
    updateSwipeButtons(0);
    renderTrend();
  }, reduced ? 0 : 190);
}

function openInTikTok() {
  if (animation || handoff.open) return;
  resetGesture();
  const {id, creator} = videos[index];
  const path = creator ? '/@' + creator + '/video/' + id : '/share/video/' + id;
  const postUrl = origin + path;
  const userAgent = navigator.userAgent;
  const isAppleMobile = /iPhone|iPad|iPod/i.test(userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (isAppleMobile) {
    appLink.href = postUrl;
    handoff.showModal();
    return;
  }

  const isAndroidChrome = /Android/i.test(userAgent) &&
    /Chrome\//.test(userAgent) && !/\bwv\b/.test(userAgent);
  if (isAndroidChrome) {
    const fallback = encodeURIComponent(postUrl);
    const intent = 'intent://www.tiktok.com' + path +
      '#Intent;scheme=https;package=com.zhiliaoapp.musically;S.browser_fallback_url=' + fallback + ';end';
    window.location.assign(intent);
    return;
  }

  window.location.assign(postUrl);
}

surface.addEventListener('pointerdown', event => {
  if (animation || drag || !event.isPrimary || event.button !== 0) return;
  drag = {id:event.pointerId, x:event.clientX, y:event.clientY};
  surface.setPointerCapture(event.pointerId);
});
surface.addEventListener('pointermove', event => {
  if (drag?.id !== event.pointerId) return;
  const x = event.clientX - drag.x;
  const horizontal = Math.abs(x) > Math.abs(event.clientY - drag.y) ? x : 0;
  translateCard(horizontal);
  updateSwipeButtons(horizontal);
});
surface.addEventListener('pointerup', event => {
  if (drag?.id !== event.pointerId) return;
  const x = event.clientX - drag.x;
  const y = event.clientY - drag.y;
  drag = null;
  if (Math.abs(x) >= swipeThreshold() && Math.abs(x) > Math.abs(y)) {
    if (x < 0) {
      updateSwipeButtons(x);
      nextTrend();
    } else openInTikTok();
  } else {
    translateCard(0, 'transform 170ms ease-out');
    updateSwipeButtons(0);
  }
});
for (const event of ['pointercancel','lostpointercapture']) {
  surface.addEventListener(event, () => { if (drag) resetGesture(); });
}

skipButton.onclick = nextTrend;
remixButton.onclick = openInTikTok;
document.addEventListener('keydown', event => {
  if (handoff.open || event.altKey || event.metaKey || event.ctrlKey || event.repeat) return;
  if (event.key === 'ArrowLeft') nextTrend();
  if (event.key === 'ArrowRight') openInTikTok();
});
renderTrend();
