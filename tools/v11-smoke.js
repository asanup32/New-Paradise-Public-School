/* v1.1 smoke test: loads index.html headlessly, logs in as admin, visits
   every new module and checks the rendered text. Reports JS exceptions.
   Usage: node tools/v11-smoke.js */
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const CHROME = process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 9500 + Math.floor(Math.random() * 300);
const PROFILE = path.join(process.env.TEMP, 'npps-v11-' + Date.now());
const PAGE = 'file:///D:/Claude_Code/Projects/new-paradise-public-school-static/index.html';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const chrome = spawn(CHROME, [
  '--headless=new', '--disable-gpu', '--no-sandbox', '--no-first-run',
  '--remote-debugging-port=' + PORT, '--user-data-dir=' + PROFILE,
  '--window-size=1360,1000', 'about:blank'
], { stdio: 'ignore' });

async function main() {
  let target = null;
  for (let i = 0; i < 80 && !target; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: 'PUT' });
      if (res.ok) target = await res.json();
    } catch (e) { /* not up yet */ }
    if (!target) await sleep(200);
  }
  if (!target) throw new Error('Chrome DevTools endpoint did not start');

  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });

  let seq = 0;
  const pending = new Map();
  const exceptions = [];
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.method === 'Runtime.exceptionThrown') {
      const d = msg.params.exceptionDetails;
      exceptions.push((d.exception && d.exception.description) || d.text);
    }
    if (msg.method === 'Log.entryAdded' && msg.params.entry.level === 'error') {
      exceptions.push(msg.params.entry.text);
    }
    if (msg.id && pending.has(msg.id)) {
      const p = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) p.reject(new Error(msg.error.message));
      else p.resolve(msg.result);
    }
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const id = ++seq;
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Log.enable');
  await send('Page.navigate', { url: PAGE });
  await sleep(2000);

  const expr = `(async () => {
    const N = window.NPPS;
    const out = {};
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const submitEnquiry = (sel, values) => {
      const f = document.querySelector(sel);
      Object.keys(values).forEach(k => {
        const el = f.querySelector('[name="' + k + '"]');
        if (el) el.value = values[k];
      });
      f.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    };

    submitEnquiry('[data-enquiry-form="academics"]', {
      studentName: 'Test Child', parentName: 'Test Parent', phone: '9876543210',
      email: 'test@example.com', classInterest: '1', previousSchool: 'Old School',
      message: 'Academic lead'
    });
    await wait(300);
    submitEnquiry('[data-enquiry-form="contact"]', {
      parentName: 'Contact Parent', phone: '9876543211', email: 'c@example.com',
      classInterest: '2', subject: 'Fees', message: 'Contact lead'
    });
    await wait(300);
    const leads = N.d.all('enquiries');
    out.academicLead = leads.some(e => e.source === 'academics' && e.studentName === 'Test Child');
    out.contactLead = leads.some(e => e.source === 'contact' && e.subject === 'Fees');
    out.sourcesDiffer = out.academicLead && out.contactLead;
    out.previousSchool = leads.some(e => e.previousSchool === 'Old School');

    const aboutToggle = document.querySelectorAll('[data-nav-toggle]')[0];
    aboutToggle.click();
    await wait(240);
    out.dropdownOpen = aboutToggle.closest('[data-nav-drop]').classList.contains('open');
    const menuStyle = getComputedStyle(aboutToggle.closest('[data-nav-drop]').querySelector('.nav-menu'));
    out.dropdownVisible = menuStyle.visibility === 'visible' && parseFloat(menuStyle.opacity) > 0.5;
    document.querySelector('[data-page="pillars"]').click();
    await wait(150);
    out.pillarsPage = document.getElementById('page-pillars').classList.contains('active');
    out.noCampusTop = !Array.from(document.querySelectorAll('#siteNav > button')).some(b => b.dataset.page === 'campus');
    out.noParentLogin = !document.body.innerText.includes('Parent login') && !document.body.innerText.includes('Parent & staff login');
    out.noBookTour = !Array.from(document.querySelectorAll('#siteNav button')).some(b => b.textContent.trim() === 'Book a Tour');
    out.campusTop = !!document.querySelector('#siteNav > button[data-page="campus"]');
    const publicPages = ['pillars', 'vision-mission', 'leadership', 'pre-primary', 'primary', 'secondary', 'admission-process', 'campus-facility', 'school-services', 'campus'];
    out.allPublicPages = true;
    for (const p of publicPages) {
      const btn = document.querySelector('#siteNav [data-page="' + p + '"]');
      if (!btn) { out.allPublicPages = false; continue; }
      btn.click();
      await wait(40);
      if (!document.getElementById('page-' + p).classList.contains('active')) out.allPublicPages = false;
    }
    document.querySelector('[data-page="home"]').click();
    await wait(100);

    const login = N.auth.login('admin', 'admin123');
    if (login.error) return { fatal: login.error };
    N.app.showApp();

    const views = ['structure', 'accounts', 'books', 'curriculum', 'transport', 'stock', 'examinations'];
    views.forEach(v => {
      N.app.go(v);
      out[v] = (document.querySelector('#viewRoot').innerText || '').replace(/\\s+/g, ' ').slice(0, 80);
    });

    N.app.go('examinations');
    N.app.state.tab = 'admit'; N.app.render();
    out.admit = (document.querySelector('#viewRoot').innerText || '').includes('ADMIT CARD');
    N.app.state.tab = 'results'; N.app.render();
    out.results = (document.querySelector('#viewRoot').innerText || '').toLowerCase().includes('subjects recorded');
    N.app.state.tab = 'card'; N.app.render();
    out.resultCard = (document.querySelector('#viewRoot').innerText || '').includes('RESULT CARD');
    N.app.state.tab = 'papers'; N.app.render();
    out.papers = (document.querySelector('#viewRoot').innerText || '').includes('Question papers');

    N.app.go('students');
    out.students = (document.querySelector('#viewRoot').innerText || '').includes('Aarav');
    N.app.go('fees');
    out.fees = (document.querySelector('#viewRoot').innerText || '').includes('Fees');

    const s = N.d.all('students').find(x => x.name === 'Aarav Singh');
    out.accountNo = s && s.accountNo;
    out.accountsAssigned = N.d.all('students').every(x => /^NPPS-\\d{4}-\\d{3}$/.test(x.accountNo || ''));
    out.galleryItems = N.d.all('gallery').length;
    out.books = N.d.all('books').length;
    out.curriculum = N.d.all('curriculum').length;
    out.routes = N.d.all('transport').length;
    out.stock = N.d.all('stock').length;
    out.timetable = N.d.all('timetables').length;
    out.publicGallery = N.views.publicGallery().length;
    out.version = N.VERSION;

    const statement = N.views.feeStatement(s.id);
    out.statement = statement.includes('FEE STATEMENT') && statement.includes(s.accountNo);

    out.landingHero = !!document.querySelector('.lp-hero h1') &&
      document.querySelector('.lp-hero h1').textContent.indexOf('Curiosity') >= 0;
    out.landingStats = document.querySelector('#homeStatStudents').textContent !== '—';
    out.landingEvents = document.querySelectorAll('#homeEvents .lp-event').length > 0;
    out.landingGallery = document.querySelectorAll('#homeScroller .lp-scroller-item').length >= 8;
    out.scrollerGroups = document.querySelectorAll('#homeScroller .lp-scroller-group').length === 2;

    N.app.go('enquiries');
    const enqText = (document.querySelector('#viewRoot').innerText || '').toLowerCase();
    out.enquiriesView = enqText.includes('academics') && enqText.includes('contact');
    out.enquiriesBadge = !!document.querySelector('#sideNav .nav-count');

    const officeForm = document.querySelector('form[data-form="office-settings"]');
    if (officeForm) {
      const email = officeForm.querySelector('[name="officeEmail"]');
      if (email) email.value = 'office@example.com';
      officeForm.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      await wait(120);
    }
    out.officeEmailSaved = N.notify.config().email === 'office@example.com';

    N.app.go('settings');
    const siteForm = document.querySelector('form[data-form="site-settings"]');
    if (siteForm) {
      siteForm.querySelector('[name="admissionsLabel"]').value = 'Test Admissions';
      siteForm.querySelector('[name="showAdmissions"]').value = 'no';
      siteForm.querySelector('[name="showAcademicsAdmission"]').value = 'no';
      siteForm.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      await wait(150);
    }
    const site = N.settings.get().site || {};
    out.siteSettingsSaved = site.admissionsLabel === 'Test Admissions' &&
      site.showAdmissions === false && site.showAcademicsAdmission === false;
    out.academicsHidden = document.getElementById('academics-admission').classList.contains('hidden');
    out.heroPillHidden = document.querySelector('.lp-pill').classList.contains('hidden');
    return out;
  })()`;

  const res = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
  const value = res.result && res.result.value;
  if (!value || !Object.keys(value).length) console.log('RAW EVAL: ' + JSON.stringify(res).slice(0, 3000));

  const writeExpr = `(async () => {
    const N = window.NPPS;
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const count = k => N.d.all(k).length;
    const open = a => document.querySelector('[data-action="' + a + '"]').click();
    const fill = (n, v) => { document.querySelector('#modalForm [name="' + n + '"]').value = v; };
    const submit = () => {
      document.querySelector('#modalForm').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      return wait(150);
    };
    const out = {};

    N.app.go('books');
    const b0 = count('books');
    open('add-book'); fill('bookName', 'v11 Test Book'); fill('publisher', 'Test'); fill('lessons', '5'); await submit();
    out.bookAdded = count('books') === b0 + 1;

    N.app.go('stock');
    const s0 = count('stock');
    open('add-stock'); fill('goods', 'v11 Test Item'); fill('quantity', '3'); fill('requirement', '5'); await submit();
    out.stockAdded = count('stock') === s0 + 1;

    N.app.go('examinations');
    N.app.state.tab = 'timetable'; N.app.render();
    const t0 = count('timetables');
    open('add-timetable'); fill('date', '2026-12-20'); await submit();
    out.timetableAdded = count('timetables') === t0 + 1;

    N.app.state.tab = 'papers'; N.app.render();
    const p0 = count('papers');
    open('add-paper');
    const file = new File(['%PDF-1.4 test'], 'test-paper.pdf', { type: 'application/pdf' });
    const dt = new DataTransfer(); dt.items.add(file);
    document.querySelector('#modalForm [name="paperFile"]').files = dt.files;
    await submit();
    out.paperAdded = count('papers') === p0 + 1;
    out.paperFileStored = out.paperAdded && !!N.files.get(N.d.all('papers')[0].fileId);

    N.app.go('structure');
    out.scrollerManager = !!document.querySelector('.scroller-admin-grid');
    const sc0 = count('scroller');
    open('add-scroller');
    fill('title', 'v1.3 Test Photo');
    const pngB64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Wl2lS8AAAAASUVORK5CYII=';
    const pngBytes = Uint8Array.from(atob(pngB64), c => c.charCodeAt(0));
    const stripFile = new File([pngBytes], 'strip.png', { type: 'image/png' });
    const sdt = new DataTransfer(); sdt.items.add(stripFile);
    document.querySelector('#modalForm [name="photo"]').files = sdt.files;
    await wait(250);
    await submit();
    await wait(250);
    out.scrollerAdded = count('scroller') === sc0 + 1;
    out.scrollerRendered = document.querySelectorAll('#homeScroller .lp-scroller-item').length >= 8;

    N.auth.logout(); N.auth.login('teacher1', 'teacher123'); N.app.showApp();
    const nav = Array.from(document.querySelectorAll('#sideNav [data-view]')).map(b => b.dataset.view);
    out.teacherNav = nav;
    out.teacherNoFees = nav.indexOf('fees') < 0 && nav.indexOf('accounts') < 0;
    out.teacherHasExams = nav.indexOf('examinations') >= 0;
    N.app.go('examinations'); N.app.state.tab = 'timetable'; N.app.render();
    out.teacherClass = (document.querySelector('#viewRoot').innerText || '').includes('Class 5');
    out.teacherNoDelete = !document.querySelector('[data-action="del-timetable"]');
    return out;
  })()`;

  const wres = await send('Runtime.evaluate', { expression: writeExpr, returnByValue: true, awaitPromise: true });
  const writes = wres.result && wres.result.value;
  if (!writes || !Object.keys(writes).length) console.log('RAW WRITE EVAL: ' + JSON.stringify(wres).slice(0, 3000));
  console.log('WRITE/ROLE: ' + JSON.stringify(writes, null, 2));
  const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  const outPath = path.join(__dirname, '..', 'shots', 'v1.1-smoke.png');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, Buffer.from(shot.data, 'base64'));

  console.log(JSON.stringify(value, null, 2));
  console.log('exceptions: ' + (exceptions.length ? JSON.stringify(exceptions, null, 2) : 'none'));
  console.log('screenshot: ' + outPath);

  ws.close();
  chrome.kill();

  const checks = value && !value.fatal &&
    value.academicLead && value.contactLead && value.sourcesDiffer && value.previousSchool &&
    value.dropdownOpen && value.dropdownVisible && value.pillarsPage && value.noParentLogin &&
    value.noBookTour && value.campusTop && value.allPublicPages &&
    value.enquiriesView && value.enquiriesBadge && value.officeEmailSaved &&
    value.siteSettingsSaved && value.academicsHidden && value.heroPillHidden &&
    value.accountsAssigned && value.admit && value.results && value.resultCard &&
    value.papers && value.statement && value.galleryItems > 0 && value.timetable > 0 &&
    value.landingHero && value.landingStats && value.landingEvents && value.landingGallery &&
    value.scrollerGroups &&
    writes && writes.bookAdded && writes.stockAdded && writes.timetableAdded &&
    writes.paperAdded && writes.paperFileStored && writes.scrollerManager &&
    writes.scrollerAdded && writes.scrollerRendered && writes.teacherNoFees &&
    writes.teacherHasExams && writes.teacherClass && writes.teacherNoDelete;
  if (!checks || exceptions.length) process.exit(1);
}

main().catch((err) => {
  console.error('ERROR: ' + err.message);
  try { chrome.kill(); } catch (e) {}
  process.exit(1);
});
