/* A made-up trip for testing penpen without the real server.
   Nobody here is real, and nothing is read from or written to any Google Sheet.
   The shapes copy what server/Code.gs returns for each function.
   Dates are worked out from today, so the trip is always "happening now":
   it started 2 days ago and ends in 5 days. */

const DAY = 864e5;
function ymd(d) { return d.toISOString().slice(0, 10); }
function label(d, opts) { return d.toLocaleDateString('en-US', Object.assign({ timeZone: 'UTC' }, opts)); }

function makeTrip(now = new Date()) {
  // the browser in check.js runs on UTC (timezoneId), so "today" here matches the app's own today
  const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const at = (offset) => new Date(today.getTime() + offset * DAY);
  const start = at(-2), end = at(5);
  const people = ['Alex', 'Sam', 'Jo'];
  const me = 'Alex';
  const place = { cc: 'PH', name: 'Philippines', cur: 'PHP', sym: '₱', tz: 'Asia/Manila', set: true };
  const tripCard = { name: 'Test trip (fake)', dates: label(start, { month: 'short', day: 'numeric' }) + ' – ' + label(end, { month: 'short', day: 'numeric', year: 'numeric' }) };

  const stopsFor = (offset) => ({
    '-2': [{ time: '14:00', what: 'Land in Cebu', place: 'Mactan-Cebu International Airport', notes: 'Flight PR 1845' },
           { time: '17:00', what: 'Check in', place: 'Harbor View Hotel, Cebu City', notes: '' }],
    '-1': [{ time: '09:00', what: 'Island hopping', place: 'Nalusuan Island, Cordova', notes: 'Bring sunscreen' }],
    '0':  [{ time: '08:30', what: 'Breakfast', place: 'Café Laguna, Cebu City', notes: '' },
           { time: '13:00', what: 'Ferry to Bohol', place: 'Pier 1, Cebu City', notes: 'Tickets in Bookings' },
           { time: '18:00', what: 'Dinner by the beach', place: 'Alona Beach, Panglao', notes: '' }],
    '1':  [{ time: '10:00', what: 'Chocolate Hills', place: 'Carmen, Bohol', notes: '' }],
    '3':  [{ time: '', what: 'Free day', place: 'Panglao, Bohol', notes: '' }, { time: '', what: 'Beach walk', place: 'Alona Beach, Panglao', notes: '' }, { time: '', what: 'Massage', place: 'Panglao, Bohol', notes: '' }],
    '5':  [{ time: '11:00', what: 'Fly home', place: 'Bohol-Panglao International Airport', notes: '' }],
  })[String(offset)] || [];

  let row = 2;
  const days = [-2, -1, 0, 1, 3, 5].map((o) => {
    const d = at(o);
    return { day: ymd(d), label: label(d, { weekday: 'short', month: 'short', day: 'numeric' }), short: label(d, { month: 'short', day: 'numeric' }),
      stops: stopsFor(o).map((s, i) => Object.assign({ row: row++, lat: 10.3 - o * 0.1 + i * 0.01, lng: 123.9 + o * 0.05 }, s)) };
  });
  const todayStops = days.find((d) => d.day === ymd(today)).stops;
  const hm = (t) => t ? { t: (Number(t.slice(0, 2)) % 12 || 12) + ':' + t.slice(3), ap: Number(t.slice(0, 2)) < 12 ? 'AM' : 'PM' } : { t: '', ap: '' };

  const contacts = [
    { row: 2, type: 'Emergency', name: 'Philippine emergency line', forr: 'Everyone', person: '', phone: '911', msg: '', email: '', place: 'Philippines', notes: '' },
    { row: 3, type: 'Hotel', name: 'Harbor View Hotel', forr: 'Everyone', person: 'Front desk', phone: '+63 32 555 0100', msg: '', email: 'stay@example.com', place: 'Cebu City', notes: '' },
    { row: 4, type: 'Driver', name: 'Rico (driver)', forr: 'Everyone', person: 'Rico', phone: '+63 917 555 0199', msg: '', email: '', place: 'Cebu', notes: 'Airport pickups' },
  ];

  const profiles = people.map((n, i) => ({ name: n, role: ['Partner', 'Partner', 'Friend'][i], job: ['Planner', 'Money', 'Photos'][i], avatar: null,
    flight: i === 0 ? 'PR 1845' : '', phone: '+1 555 010' + i, saved: true, isMe: n === me, nicks: i === 1 ? 'Sammy, babe' : '' }));

  const look = [{ row: 7, what: 'Taxi from airport', date: ymd(start), status: '⚠ Who paid?', entry: '', amt: 650, cur: 'PHP', by: '', forr: 'Shared', kind: 'payer' }];

  const settleHtml =
    '<div class="card hero"><div class="lbl">WHO OWES WHO</div><div class="v">Sam pays Alex ₱1,200<br>Jo pays Alex ₱800</div></div>' +
    '<div class="stats"><div class="card"><div class="muted">Total spent</div><div class="v">₱18,400</div><div class="muted">$320</div></div>' +
    '<div class="card"><div class="muted">Not paid yet</div><div class="v">₱4,000</div><div class="muted">$70</div></div>' +
    '<div class="card"><div class="muted">👛 Pocket money</div><div class="v">₱2,350</div><div class="muted">left</div></div></div>' +
    '<div class="card"><b>Who paid what</b><table><tr><th>Person</th><th>Paid</th><th>Fair share</th><th>Balance</th></tr>' +
    '<tr><td><b>Alex</b></td><td>₱8,100</td><td>₱6,100</td><td class="pos">+₱2,000</td></tr>' +
    '<tr><td><b>Sam</b></td><td>₱4,900</td><td>₱6,100</td><td class="neg">−₱1,200</td></tr>' +
    '<tr><td><b>Jo</b></td><td>₱5,400</td><td>₱6,200</td><td class="neg">−₱800</td></tr></table>' +
    '<div class="muted small">+ gets money back · − owes</div></div>';

  const nicks = {};
  const dot = 'data:image/svg+xml;base64,' + Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="400" height="300" fill="#9fd3e3"/><circle cx="300" cy="80" r="40" fill="#f4c46a"/><rect y="200" width="400" height="100" fill="#237566"/></svg>').toString('base64');
  const diaryDays = { me: [], group: [
    { title: 'Sat, Dec 5 · Cebu City', entries: [
      { who: me, time: '3:05 PM', stamp: me + ' · 3:05 PM', text: 'We swam with turtles!\nThe water was so clear.', caption: 'Turtle hi', mine: true, photos: [dot, dot], videos: [] },
      { who: 'Sam', time: '4:10 PM', stamp: 'Sam · 4:10 PM', text: 'Lechon was amazing', caption: '', mine: false, photos: [], videos: [] }] },
    { title: 'Sun, Dec 6 · Bohol', entries: [
      { who: me, time: '9:30 AM', stamp: me + ' · 9:30 AM', text: 'Chocolate Hills!', caption: '', mine: true, photos: [dot], videos: [{ url: 'https://drive.google.com/file/d/x/view', label: '▶ Play video · 0:12', thumb: dot }] }] }] };
  const fns = {
    penpenToday: () => ({
      setup: null,
      hello: { name: me, hi: 'Good morning, ' + me + '!', line: 'Ferry to Bohol at 1 PM today.', label: 'Day 3 of 8', mood: 'sunny',
        weather: { place: 'Cebu City', temp: 30, label: 'Sunny' }, trip: tripCard.name,
        chips: ['Who owes who?', 'What’s the plan today?', 'Lunch 450 pesos, I paid', 'Undo'] },
      me, people, ls: '₱', cur: 'PHP', home: 'USD', place, rate: 57.5,
      next: { title: 'Ferry to Bohol', sub: 'Pier 1, Cebu City', day: label(today, { weekday: 'short', month: 'short', day: 'numeric' }),
        time: '1:00', ap: 'PM', at: today.getTime() + 13 * 36e5, dir: '', place: 'Pier 1, Cebu City' },
      timelineDay: label(today, { weekday: 'short', month: 'short', day: 'numeric' }),
      timeline: todayStops.map((s) => { const l = hm(s.time); return { time: l.t ? l.t + ' ' + l.ap : '', title: s.what, done: false, dir: '' }; }),
      look, settle: 'Sam pays Alex ₱1,200\nJo pays Alex ₱800',
      balances: [{ name: 'Alex', bal: 2000 }, { name: 'Sam', bal: -1200 }, { name: 'Jo', bal: -800 }],
      pocket: { left: 2350, put: 6000, out: 3650 },
      budget: { group: { budget: 60000, spent: 18400, todo: 4000, pct: 0.31, pace: 'On track — day 3 of 8', dayPct: 3 / 8 },
        mine: { budget: 20000, spent: 6100, pct: 0.305, pace: 'On track — day 3 of 8' } },
      mine: { total: 6100, personal: 900, share: 5200, covered: 0, cats: [{ cat: 'Food & Drinks', amt: 2600 }, { cat: 'Transportation', amt: 1900 }, { cat: 'Activities & Tours', amt: 1600 }], hidden: false },
    }),
    penpenMoveStops: (day, order) => { const d = days.find((x) => x.day === day); d.stops = order.map((r) => d.stops.find((s) => s.row === r)); return { plan: { days, today: ymd(today), start: ymd(start), end: ymd(end), open: ymd(today), country: place.name, place } }; },
    penpenPlan: () => ({ days, today: ymd(today), start: ymd(start), end: ymd(end), open: ymd(today), country: place.name, place }),
    penpenDayExtras: () => ({ start: null, end: { name: 'Harbor View Hotel', place: 'Cebu City', moving: false, back: false }, legs: [] }),
    penpenSafety: () => ({ me, here: 'Cebu City', during: true, contacts, live: people.map((n) => ({ name: n, link: '', me: n === me })) }),
    penpenProfiles: () => ({ me, tripType: 'friends', people: profiles, url: '', trip: tripCard, myNicks: Object.assign({}, nicks) }),
    // what the signed-in traveler calls the others (server keeps them per person)
    // the diary book: two days of pages; you (Alex) wrote some entries
    penpenDiaryBook: (kind, page) => {
      const days = diaryDays[kind === 'me' ? 'me' : 'group'];
      const pg = days.length ? Math.max(0, Math.min(days.length - 1, page == null || page < 0 ? days.length - 1 : page)) : -1;
      return { kind, me, page: pg, url: 'https://docs.google.com/document/d/fake/edit', days: days.map(d => ({ title: d.title, n: d.entries.length, who: [...new Set(d.entries.map(e => e.who))], photos: d.entries.reduce((n, e) => n + e.photos.length, 0) })),
        day: pg < 0 ? null : JSON.parse(JSON.stringify(days[pg])) };
    },
    penpenDiaryAdd: (e) => {
      e = e || {}; const days = diaryDays[e.kind === 'me' ? 'me' : 'group'], title = 'Mon, Nov 30 · Dipolog';
      let d = days.find(x => x.title === title); if (!d) { d = { title, entries: [] }; days.push(d); }
      d.entries.push({ who: me, time: '9:15 PM', stamp: me + ' · 9:15 PM', text: String(e.text || ''), caption: String(e.caption || ''), mine: true, photos: e.photo && e.photo.data ? [e.photo.data] : [], videos: [] });
      return { ok: true, kind: e.kind, url: 'https://docs.google.com/document/d/fake/edit', msg: '📔 Saved to ' + (e.kind === 'me' ? 'your private diary' : 'the group diary') };
    },
    penpenDiaryRemove: (kind, title, stamp, what) => {
      const days = diaryDays[kind === 'me' ? 'me' : 'group'], d = days.find(x => x.title === title), e = d && d.entries.find(x => x.stamp === stamp);
      if (!e || !e.mine) throw new Error('You can only delete your own entries.');
      if (what === 'entry') { d.entries.splice(d.entries.indexOf(e), 1); if (!d.entries.length) days.splice(days.indexOf(d), 1); }
      else e.videos = e.videos.filter(v => v.url !== what);
      const i = days.indexOf(d); return fns.penpenDiaryBook(kind, i >= 0 ? i : days.length - 1);
    },
    penpenDiaryEdit: (kind, title, stamp, text) => {
      const days = diaryDays[kind === 'me' ? 'me' : 'group'], d = days.find(x => x.title === title), e = d && d.entries.find(x => x.stamp === stamp);
      if (!e || !e.mine) throw new Error('You can only change your own entries.');
      e.text = String(text || '').trim(); return fns.penpenDiaryBook(kind, days.indexOf(d));
    },
    penpenSaveProfile: (x) => { const p = profiles.find(q => q.name === me); x = x || {}; ['flight', 'phone', 'role', 'job', 'nicks'].forEach(k => { if (x[k] != null) p[k] = String(x[k]); }); if (x.avatar) p.avatar = x.avatar; return fns.penpenProfiles(); },
    penpenSaveNicknames: (m) => { Object.keys(nicks).forEach(k => delete nicks[k]); Object.keys(m || {}).forEach(k => { if (m[k]) nicks[k] = String(m[k]); }); return fns.penpenProfiles(); },
    penpenFormData: () => ({ people, curs: ['PHP', 'USD'], defCur: 'PHP', cats: ['Accommodation', 'Activities & Tours', 'Transportation', 'Food & Drinks', 'Shopping & Other'], today: ymd(today), me }),
    penpenMoneyCats: () => ({ cats: { 'Accommodation': { PHP: 9000 }, 'Food & Drinks': { PHP: 4200 }, 'Transportation': { PHP: 3100 }, 'Activities & Tours': { PHP: 2100 } }, rate: 57.5 }),
    settleWeb: () => settleHtml,
    // the Expenses list (newest first) and its edit/delete Yes/No cards
    penpenExpenseList: () => {
      const d = (o) => label(at(o), { weekday: 'short', month: 'short', day: 'numeric' }), k = (o) => ymd(at(o)), t = (o, h) => at(o).getTime() + h * 36e5;
      const items = [
        { row: 9, key: k(0), date: d(0), what: 'Ferry to Bohol', cat: 'Transportation', amt: 1500, cur: 'PHP', local: 1500, by: 'Alex', forr: 'Shared', paid: 'Paid', status: '✅ Split', entry: 'Sam owes Alex ₱500', notes: 'OceanJet, 3 tickets', addedBy: 'Alex', at: t(0, 9) },
        { row: 8, key: k(0), date: d(0), what: 'Breakfast at Café Laguna', cat: 'Food & Drinks', amt: 1200, cur: 'PHP', local: 1200, by: 'Sam', forr: 'Shared', paid: 'Paid', status: '✅ Split', entry: 'Alex owes Sam ₱400', notes: '', addedBy: 'Sam', at: t(0, 8) },
        { row: 7, key: k(-1), date: d(-1), what: 'Island hopping boat', cat: 'Activities & Tours', amt: 2100, cur: 'PHP', local: 2100, by: 'Jo', forr: 'Shared', paid: 'Paid', status: '✅ Split', entry: '', notes: '', addedBy: 'Jo', at: t(-1, 18) },
        { row: 6, key: k(-1), date: d(-1), what: 'Sunscreen', cat: 'Shopping & Other', amt: 450, cur: 'PHP', local: 450, by: 'Alex', forr: 'Alex', paid: 'Paid', status: '👤 Personal', entry: 'Just for Alex · not in group totals', notes: '', addedBy: 'Alex', at: t(-1, 12) },
        { row: 5, key: k(-2), date: d(-2), what: 'Rebooking fee', cat: 'Transportation', amt: 427, cur: 'PHP', local: 427, by: 'Sam', forr: 'Sam', paid: 'Not yet', status: '⏳ Not paid yet', entry: 'Sam will pay', notes: '', addedBy: 'Sam', at: t(-2, 15) },
        { row: 4, key: k(-2), date: d(-2), what: 'Harbor View Hotel (2 nights)', cat: 'Accommodation', amt: 156.52, cur: 'USD', local: 9000, by: 'Alex', forr: 'Shared', paid: 'Paid', status: '✅ Split', entry: 'Sam owes Alex $52.17', notes: 'Booked on Agoda', addedBy: 'Alex', at: t(-2, 10) },
      ];
      return { sym: '₱', hsym: '$', local: 'PHP', home: 'USD', me, people, total: '₱18,400', totalSub: '$320', notYet: '₱427', notYetSub: '', pocket: '₱650', hasPocket: true,
        cats: [{ name: 'Accommodation', amt: 9000 }, { name: 'Food & Drinks', amt: 4200 }, { name: 'Transportation', amt: 3100 }, { name: 'Activities & Tours', amt: 2100 }],
        owe: [{ from: 'Sam', to: 'Alex', amt: '₱1,200.00' }, { from: 'Jo', to: 'Alex', amt: '₱800.00' }], needs: 1, items };
    },
    penpenAudit: () => ({ ok: true, stamp: label(today, { month: 'short', day: 'numeric', year: 'numeric' }) + ' 11:22 AM',
      checks: [{ ok: true, name: 'Every cost is split exactly', detail: '4 entries, each split to the centavo' }, { ok: true, name: 'Who-owes-who adds up to zero', detail: 'What some get back equals what others owe (difference ₱0.00)' },
        { ok: true, name: 'Dashboard matches penpen’s own recount', detail: 'Recounted every balance from scratch: same numbers' }, { ok: true, name: 'Pocket money adds up', detail: 'Put in ₱0.00 − spent ₱0.00 = ₱0.00 left' },
        { ok: true, name: 'Currencies converted', detail: '1 USD entry converted' }],
      issues: [{ kind: 'dup', row: 5, what: 'Rebooking fee', date: label(at(-2), { weekday: 'short', month: 'short', day: 'numeric' }), detail: 'Same day and amount as “Rebooking fee” — a double entry?' },
        { kind: 'notyet', row: 5, what: 'Rebooking fee', date: label(at(-2), { weekday: 'short', month: 'short', day: 'numeric' }), detail: 'Not paid yet · ₱427.00 · Sam will pay' }],
      settle: [{ from: 'Sam', to: 'Alex', amt: '₱1,200.00' }, { from: 'Jo', to: 'Alex', amt: '₱800.00' }],
      people: [{ name: 'Alex', paid: '₱10,950.00', share: '₱8,950.00', balance: '₱2,000.00', bal: 2000 }, { name: 'Sam', paid: '₱1,200.00', share: '₱2,400.00', balance: '-₱1,200.00', bal: -1200 }, { name: 'Jo', paid: '₱2,100.00', share: '₱2,900.00', balance: '-₱800.00', bal: -800 }],
      total: '₱18,400.00', log: [{ when: '11/29/2026', who: 'Kate', action: 'Deleted', entry: 'Rebooking fee', details: '427 PHP · Kate paid' }, { when: '11/27/2026', who: 'Sam', action: 'Added', entry: 'Rebooking fee', details: '₱427.00 · Sam will pay' }],
      summary: 'All 5 checks passed — the math is right.' }),
    penpenExpenseAsk: (kind, row, what, changes) => kind === 'delete'
      ? { confirm: { id: 'fake-del', kicker: 'DELETE THIS?', title: what, lines: [{ label: '', from: '', to: '427.00 PHP · Sam paid' }], yes: 'Yes, delete it', no: 'No, keep it', danger: true } }
      : { confirm: { id: 'fake-edit', kicker: 'CHANGE THIS?', title: what, lines: Object.keys(changes || {}).map((k) => ({ label: k, from: '(before)', to: String(changes[k]) })), yes: 'Yes, change it', no: 'No' } },
    penpenConfirm: (id, yes) => yes ? { replies: [id === 'fake-del' ? '🗑 Deleted Rebooking fee. Say “undo” if that was a mistake.' : 'Done! Changed.'], changed: true } : { replies: ['Okay, I left it as it was.'] },
    penpenDiaryInfo: () => ({ group: '', me: '' }),
    penpenDiaryVideos: () => [],
  };

  /* top-level actions (not "call") */
  const actions = {
    whoami: () => ({ user: { email: 'alex@example.com', name: me, picture: '' }, member: { email: 'alex@example.com', name: me, role: 'creator' },
      can: ['read', 'write', 'admin'], session: 'fake-session' }),
    trips: () => ({ trips: [{ id: '', name: tripCard.name, role: 'creator' }] }),
    theme: () => ({ theme: '' }),
    setTheme: (a) => ({ theme: a.theme || '' }),
    invite: () => ({ code: 'FAKECODE01' }),
    members: () => ({ members: [{ email: 'alex@example.com', name: 'Alex', role: 'creator' }, { email: 'sam@example.com', name: 'Sam', role: 'crew' }] }),
  };

  return { fns, actions };
}

module.exports = { makeTrip };
