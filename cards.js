// The card maker: one of her pictures with its verse, a visitor's own words, or a birthday card.
// How the cards look is in card-art.js. The words and photos a visitor adds are never sent or stored.
(() => {
    const { W, H, cards, fonts, stack, snap, decode, wordsOf, plainStyle } = cardArt;
    const $ = (id) => document.getElementById(id);
    const all = (selector, root = document) => [...root.querySelectorAll(selector)];
    const studio = $('studio');
    const canvas = $('canvas');
    const mover = $('mover');
    const photoMover = $('photo-mover');
    const finished = $('finished');
    const status = $('status');
    const fields = { heading: $('heading'), text: $('text'), small: $('small'), signed: $('signed') };

    const colours = [
        ['Black', '#1d1a18'], ['White', '#ffffff'], ['Yellow', '#fbeea0'], ['Terracotta', '#a34e3a'], ['Pink', '#b01e5c'],
        ['Purple', '#6a3f8c'], ['Green', '#3f6329'], ['Teal', '#173b40'],
    ];

    /* ---------- what is on the card ---------- */

    // own: the visitor has written something, so another picture does not bring its own words.
    // photo: the visitor's own photo is on it, and the pick only lends its colours.
    const state = {
        mode: 'verse',
        verse: { pick: 0, own: false, words: wordsOf('verse', cards.verse[0]), style: plainStyle() },
        wish: { pick: 0, own: true, words: { heading: 'For Puja', text: '', small: '', signed: '' }, style: plainStyle() },
        birthday: { pick: 0, own: false, words: wordsOf('birthday', cards.birthday[0]), style: plainStyle() },
    };
    const now = () => state[state.mode];
    // The words of the picked card. A verse's title is about her picture, so it stays off a visitor's own photo.
    // On a birthday card the visitor's name stays when the design changes.
    function freshWords(mode) {
        const { pick, photo, words } = state[mode];
        const fresh = wordsOf(mode, cards[mode][pick]);
        if (mode === 'verse' && photo) fresh.heading = '';
        if (mode === 'birthday') fresh.signed = words.signed;
        return fresh;
    }

    /* ---------- showing it ---------- */

    const screen = canvas.getContext('2d');
    let queued = false;
    // as many dots as the screen can show, so the preview is as sharp as the saved card
    function fitScreen() {
        const width = Math.min(W, Math.round(canvas.clientWidth * (window.devicePixelRatio || 1)));
        if (width && width !== canvas.width) {
            canvas.width = width;
            canvas.height = Math.round(width * H / W);
        }
        screen.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
        screen.imageSmoothingQuality = 'high';
    }
    addEventListener('resize', () => { if (finished.hidden) paint(); });
    function paint() {
        finished.hidden = true;
        if (queued) return;
        queued = true;
        requestAnimationFrame(() => {
            queued = false;
            fitScreen();
            const place = (handle, box, pad) => Object.assign(handle.style, {
                left: `${(box.x - pad) / W * 100}%`,
                top: `${(box.y - pad) / H * 100}%`,
                width: `${(box.w + pad * 2) / W * 100}%`,
                height: `${(box.h + pad * 2) / H * 100}%`,
            });
            place(mover, cardArt.draw(screen, state.mode, now()), 14);
            photoMover.hidden = !now().photo;
            if (now().photo) place(photoMover, snap.frame, 0);
        });
    }

    // Draw at once, then again when the picture and the letters have arrived.
    let latest = 0;
    async function refresh(dealt) {
        const turn = ++latest;
        paint();
        try {
            await cardArt.load(state.mode, now());
        } catch {
            if (turn === latest) status.textContent = 'This picture did not load. Check your connection and pick it again.';
            return false;
        }
        if (turn !== latest) return true;
        paint();
        if (dealt) {
            $('card').classList.remove('dealt');
            void $('card').offsetWidth;
            $('card').classList.add('dealt');
        }
        return true;
    }

    const press = (buttons, isOn) => buttons.forEach((button, i) => button.setAttribute('aria-pressed', isOn(button, i)));
    function showChoices() {
        const { mode } = state;
        const { pick, own: ownWords, words, style, photo } = now();
        studio.dataset.mode = mode;
        if (mode === 'birthday') drawDesigns();
        press(all('.tabs button'), (tab) => tab.dataset.mode === mode);
        press(all('.tools button'), (tool) => tool.dataset.panel === studio.dataset.panel);
        all('.picks').forEach((picks) => {
            const side = state[picks.dataset.for];
            press(all('.pick:not(.pick-own)', picks), (_, i) => !side.photo && i === side.pick);
            press(all('.pick-own', picks), () => !!side.photo);
        });
        $('photo-tools').hidden = !photo;
        if (photo) showGrounds(pick);
        $('zoom').value = snap.zoom * 100;
        Object.entries(fields).forEach(([name, field]) => { if (field.value !== words[name]) field.value = words[name]; });
        $('own').hidden = mode === 'wish';
        $('own').textContent = ownWords ? 'Put the verse back' : 'Write my own';
        $('signed-label').textContent = mode === 'verse' ? 'Poet, or your name' : 'Your name';
        press(all('#fonts button'), (_, i) => i === style.font);
        press(all('[data-align]'), (button) => button.dataset.align === cardArt.alignOf(mode, now()));
        press(all('#colours button'), (button) => button.dataset.colour === style.colour);
        $('custom').parentElement.classList.toggle('on', !!style.colour && !colours.some(([, colour]) => colour === style.colour));
        $('size').value = style.size;
    }
    function change(dealt) {
        status.textContent = '';
        showChoices();
        refresh(dealt);
    }

    /* ---------- the choices ---------- */

    function pickCard(mode, index) {
        const side = state[mode];
        state.mode = mode;
        side.pick = index;
        side.photo = false;
        // a new picture brings its verse, unless the visitor has written something
        if (!side.own) side.words = freshWords(mode);
        side.style.dx = side.style.dy = 0;
        change(true);
    }
    function showPanel(panel) {
        studio.dataset.panel = panel;
        showChoices();
    }
    function button(parent, label, onClick, inside = '') {
        const made = document.createElement('button');
        made.type = 'button';
        made.innerHTML = inside;
        if (label) made.setAttribute('aria-label', label);
        made.addEventListener('click', onClick);
        parent.append(made);
        return made;
    }

    all('.picks').forEach((picks) => {
        const mine = button(picks, '', () => (snap.image && !now().photo ? usePhoto() : $('photo-file').click()), '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h3.5l1.5-2h6l1.5 2H20v12H4zM12 10v6M9 13h6" /></svg><span>Add your photo</span>');
        mine.className = 'pick pick-own';
        cards[picks.dataset.for].forEach((card, i) => {
            const inside = card.draw ? '<canvas width="200" height="280"></canvas>' : `<img src="image/card/thumb-${card.key}.webp" width="168" height="168" alt="">`;
            const pick = button(picks, card.title, () => pickCard(picks.dataset.for, i), inside);
            pick.className = 'pick';
            pick.title = card.title;
            if (card.ground) pick.style.background = card.ground;
        });
    });

    // The birthday designs show her age, so their small pictures are drawn here, one after another, when the tab is first opened.
    let drawing = null;
    function drawDesigns() {
        drawing ??= all('[data-for="birthday"] canvas').reduce((before, small, pick) => before.then(async () => {
            const card = { pick, words: wordsOf('birthday', cards.birthday[pick]), style: plainStyle() };
            await cardArt.load('birthday', card);
            const ctx = small.getContext('2d');
            ctx.imageSmoothingQuality = 'high';
            ctx.setTransform(small.width / W, 0, 0, small.height / H, 0, 0);
            cardArt.draw(ctx, 'birthday', card);
        }).catch(() => {}), Promise.resolve());
    }

    /* ---------- the visitor's own photo ---------- */

    function usePhoto() {
        now().photo = true;
        if (!now().own) now().words = freshWords(state.mode);
        now().style.dx = now().style.dy = 0;
        change(true);
    }
    // Opens the file the right way up, no larger than a card needs.
    async function openPhoto(file) {
        let source;
        try {
            source = await createImageBitmap(file, { imageOrientation: 'from-image' });
        } catch {
            source = await decode(await new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = () => resolve(reader.result);
                reader.onerror = reject;
                reader.readAsDataURL(file);
            }));
        }
        const share = Math.min(1, 2200 / Math.max(source.width, source.height));
        const copy = document.createElement('canvas');
        copy.width = Math.max(1, Math.round(source.width * share));
        copy.height = Math.max(1, Math.round(source.height * share));
        const ctx = copy.getContext('2d');
        ctx.imageSmoothingQuality = 'high';
        // see-through pictures get a plain backing
        ctx.fillStyle = '#fffdf8';
        ctx.fillRect(0, 0, copy.width, copy.height);
        ctx.drawImage(source, 0, 0, copy.width, copy.height);
        source.close?.();
        return copy;
    }
    $('photo-file').addEventListener('change', async (event) => {
        const [file] = event.target.files;
        event.target.value = '';
        if (!file) return;
        status.textContent = 'Opening your photo…';
        try {
            // a little above the middle, where faces usually are
            Object.assign(snap, { image: await openPhoto(file), zoom: 1, x: .5, y: .42 });
        } catch {
            status.textContent = 'This file did not open as a photo. Try a JPG or PNG.';
            return;
        }
        const small = document.createElement('canvas');
        const side = Math.min(snap.image.width, snap.image.height);
        small.width = 240;
        small.height = 120;
        small.getContext('2d').drawImage(snap.image, (snap.image.width - side) / 2, Math.max(0, snap.image.height * .42 - side / 4), side, side / 2, 0, 0, 240, 120);
        all('.pick-own').forEach((mine) => {
            mine.classList.add('filled');
            mine.setAttribute('aria-label', 'Your photo');
            mine.style.backgroundImage = `url(${small.toDataURL('image/jpeg', .85)})`;
        });
        usePhoto();
    });
    $('photo-change').addEventListener('click', () => $('photo-file').click());
    $('zoom').addEventListener('input', (event) => { snap.zoom = Number(event.target.value) / 100; paint(); });

    // With an own photo, the cards lend their colours.
    function showGrounds(pick) {
        const seen = new Set();
        $('grounds').replaceChildren();
        const colourOf = (card) => card.ground ?? card.block;
        cards[state.mode].forEach((card, i) => {
            if (seen.has(colourOf(card))) return;
            seen.add(colourOf(card));
            const made = button($('grounds'), `Colour ${seen.size}`, () => {
                now().pick = i;
                change();
                all('button', $('grounds')).find((other) => other.getAttribute('aria-pressed') === 'true')?.focus();
            });
            made.style.setProperty('--c', colourOf(card));
            made.setAttribute('aria-pressed', colourOf(card) === colourOf(cards[state.mode][pick]));
        });
    }
    all('.tabs button').forEach((tab) => tab.addEventListener('click', () => {
        state.mode = tab.dataset.mode;
        studio.dataset.panel = 'words';
        change(true);
    }));
    all('.tools button').forEach((tool) => tool.addEventListener('click', () => showPanel(tool.dataset.panel)));

    // Someone's own words must not carry the poet's name, or the translation of the old verse.
    function dropCredit() {
        const { mode } = state;
        const { words } = now();
        const credited = cards[mode].filter((card) => {
            const its = wordsOf(mode, card);
            return its.small === words.small && (mode === 'birthday' || its.signed === words.signed);
        });
        const quoted = (card) => card.verse.split('\n').some((line) => words.text.includes(line));
        if (!credited.length || credited.some(quoted)) return;
        words.small = '';
        if (mode === 'verse') words.signed = '';
        showChoices();
    }
    let typing;
    Object.entries(fields).forEach(([name, field]) => field.addEventListener('input', () => {
        now().words[name] = field.value.replace(/\r/g, '').replace(/\n{3,}/g, '\n\n').replace(/^\s+$/, '');
        // on a birthday card, signing it is not the same as writing it
        if (state.mode !== 'birthday' || name !== 'signed') now().own = true;
        if (name === 'text' && state.mode !== 'wish') dropCredit();
        $('own').textContent = now().own ? 'Put the verse back' : 'Write my own';
        status.textContent = '';
        paint();
        clearTimeout(typing);
        typing = setTimeout(refresh, 250);
    }));
    $('own').addEventListener('click', () => {
        const side = now();
        side.own = !side.own;
        side.words = freshWords(state.mode);
        // a birthday card keeps its greeting, and the name
        if (side.own) Object.assign(side.words, { text: '', small: '' }, state.mode === 'verse' ? { heading: '', signed: '' } : {});
        change();
        if (side.own) fields.text.focus();
    });

    fonts.forEach((font, i) => {
        const made = button($('fonts'), '', () => { now().style.font = i; change(); }, `<b>${font.english ? 'For you' : 'আলো Aa'}</b><small>${font.name}</small>`);
        Object.assign(made.firstChild.style, { fontFamily: stack(font), fontWeight: font.weight });
        if (font.english) made.firstChild.style.fontSize = '2.1rem';
        if (font.english) made.firstChild.style.lineHeight = '.93';
    });
    $('size').addEventListener('input', (event) => { now().style.size = Number(event.target.value); paint(); });
    all('[data-align]').forEach((made) => made.addEventListener('click', () => { now().style.align = made.dataset.align; change(); }));
    const auto = button($('colours'), '', () => { now().style.colour = ''; change(); }, 'Card colour');
    auto.className = 'auto';
    auto.dataset.colour = '';
    colours.forEach(([name, colour]) => {
        const made = button($('colours'), name, () => { now().style.colour = colour; change(); });
        made.dataset.colour = colour;
        made.style.setProperty('--c', colour);
    });
    $('colours').insertAdjacentHTML('beforeend', '<label title="Any colour"><input type="color" id="custom" value="#c22a3a" aria-label="Any colour"></label>');
    $('custom').addEventListener('input', (event) => { now().style.colour = event.target.value; change(); });
    $('reset').addEventListener('click', () => { now().style = plainStyle(); change(); });

    /* ---------- moving the words on the card ---------- */

    function writeWords() {
        showPanel('words');
        fields.text.focus();
    }
    // Lets a handle be dragged, or moved with the arrow keys. begin() returns what to do with each distance.
    function draggable(handle, begin, tap) {
        let drag = null;
        let justMoved = false;
        handle.addEventListener('pointerdown', (event) => {
            if (event.button || !event.isPrimary) return;
            drag = { x: event.clientX, y: event.clientY, move: begin(), scale: W / canvas.clientWidth, moved: false };
            handle.setPointerCapture(event.pointerId);
        });
        handle.addEventListener('pointermove', (event) => {
            if (!drag) return;
            const x = event.clientX - drag.x;
            const y = event.clientY - drag.y;
            if (!drag.moved && Math.hypot(x, y) < 5) return;
            drag.moved = true;
            handle.classList.add('moving');
            drag.move(x * drag.scale, y * drag.scale);
            paint();
        });
        const drop = () => {
            justMoved = !!drag?.moved;
            drag = null;
            handle.classList.remove('moving');
        };
        handle.addEventListener('pointerup', drop);
        handle.addEventListener('pointercancel', drop);
        // a tap, or Enter, has its own meaning; the click that ends a drag does not
        handle.addEventListener('click', () => {
            if (!justMoved) tap?.();
            justMoved = false;
        });
        handle.addEventListener('keydown', (event) => {
            const step = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[event.key];
            if (!step) return;
            event.preventDefault();
            begin()(...step);
            paint();
        });
    }
    draggable(mover, () => {
        const { style } = now();
        const { dx, dy } = style;
        return (x, y) => {
            style.dx = dx + x;
            style.dy = dy + y;
        };
    }, writeWords);
    draggable(photoMover, () => {
        const { x: fromX, y: fromY, frame, image } = snap;
        return (x, y) => {
            snap.x = fromX - x / frame.scale / image.width;
            snap.y = fromY - y / frame.scale / image.height;
        };
    }, () => showPanel('picture'));

    /* ---------- saving ---------- */

    async function makeFile() {
        if (!now().words.text.trim()) {
            status.textContent = 'Write something on the card first.';
            writeWords();
            return null;
        }
        clearTimeout(typing);
        if (!await refresh()) return null;
        const sheet = document.createElement('canvas');
        sheet.width = W;
        sheet.height = H;
        cardArt.draw(sheet.getContext('2d'), state.mode, now());
        // toBlob() waits for the browser to be idle, sometimes for seconds; this answers at once
        const data = atob(sheet.toDataURL('image/jpeg', .93).split(',')[1]);
        const bytes = Uint8Array.from(data, (letter) => letter.charCodeAt(0));
        const name = state.mode === 'wish' ? 'wish-for-puja.jpg' : state.mode === 'birthday' ? 'birthday-card-for-puja.jpg' : now().photo ? 'my-card.jpg' : `promita-${cards.verse[now().pick].title.toLowerCase().replace(/\s+/g, '-')}.jpg`;
        return new File([bytes], name, { type: 'image/jpeg' });
    }
    let savedUrl = '';
    $('save').addEventListener('click', async () => {
        const file = await makeFile();
        if (!file) return;
        URL.revokeObjectURL(savedUrl);
        savedUrl = URL.createObjectURL(file);
        const link = document.createElement('a');
        link.href = savedUrl;
        link.download = file.name;
        document.body.append(link);
        link.click();
        link.remove();
        // Browsers inside apps such as Messenger may block downloads, so the
        // finished card is also shown as a picture that can be pressed and saved.
        if (matchMedia('(pointer: coarse)').matches) {
            finished.src = savedUrl;
            await finished.decode().catch(() => {});
            finished.hidden = false;
            status.textContent = 'Saved. If you cannot find it, press and hold the card to save it.';
        } else status.textContent = state.mode === 'verse' ? 'Saved.' : 'Saved. Now send it to Puja.';
    });
    $('send').hidden = !navigator.canShare?.({ files: [new File([''], 'card.jpg', { type: 'image/jpeg' })] });
    $('send').addEventListener('click', async () => {
        const file = await makeFile();
        // closing the share sheet is not an error
        if (file) navigator.share({ files: [file] }).catch(() => {});
    });

    /* ---------- start with the card that was clicked: cards.html?card=eyes, ?card=devi or ?card=stamp; ?card=birthday opens that tab ---------- */

    const wanted = new URLSearchParams(location.search).get('card');
    const mode = Object.hasOwn(cards, wanted ?? '') ? wanted : Object.keys(cards).find((name) => cards[name].some((card) => card.key === wanted)) ?? 'verse';
    pickCard(mode, Math.max(0, cards[mode].findIndex((card) => card.key === wanted)));
})();