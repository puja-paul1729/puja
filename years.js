// Her birthday, the sums that go with it, and the garland with one marigold for each of her years.
// Used by the main page, the birthday page and the card page.
const birthday = (() => {
    const BORN = { year: 2006, month: 5, day: 17 };

    const HOUR = 36e5;
    const DAY = 864e5;
    const dayOf = (at) => Math.floor(at / DAY) * DAY;
    const on = (year) => Date.UTC(year, BORN.month - 1, BORN.day);
    const born = on(BORN.year);

    // Every date here is the clock on the wall in Bangladesh, 6 hours ahead of UTC all year.
    // She gets a year older at midnight at home, wherever the visitor is.
    const atHome = () => Date.now() + 6 * HOUR;
    // To see a page as it will look on another day, add ?on=2027-05-17 to its address.
    const other = Date.parse(new URLSearchParams(location.search).get('on') ?? '');
    const ahead = Number.isNaN(other) ? 0 : dayOf(other) - dayOf(atHome());
    const now = () => atHome() + ahead;

    // Whole months since she was born, then what is left since the last 17th.
    function age(at) {
        const day = new Date(at);
        let months = (day.getUTCFullYear() - BORN.year) * 12 + day.getUTCMonth() - (BORN.month - 1);
        if (day.getUTCDate() < BORN.day) months -= 1;
        const rest = at - Date.UTC(BORN.year, BORN.month - 1 + months, BORN.day);
        return {
            years: Math.floor(months / 12),
            months: months % 12,
            days: Math.floor(rest / DAY),
            hours: Math.floor(rest / HOUR) % 24,
            minutes: Math.floor(rest / 6e4) % 60,
            seconds: Math.floor(rest / 1000) % 60,
        };
    }

    // The next birthday, or today's: when it is, how old she turns, and how many days are left.
    function next(at) {
        let year = new Date(at).getUTCFullYear();
        if (on(year) < dayOf(at)) year += 1;
        return { at: on(year), years: year - BORN.year, days: (on(year) - dayOf(at)) / DAY };
    }
    // The birthday a card is for. For two weeks after the day, cards are still for that day.
    const onCard = () => next(now() - 14 * DAY);

    // How far she is from her last birthday (0) to her next one (1).
    function grown(at) {
        const { at: end, days, years } = next(at);
        return days ? 1 - (end - at) / (end - on(BORN.year + years - 1)) : 0;
    }

    const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;
    // "20 years", "7 months", "14 days", leaving out what is zero
    const parts = ({ years, months, days }) => {
        const all = [[years, 'year'], [months, 'month'], [days, 'day']].filter(([count]) => count);
        return (all.length ? all : [[0, 'day']]).map(([count, word]) => plural(count, word));
    };
    const list = (words) => (words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} and ${words.at(-1)}`);
    const bangla = (number) => String(number).replace(/\d/g, (digit) => '০১২৩৪৫৬৭৮৯'[digit]);
    // name(at, { weekday: 'long' }) is "Monday"; with 'bn-BD' it is "সোমবার"
    const name = (at, options, language = 'en-GB') => new Intl.DateTimeFormat(language, { timeZone: 'UTC', ...options }).format(at);
    const date = (at) => name(at, { day: 'numeric', month: 'long', year: 'numeric' });

    /* ---------- the garland ---------- */

    const SVG = 'http://www.w3.org/2000/svg';
    function draw(parent, tag, attributes) {
        const made = document.createElementNS(SVG, tag);
        Object.entries(attributes).forEach(([key, value]) => made.setAttribute(key, value));
        parent.append(made);
        return made;
    }

    // Hangs the garland in an <svg> that covers its section. The page needs the #marigold and #bud shapes.
    // pins: where the string is held, in pixels, as { x, y, sag }; sag is how far it drops on the way to the next pin.
    // One flower for each year, evenly along the string; the next one is still a bud, below the last pin.
    function garland(svg, pins, largest = 84) {
        const at = now();
        const { years } = age(at);
        const path = pins.map(({ x, y }, i) => {
            if (!i) return `M${x} ${y}`;
            const from = pins[i - 1];
            return `Q${(from.x + x) / 2} ${(from.y + y) / 2 + from.sag * 2} ${x} ${y}`;
        }).join('');
        svg.replaceChildren();
        const string = draw(svg, 'path', { class: 'string', d: path });
        const step = string.getTotalLength() / Math.max(1, years);
        const size = Math.min(largest, step * 1.08);

        const end = pins.at(-1);
        const drop = size * .95;
        draw(svg, 'path', { class: 'string', d: `M${end.x} ${end.y}v${drop - size * .2}` });
        for (let i = 0; i < years; i += 1) {
            const { x, y } = string.getPointAtLength((i + .5) * step);
            const flower = draw(svg, 'g', { class: `flower${i % 3 === 1 ? ' light' : ''}`, transform: `translate(${x} ${y})`, 'data-year': i + 1, style: `--i:${i}` });
            draw(draw(flower, 'g', { class: 'open' }), 'use', { href: '#marigold', transform: `rotate(${i * 47}) scale(${size / 58})` });
            draw(flower, 'title', {}).textContent = `${i + 1}: ${name(on(BORN.year + i + 1), { weekday: 'long' })}, ${date(on(BORN.year + i + 1))}`;
        }
        // the bud opens a little more every day of the year
        const bud = draw(svg, 'g', { class: 'flower bud', transform: `translate(${end.x} ${end.y + drop})`, style: `--i:${years}` });
        const open = draw(bud, 'g', { class: 'open' });
        const share = .3 + .5 * grown(at);
        draw(open, 'use', { href: '#marigold', transform: `scale(${size / 58 * share})` });
        draw(open, 'use', { href: '#bud', transform: `scale(${size / 58 * (.62 + share * .3)})` });
        draw(bud, 'title', {}).textContent = `${years + 1}: ${name(next(at + DAY).at, { weekday: 'long' })}, ${date(next(at + DAY).at)}`;
        return years;
    }

    return { born, now, age, next, onCard, on: (years) => on(BORN.year + years), lived: (at) => Math.floor((at - born) / DAY), plural, parts, list, bangla, name, date, garland };
})();
