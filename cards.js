// The card page: one of her pictures with its verse, or a visitor's own words.
// Everything is drawn in the browser. The words and photos a visitor adds are never sent or stored.
(() => {
    const W = 1080;
    const H = 1512;
    const SIDE = 80;
    const $ = (id) => document.getElementById(id);
    const all = (selector, root = document) => [...root.querySelectorAll(selector)];
    const studio = $('studio');
    const canvas = $('canvas');
    const mover = $('mover');
    const photoMover = $('photo-mover');
    const finished = $('finished');
    const status = $('status');
    const fields = { heading: $('heading'), text: $('text'), small: $('small'), signed: $('signed') };

    // The same verses as on the main page (index.html). A verse changed there should be changed here too.
    const verses = [
        { key: 'eyes', title: 'Her eyes', accent: '#a34e3a', block: '#dba793', poet: 'রবীন্দ্রনাথ ঠাকুর',
            verse: 'চোখের আলোয় দেখেছিলেম\nচোখের বাহিরে।\nঅন্তরে আজ দেখব, যখন আলোক নাহি রে॥',
            meaning: 'By the light of my eyes I saw only what lay outside. Today I will look within, now that the light has gone.' },
        { key: 'hair', title: 'Her hair', accent: '#6b6346', block: '#bdb891', poet: 'জীবনানন্দ দাশ, বনলতা সেন',
            verse: 'চুল তার কবেকার অন্ধকার বিদিশার নিশা,\nমুখ তার শ্রাবস্তীর কারুকার্য;',
            meaning: 'Hair like some long-lost night in Vidisha, a face like the carvings of Sravasti.' },
        { key: 'smile', title: 'Her smile', accent: '#6a3f8c', block: '#c7b1d8', poet: 'রবীন্দ্রনাথ ঠাকুর',
            verse: 'চাঁদের হাসির বাঁধ ভেঙেছে,\nউছলে পড়ে আলো।\nও রজনীগন্ধা, তোমার গন্ধসুধা ঢালো॥',
            meaning: 'The moon’s smile has burst its banks and the light is spilling over. O tuberose, pour out your scent.' },
        { key: 'saree', title: 'Her colours', accent: '#b01e5c', block: '#ebaec6', poet: 'রবীন্দ্রনাথ ঠাকুর',
            verse: 'রাঙিয়ে দিয়ে যাও যাও যাও গো\nএবার যাবার আগে—\nতোমার আপন রাগে, তোমার গোপন রাগে,\nতোমার তরুণ হাসির অরুণ রাগে…',
            meaning: 'Leave some colour on me before you go: your own, your secret one, the dawn-red of your laughter.' },
        { key: 'light', title: 'The lights', pictures: ['light', 'light-two'], accent: '#8a6414', block: '#ecc96f', poet: 'রবীন্দ্রনাথ ঠাকুর',
            verse: 'আলো আমার, আলো ওগো,\nআলো ভুবন-ভরা,\nআলো নয়ন-ধোওয়া আমার,\nআলো হৃদয়-হরা।',
            meaning: 'Light, my light, light that fills the world, light that washes the eyes, light that steals the heart.' },
        { key: 'trees', title: 'Under the trees', accent: '#4a6b34', block: '#b4c99a', poet: 'জীবনানন্দ দাশ, রূপসী বাংলা',
            verse: 'বাংলার মুখ আমি দেখিয়াছি,\nতাই আমি পৃথিবীর রূপ\nখুঁজিতে যাই না আর…',
            meaning: 'I have seen the face of Bengal, and so I no longer go looking for the beauty of the world.' },
        { key: 'away', title: 'Far away', accent: '#6a3f8c', block: '#c7b1d8', poet: 'রবীন্দ্রনাথ ঠাকুর',
            verse: 'দাঁড়িয়ে আছ তুমি আমার গানের ও পারে—\nআমার সুরগুলি পায় চরণ,\nআমি পাই নে তোমারে।',
            meaning: 'You stand on the far side of my song. My tunes can reach your feet, but I cannot reach you.' },
        { key: 'festival', title: 'The festival', accent: '#a34e3a', block: '#dba793', poet: 'রবীন্দ্রনাথ ঠাকুর',
            verse: 'আনন্দধারা বহিছে ভুবনে,\nদিনরজনী কত অমৃতরস\nউথলি যায় অনন্ত গগনে॥',
            meaning: 'A stream of joy runs through the world. Day and night its sweetness spills across an endless sky.' },
        { key: 'gate', title: 'At the gate', accent: '#6b6346', block: '#bdb891', poet: 'রবীন্দ্রনাথ ঠাকুর',
            verse: 'আমার এই পথ-চাওয়াতেই আনন্দ।\nখেলে যায় রৌদ্র ছায়া, বর্ষা আসে বসন্ত॥',
            meaning: 'My joy is only in watching the road, while sun and shade play past, and the rains come, and the spring.' },
        { key: 'wall', title: 'The yellow wall', accent: '#8a6414', block: '#ecc96f', poet: 'রবীন্দ্রনাথ ঠাকুর',
            verse: 'আহা, আজি এ বসন্তে এত ফুল ফুটে,\nএত বাঁশি বাজে, এত পাখি গায়…',
            meaning: 'Ah, this spring, so many flowers open, so many flutes play, so many birds sing.' },
        { key: 'calm', title: 'The quiet', accent: '#a34e3a', block: '#dba793', poet: 'রবীন্দ্রনাথ ঠাকুর',
            verse: 'তুমি রবে নীরবে হৃদয়ে মম\nনিবিড় নিভৃত পূর্ণিমানিশীথিনী-সম॥',
            meaning: 'You will stay in my heart, in silence, like a deep and hidden full-moon night.' },
    ];

    // Coloured cards for wishes. "right" keeps a saree that the photo cut off against the card's edge.
    const wishes = [
        { key: 'devi', title: 'Red saree', ground: '#8c2015', ink: '#fbeea0' },
        { key: 'sun', title: 'In the sun', ground: '#f2c230', ink: '#2b2200' },
        { key: 'come', title: 'Come on in', ground: '#dc8fb8', ink: '#33101f' },
        { key: 'sky', title: 'Argentina shirt', ground: '#8fc4e8', ink: '#0d2536' },
        { key: 'evening', title: 'Evening', ground: '#1d454a', ink: '#f5efe6' },
        { key: 'pink', title: 'Pink saree', ground: '#b9c7e6', ink: '#17213a', right: true },
        { key: 'ear', title: 'White and red saree', ground: '#b9c8a4', ink: '#22301b' },
        { key: 'dress', title: 'Pink dress', ground: '#6a3f5f', ink: '#fbe9ee' },
    ];
    const cards = { verse: verses, wish: wishes };

    // Where her face is in each photo, as a share of its width and height.
    const faces = {
        eyes: [.6, .35], hair: [.53, .3], smile: [.55, .4], saree: [.5, .35], light: [.5, .56], 'light-two': [.55, .24],
        trees: [.52, .38], away: [.45, .33], festival: [.48, .3], gate: [.47, .4], wall: [.48, .3], calm: [.5, .5],
    };

    // line: line height. scale: evens out how large each font looks at the same size.
    const fonts = [
        { name: 'Festive', family: 'Galada', weight: 400, line: 1.36, scale: 1 },
        { name: 'Book', family: '"Tiro Bangla"', weight: 400, line: 1.5, scale: .9 },
        { name: 'Playful', family: 'Atma', weight: 500, line: 1.42, scale: 1 },
        { name: 'Brush', family: 'Alkatra', weight: 500, line: 1.4, scale: .95 },
        { name: 'Plain', family: '"Hind Siliguri"', weight: 500, line: 1.5, scale: .88 },
        { name: 'Signature, English', family: '"Mrs Saint Delafield"', weight: 400, line: .9, scale: 1.75, english: true },
    ];
    const colours = [
        ['Black', '#1d1a18'], ['White', '#ffffff'], ['Yellow', '#fbeea0'], ['Terracotta', '#a34e3a'], ['Pink', '#b01e5c'],
        ['Purple', '#6a3f8c'], ['Green', '#3f6329'], ['Teal', '#173b40'],
    ];
    const SERIF = '"Cormorant Garamond", "Tiro Bangla", "Noto Serif Bengali", serif';
    const SCRIPT = '"Mrs Saint Delafield", cursive';
    const isBangla = (text) => /[\u0980-\u09FF]/.test(text);

    /* ---------- what is on the card ---------- */

    const plainStyle = () => ({ font: 0, size: 100, colour: '', align: 'left', dx: 0, dy: 0 });
    const wordsOf = (card) => ({ heading: card.title, text: card.verse, small: card.meaning, signed: card.poet });
    const state = {
        mode: 'verse',
        verse: { pick: 0, own: false, words: wordsOf(verses[0]), style: plainStyle() },
        wish: { pick: 0, own: true, words: { heading: 'For Puja', text: '', small: '', signed: '' }, style: plainStyle() },
    };
    // The visitor's own photo, shared by both kinds of card. x and y: the point of it in the middle of the frame.
    // A card that uses it sets "photo", and keeps its pick for the colours.
    const snap = { image: null, zoom: 1, x: .5, y: .5 };
    const now = () => state[state.mode];
    const cardNow = () => cards[state.mode][now().pick];
    // the verse of the picked card; its title is about her picture, so it stays off a visitor's own photo
    const verseWords = ({ pick, photo }) => ({ ...wordsOf(verses[pick]), ...(photo ? { heading: '' } : {}) });

    /* ---------- pictures and fonts ---------- */

    // The pictures come wrapped in small scripts, because a page opened straight from
    // a folder may not save a canvas that has ordinary image files drawn on it.
    const loading = {};
    const images = {};
    const arrived = {};
    window.cardPicture = (key, data) => arrived[key](data);
    function picture(key) {
        loading[key] ??= new Promise((resolve, reject) => {
            const script = document.createElement('script');
            arrived[key] = (data) => decode(data).then((image) => { images[key] = image; resolve(); }, reject);
            script.onerror = () => {
                delete loading[key];
                reject(new Error(`Picture ${key} did not load`));
            };
            script.src = `image/card/${key}.js`;
            document.head.append(script);
        });
        return loading[key];
    }
    async function decode(src) {
        const image = new Image();
        image.src = src;
        await image.decode();
        return image;
    }
    // The gold pattern is drawn from the symbol on the page.
    function alpona() {
        loading.halo ??= decode(`data:image/svg+xml,${encodeURIComponent(
            `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200" viewBox="0 0 400 400" fill="none" stroke="#e3b45c" stroke-width="1.3"><style>.dot{fill:#e3b45c;stroke:none}</style>${$('halo').innerHTML}</svg>`,
        )}`).then((image) => { images.halo = image; });
        return loading.halo;
    }
    const picturesOf = (card) => card.pictures ?? [card.key];
    const loadPictures = (card) => Promise.all([...picturesOf(card).map(picture), ...(card.key === 'devi' ? [alpona()] : [])]);
    const fontFor = (style, text) => {
        const font = fonts[style.font];
        return font.english && isBangla(text) ? fonts[0] : font;
    };
    const stack = (font) => `${font.family}, Galada, "Tiro Bangla", "Noto Serif Bengali", cursive`;
    function loadFonts({ words, style }) {
        const text = `${Object.values(words).join(' ')} from পূজা তোমার কবিতা Your verse`;
        const font = fontFor(style, words.text);
        return Promise.allSettled([`${font.weight} 60px ${stack(font)}`, `italic 400 60px ${SERIF}`, `italic 500 60px ${SERIF}`, `500 60px ${SERIF}`, '400 60px "Tiro Bangla"', '400 60px Galada', `400 60px ${SCRIPT}`]
            .map((name) => document.fonts.load(name, text)));
    }

    /* ---------- laying out the words ---------- */

    const letters = (word) => ('Segmenter' in Intl
        ? [...new Intl.Segmenter().segment(word)].map((part) => part.segment)
        : [...word]);

    function wrap(ctx, text, width) {
        const lines = [];
        text.split('\n').forEach((paragraph) => {
            let line = '';
            paragraph.trim().split(/\s+/).forEach((word) => {
                const longer = line ? `${line} ${word}` : word;
                if (ctx.measureText(longer).width <= width) {
                    line = longer;
                    return;
                }
                if (line) lines.push(line);
                line = '';
                // one word wider than the card: break it between letters
                letters(word).forEach((letter) => {
                    if (line && ctx.measureText(line + letter).width > width) {
                        lines.push(line);
                        line = '';
                    }
                    line += letter;
                });
            });
            lines.push(line);
        });
        return lines;
    }

    // One line, made smaller until it fits.
    function oneLine(ctx, text, font, size, width) {
        let fitted = size;
        ctx.font = font(fitted);
        while (ctx.measureText(text).width > width && fitted > 20) ctx.font = font(fitted -= 2);
        return fitted;
    }

    // Returns the lines to draw, each with its font, colour and distance from the top of the block.
    function layOut(ctx, words, style, look, room) {
        const width = W - SIDE * 2;
        const rows = [];
        let y = 0;
        const add = (text, font, colour, baseline, height, alpha = 1) => {
            rows.push({ text, font, colour, y: y + baseline, alpha });
            y += height;
        };

        const under = [];
        if (words.small) {
            const font = `italic 500 38px ${SERIF}`;
            ctx.font = font;
            wrap(ctx, words.small, width).forEach((line, i) => under.push([line, font, look.soft, i ? 36 : 50, i ? 48 : 62]));
        }
        if (words.signed) {
            const font = look.wish ? (size) => `italic 500 ${size}px ${SERIF}` : (size) => `400 ${size}px "Tiro Bangla", "Noto Serif Bengali", serif`;
            const text = look.wish ? `from ${words.signed}` : words.signed;
            const size = oneLine(ctx, text, font, look.wish ? 46 : 30, width - 200);
            under.push([text, font(size), look.wish ? look.main : look.soft, look.wish ? 58 : 54, look.wish ? 70 : 60]);
        }
        if (words.heading) {
            const script = look.wish && !isBangla(words.heading);
            const font = script ? (size) => `400 ${size}px ${SCRIPT}` : (size) => (isBangla(words.heading) ? `400 ${size * .82}px Galada` : `italic 400 ${size}px ${SERIF}`);
            const size = oneLine(ctx, words.heading, font, script ? 170 : 92, width);
            const share = size / (script ? 170 : 92);
            add(words.heading, font(size), look.title, (script ? 122 : 78) * share, (script ? 222 : 108) * share);
        }

        // the message takes the size asked for, or the largest that still fits
        const text = words.text || 'তোমার কবিতা এখানে\nYour verse goes here';
        const face = fontFor(style, text);
        const left = room - y - under.reduce((sum, row) => sum + row[4], 0);
        let size = Math.round(look.size * face.scale * style.size / 100);
        let lines;
        for (; ; size -= 2) {
            ctx.font = `${face.weight} ${size}px ${stack(face)}`;
            lines = wrap(ctx, text, width);
            if (lines.length * size * face.line <= left || size <= 24) break;
        }
        const most = Math.max(1, Math.floor(left / (size * face.line)));
        if (lines.length > most) {
            lines.length = most;
            lines[most - 1] += '…';
        }
        lines.forEach((line) => add(line, ctx.font, look.main, size * face.line * .7, size * face.line, words.text ? 1 : .55));
        under.forEach((row) => add(...row));

        rows.forEach((row) => {
            ctx.font = row.font;
            row.width = ctx.measureText(row.text).width;
        });
        return { rows, height: y, width: Math.max(...rows.map((row) => row.width)) };
    }

    // Draws the words where they belong, or where they were dragged to, and returns the box they fill.
    function drawWords(ctx, block, style, top, colour) {
        const { align } = style;
        const boxLeft = { left: SIDE, center: (W - block.width) / 2, right: W - SIDE - block.width }[align];
        const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
        style.dx = clamp(style.dx, 24 - boxLeft, Math.max(24 - boxLeft, W - 24 - block.width - boxLeft));
        style.dy = clamp(style.dy, 24 - top, Math.max(24 - top, H - 24 - block.height - top));
        const x = { left: SIDE, center: W / 2, right: W - SIDE }[align] + style.dx;
        ctx.textAlign = align;
        block.rows.forEach((row) => {
            ctx.font = row.font;
            ctx.fillStyle = colour || row.colour;
            ctx.globalAlpha = row.alpha;
            ctx.fillText(row.text, x, top + style.dy + row.y);
        });
        ctx.globalAlpha = 1;
        ctx.textAlign = 'left';
        return { x: boxLeft + style.dx, y: top + style.dy, w: block.width, h: block.height };
    }

    /* ---------- the two kinds of card ---------- */

    // Fill a box with a photo, keeping her face in it.
    function cover(ctx, image, [faceX, faceY], x, y, w, h) {
        const scale = Math.max(w / image.width, h / image.height);
        const sw = w / scale;
        const sh = h / scale;
        const sx = Math.min(Math.max(faceX * image.width - sw / 2, 0), image.width - sw);
        const sy = Math.min(Math.max(faceY * image.height - sh * .42, 0), image.height - sh);
        ctx.drawImage(image, sx, sy, sw, sh, x, y, w, h);
    }

    // The visitor's photo fills its frame; zoom and position never leave a gap.
    function drawOwn(ctx, x, y, w, h) {
        const { image } = snap;
        const scale = Math.max(w / image.width, h / image.height) * snap.zoom;
        const sw = w / scale;
        const sh = h / scale;
        const inside = (at, half) => Math.min(1 - half, Math.max(half, at));
        snap.x = inside(snap.x, sw / image.width / 2);
        snap.y = inside(snap.y, sh / image.height / 2);
        ctx.drawImage(image, snap.x * image.width - sw / 2, snap.y * image.height - sh / 2, sw, sh, x, y, w, h);
        snap.frame = { x, y, w, h, scale };
    }

    function drawVerse(ctx, card, { words, style, photo }) {
        const EDGE = 26;
        const look = { title: '#2a2520', main: card.accent, soft: '#57492f', size: 58 };
        const block = layOut(ctx, words, style, look, H - SIDE * 2 - EDGE - 20 - 420);
        ctx.fillStyle = '#f5efe6';
        ctx.fillRect(0, 0, W, H);

        // the photo takes the room the words leave
        const keys = photo ? ['own'] : picturesOf(card);
        const gap = 16;
        const each = (W - SIDE * 2 - EDGE - gap * (keys.length - 1)) / keys.length;
        const h = H - SIDE * 2 - EDGE - 20 - Math.max(block.height, 60);
        ctx.fillStyle = card.block;
        keys.forEach((key, i) => ctx.fillRect(SIDE + i * (each + gap) + EDGE, SIDE + EDGE, each, h));
        if (photo) drawOwn(ctx, SIDE, SIDE, each, h);
        else keys.forEach((key, i) => { if (images[key]) cover(ctx, images[key], faces[key], SIDE + i * (each + gap), SIDE, each, h); });

        // her name only goes under her own pictures
        if (!photo) {
            ctx.fillStyle = '#a34e3a';
            ctx.font = '400 50px Galada, "Tiro Bangla", "Noto Serif Bengali", serif';
            ctx.textAlign = style.align === 'right' ? 'left' : 'right';
            ctx.fillText('পূজা', style.align === 'right' ? SIDE : W - SIDE, H - SIDE + 4);
            ctx.textAlign = 'left';
        }
        return drawWords(ctx, block, style, H - SIDE + 10 - block.height, style.colour);
    }

    function drawWish(ctx, card, { words, style, photo }) {
        const top = 40;
        const look = { wish: true, title: card.ink, main: card.ink, soft: card.ink, size: 74 };
        const block = layOut(ctx, words, style, look, Math.min(800, 600 * Math.max(1, style.size / 115)));
        ctx.fillStyle = card.ground;
        ctx.fillRect(0, 0, W, H);

        // she fills the rest of the card, or the visitor's photo lies there as a print
        const image = images[card.key];
        if (photo) {
            const EDGE = 20;
            const y = top + block.height + 50;
            const w = W - SIDE * 2;
            const h = H - y - 74;
            ctx.save();
            ctx.translate(W / 2, y + h / 2);
            ctx.rotate(-.022);
            ctx.translate(-W / 2, -y - h / 2);
            ctx.shadowColor = '#0006';
            ctx.shadowBlur = 34 * ctx.canvas.width / W;
            ctx.shadowOffsetY = 14 * ctx.canvas.width / W;
            ctx.fillStyle = '#fffdf8';
            ctx.fillRect(SIDE, y, w, h);
            ctx.shadowColor = '#0000';
            drawOwn(ctx, SIDE + EDGE, y + EDGE, w - EDGE * 2, h - EDGE * 2);
            ctx.restore();
        } else if (image) {
            const evening = card.key === 'evening';
            const foot = evening ? 64 : 0;
            const h = Math.min(H - top - block.height - 50 - foot, 1060, (W * .97 * image.height) / image.width);
            const w = (h * image.width) / image.height;
            const x = card.right ? W - w : (W - w) / 2;
            const y = H - h - foot;
            const circle = (cx, cy, r, fill) => {
                ctx.fillStyle = fill;
                ctx.beginPath();
                ctx.arc(cx, cy, r, 0, Math.PI * 2);
                ctx.fill();
            };
            if (card.key === 'devi') {
                const glow = ctx.createRadialGradient(W / 2, H * .62, 60, W / 2, H * .62, 1000);
                glow.addColorStop(0, '#9c2a1c');
                glow.addColorStop(.5, '#5a1610');
                glow.addColorStop(1, '#1f0a09');
                ctx.fillStyle = glow;
                ctx.fillRect(0, 0, W, H);
                if (images.halo) {
                    ctx.globalAlpha = .6;
                    ctx.drawImage(images.halo, W / 2 - h * .49, y - h * .07, h * .98, h * .98);
                    ctx.globalAlpha = 1;
                }
            }
            if (evening) {
                // the moon and the round table from the end of the main page
                circle(x + w * .53, y + w * .36, w * .4, '#f1dfb4');
                circle(x + w * .8378, y + w * 4.2053, w * 3.3035, '#8d5c46');
                circle(x + w * .8378, y + w * 4.2053, w * 3.2985, '#5f3a2d');
            }
            ctx.drawImage(image, x, y, w, h);
        }
        return drawWords(ctx, block, style, top, style.colour);
    }

    const drawCard = (ctx) => (state.mode === 'verse' ? drawVerse : drawWish)(ctx, cardNow(), now());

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
            place(mover, drawCard(screen), 14);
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
            await Promise.all([now().photo ? null : loadPictures(cardNow()), loadFonts(now())]);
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
        $('signed-label').textContent = mode === 'wish' ? 'Your name' : 'Poet, or your name';
        press(all('#fonts button'), (_, i) => i === style.font);
        press(all('[data-align]'), (button) => button.dataset.align === style.align);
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
        if (mode === 'verse' && !side.own) side.words = verseWords(side);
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
            const pick = button(picks, card.title, () => pickCard(picks.dataset.for, i), `<img src="image/card/thumb-${card.key}.webp" width="168" height="168" alt="">`);
            pick.className = 'pick';
            pick.title = card.title;
            if (card.ground) pick.style.background = card.ground;
        });
    });

    /* ---------- the visitor's own photo ---------- */

    function usePhoto() {
        now().photo = true;
        if (!now().own) now().words = verseWords(now());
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
        const { words } = state.verse;
        const original = wordsOf(cards.verse.find((card) => card.poet === words.signed && card.meaning === words.small) ?? {});
        if (!original.text || original.text.split('\n').some((line) => words.text.includes(line))) return;
        words.small = words.signed = '';
        showChoices();
    }
    let typing;
    Object.entries(fields).forEach(([name, field]) => field.addEventListener('input', () => {
        now().words[name] = field.value.replace(/\r/g, '').replace(/\n{3,}/g, '\n\n').replace(/^\s+$/, '');
        now().own = true;
        if (name === 'text' && state.mode === 'verse') dropCredit();
        $('own').textContent = 'Put the verse back';
        status.textContent = '';
        paint();
        clearTimeout(typing);
        typing = setTimeout(refresh, 250);
    }));
    $('own').addEventListener('click', () => {
        const side = state.verse;
        side.own = !side.own;
        side.words = side.own ? { heading: '', text: '', small: '', signed: '' } : verseWords(side);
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
        drawCard(sheet.getContext('2d'));
        // toBlob() waits for the browser to be idle, sometimes for seconds; this answers at once
        const data = atob(sheet.toDataURL('image/jpeg', .93).split(',')[1]);
        const bytes = Uint8Array.from(data, (letter) => letter.charCodeAt(0));
        const name = state.mode === 'wish' ? 'wish-for-puja.jpg' : now().photo ? 'my-card.jpg' : `promita-${cardNow().title.toLowerCase().replace(/\s+/g, '-')}.jpg`;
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
        } else status.textContent = state.mode === 'wish' ? 'Saved. Now send it to Puja.' : 'Saved.';
    });
    $('send').hidden = !navigator.canShare?.({ files: [new File([''], 'card.jpg', { type: 'image/jpeg' })] });
    $('send').addEventListener('click', async () => {
        const file = await makeFile();
        // closing the share sheet is not an error
        if (file) navigator.share({ files: [file] }).catch(() => {});
    });

    /* ---------- start with the card that was clicked: cards.html?card=eyes or ?card=devi ---------- */

    const wanted = new URLSearchParams(location.search).get('card');
    const mode = wishes.some((card) => card.key === wanted) ? 'wish' : 'verse';
    pickCard(mode, Math.max(0, cards[mode].findIndex((card) => card.key === wanted)));
})();
