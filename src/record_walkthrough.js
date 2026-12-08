// Records a captioned walkthrough of the Childcare Cost Explorer with Playwright, then ffmpeg makes the MP4.
// Usage: node src/record_walkthrough.js  (after src/build_dashboard.py). Needs Playwright's Chromium and ffmpeg on PATH.
const path = require('path');
const { execFileSync } = require('child_process');
const { pathToFileURL } = require('url');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..');
const URL = pathToFileURL(path.join(ROOT, 'outputs', 'WWW_Childcare_Cost_Explorer.html')).href;
const RAW = path.join(ROOT, 'outputs', 'video_raw');
const MP4 = path.join(ROOT, 'outputs', 'WWW_Dashboard_Walkthrough_silent.mp4');
let TRIM = 0;
const W = 1280, H = 720;

const OVERLAY = `
#__cap{position:fixed;left:50%;bottom:28px;transform:translateX(-50%);max-width:980px;width:max-content;z-index:99999;
  background:rgba(31,58,95,.95);color:#fff;font:600 21px/1.4 Lato,Carlito,sans-serif;padding:14px 24px;border-radius:10px;
  box-shadow:0 6px 24px rgba(0,0,0,.25);opacity:0;transition:opacity .35s;text-align:center;border-left:6px solid #E07A3F}
#__cap.on{opacity:1}
#__cur{position:fixed;left:0;top:0;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;z-index:100000;pointer-events:none;
  background:rgba(224,122,63,.35);border:2px solid #E07A3F;transition:transform .15s}
#__cur.down{transform:scale(.7)}
#__card{position:fixed;inset:0;z-index:100001;background:#1F3A5F;color:#fff;display:flex;flex-direction:column;justify-content:center;
  padding:0 110px;font-family:Lato,Carlito,sans-serif;opacity:0;transition:opacity .5s;pointer-events:none}
#__card.on{opacity:1}
#__card .b{font-size:15px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:#C9D6E6;display:flex;gap:10px;align-items:center}
#__card .b i{width:12px;height:12px;background:#E07A3F;display:inline-block}
#__card h1{font-size:54px;font-weight:900;margin:14px 0 10px}
#__card p{font-size:24px;color:#D6E0EC;margin:0;max-width:900px;line-height:1.45}
.__hl{outline:4px solid #E07A3F !important;outline-offset:4px;border-radius:8px;transition:outline-color .3s}`;

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, 
    recordVideo: { dir: RAW, size: { width: W, height: H } } });
  const page = await ctx.newPage(); const T0 = Date.now();
  await page.goto(URL); await page.waitForTimeout(1200);
  await page.addStyleTag({ content: OVERLAY });
  await page.evaluate(() => {
    for (const id of ['__cap', '__cur', '__card']) { const d = document.createElement('div'); d.id = id; document.body.appendChild(d); }
    const cur = document.getElementById('__cur');
    addEventListener('mousemove', e => { cur.style.left = e.clientX + 'px'; cur.style.top = e.clientY + 'px'; }, true);
    addEventListener('mousedown', () => cur.classList.add('down'), true);
    addEventListener('mouseup', () => cur.classList.remove('down'), true);
  });
  const wait = ms => page.waitForTimeout(ms);
  let mx = W / 2, my = H / 2;
  const move = async (x, y, steps = 25) => { await page.mouse.move(x, y, { steps }); mx = x; my = y; };
  const cap = async (t) => { await page.evaluate(t => { const c = document.getElementById('__cap'); c.classList.remove('on');
      setTimeout(() => { c.innerHTML = t; if (t) c.classList.add('on'); }, t ? 250 : 0); }, t); await wait(400); };
  const card = async (html, on) => page.evaluate(([h, on]) => { const c = document.getElementById('__card'); if (h) c.innerHTML = h; c.classList.toggle('on', on); }, [html, on]);
  const hl = (sel, on) => page.evaluate(([s, on]) => document.querySelector(s).classList.toggle('__hl', on), [sel, on]);
  const scrollTo = async (yTarget, ms = 1200) => {          // eased scroll so the video doesn't jump
    await cap(''); const y0 = await page.evaluate(() => scrollY), n = Math.round(ms / 30);
    for (let k = 1; k <= n; k++) { const t = k / n, e = t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
      await page.evaluate(y => scrollTo(0, y), y0 + (yTarget - y0) * e); await wait(30); }
  };
  const topOf = sel => page.evaluate(s => document.querySelector(s).getBoundingClientRect().top + scrollY, sel);
  const center = sel => page.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, sel);
  const choose = async (sel, value) => { const [x, y] = await center(sel); await move(x, y); await page.mouse.down(); await wait(120); await page.mouse.up();
    await wait(250); await page.selectOption(sel, value); await wait(700); };
  // screen point inside a county on the map (checked with elementFromPoint so a ragged shape still gets hit)
  const countyPoint = (st, fips) => page.evaluate(([st, fips]) => {
    const feats = geoByState[st].filter(f => D.fips.indexOf(f.id) >= 0);
    const paths = [...document.querySelectorAll('#p-map path')];
    const p = paths[feats.findIndex(f => f.id === fips)]; const r = p.getBoundingClientRect();
    for (const [fx, fy] of [[.5, .5], [.45, .55], [.55, .45], [.4, .4], [.6, .6]]) {
      const x = r.left + r.width * fx, y = r.top + r.height * fy; if (document.elementFromPoint(x, y) === p) return [x, y]; }
    return [r.left + r.width / 2, r.top + r.height / 2]; }, [st, fips]);

  // ---------------------------------------------------------------- 0. title card
  await page.selectOption('#county', 'ALL'); await wait(600);       // start from the statewide view
  await page.evaluate(() => scrollTo(0, 0));
  await card(`<div class="b"><i></i>Wasatch Wonder Works | People Analytics</div><h1>Childcare Cost Explorer</h1>
    <p>A quick tour of the interactive dashboard for HR and Finance - the county-level detail behind the business case.</p>`, true);
  await wait(600); TRIM = (Date.now() - T0) / 1000; await wait(3600); await card(null, false); await wait(700);
  await move(W / 2, 260, 10);

  // ---------------------------------------------------------------- 1. statewide view
  await cap('We start with the big picture: Utah, all 29 counties, 2018.');
  const [cx] = await center('#county'); await move(cx, 210); await wait(3000);
  await hl('#banner', true);
  await cap('First thing on the page is a heads-up: Utah reports only two infant-care prices, so county differences mostly reflect income.');
  await wait(5200); await hl('#banner', false);
  await hl('.kpi:nth-child(1)', true);
  await cap('The median Utah county spends 15% of its income on infant care - more than double the 7% federal benchmark.');
  await move(200, 420); await wait(5000); await hl('.kpi:nth-child(1)', false);
  await hl('.kpi:nth-child(4)', true);
  await cap('And 124,803 Utah households with a child under six have two parents but only one paycheck.');
  await move(1060, 420); await wait(4800); await hl('.kpi:nth-child(4)', false);

  // ---------------------------------------------------------------- 2. map + ranking
  await scrollTo(await topOf('.grid') - 20);
  await cap('Every Utah county with a 2018 price is over the line. Iron is the priciest at 20.3% of income, Summit the cheapest at 9.5%.');
  await move(...(await center('#i-rank'))); await wait(5500);
  await cap('Hover any county for its price, income, and where that price came from.');
  for (const f of ['49043', '49049', '49011', '49035']) { const [x, y] = await countyPoint('UT', f); await move(x, y, 30); await wait(1500); }

  // ---------------------------------------------------------------- 3. drill into Salt Lake
  await cap('Click a county and it turns orange in every chart, and every headline rewrites itself for that county.');
  { const [x, y] = await countyPoint('UT', '49035'); await move(x, y, 8); await page.mouse.down(); await wait(120); await page.mouse.up(); }
  await wait(1200); await move(...(await center('#i-rank')), 30); await wait(3600);
  await scrollTo(0, 900);
  await hl('.kpis', true);
  await cap('Salt Lake County: 13.4% of income, or $9,522 a year for center-based infant care.');
  await move(420, 420); await wait(5000); await hl('.kpis', false);

  // ---------------------------------------------------------------- 4. scatter + dumbbell
  await scrollTo(await topOf('#i-scat') - 70, 1400);
  await cap('Does cost predict who works? Not really (r = 0.18 across 21 counties). That\'s why our pitch is about keeping the people we have.');
  await move(...(await center('#i-scat'))); await wait(6200);
  await cap('In Salt Lake, home-based care runs $1,872 a year less than a center - useful when we pick a daycare partner.');
  await move(...(await center('#i-dumb'))); await wait(5500);

  // ---------------------------------------------------------------- 5. data quality
  await scrollTo(await topOf('.panel.wide') - 120, 1100);
  await hl('.panel.wide', true);
  await cap('It also owns its weak spots: not one Utah county has a 2018 price that needed no adjustment.');
  await move(640, 470); await wait(5800); await hl('.panel.wide', false);

  // ---------------------------------------------------------------- 6. another state
  await scrollTo(0, 1200);
  await cap('Pick another state and the whole page reshapes. Here\'s North Carolina.');
  await choose('#state', 'NC'); await wait(1000); await choose('#county', 'ALL'); await wait(1600);
  await scrollTo(await topOf('.grid') - 20, 1200);
  await cap('Hatched bars flag prices that are statewide figures rather than local surveys. Same story: 99 of 99 counties are over the line.');
  await move(...(await center('#n-rank'))); await wait(6500);

  // ---------------------------------------------------------------- 7. end card
  await cap('');
  await card(`<div class="b"><i></i>The takeaway</div><h1>The cost is real everywhere.</h1>
    <p>Childcare eats 15% to 19% of a typical family's income in both states. For Wasatch Wonder Works, that makes a childcare benefit a retention play - see the executive deck for the ask.</p>`, true);
  await wait(5500);
  const video = await page.video().path();
  await ctx.close(); await browser.close();
  // trim the page-load lead-in so the video opens on the title card, fade out the ending, encode H.264
  const dur = parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', video]).toString());
  const len = (dur - TRIM - 0.2).toFixed(2);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', TRIM.toFixed(2), '-i', video, '-t', len,
    '-vf', `fps=30,format=yuv420p,fade=t=out:st=${(len - 0.8).toFixed(2)}:d=0.8`,
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-movflags', '+faststart', '-an', MP4]);
  console.log('written', MP4);
})();
