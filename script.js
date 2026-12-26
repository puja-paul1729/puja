// Picture viewer: shows a tile's cutout full size on the tile's own colour.
const viewer = document.getElementById('viewer');
const viewerImage = viewer.querySelector('img');
const viewerText = viewer.querySelector('p');
const tiles = [...document.querySelectorAll('.tile')];
let current = 0;

function show(index) {
    current = (index + tiles.length) % tiles.length;
    const tile = tiles[current];
    const image = tile.querySelector('img');
    const caption = tile.querySelector('span');
    const colours = getComputedStyle(tile);
    viewerImage.src = image.src;
    viewerImage.alt = image.alt;
    viewerText.textContent = caption.textContent;
    viewerText.lang = caption.lang || 'en';
    viewer.style.backgroundColor = colours.backgroundColor;
    viewer.style.color = colours.color;
}

tiles.forEach((tile, index) => {
    tile.addEventListener('click', () => {
        show(index);
        viewer.showModal();
    });
});

viewer.querySelectorAll('button').forEach((button) => {
    const step = Number(button.dataset.go);
    button.addEventListener('click', () => (step ? show(current + step) : viewer.close()));
});

viewer.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight') show(current + 1);
    if (event.key === 'ArrowLeft') show(current - 1);
});

// Swipe between pictures. Ignored while zoomed in or using two fingers.
let startX = null;
viewer.addEventListener('touchstart', (event) => {
    const zoomed = window.visualViewport && window.visualViewport.scale > 1.05;
    startX = event.touches.length === 1 && !zoomed ? event.touches[0].clientX : null;
}, { passive: true });
viewer.addEventListener('touchend', (event) => {
    if (startX === null) return;
    const moved = event.changedTouches[0].clientX - startX;
    if (Math.abs(moved) > 50) show(current + (moved < 0 ? 1 : -1));
    startX = null;
});

// Background music. It tries to start by itself. Many browsers block sound until
// the visitor touches the page, so then it starts on the first tap, click or key.
const song = document.getElementById('song');
const musicButtons = [...document.querySelectorAll('[data-music]')];
const firstTouch = ['click', 'touchend', 'keydown'];
song.volume = 0.7;
let resumeSong = false;

// Someone who muted the music should not hear it again on the next visit.
function readMuted() {
    try { return localStorage.getItem('music') === 'off'; } catch { return false; }
}
function saveMuted(muted) {
    try { localStorage.setItem('music', muted ? 'off' : 'on'); } catch { /* private mode */ }
}

function showMusicState() {
    musicButtons.forEach((button) => {
        const label = button.querySelector('span');
        button.classList.toggle('playing', !song.paused);
        label.textContent = song.paused ? label.dataset.play : label.dataset.mute;
    });
}

function startSong() {
    if (document.hidden) resumeSong = true;
    else song.play().catch(showMusicState);
}

function startOnTouch(event) {
    // the music buttons look after themselves
    if (event.target instanceof Element && event.target.closest('[data-music]')) return;
    startSong();
}

function stopWaiting() {
    firstTouch.forEach((type) => document.removeEventListener(type, startOnTouch));
}

musicButtons.forEach((button) => {
    const label = button.querySelector('span');
    label.dataset.play = label.textContent;
    label.dataset.mute = label.textContent.replace('Play', 'Mute');
    button.addEventListener('click', () => {
        const mute = !song.paused;
        stopWaiting();
        saveMuted(mute);
        if (mute) song.pause();
        else startSong();
    });
});
song.addEventListener('play', showMusicState);
song.addEventListener('pause', showMusicState);
song.addEventListener('playing', stopWaiting);

if (!readMuted()) {
    firstTouch.forEach((type) => document.addEventListener(type, startOnTouch));
    startSong();
}

// Go quiet when the visitor leaves the tab, and carry on when they return.
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        resumeSong = !song.paused;
        song.pause();
    } else if (resumeSong) {
        resumeSong = false;
        startSong();
    }
});

// Page links stay hidden while the cover is on screen.
const nav = document.getElementById('nav');
if ('IntersectionObserver' in window) {
    nav.classList.add('away');
    new IntersectionObserver(([cover]) => {
        nav.classList.toggle('away', cover.isIntersecting);
    }, { rootMargin: '-60px 0px 0px' }).observe(document.getElementById('top'));
}

// Fade the notes in when a scene scrolls into view.
const scenes = document.querySelectorAll('.stage, .trait');
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.remove('waiting');
            observer.unobserve(entry.target);
        });
    }, { threshold: 0.25 });
    scenes.forEach((scene) => {
        scene.classList.add('waiting');
        observer.observe(scene);
    });
}

// The door swings open when its top edge has come well into view.
// Its slow movements rest whenever it is off screen.
const door = document.querySelector('.door');
if ('IntersectionObserver' in window) {
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        door.classList.add('waiting');
        const opener = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            door.classList.remove('waiting');
            opener.disconnect();
        }, { rootMargin: '0px 0px -45% 0px' });
        opener.observe(door);
    }
    new IntersectionObserver(([entry]) => {
        door.classList.toggle('resting', !entry.isIntersecting);
    }).observe(door);
}
