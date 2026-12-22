const byId = id => document.getElementById(id);
const origin = 'https://www.tiktok.com';
const feed = byId('feed');
const album = byId('album');
const card = byId('card');
const surface = byId('surface');
const albumGrid = byId('album-grid');
const albumTiles = [...albumGrid.querySelectorAll('.album-tile')];
const albumFilter = byId('album-filter');
const albumStatus = byId('album-status');
const player = byId('player');
const skipButton = byId('skip');
const remixButton = byId('remix');
let index = 0;
let drag;
let animation;
let selectedTile;

function renderTrend() {
  const videoUrl = origin + '/player/v1/' + videoIds[index] + '?autoplay=1&loop=1&music_info=1&description=1&controls=1&volume_control=1&play_button=0&progress_bar=0&timestamp=0&fullscreen_button=0&closed_caption=0';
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
  if (animation || feed.hidden) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  translateCard(-Math.min(innerWidth, 520), 'transform 190ms ease-in');
  animation = setTimeout(() => {
    animation = null;
    index = (index + 1) % videoIds.length;
    translateCard(0);
    updateSwipeButtons(0);
    renderTrend();
  }, reduced ? 0 : 190);
}

function selectAlbumTile(tile) {
  selectedTile?.setAttribute('aria-pressed', 'false');
  selectedTile = tile;
  selectedTile?.setAttribute('aria-pressed', 'true');
  albumStatus.textContent = selectedTile ? '1 photo selected' : '';
}

function filterAlbum(showCharacters) {
  albumFilter.setAttribute('aria-pressed', String(showCharacters));
  for (const tile of albumTiles) {
    tile.hidden = showCharacters && !tile.hasAttribute('data-character');
  }
  if (selectedTile?.hidden) selectAlbumTile(null);
  albumGrid.scrollTop = 0;
}

function openAlbum() {
  if (feed.hidden || animation) return;
  resetGesture();
  player.removeAttribute('src');
  selectAlbumTile(null);
  filterAlbum(false);
  feed.hidden = true;
  album.hidden = false;
  byId('album-sheet').focus({preventScroll:true});
}

function returnToFeed() {
  album.hidden = true;
  feed.hidden = false;
  renderTrend();
  remixButton.focus({preventScroll:true});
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
    } else openAlbum();
  } else {
    translateCard(0, 'transform 170ms ease-out');
    updateSwipeButtons(0);
  }
});
for (const event of ['pointercancel','lostpointercapture']) {
  surface.addEventListener(event, () => { if (drag) resetGesture(); });
}

skipButton.onclick = nextTrend;
remixButton.onclick = openAlbum;
byId('back').onclick = returnToFeed;
albumFilter.onclick = () => filterAlbum(albumFilter.getAttribute('aria-pressed') !== 'true');
for (const tile of albumTiles) {
  tile.onclick = () => selectAlbumTile(selectedTile === tile ? null : tile);
}
document.addEventListener('keydown', event => {
  if (event.altKey || event.metaKey || event.ctrlKey || event.repeat) return;
  if (!feed.hidden && event.key === 'ArrowLeft') nextTrend();
  if (!feed.hidden && event.key === 'ArrowRight') openAlbum();
  if (!album.hidden && event.key === 'Escape') returnToFeed();
});
renderTrend();
