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

// Number the phrases and flowers so the stylesheet can bring them in one after another.
document.querySelectorAll('.verse, .poem-bn').forEach((verse) => {
    const phrases = verse.querySelectorAll('span');
    phrases.forEach((phrase, i) => phrase.style.setProperty('--i', i));
    verse.parentElement.style.setProperty('--count', phrases.length);
});
document.querySelectorAll('.garden svg').forEach((flower, i) => flower.style.setProperty('--i', i));

const canObserve = 'IntersectionObserver' in window;
const lessMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Each scene plays once, when it scrolls into view.
function playOnView(selector, options) {
    if (!canObserve || lessMotion) return;
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.remove('waiting');
            observer.unobserve(entry.target);
        });
    }, options);
    document.querySelectorAll(selector).forEach((scene) => {
        scene.classList.add('waiting');
        observer.observe(scene);
    });
}
playOnView('.stage, .trait, .about-title, .garden, .poem blockquote, .light-words, .fan, .birthday, .last-words', { threshold: 0.25 });
// The door swings open when its top edge has come well into view.
playOnView('.door', { rootMargin: '0px 0px -45% 0px' });

// Looping movements rest whenever their section is off screen.
if (canObserve) {
    const rester = new IntersectionObserver((entries) => {
        entries.forEach((entry) => entry.target.classList.toggle('resting', !entry.isIntersecting));
    });
    document.querySelectorAll('.door, .step, .about').forEach((section) => rester.observe(section));
}

// Her portrait in dots of light is a page inside this one. It is told where the mouse is,
// so her eyes follow it over the words beside her too.
const portrait = document.getElementById('portrait');
document.getElementById('light').addEventListener('pointermove', (event) => {
    const corner = portrait.getBoundingClientRect();
    portrait.contentWindow.postMessage({ look: [event.clientX - corner.left, event.clientY - corner.top] }, '*');
});

// Her birthday: the garland along the top, and how old she is today. The sums are in years.js.
const garland = document.getElementById('garland');
function hangGarland() {
    const { width } = garland.getBoundingClientRect();
    if (!width) return;
    const swags = width > 900 ? 3 : 2;
    const sag = width / swags * .2;
    const pins = Array.from({ length: swags + 1 }, (_, i) => ({ x: (i / swags) * width, y: 6, sag }));
    pins[swags].x = width - sag * .5;
    birthday.garland(garland, pins, width > 900 ? 84 : 46);
}
new ResizeObserver(hangGarland).observe(garland);

function showBirthday() {
    const now = birthday.now();
    const { days, years, at } = birthday.next(now);
    // a number stays on the same line as its word
    const age = birthday.list(birthday.parts(birthday.age(now))).replace(/(\d) /g, '$1\u00a0');
    document.getElementById('age').textContent = days ? `Puja is ${age} old.` : `Puja is ${years} today.`;
    document.getElementById('age-next').textContent = days ? `${birthday.plural(days, 'day')} until ${birthday.name(at, { weekday: 'long' })}, ${birthday.date(at)}.` : '';
    if (days) return;
    // on the day itself, the cover leads to her birthday page
    const link = document.querySelector('.cover-link');
    link.textContent = 'Her birthday is today';
    link.href = 'birthday.html';
    link.target = '_blank';
}
showBirthday();

// Phones swipe through the verses and the pictures; a line under each strip shows how far along you are.
document.querySelectorAll('[data-strip]').forEach((strip) => {
    const total = strip.children.length;
    const bar = document.createElement('div');
    bar.className = 'strip-bar';
    // both buttons on the left, clear of the floating music button
    bar.innerHTML = `<button type="button" aria-label="Previous"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" /></svg></button>
        <button type="button" aria-label="Next"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" /></svg></button>
        <span class="strip-count"></span><span class="strip-line"><i></i></span>`;
    strip.after(bar);
    const [back, next] = bar.querySelectorAll('button');
    const line = bar.querySelector('i');
    const count = bar.querySelector('.strip-count');
    const step = () => strip.children[1].offsetLeft - strip.children[0].offsetLeft;
    let now = 0;

    function show() {
        const room = strip.scrollWidth - strip.clientWidth;
        if (room <= 0) return;
        now = Math.min(total - 1, Math.round(strip.scrollLeft / step()));
        line.style.transform = `scaleX(${(1 + (total - 1) * strip.scrollLeft / room) / total})`;
        count.textContent = `${now + 1} / ${total}`;
        back.disabled = now === 0;
        next.disabled = now === total - 1;
    }
    const go = (to) => strip.scrollTo({ left: to * step(), behavior: lessMotion ? 'auto' : 'smooth' });
    back.addEventListener('click', () => go(now - 1));
    next.addEventListener('click', () => go(now + 1));
    strip.addEventListener('scroll', show, { passive: true });
    addEventListener('resize', show);
    show();
});
