// How the cards look: her pictures, the verses, and every design. Everything is drawn in the browser.
// Used by the card maker (cards.html) and the birthday page (birthday.html). Needs years.js for the birthday cards.
const cardArt = (() => {
    const W = 1080;
    const H = 1512;
    const SIDE = 80;
    const TURN = Math.PI * 2;
    const $ = (id) => document.getElementById(id);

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

    // Birthday cards. Each one counts her years in its own way, so it is right again every year (the sums are in years.js).
    // box: where the words go. They keep to its top, or to the edge named in "from".
    // print: the colour of the words beside a visitor's own photo, where they lie straight on the ground.
    const TAGORE = 'রবীন্দ্রনাথ ঠাকুর';
    const birthdays = [
        { key: 'calendar', title: 'The calendar page', pictures: ['ear'], ground: '#8fc1b5', ink: '#2a2520', draw: drawCalendar,
            box: { x: 150, y: 842, w: 356, h: 500, size: 46, title: '#c3262c', big: 92 },
            heading: 'শুভ জন্মদিন', poet: TAGORE,
            verse: 'জন্মদিন আসে বারে বারে\nমনে করাবারে—\nএ জীবন নিত্যই নূতন\nপ্রতি প্রাতে আলোকিত\nপুলকিত\nদিনের মতন।',
            meaning: 'The birthday comes again and again to remind us that this life is always new, like the day, lit and thrilled every morning.' },
        { key: 'garland', title: 'The garland', pictures: ['devi'], halo: true, ground: '#0f4a35', ink: '#fbeea0', draw: drawArch,
            box: { x: 90, y: 52, w: 900, h: 404, size: 62, align: 'center', big: 112 },
            heading: 'শুভ জন্মদিন', poet: TAGORE,
            verse: 'হে নূতন,\nদেখা দিক আর-বার জন্মের প্রথম শুভক্ষণ॥',
            meaning: 'O ever new, let the first blessed moment of birth be seen once more.' },
        { key: 'number', title: 'The number', pictures: ['sun'], ground: '#f2c230', ink: '#fbeea0', print: '#431a72', draw: drawNumber,
            box: { x: 90, y: 1060, w: 900, h: 400, size: 58, align: 'center', from: 'bottom', big: 92 },
            heading: 'শুভ জন্মদিন, পূজা', poet: TAGORE,
            verse: 'আলোকের এই ঝর্ণাধারায় ধুইয়ে দাও।',
            meaning: 'Wash me in this waterfall of light.' },
        { key: 'candles', title: 'The candles', pictures: ['evening'], ground: '#2b1233', ink: '#fbe3c0', draw: drawCandles,
            box: { x: SIDE, y: 56, w: 920, h: 400, size: 62, big: 150 },
            heading: 'Happy birthday, Puja', poet: TAGORE,
            verse: 'আগুনের পরশমণি ছোঁয়াও প্রাণে।\nএ জীবন পুণ্য করো দহন-দানে॥',
            meaning: 'Touch my life with the magic stone of fire. Make it pure with the gift of burning.' },
        { key: 'forms', title: 'New each time', pictures: ['ear', 'sky', 'sun'], ground: '#f5efe6', ink: '#a3164f', draw: drawForms,
            box: { x: SIDE, y: 70, w: 920, h: 400, size: 66, big: 116 },
            heading: 'শুভ জন্মদিন, পূজা', poet: TAGORE,
            verse: 'তুমি নব নব রূপে এসো প্রাণে।\nএসো গন্ধে বরনে, এসো গানে।',
            meaning: 'Come into my life in form after new form. Come in scent and colour, come in song.' },
        { key: 'stamp', title: 'The stamp', pictures: ['pink'], ground: '#f3ead8', ink: '#24366f', draw: drawStamp,
            box: { x: 104, y: 1002, w: 860, h: 430, size: 60, big: 150 },
            heading: 'Happy birthday, Puja', poet: TAGORE,
            verse: 'প্রাণ ভরিয়ে তৃষা হরিয়ে\nমোরে আরো আরো আরো দাও প্রাণ।',
            meaning: 'Fill my life, take away my thirst, and give me more, more, still more life.' },
        { key: 'orbits', title: 'Round the sun', pictures: ['dress'], ground: '#0f1733', ink: '#fbeea0', draw: drawOrbits,
            box: { x: 70, y: 1050, w: 940, h: 410, size: 52, align: 'center', from: 'bottom', big: 100 },
            heading: 'শুভ জন্মদিন, পূজা', poet: TAGORE,
            verse: 'আকাশভরা সূর্য-তারা, বিশ্বভরা প্রাণ,\nতাহারি মাঝখানে আমি পেয়েছি মোর স্থান,\nবিস্ময়ে তাই জাগে আমার গান॥',
            meaning: 'A sky full of suns and stars, a world full of life, and in the middle of it all I have found my place. Out of that wonder my song wakes.' },
        { key: 'holiday', title: 'A day off', pictures: ['sky'], ground: '#2f7fbd', ink: '#ffffff', draw: drawHoliday,
            box: { x: SIDE, y: 62, w: 930, h: 350, size: 56, title: '#ffe27a', big: 128, hand: true },
            heading: 'Happy birthday, Puja', poet: TAGORE,
            verse: 'মেঘের কোলে রোদ হেসেছে, বাদল গেছে টুটি।\nআজ আমাদের ছুটি ও ভাই, আজ আমাদের ছুটি॥',
            meaning: 'The sun is laughing in the lap of the clouds and the rain has gone. We have the day off, brother, we have the day off today.' },
    ];
    const cards = { verse: verses, wish: wishes, birthday: birthdays };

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
    const SERIF = '"Cormorant Garamond", "Tiro Bangla", "Noto Serif Bengali", serif';
    const SCRIPT = '"Mrs Saint Delafield", cursive';
    const PLAIN = '"Hind Siliguri", "Noto Sans Bengali", sans-serif';
    const HAND = '"Patrick Hand SC", "Hind Siliguri", cursive';
    const isBangla = (text) => /[\u0980-\u09FF]/.test(text);

    // The visitor's own photo, shared by all kinds of card. x and y: the point of it in the middle of the frame.
    // A card that uses it sets "photo", and keeps its pick for the colours.
    const snap = { image: null, zoom: 1, x: .5, y: .5 };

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
    const loadPictures = (card) => Promise.all([...picturesOf(card).map(picture), ...(card.key === 'devi' || card.halo ? [alpona()] : [])]);
    const fontFor = (style, text) => {
        const font = fonts[style.font];
        return font.english && isBangla(text) ? fonts[0] : font;
    };
    const stack = (font) => `${font.family}, Galada, "Tiro Bangla", "Noto Serif Bengali", cursive`;
    function loadFonts({ words, style }, card) {
        const text = `${Object.values(words).join(' ')} from পূজা তোমার কবিতা Your verse`;
        const font = fontFor(style, words.text);
        return Promise.allSettled([`${font.weight} 60px ${stack(font)}`, `italic 400 60px ${SERIF}`, `italic 500 60px ${SERIF}`, `500 60px ${SERIF}`, '400 60px "Tiro Bangla"', '400 60px Galada', `400 60px ${SCRIPT}`,
            ...(card.draw ? [`700 60px ${PLAIN}`, `400 60px ${HAND}`] : [])]
            .map((name) => document.fonts.load(name, text)));
    }
    // Resolves when the pictures and letters of a card have arrived. A visitor's own photo needs no picture of hers.
    const load = (mode, side) => {
        const card = cards[mode][side.pick];
        return Promise.all([side.photo ? null : loadPictures(card), loadFonts(side, card)]);
    };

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
        const width = look.width ?? W - SIDE * 2;
        const rows = [];
        let y = 0;
        const add = (text, font, colour, baseline, height, alpha = 1) => {
            rows.push({ text, font, colour, y: y + baseline, alpha });
            y += height;
        };

        const under = [];
        if (words.small) {
            // a poet's name under a birthday verse stands upright; other small lines are in italics
            const poet = look.poet && isBangla(words.small);
            const fine = width < 500 ? .8 : 1; // a narrow column leaves less room for it
            const font = poet ? '400 32px "Tiro Bangla", "Noto Serif Bengali", serif' : `italic 500 ${38 * fine}px ${SERIF}`;
            ctx.font = font;
            wrap(ctx, words.small, width).forEach((line, i) => under.push([line, font, look.soft, i ? 36 * fine : 50, i ? 48 * fine : 62]));
        }
        if (words.signed) {
            const font = look.wish ? (size) => `italic 500 ${size}px ${SERIF}` : (size) => `400 ${size}px "Tiro Bangla", "Noto Serif Bengali", serif`;
            const text = look.wish ? `from ${words.signed}` : words.signed;
            const size = oneLine(ctx, text, font, look.wish ? 46 : 30, look.width ?? width - 200);
            under.push([text, font(size), look.wish ? look.main : look.soft, look.wish ? 58 : 54, look.wish ? 70 : 60]);
        }
        if (words.heading) {
            const script = look.wish && !look.hand && !isBangla(words.heading);
            const hand = look.hand && !isBangla(words.heading);
            const big = look.big ?? (script ? 170 : 92);
            const font = script ? (size) => `400 ${size}px ${SCRIPT}`
                : (size) => (isBangla(words.heading) ? `400 ${size * .82}px Galada` : hand ? `400 ${size}px ${HAND}` : `italic 400 ${size}px ${SERIF}`);
            const size = oneLine(ctx, words.heading, font, big, width);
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
    function drawWords(ctx, block, style, top, colour, { x: from, w, align: own } = { x: SIDE, w: W - SIDE * 2 }) {
        const align = style.align || own || 'left';
        const boxLeft = { left: from, center: from + (w - block.width) / 2, right: from + w - block.width }[align];
        const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
        style.dx = clamp(style.dx, 24 - boxLeft, Math.max(24 - boxLeft, W - 24 - block.width - boxLeft));
        style.dy = clamp(style.dy, 24 - top, Math.max(24 - top, H - 24 - block.height - top));
        const x = { left: from, center: from + w / 2, right: from + w }[align] + style.dx;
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

    /* ---------- verse cards and wishes ---------- */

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

    /* ---------- small drawings for the birthday cards ---------- */

    const disc = (ctx, x, y, r, fill) => {
        ctx.fillStyle = fill;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, TURN);
        ctx.fill();
    };
    // Shadows ignore the card's scale, so they are measured here.
    const shade = (ctx, colour, blur, down) => {
        const scale = ctx.canvas.width / W;
        ctx.shadowColor = colour;
        ctx.shadowBlur = blur * scale;
        ctx.shadowOffsetY = down * scale;
    };
    // Her cutout, h tall, standing on "foot" with its middle at x. Returns the box it fills.
    function stand(ctx, key, x, foot, h) {
        const image = images[key];
        const w = image ? (h * image.width) / image.height : h * .7;
        if (image) ctx.drawImage(image, x - w / 2, foot - h, w, h);
        return { x: x - w / 2, y: foot - h, w, h };
    }
    // The same, with a pen line round her.
    const lined = {};
    function standOutlined(ctx, key, x, foot, h, colour, thick) {
        const image = images[key];
        if (!image) return stand(ctx, key, x, foot, h);
        const scale = ctx.canvas.width / W;
        const name = `${key} ${colour} ${thick} ${Math.round(h * scale)}`;
        const w = (h * image.width) / image.height;
        if (!lined[name]) {
            const shape = document.createElement('canvas');
            shape.width = Math.ceil((w + thick * 2) * scale);
            shape.height = Math.ceil((h + thick * 2) * scale);
            const line = shape.cloneNode();
            const pen = shape.getContext('2d');
            pen.imageSmoothingQuality = 'high';
            pen.drawImage(image, thick * scale, thick * scale, w * scale, h * scale);
            pen.globalCompositeOperation = 'source-in';
            pen.fillStyle = colour;
            pen.fillRect(0, 0, shape.width, shape.height);
            for (let i = 0; i < 28; i += 1) line.getContext('2d').drawImage(shape, Math.cos((i / 28) * TURN) * thick * scale, Math.sin((i / 28) * TURN) * thick * scale);
            lined[name] = line;
        }
        ctx.drawImage(lined[name], x - w / 2 - thick, foot - h - thick, w + thick * 2, h + thick * 2);
        return stand(ctx, key, x, foot, h);
    }
    const FESTIVE = (size) => `400 ${size}px Galada, "Tiro Bangla", serif`;
    // One word or number as large as its box allows, with its middle at x and y. line: the width of a pale line round it.
    function fill(ctx, text, font, x, y, w, h, colour, line = 0) {
        ctx.font = font(1000);
        const ink = ctx.measureText(text);
        const wide = ink.actualBoundingBoxLeft + ink.actualBoundingBoxRight;
        const tall = ink.actualBoundingBoxAscent + ink.actualBoundingBoxDescent;
        const share = Math.min(w / wide, h / tall);
        const at = [x + (ink.actualBoundingBoxLeft - wide / 2) * share, y + ((ink.actualBoundingBoxAscent - ink.actualBoundingBoxDescent) / 2) * share];
        ctx.font = font(1000 * share);
        if (line) {
            ctx.lineWidth = line;
            ctx.lineJoin = 'round';
            ctx.strokeStyle = '#fff6dc';
            ctx.strokeText(text, ...at);
        }
        ctx.fillStyle = colour;
        ctx.fillText(text, ...at);
    }
    // The marigold of the main page.
    const ORANGE = ['#f0982a', '#f9bd45', '#d9720f'];
    const YELLOW = ['#f7c331', '#fde07a', '#e39a12'];
    function marigold(ctx, x, y, size, [petal, inner, heart] = ORANGE, turn = 0) {
        const k = size / 58;
        const ring = (count, radius, dot, colour) => {
            for (let i = 0; i < count; i += 1) disc(ctx, x + Math.cos(turn + (i / count) * TURN) * radius * k, y + Math.sin(turn + (i / count) * TURN) * radius * k, dot * k, colour);
        };
        ring(12, 21, 8, petal);
        disc(ctx, x, y, 20 * k, petal);
        ring(9, 12, 5, inner);
        disc(ctx, x, y, 7 * k, heart);
    }
    const tone = (i) => (i % 3 === 1 ? YELLOW : ORANGE);
    // Always the same scatter, so the card does not flicker while someone types.
    const chance = (i) => {
        const value = Math.sin(i * 127.1 + 11.7) * 43758.5453;
        return value - Math.floor(value);
    };

    /* ---------- the birthday cards ---------- */

    // her: the birthday the card is for. top: where the words begin.
    function drawCalendar(ctx, { her }) {
        const x = 90;
        const y = 130;
        const w = 900;
        const h = 1240;
        ctx.save();
        shade(ctx, '#17423a80', 40, 18);
        ctx.fillStyle = '#e4d8c5';
        ctx.fillRect(x + 14, y + 24, w, h);
        ctx.restore();
        ctx.fillStyle = '#f2e9da';
        ctx.fillRect(x + 7, y + 12, w, h);
        ctx.fillStyle = '#fffdf8';
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = '#c3262c';
        ctx.fillRect(x, y, w, 168);
        // two rings hold the pages
        [x + 210, x + w - 210].forEach((at) => {
            disc(ctx, at, y + 38, 15, '#7c1418');
            ctx.fillStyle = '#e9e3d6';
            ctx.beginPath();
            ctx.roundRect(at - 9, y - 44, 18, 88, 9);
            ctx.fill();
        });
        const plain = (size) => `700 ${size}px ${PLAIN}`;
        const month = `${birthday.name(her.at, { month: 'long' }, 'bn-BD')} ${birthday.bangla(new Date(her.at).getUTCFullYear())}`;
        fill(ctx, month, plain, W / 2, y + 104, 420, 74, '#fffdf8');
        ctx.font = plain(74);
        ctx.fillStyle = '#2a2520';
        ctx.fillText(birthday.name(her.at, { weekday: 'long' }, 'bn-BD'), 150, y + 262);
        fill(ctx, birthday.bangla(new Date(her.at).getUTCDate()), plain, 385, y + 490, 480, 340, '#c3262c');
        stand(ctx, 'ear', 818, H, 950);
    }

    function drawArch(ctx, { her }) {
        const glow = ctx.createRadialGradient(W / 2, H * .62, 60, W / 2, H * .62, 1000);
        glow.addColorStop(0, '#1c6b4c');
        glow.addColorStop(.55, '#0f4a35');
        glow.addColorStop(1, '#062019');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, W, H);
        const x = W / 2;
        const y = 942;
        const r = 424;
        if (images.halo) {
            ctx.globalAlpha = .55;
            ctx.drawImage(images.halo, x - r * .93, y - r * .93, r * 1.86, r * 1.86);
            ctx.globalAlpha = 1;
        }
        // one marigold for each year, in an arch round her
        const span = TURN * .7;
        const step = span / Math.max(1, her.years - 1);
        for (let i = 0; i < her.years; i += 1) {
            const angle = -TURN / 4 - span / 2 + step * i;
            marigold(ctx, x + Math.cos(angle) * r, y + Math.sin(angle) * r, Math.min(104, step * r * 1.08), tone(i), i);
        }
        stand(ctx, 'devi', x - 14, H, 960);
    }

    function drawNumber(ctx, { her, top }) {
        const edge = top - 70;
        stand(ctx, 'sun', W / 2 + 30, edge + 30, edge * .95);
        // a cloth with a scalloped edge, in the purple of her dress, and her number standing on it
        ctx.fillStyle = '#43207a';
        ctx.fillRect(0, edge, W, H - edge);
        for (let i = 0; i < 18; i += 1) disc(ctx, (i + .5) * (W / 18), edge, W / 36, '#43207a');
        fill(ctx, birthday.bangla(her.years), FESTIVE, W / 2, edge - 212, 760, 440, '#e2472b', 34);
    }

    function drawCandles(ctx, { her }) {
        const glow = ctx.createRadialGradient(330, 1130, 40, 330, 1130, 1050);
        glow.addColorStop(0, '#9a4a2c');
        glow.addColorStop(.35, '#5a2440');
        glow.addColorStop(1, '#1d0c26');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, W, H);
        // the round table, its edge hidden behind her arm
        const h = 800;
        const w = (h * 973) / 1080;
        const x = 690 - w / 2;
        const y = H - 200 - h;
        disc(ctx, x + w * .8378, y + w * 4.2053, w * 3.3035, '#8d5c46');
        disc(ctx, x + w * .8378, y + w * 4.2053, w * 3.2985, '#5f3a2d');
        stand(ctx, 'evening', 690, H - 200, h);

        const cake = { x: 340, top: 1236, foot: 1424, r: 290, flat: 46 };
        const oval = (cy, r, flat, colour) => {
            ctx.fillStyle = colour;
            ctx.beginPath();
            ctx.ellipse(cake.x, cy, r, flat, 0, 0, TURN);
            ctx.fill();
        };
        oval(cake.foot + 8, cake.r + 46, cake.flat + 12, '#2f1a16');
        oval(cake.foot, cake.r + 40, cake.flat + 10, '#fff6e6');
        oval(cake.foot, cake.r, cake.flat, '#c9527f');
        ctx.fillStyle = '#c9527f';
        ctx.fillRect(cake.x - cake.r, cake.top, cake.r * 2, cake.foot - cake.top);
        // icing runs down the side
        ctx.fillStyle = '#fbe9ee';
        ctx.fillRect(cake.x - cake.r, cake.top, cake.r * 2, 22);
        const runs = 13;
        for (let i = 0; i < runs; i += 1) {
            const wide = (cake.r * 2) / runs;
            const across = (i + .5) / runs * 2 - 1;
            const deep = 40 + chance(i + 3) * 52 + cake.flat * Math.sqrt(1 - across * across);
            ctx.beginPath();
            ctx.roundRect(cake.x - cake.r + i * wide, cake.top, wide + .5, deep, [0, 0, wide / 2, wide / 2]);
            ctx.fill();
        }
        oval(cake.top, cake.r, cake.flat, '#fff6f8');

        // one candle for each year, half of them at the back
        const step = (cake.r * 2 - 50) / her.years;
        const candles = Array.from({ length: her.years }, (_, i) => {
            const cx = cake.x - cake.r + 25 + step * (i + .5);
            const reach = Math.sqrt(Math.max(0, 1 - ((cx - cake.x) / cake.r) ** 2)) * cake.flat * .62;
            return { x: cx, foot: cake.top + (i % 2 ? reach : -reach), i };
        }).sort((a, b) => a.foot - b.foot);
        candles.forEach(({ x: cx, foot, i }) => {
            const tall = 116 + chance(i) * 14;
            const wide = Math.min(15, step * .62);
            ctx.fillStyle = ['#f2c230', '#8fc4e8', '#f5a3bf', '#a9d18e'][i % 4];
            ctx.beginPath();
            ctx.roundRect(cx - wide / 2, foot - tall, wide, tall, 4);
            ctx.fill();
            const light = ctx.createRadialGradient(cx, foot - tall - 24, 2, cx, foot - tall - 24, 46);
            light.addColorStop(0, '#ffd77acc');
            light.addColorStop(1, '#ffb34700');
            disc(ctx, cx, foot - tall - 24, 46, light);
            [['#ffb02e', 11, 42], ['#fff3c4', 5.5, 22]].forEach(([colour, r, high]) => {
                const low = foot - tall - 4;
                ctx.fillStyle = colour;
                ctx.beginPath();
                ctx.moveTo(cx, low - high);
                ctx.bezierCurveTo(cx + r * .4, low - high * .7, cx + r, low - high * .45, cx + r, low - r);
                ctx.arc(cx, low - r, r, 0, TURN / 2);
                ctx.bezierCurveTo(cx - r, low - high * .45, cx - r * .4, low - high * .7, cx, low - high);
                ctx.fill();
            });
        });
    }

    // Three of her looks side by side; her head comes up out of the colour.
    function drawForms(ctx) {
        const wide = W / 3;
        [['ear', '#2d7f83', 690, 940, .46], ['sky', '#f2a32c', 590, 1010, .36], ['sun', '#e58bb0', 760, 890, .55]].forEach(([key, colour, top, h, middle], i) => {
            const image = images[key];
            ctx.fillStyle = colour;
            ctx.fillRect(i * wide, top, wide + 1, H - top);
            if (!image) return;
            const w = (h * image.width) / image.height;
            ctx.save();
            ctx.beginPath();
            ctx.rect(i * wide, 0, wide, H);
            ctx.clip();
            ctx.drawImage(image, (i + .5) * wide - w * middle, H - h, w, h);
            ctx.restore();
        });
    }

    function drawStamp(ctx, { her }) {
        // the striped edge of an airmail letter
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, W, H);
        ctx.rect(30, 30, W - 60, H - 60);
        ctx.clip('evenodd');
        for (let i = -12; i < 54; i += 1) {
            ctx.fillStyle = ['#c8362f', '#f3ead8', '#2f5f9e', '#f3ead8'][((i % 4) + 4) % 4];
            ctx.beginPath();
            [[0, 0], [42, 0], [42 - H, H], [-H, H]].forEach(([x, y]) => ctx.lineTo(i * 42 + x + 420, y));
            ctx.fill();
        }
        ctx.restore();

        const w = 700;
        const h = 850;
        ctx.save();
        ctx.translate(452, 512);
        ctx.rotate(-.035);
        ctx.translate(-w / 2, -h / 2);
        // paper with a bite taken out for every tooth
        const teeth = [18, 21.5].map(Math.round);
        ctx.beginPath();
        const edge = (x, y, dx, dy, count, length) => {
            const gap = length / count;
            for (let i = 0; i < count; i += 1) {
                const mx = x + dx * gap * (i + .5);
                const my = y + dy * gap * (i + .5);
                const angle = Math.atan2(dy, dx);
                ctx.lineTo(mx - dx * 11, my - dy * 11);
                ctx.arc(mx, my, 11, angle + Math.PI, angle, true);
            }
        };
        ctx.moveTo(0, 0);
        edge(0, 0, 1, 0, teeth[0], w);
        edge(w, 0, 0, 1, teeth[1], h);
        edge(w, h, -1, 0, teeth[0], w);
        edge(0, h, 0, -1, teeth[1], h);
        ctx.closePath();
        shade(ctx, '#5b4a2a66', 26, 10);
        ctx.fillStyle = '#fffdf8';
        ctx.fill();
        shade(ctx, '#0000', 0, 0);

        const rim = 42;
        ctx.beginPath();
        ctx.rect(rim, rim, w - rim * 2, h - rim * 2);
        ctx.clip();
        ctx.fillStyle = '#f2c230';
        ctx.fillRect(0, 0, w, h);
        const image = images.pink;
        if (image) {
            const tall = 700;
            const across = (tall * image.width) / image.height;
            ctx.drawImage(image, w - rim - across, h - rim - tall, across, tall);
        }
        fill(ctx, birthday.bangla(her.years), FESTIVE, rim + 112, rim + 92, 170, 120, '#a3164f');
        ctx.font = `700 34px ${PLAIN}`;
        ctx.fillStyle = '#a3164f';
        ctx.textAlign = 'right';
        ctx.fillText('জন্মদিন', w - rim - 28, rim + 62);
        ctx.textAlign = 'left';
        ctx.restore();

        // the postmark
        const ink = '#24366f';
        ctx.save();
        ctx.translate(884, 760);
        ctx.rotate(-.16);
        ctx.globalAlpha = .88;
        ctx.strokeStyle = ctx.fillStyle = ink;
        ctx.lineWidth = 5;
        [128, 84].forEach((r) => {
            ctx.beginPath();
            ctx.arc(0, 0, r, 0, TURN);
            ctx.stroke();
        });
        ctx.textAlign = 'center';
        ctx.font = `700 25px ${PLAIN}`;
        [...'HAPPY BIRTHDAY PUJA · '].forEach((letter, i, all) => {
            ctx.save();
            ctx.rotate((i / all.length) * TURN - 1.35);
            ctx.fillText(letter, 0, -97);
            ctx.restore();
        });
        ctx.font = `700 46px ${PLAIN}`;
        ctx.fillText(birthday.name(her.at, { day: 'numeric' }), 0, -6);
        ctx.font = `700 28px ${PLAIN}`;
        ctx.fillText(birthday.name(her.at, { month: 'short' }).toUpperCase(), 0, 24);
        ctx.fillText(birthday.name(her.at, { year: 'numeric' }), 0, 54);
        ctx.lineWidth = 6;
        for (let i = -2; i <= 2; i += 1) {
            ctx.beginPath();
            for (let t = 0; t <= 52; t += 1) ctx.lineTo(-140 - t * 6, i * 34 + Math.sin(t / 4.2) * 9);
            ctx.stroke();
        }
        ctx.restore();
    }

    function drawOrbits(ctx, { her, top }) {
        const x = W / 2;
        const y = 560;
        const sky = ctx.createRadialGradient(x, y, 40, x, y, 1100);
        sky.addColorStop(0, '#33447f');
        sky.addColorStop(.5, '#1a2550');
        sky.addColorStop(1, '#0b1128');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, W, H);
        for (let i = 0; i < 150; i += 1) disc(ctx, chance(i) * W, chance(i + 500) * H, 1.2 + chance(i + 900) * 2.4, `rgba(255, 246, 214, ${.25 + chance(i + 300) * .6})`);
        disc(ctx, x, y, 190, '#f4c152');
        // one ring for each time she has been round the sun, with a planet on it
        const gap = Math.min(40, 700 / her.years);
        for (let i = 0; i < her.years; i += 1) {
            const r = 214 + gap * i;
            const last = i === her.years - 1;
            ctx.strokeStyle = '#e3b45c';
            ctx.globalAlpha = last ? 1 : .5;
            ctx.lineWidth = last ? 4 : 2;
            ctx.beginPath();
            ctx.arc(x, y, r, 0, TURN);
            ctx.stroke();
            ctx.globalAlpha = 1;
            const angle = i * 2.39996 - 1.2;
            disc(ctx, x + Math.cos(angle) * r, y + Math.sin(angle) * r, 6 + chance(i + 40) * 7, ['#fbeea0', '#f0982a', '#f5a3bf', '#8fc4e8'][i % 4]);
        }
        stand(ctx, 'dress', x - 62, H + 120, 1180);
        // night comes up over the words
        const dark = ctx.createLinearGradient(0, top - 260, 0, top + 40);
        dark.addColorStop(0, '#0b112800');
        dark.addColorStop(1, '#0b1128f5');
        ctx.fillStyle = dark;
        ctx.fillRect(0, top - 260, W, H - top + 260);
    }

    // White pen, like the doorstep on the main page.
    function drawHoliday(ctx, { her }) {
        const pen = (width, colour = '#fff') => {
            ctx.lineWidth = width;
            ctx.strokeStyle = colour;
            ctx.lineJoin = ctx.lineCap = 'round';
        };
        // the sun, laughing in the lap of a cloud
        ctx.save();
        ctx.translate(868, 612);
        pen(9, '#ffd34d');
        for (let i = 0; i < 9; i += 1) {
            const angle = TURN / 2 - .2 + (i / 8) * (TURN / 2 + .4);
            ctx.beginPath();
            ctx.moveTo(Math.cos(angle) * 122, Math.sin(angle) * 122);
            ctx.lineTo(Math.cos(angle) * (i % 2 ? 148 : 162), Math.sin(angle) * (i % 2 ? 148 : 162));
            ctx.stroke();
        }
        disc(ctx, 0, 0, 98, '#ffd34d');
        pen(8, '#8a4b10');
        ctx.beginPath();
        [-34, 34].forEach((eye) => {
            ctx.moveTo(eye - 15, -28);
            ctx.arc(eye, -28, 15, Math.PI, TURN);
        });
        ctx.moveTo(36, -8);
        ctx.arc(0, -8, 36, 0, Math.PI);
        ctx.stroke();
        ctx.beginPath();
        [[-96, 104, 52], [-30, 78, 64], [56, 92, 58], [112, 112, 40]].forEach(([cx, cy, r]) => { ctx.moveTo(cx + r, cy); ctx.arc(cx, cy, r, 0, TURN); });
        ctx.rect(-100, 100, 214, 54);
        ctx.fillStyle = '#fff';
        ctx.fill();
        ctx.restore();

        const box = standOutlined(ctx, 'sky', 520, H, 850, '#fff', 11);
        // a paper hat
        ctx.save();
        ctx.translate(box.x + box.w * .335, box.y + 34);
        ctx.rotate(-.16);
        ctx.beginPath();
        ctx.moveTo(-104, 0);
        ctx.quadraticCurveTo(0, 38, 104, 0);
        ctx.lineTo(0, -226);
        ctx.closePath();
        ctx.fillStyle = '#e2472b';
        ctx.fill();
        ctx.save();
        ctx.clip();
        pen(26, '#ffd34d');
        for (let i = 0; i < 5; i += 1) {
            ctx.beginPath();
            ctx.moveTo(-140, 30 - i * 66);
            ctx.lineTo(140, -50 - i * 66);
            ctx.stroke();
        }
        ctx.restore();
        pen(9);
        ctx.stroke(new Path2D('M-104 0Q0 38 104 0L0-226Z'));
        marigold(ctx, 0, -236, 78, YELLOW);
        ctx.restore();
        // she points at the number
        const x = box.x + box.w * .5;
        const y = box.y + box.h * .54;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(-.1);
        disc(ctx, 0, 0, 96, '#fff');
        disc(ctx, 0, 0, 84, '#e2472b');
        fill(ctx, birthday.bangla(her.years), FESTIVE, 0, 0, 116, 92, '#fff');
        ctx.restore();
        // stars and hearts
        pen(6);
        [[110, 620, 34, -.2], [60, 860, 22, .3], [1010, 1000, 24, .3], [990, 1360, 34, -.2]].forEach(([sx, sy, r, turn]) => {
            ctx.beginPath();
            for (let i = 0; i <= 10; i += 1) ctx.lineTo(sx + Math.cos(turn + i * TURN / 10 - TURN / 4) * (i % 2 ? r * .5 : r), sy + Math.sin(turn + i * TURN / 10 - TURN / 4) * (i % 2 ? r * .5 : r));
            ctx.stroke();
        });
    }

    // With the visitor's own photo, a design lends its colours: the garland hangs over the words, the photo lies below as a print.
    const PRINT = { x: SIDE, y: 150, w: W - SIDE * 2, h: 520, size: 62, big: 110 };
    function drawPrint(ctx, ink, her, bottom) {
        const step = W / her.years;
        ctx.strokeStyle = ink;
        ctx.lineWidth = 3;
        const sag = (x) => 34 + Math.abs(Math.sin((x / W) * Math.PI * 3)) * 58;
        ctx.beginPath();
        for (let x = 0; x <= W; x += 12) ctx.lineTo(x, sag(x));
        ctx.stroke();
        for (let i = 0; i < her.years; i += 1) marigold(ctx, (i + .5) * step, sag((i + .5) * step), Math.min(80, step * 1.16), tone(i), i);

        const EDGE = 20;
        const y = bottom + 46;
        const w = W - SIDE * 2;
        const h = H - y - 74;
        ctx.save();
        ctx.translate(W / 2, y + h / 2);
        ctx.rotate(-.022);
        ctx.translate(-W / 2, -y - h / 2);
        shade(ctx, '#0006', 34, 14);
        ctx.fillStyle = '#fffdf8';
        ctx.fillRect(SIDE, y, w, h);
        shade(ctx, '#0000', 0, 0);
        drawOwn(ctx, SIDE + EDGE, y + EDGE, w - EDGE * 2, h - EDGE * 2);
        // her number, on a marigold pinned to the corner
        marigold(ctx, W - SIDE - 40, y + 26, 220, ORANGE);
        disc(ctx, W - SIDE - 40, y + 26, 62, '#a3164f');
        fill(ctx, birthday.bangla(her.years), FESTIVE, W - SIDE - 40, y + 26, 84, 66, '#fff');
        ctx.restore();
    }

    const boxOf = (card, photo) => (photo ? PRINT : card.box);
    function drawBirthday(ctx, card, { words, style, photo }) {
        const her = birthday.onCard();
        const box = boxOf(card, photo);
        const ink = (photo && card.print) || card.ink;
        const look = { wish: true, poet: true, hand: box.hand, big: box.big, width: box.w, title: box.title ?? ink, main: ink, soft: ink, size: box.size };
        const block = layOut(ctx, words, style, look, box.h * Math.max(1, Math.min(1.2, style.size / 115)));
        const top = box.from === 'bottom' ? box.y + box.h - block.height : box.y;
        ctx.fillStyle = card.ground;
        ctx.fillRect(0, 0, W, H);
        if (photo) drawPrint(ctx, ink, her, top + block.height);
        else card.draw(ctx, { her, top });
        return drawWords(ctx, block, style, top, style.colour, box);
    }

    // Draws a card and returns the box its words fill. side: { pick, words, style, photo }.
    const draw = (ctx, mode, side) => ({ verse: drawVerse, wish: drawWish, birthday: drawBirthday })[mode](ctx, cards[mode][side.pick], side);

    // The words a card comes with. On a birthday card the small line is the poet, and "from" is left for the sender.
    const wordsOf = (mode, card) => (mode === 'birthday'
        ? { heading: card.heading, text: card.verse, small: card.poet, signed: '' }
        : { heading: card.title, text: card.verse, small: card.meaning, signed: card.poet });
    // No side chosen means the side the design was made for.
    const plainStyle = () => ({ font: 0, size: 100, colour: '', align: '', dx: 0, dy: 0 });
    const alignOf = (mode, { pick, style, photo }) => style.align || (mode === 'birthday' && boxOf(cards[mode][pick], photo).align) || 'left';

    return { W, H, cards, fonts, stack, snap, decode, load, draw, wordsOf, plainStyle, alignOf };
})();
