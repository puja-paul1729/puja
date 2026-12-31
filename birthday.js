// The birthday page: how old she is, and the birthday cards one at a time.
// The sums and the garland are in years.js, the cards themselves in card-art.js.
(() => {
    const $ = (id) => document.getElementById(id);
    const lessMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const longDate = (at) => `${birthday.name(at, { weekday: 'long' })}, ${birthday.date(at)}`;

    /* ---------- her age ---------- */

    const DAY = 864e5;
    const isToday = (at) => Math.floor(at / DAY) === Math.floor(birthday.now() / DAY);
    let picked = null; // a day chosen by the visitor; otherwise the clock runs
    let stringing = 0; // years counted so far while the garland is being strung

    const put = (id, text) => { if ($(id).textContent !== text) $(id).textContent = text; };
    // "Puja is 20 years, 7 months and 14 days old", with the numbers in their own colour.
    // A number never ends up on another line than its word.
    function headline(text) {
        const line = $('line');
        if (line.textContent === text) return;
        line.replaceChildren(...text.split(/(\d+ \w+,?|\d+)/).filter(Boolean).map((part) => {
            const [number] = /^\d+/.exec(part) ?? [];
            if (!number) return part;
            const whole = document.createElement('span');
            whole.append(Object.assign(document.createElement('b'), { textContent: number }), part.slice(number.length));
            return whole;
        }));
    }

    function showAge() {
        const at = picked ?? birthday.now();
        const age = birthday.age(at);
        const { days, years } = birthday.next(at);
        const party = !days && at > birthday.born + DAY;
        const live = isToday(at);
        put('when', live ? `Today, ${longDate(at)}` : longDate(at));

        const is = live ? 'is' : at < birthday.now() ? 'was' : 'will be';
        if (stringing) headline(`Puja is ${birthday.plural(stringing, 'year')} old`);
        else if (at < birthday.born + DAY) headline('Puja was born');
        else if (live && party) headline(`Puja is ${years} today`);
        else headline(`Puja ${is} ${birthday.list(birthday.parts(age))} old`);

        const { hours, minutes, seconds } = age;
        put('clock', live ? `and ${birthday.list([birthday.plural(hours, 'hour'), birthday.plural(minutes, 'minute'), birthday.plural(seconds, 'second')])}` : '');

        const next = birthday.next(at + (party ? DAY : 0));
        const nextWords = ` Her next birthday is a ${birthday.name(next.at, { weekday: 'long' })}, ${birthday.plural(next.days + (party ? 1 : 0), 'day')} from now.`;
        put('facts', at < birthday.born + DAY ? '' : `That is ${birthday.lived(at).toLocaleString('en-GB')} days since ${longDate(birthday.born)}.${live ? nextWords : ''}`);
        $('back').hidden = live;
        // flowers she had not reached yet on that day
        document.querySelectorAll('.garland .flower').forEach((flower) => {
            const year = Number(flower.dataset.year ?? Infinity);
            flower.classList.toggle('later', !live && at < birthday.now() && year > age.years);
        });
    }

    const field = $('day');
    const asField = (at) => new Date(at).toISOString().slice(0, 10);
    field.min = asField(birthday.born);
    field.max = asField(birthday.on(120));
    field.value = asField(birthday.now());
    function pick(at) {
        // a day that is not finished typing, or before she was born, changes nothing
        if (Number.isNaN(at) || at < birthday.born || at > birthday.on(120)) return;
        picked = isToday(at) ? null : at;
        field.value = asField(at);
        showAge();
    }
    field.addEventListener('input', () => pick(Date.parse(field.value)));
    $('back').addEventListener('click', () => { pick(birthday.now()); field.focus({ preventScroll: true }); });

    /* ---------- the garland ---------- */

    const garland = $('garland');
    const holder = $('holder');
    const narrow = matchMedia('(max-width: 640px)');
    const began = performance.now();
    const EVERY = 80; // milliseconds between two flowers, as in birthday.css
    // Her thumb and finger, as a share of the photo.
    const HAND = { x: .046, y: .252 };
    function hang() {
        const frame = garland.getBoundingClientRect();
        const photo = holder.getBoundingClientRect();
        if (!frame.width || !photo.height) return;
        const hand = { x: photo.left - frame.left + photo.width * HAND.x, y: photo.top - frame.top + photo.height * HAND.y };
        const across = hand.x;
        const pins = narrow.matches
            // on a phone it swings across in front of her, from the right edge
            ? [{ x: frame.width - 6, y: hand.y - photo.height * .1, sag: photo.height * .5 }, hand]
            : [{ x: 0, y: 14, sag: Math.min(66, across * .07) }, { x: across * .56, y: -12, sag: Math.min(110, across * .12) }, hand];
        // drawn again halfway, the flowers carry on from where they were
        garland.style.setProperty('--gone', `${performance.now() - began}ms`);
        birthday.garland(garland, pins, narrow.matches ? 40 : 78);
        showAge();
    }
    garland.addEventListener('click', ({ target }) => {
        const flower = target.closest('.flower');
        if (flower) pick(flower.dataset.year ? birthday.on(Number(flower.dataset.year)) : birthday.next(birthday.now() + DAY).at);
    });
    new ResizeObserver(hang).observe($('age'));
    holder.addEventListener('load', hang);
    hang();

    // The years count up as the flowers are threaded on, then the clock takes over.
    const years = birthday.age(birthday.now()).years;
    if (!lessMotion) {
        garland.classList.add('stringing');
        stringing = 1;
        requestAnimationFrame(function count(time) {
            stringing = Math.min(years, 1 + Math.floor(Math.max(0, time - began) / EVERY));
            if (time - began > years * EVERY + 500) {
                stringing = 0;
                garland.classList.remove('stringing');
            } else requestAnimationFrame(count);
            showAge();
        });
    }
    setInterval(() => { if (!picked && !stringing && !document.hidden) showAge(); }, 1000);

    // On the day itself, flowers fall.
    if (!birthday.next(birthday.now()).days && !lessMotion) {
        const falling = document.createElement('div');
        falling.className = 'shiuli';
        falling.setAttribute('aria-hidden', 'true');
        falling.innerHTML = Array.from({ length: 16 }, (_, i) => {
            const marigold = i % 3 === 0;
            return `<i style="--x:${(i * 61) % 100}%;--t:${11 + (i * 7) % 9}s;--d:${-(i * 13) % 20}s;--s:${marigold ? 1.9 : 1.1 + (i % 4) * .2}rem"><svg viewBox="${marigold ? '-30 -30 60 60' : '0 0 40 40'}"><use href="#${marigold ? 'marigold' : 'shiuli'}" /></svg></i>`;
        }).join('');
        $('age').prepend(falling);
    }

    /* ---------- the cards, one at a time ---------- */

    const { W, H, cards, wordsOf, plainStyle } = cardArt;
    const designs = cards.birthday;
    const pile = $('pile');
    const total = designs.length + 1;
    let top = 0;

    const sheets = designs.map((card) => {
        const sheet = document.createElement('div');
        sheet.className = 'sheet';
        sheet.style.background = card.ground;
        const canvas = document.createElement('canvas');
        canvas.setAttribute('role', 'img');
        canvas.setAttribute('aria-label', `${card.title}. ${card.heading}. ${card.verse.replace(/\n/g, ' ')}`);
        sheet.append(canvas);
        return sheet;
    });
    // the last one is empty, for the visitor
    const empty = document.createElement('div');
    empty.className = 'sheet sheet-empty';
    empty.innerHTML = '<a href="cards.html?card=birthday" target="_blank"><span>Dear Puja,</span></a>';
    sheets.push(empty);
    pile.append(...sheets);

    // Drawn as sharp as the screen can show, when a card is about to be seen.
    const drawn = [];
    async function drawSheet(index) {
        const canvas = sheets[index].querySelector('canvas');
        if (!canvas) return;
        const width = Math.min(W, Math.round(pile.clientWidth * (window.devicePixelRatio || 1)));
        if (!width || drawn[index] === width) return;
        drawn[index] = width;
        const side = { pick: index, words: wordsOf('birthday', designs[index]), style: plainStyle() };
        try {
            await cardArt.load('birthday', side);
        } catch {
            drawn[index] = 0; // no connection: try again the next time it comes up
            return;
        }
        canvas.width = width;
        canvas.height = Math.round((width * H) / W);
        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingQuality = 'high';
        ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
        cardArt.draw(ctx, 'birthday', side);
        sheets[index].classList.add('ready');
    }

    const wrap = (index) => (index + total) % total;
    function showPile() {
        sheets.forEach((sheet, i) => {
            const depth = wrap(i - top);
            sheet.style.setProperty('--depth', Math.min(depth, 3));
            sheet.style.zIndex = total - depth;
            sheet.classList.toggle('under', depth > 0);
            sheet.classList.toggle('hidden', depth > 2);
            sheet.inert = depth > 0;
        });
        const card = designs[top];
        const [title, meaning, poet] = $('words').children;
        title.textContent = card?.title ?? 'Your card';
        meaning.textContent = card?.meaning ?? 'This one is empty. Write on it, add a photo of the two of you, and send it to her.';
        poet.textContent = card?.poet ?? '';
        $('write').textContent = card ? 'Write on this card' : 'Write a card';
        $('write').href = `cards.html?card=${card?.key ?? 'birthday'}`;
        $('count').textContent = `${top + 1} / ${total}`;
        [top, top + 1, top + 2, top - 1].forEach((i) => drawSheet(wrap(i)));
    }

    // A card thrown to the left goes to the back of the pile; the one before it comes back the same way.
    const away = () => -(pile.getBoundingClientRect().right + 60);
    const pose = (x) => `translateX(${x}px) rotate(${x / 40}deg)`;
    // Only one card is in the air at a time; the one before it lands first.
    let flight = null;
    function land() {
        if (!flight) return;
        flight.onfinish = null;
        flight.cancel();
        flight.effect.target.classList.remove('flying');
        flight = null;
    }
    function fly(sheet, from, to) {
        land();
        if (lessMotion) return;
        sheet.classList.add('flying');
        flight = sheet.animate([{ transform: pose(from) }, { transform: pose(to) }], { duration: 420, easing: 'cubic-bezier(.3, .1, .3, 1)' });
        flight.onfinish = land;
    }
    function turn(step, from = step > 0 ? 0 : away()) {
        if (step > 0) fly(sheets[top], from, away());
        top = wrap(top + step);
        if (step < 0) fly(sheets[top], from, 0);
        showPile();
    }
    $('later').addEventListener('click', () => turn(1));
    $('earlier').addEventListener('click', () => turn(-1));
    pile.addEventListener('keydown', (event) => {
        const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
        if (!step) return;
        event.preventDefault();
        turn(step);
    });

    // Drag to the left for the next card, to the right for the one before.
    let drag = null;
    pile.addEventListener('pointerdown', (event) => {
        if (event.button || !event.isPrimary) return;
        drag = { x: event.clientX, moved: 0, sheet: null };
    });
    pile.addEventListener('pointermove', (event) => {
        if (!drag || !event.isPrimary) return;
        const x = event.clientX - drag.x;
        if (!drag.sheet && Math.abs(x) < 8) return;
        if (!drag.sheet) {
            pile.setPointerCapture(event.pointerId);
            land();
        }
        const sheet = sheets[x < 0 ? top : wrap(top - 1)];
        if (drag.sheet && drag.sheet !== sheet) release(drag.sheet);
        drag.sheet = sheet;
        drag.moved = x;
        drag.at = x < 0 ? x : Math.min(0, away() + x * 2.2);
        sheet.classList.add('flying');
        sheet.style.transform = pose(drag.at);
    });
    function release(sheet) {
        sheet.classList.remove('flying');
        sheet.style.transform = '';
    }
    const drop = (event) => {
        if (!drag) return;
        const { sheet, moved, at } = drag;
        drag = null;
        if (!sheet) return;
        release(sheet);
        const far = event.type === 'pointerup' && Math.abs(moved) > 60;
        if (far) turn(moved < 0 ? 1 : -1, at);
        else if (moved < 0) fly(sheet, at, 0);
        else fly(sheet, at, away());
        // the end of a drag is not a click on the empty card
        const ignore = (click) => click.preventDefault();
        pile.addEventListener('click', ignore, true);
        setTimeout(() => pile.removeEventListener('click', ignore, true));
    };
    pile.addEventListener('pointerup', drop);
    pile.addEventListener('pointercancel', drop);
    pile.addEventListener('dragstart', (event) => event.preventDefault());

    const { at, years: turns } = birthday.onCard();
    const daysTo = Math.round((at - Math.floor(birthday.now() / DAY) * DAY) / DAY);
    $('wishes-for').textContent = `For ${daysTo ? longDate(at) : 'today'}, when she ${daysTo < 0 ? 'turned' : 'turns'} ${turns}. Count the marigolds, the candles and the rings: one for each year.`;

    addEventListener('resize', () => { drawSheet(top); drawSheet(wrap(top + 1)); });
    // the cards are only fetched when the visitor gets near them
    let near = false;
    const watcher = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting || near) return;
        near = true;
        watcher.disconnect();
        showPile();
        // from here on, screen readers say which card is on top when it changes
        $('words').setAttribute('aria-live', 'polite');
    }, { rootMargin: '600px' });
    watcher.observe(pile);
})();
