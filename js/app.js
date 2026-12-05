/* ═══════════════════════════════════════════════════════════
   New Paradise Public School — controller
   Routing, role guards, modals, forms, tables, public site.
   ═══════════════════════════════════════════════════════════ */
window.NPPS = window.NPPS || {};
(function (N) {
  'use strict';

  var u = N.util, esc = u.esc;
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  var state = { view: 'overview', params: {}, tab: null, marks: {}, att: {}, report: {}, promo: {}, exam: {}, galleryCat: '', booksClass: '5' };
  N.app = { state: state };

  /* ── navigation map (also the access-control list) ────── */
  var NAV = {
    admin: [
      { key: 'overview', label: 'Dashboard', icon: '▦' },
      { key: 'students', label: 'Students', icon: '🎓' },
      { key: 'teachers', label: 'Teachers', icon: '👩‍🏫' },
      { key: 'clerks', label: 'Clerks', icon: '🗂' },
      { key: 'fees', label: 'Fees', icon: '💰' },
      { key: 'accounts', label: 'Student accounts', icon: '🧾' },
      { key: 'structure', label: 'Structure & gallery', icon: '🏫' },
      { key: 'books', label: 'Books & syllabus', icon: '📚' },
      { key: 'curriculum', label: 'Annual curriculum', icon: '🗓' },
      { key: 'transport', label: 'Transport', icon: '🚐' },
      { key: 'stock', label: 'Stock register', icon: '📦' },
      { key: 'examinations', label: 'Examination', icon: '🎯' },
      { key: 'marks', label: 'Marks', icon: '📝' },
      { key: 'attendance', label: 'Attendance', icon: '✅' },
      { key: 'notices', label: 'Notice board', icon: '📌' },
      { key: 'enquiries', label: 'Enquiries', icon: '📨' },
      { key: 'promotions', label: 'Promotions', icon: '🔁' },
      { key: 'reports', label: 'Reports', icon: '📊' },
      { key: 'settings', label: 'Site settings', icon: '⚙️' },
      { key: 'profile', label: 'My profile', icon: '👤' }
    ],
    clerk: [
      { key: 'overview', label: 'Dashboard', icon: '▦' },
      { key: 'students', label: 'Students', icon: '🎓' },
      { key: 'teachers', label: 'Teachers', icon: '👩‍🏫' },
      { key: 'fees', label: 'Fees', icon: '💰' },
      { key: 'accounts', label: 'Student accounts', icon: '🧾' },
      { key: 'enquiries', label: 'Enquiries', icon: '📨' },
      { key: 'structure', label: 'Structure & gallery', icon: '🏫' },
      { key: 'books', label: 'Books & syllabus', icon: '📚' },
      { key: 'transport', label: 'Transport', icon: '🚐' },
      { key: 'marks', label: 'Marks (view)', icon: '📝' },
      { key: 'attendance', label: 'Attendance (view)', icon: '✅' },
      { key: 'profile', label: 'My profile', icon: '👤' }
    ],
    teacher: [
      { key: 'overview', label: 'Dashboard', icon: '▦' },
      { key: 'students', label: 'My class', icon: '🎓' },
      { key: 'structure', label: 'School gallery', icon: '🏫' },
      { key: 'books', label: 'Books & syllabus', icon: '📚' },
      { key: 'examinations', label: 'Examination', icon: '🎯' },
      { key: 'marks', label: 'Marks entry', icon: '📝' },
      { key: 'attendance', label: 'Attendance', icon: '✅' },
      { key: 'profile', label: 'My profile', icon: '👤' }
    ]
  };

  var TITLES = {
    overview: 'Dashboard', students: 'Students', studentProfile: 'Student profile',
    teachers: 'Teachers', teacherProfile: 'Teacher profile', clerks: 'Clerks',
    fees: 'Fees', marks: 'Marks', attendance: 'Attendance', notices: 'Notice board',
    promotions: 'Promotions & academic years', reports: 'Reports', profile: 'My profile',
    accounts: 'Student accounts', structure: 'School structure & gallery', books: 'Books & syllabus',
    curriculum: 'Annual curriculum', transport: 'Transport', stock: 'Stock register',
    examinations: 'Examination', enquiries: 'Admission & contact enquiries',
    settings: 'Public site settings'
  };

  /* ═══════════════════ UI KIT ═══════════════════ */
  N.ui = {
    toast: function (msg, type) {
      var host = document.getElementById('toasts');
      if (!host) return;
      var t = document.createElement('div');
      t.className = 'toast ' + (type || 'ok');
      t.textContent = msg;
      host.appendChild(t);
      setTimeout(function () {
        t.classList.add('out');
        setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 300);
      }, 2800);
    },

    modal: function (opts) {
      var host = document.getElementById('modalHost');
      host.innerHTML =
        '<div class="modal-backdrop" data-backdrop>' +
        '<div class="modal ' + (opts.size || '') + '" role="dialog" aria-modal="true">' +
        '<div class="modal-head"><h2>' + esc(opts.title || '') + '</h2>' +
        '<button class="icon-btn" type="button" data-close aria-label="Close">×</button></div>' +
        '<div class="modal-body">' + (opts.body || '') + '</div>' +
        (opts.footer ? '<div class="modal-foot">' + opts.footer + '</div>' : '') +
        '</div></div>';
      document.body.classList.add('modal-open');
      var backdrop = host.querySelector('[data-backdrop]');
      var close = function () {
        host.innerHTML = '';
        document.body.classList.remove('modal-open');
      };
      backdrop.addEventListener('click', function (e) { if (e.target === backdrop) close(); });
      $$('[data-close]', host).forEach(function (b) { b.addEventListener('click', close); });
      return { root: host.querySelector('.modal'), close: close };
    },

    formModal: function (title, fieldsHtml, onSubmit, opts) {
      opts = opts || {};
      var m = N.ui.modal({
        title: title,
        size: opts.size,
        body: '<form id="modalForm" novalidate>' + fieldsHtml +
          '<div class="form-error" data-form-error hidden></div></form>',
        footer: '<button class="btn ghost" type="button" data-close>Cancel</button>' +
          '<button class="btn" type="submit" form="modalForm">' + esc(opts.submitLabel || 'Save') + '</button>'
      });
      var form = m.root.querySelector('#modalForm');
      var err = form.querySelector('[data-form-error]');
      N.ui.wireImages(form);
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        err.hidden = true;
        var data = {};
        var fd = new FormData(form);
        fd.forEach(function (value, key) { data[key] = value; });
        Promise.resolve()
          .then(function () { return onSubmit(data, form); })
          .then(function (keep) {
            if (keep === false) return;
            m.close();
          })
          .catch(function (ex) {
            err.textContent = ex && ex.message ? ex.message : 'Something went wrong.';
            err.hidden = false;
            err.scrollIntoView({ block: 'nearest' });
          });
      });
      return m;
    },

    confirm: function (message, opts) {
      opts = opts || {};
      return new Promise(function (resolve) {
        var answered = false;
        var m = N.ui.modal({
          title: opts.title || 'Please confirm',
          size: 'modal-sm',
          body: '<p style="margin:0">' + esc(message) + '</p>',
          footer: '<button class="btn ghost" type="button" data-answer="no">Cancel</button>' +
            '<button class="btn danger" type="button" data-answer="yes">' + esc(opts.ok || 'Delete') + '</button>'
        });
        m.root.querySelector('[data-answer="yes"]').addEventListener('click', function () {
          answered = true; m.close(); resolve(true);
        });
        m.root.querySelector('[data-answer="no"]').addEventListener('click', function () {
          answered = true; m.close(); resolve(false);
        });
        m.root.querySelector('.modal-head [data-close]').addEventListener('click', function () {
          if (!answered) { answered = true; resolve(false); }
        });
      });
    },

    wireImages: function (form) {
      $$('input[data-image]', form).forEach(function (input) {
        input.addEventListener('change', function () {
          var prev = form.querySelector('[data-image-preview]');
          var file = input.files && input.files[0];
          if (!file || !prev) return;
          var r = new FileReader();
          r.onload = function () { prev.src = r.result; };
          r.readAsDataURL(file);
        });
      });
    }
  };

  /* ═══════════════════ PUBLIC SITE ═══════════════════ */
  function noticeCard(n) {
    return '<article class="notice' + (n.pinned ? ' pinned' : '') + '">' +
      '<h3>' + esc(n.title) + '</h3>' +
      '<time>' + esc(u.fmtDate(n.date)) + ' · ' + esc(n.author || 'School') + '</time>' +
      '<p>' + esc(n.body) + '</p></article>';
  }

  function renderNotices() {
    var published = N.notices.published();
    var home = $('#homeNotices');
    if (home) {
      home.innerHTML = published.slice(0, 3).map(noticeCard).join('') ||
        '<p class="muted">No notices published yet.</p>';
    }
    var pub = $('#publicNotices');
    if (pub) {
      pub.innerHTML = published.map(noticeCard).join('') ||
        '<p class="muted">No notices published yet.</p>';
    }
  }

  function renderPublicGallery() {
    var host = $('#publicGallery');
    if (host) host.innerHTML = N.views.publicGallery();
  }

  function setText(sel, value) {
    var el = $(sel);
    if (el) el.textContent = value;
  }

  function renderHomeTicker() {
    var el = $('#homeTicker');
    if (!el) return;
    var titles = N.notices.published().slice(0, 4).map(function (n) { return n.title; });
    if (!titles.length) titles.push('Admissions open for 2026–27 · Nursery to Class 8');
    var text = titles.join('  •  ') + '  •  ';
    el.textContent = text + text;
  }

  function renderHomeEvents() {
    var host = $('#homeEvents');
    if (!host) return;
    var all = N.d.all('curriculum').filter(function (c) { return c.events; })
      .sort(function (a, b) { return a.month.localeCompare(b.month); });
    var now = u.thisMonth();
    var upcoming = all.filter(function (c) { return c.month >= now; });
    var list = (upcoming.length ? upcoming : all).slice(0, 4);
    host.innerHTML = list.length ? list.map(function (c) {
      var d = new Date(c.month + '-01T00:00:00');
      var mon = isNaN(d) ? '—' : d.toLocaleDateString('en-IN', { month: 'short' });
      var yr = isNaN(d) ? '' : String(d.getFullYear());
      return '<div class="lp-event"><div class="lp-event-date"><b>' + esc(mon) + '</b><span>' + esc(yr) + '</span></div>' +
        '<div class="lp-event-body"><strong>' + esc(c.events) + '</strong><small>' +
        esc(c.workingDays) + ' working days · ' + esc(c.leaves) + ' leaves</small></div></div>';
    }).join('') : '<p class="muted small">Calendar coming soon.</p>';
  }

  function renderHomeGallery() {
    var host = $('#homeGallery');
    if (!host) return;
    var items = N.d.all('gallery').slice(0, 4);
    host.innerHTML = items.length ? items.map(function (g) {
      return '<figure><img src="' + esc(g.photo || '') + '" alt="' + esc(g.title) + '">' +
        '<figcaption>' + esc(g.title) + '</figcaption></figure>';
    }).join('') : '<div class="empty">Campus photos coming soon.</div>';
  }

  function renderHomeScroller() {
    var host = $('#homeScroller');
    if (!host) return;
    var items = N.d.all('scroller')
      .filter(function (s) { return s.active !== false; })
      .sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
    if (!items.length) {
      host.innerHTML = '<div class="lp-scroller-empty">Campus photos coming soon.</div>';
      return;
    }
    var group = items.map(function (s) {
      return '<figure class="lp-scroller-item">' +
        '<img src="' + esc(s.photo || '') + '" alt="' + esc(s.title) + '">' +
        '<figcaption>' + esc(s.title) + '</figcaption></figure>';
    }).join('');
    host.innerHTML = '<div class="lp-scroller-group">' + group + '</div>' +
      '<div class="lp-scroller-group" aria-hidden="true">' + group + '</div>';
  }

  function renderHomeDynamic() {
    var students = N.ctx.activeStudents().length;
    var teachers = N.d.all('teachers').filter(function (t) { return t.status !== 'left'; }).length;
    var years = Math.max(0, new Date().getFullYear() - 2017);
    setText('#homeStatStudents', students);
    setText('#homeStatStudents2', students);
    setText('#homeStatTeachers', teachers);
    setText('#homeStatTeachers2', teachers);
    setText('#homeStatYears', years + '+');
    renderHomeTicker();
    renderHomeEvents();
    renderHomeGallery();
    renderHomeScroller();
  }

  function closeNavDrops() {
    $$('[data-nav-drop]').forEach(function (d) { d.classList.remove('open'); });
    $$('[data-nav-toggle]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
  }

  function showPage(name, target) {
    document.body.classList.toggle('public-home', name === 'home');
    $$('.page').forEach(function (p) {
      p.classList.toggle('active', p.id === 'page-' + name);
    });
    $$('#siteNav button').forEach(function (b) {
      b.classList.toggle('active', b.dataset.page === name);
    });
    $$('#siteNav .nav-drop').forEach(function (d) {
      d.classList.toggle('active', !!d.querySelector('[data-page="' + name + '"]'));
    });
    var nav = $('#siteNav');
    if (nav) nav.classList.remove('open');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (target) {
      setTimeout(function () {
        var el = document.getElementById(target);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 90);
    }
  }

  function showPublic() {
    $('#app').classList.add('hidden');
    $('#publicSite').classList.remove('hidden');
    var user = N.auth.current();
    var btn = $('#loginBtn');
    if (btn) btn.textContent = user ? 'Dashboard' : 'Login';
  }

  function showApp() {
    var user = N.auth.current();
    if (!user) { openLogin(); return; }
    $('#publicSite').classList.add('hidden');
    $('#app').classList.remove('hidden');
    state.view = 'overview';
    state.params = {};
    state.tab = null;
    render();
  }

  /* ═══════════════════ LOGIN ═══════════════════ */
  function openLogin() {
    $('#loginModal').classList.remove('hidden');
    document.body.classList.add('modal-open');
    setTimeout(function () {
      var input = $('#loginForm input[name="username"]');
      if (input) input.focus();
    }, 60);
  }

  function closeLogin() {
    $('#loginModal').classList.add('hidden');
    document.body.classList.remove('modal-open');
  }

  /* ═══════════════════ ROUTER ═══════════════════ */
  function allowedViews(user) {
    return NAV[user.role].map(function (x) { return x.key; });
  }

  function go(view, params) {
    var user = N.auth.current();
    if (!user) { showPublic(); openLogin(); return; }
    var isSub = view === 'studentProfile' || view === 'teacherProfile';
    if (!isSub && allowedViews(user).indexOf(view) < 0) view = 'overview';
    if (state.view !== view) {
      state.tab = null;
      state.marks = {};
      state.att = {};
      state.report = {};
      state.promo = {};
    }
    state.view = view;
    state.params = params || {};
    render();
    closeSidebar();
    window.scrollTo(0, 0);
  }

  function render() {
    var user = N.auth.current();
    if (!user) { showPublic(); return; }
    $('#viewTitle').textContent = TITLES[state.view] || 'Dashboard';
    renderSidebar(user);

    var html = '';
    switch (state.view) {
      case 'students': html = N.views.students(user); break;
      case 'studentProfile': html = N.views.studentProfile(user, state.params.id); break;
      case 'teachers': html = N.views.teachers(user); break;
      case 'teacherProfile': html = N.views.teacherProfile(user, state.params.id); break;
      case 'clerks': html = N.views.clerks(user); break;
      case 'fees': html = N.views.fees(user); break;
      case 'marks': html = N.views.marks(user); break;
      case 'attendance': html = N.views.attendance(user); break;
      case 'notices': html = N.views.notices(user); break;
      case 'promotions': html = N.views.promotions(user); break;
      case 'reports': html = N.views.reports(user); break;
      case 'accounts': html = N.views.accounts(user); break;
      case 'structure': html = N.views.structure(user); break;
      case 'books': html = N.views.books(user); break;
      case 'curriculum': html = N.views.curriculum(user); break;
      case 'transport': html = N.views.transport(user); break;
      case 'stock': html = N.views.stock(user); break;
      case 'examinations': html = N.views.examinations(user); break;
      case 'enquiries': html = N.views.enquiries(user); break;
      case 'settings': html = N.views.settings(user); break;
      case 'profile': html = N.views.profile(user); break;
      default: html = N.views.overview(user);
    }
    $('#viewRoot').innerHTML = html;
    applyFilters();
  }

  function renderSidebar(user) {
    var activeKey = state.view === 'studentProfile' ? 'students'
      : state.view === 'teacherProfile' ? 'teachers'
        : state.view;
    var freshEnquiries = N.d.all('enquiries').filter(function (e) {
      return (e.status || 'new') === 'new';
    }).length;
    $('#sideNav').innerHTML = NAV[user.role].map(function (item) {
      var count = item.key === 'enquiries' && freshEnquiries ? ' <span class="nav-count">' + freshEnquiries + '</span>' : '';
      return '<button type="button" data-view="' + esc(item.key) + '"' +
        (item.key === activeKey ? ' class="active"' : '') + '>' +
        '<span class="nav-ic">' + item.icon + '</span>' + esc(item.label) + count + '</button>';
    }).join('');
    $('#userChip').innerHTML = '<strong>' + esc(user.name) + '</strong><span>' + esc(user.role) + '</span>';
  }

  function closeSidebar() {
    $('#sidebar').classList.remove('open');
    $('#sidebarScrim').classList.add('hidden');
  }

  /* ═══════════════════ TABLE FILTERS / SORT ═══════════════════ */
  function applyFilters() {
    var root = $('#viewRoot');
    if (!root) return;
    var search = $('[data-table-search]', root);
    var q = (search && search.value || '').trim().toLowerCase();
    var clsSel = $('[data-filter-class]', root);
    var cls = clsSel ? clsSel.value : '';
    var stSel = $('[data-filter-status]', root);
    var st = stSel ? stSel.value : '';
    var yrSel = $('[data-filter-year]', root);
    var yr = yrSel ? yrSel.value : '';

    $$('[data-table] tbody tr', root).forEach(function (tr) {
      if (tr.querySelector('.empty')) return;
      var text = tr.textContent.toLowerCase();
      var ok = (!q || text.indexOf(q) >= 0) &&
        (!cls || tr.dataset.class === cls) &&
        (!st || tr.dataset.status === st) &&
        (!yr || tr.dataset.year === yr);
      tr.style.display = ok ? '' : 'none';
    });
  }

  function sortByHeader(th) {
    var table = th.closest('table');
    var idx = Array.prototype.indexOf.call(th.parentNode.children, th);
    var dir = th.dataset.dir === 'asc' ? 'desc' : 'asc';
    $$('th', th.parentNode).forEach(function (x) { delete x.dataset.dir; });
    th.dataset.dir = dir;
    var tbody = table.querySelector('tbody');
    var rows = $$('tr', tbody).filter(function (r) { return !r.querySelector('.empty'); });
    rows.sort(function (a, b) {
      var av = (a.children[idx] || {}).textContent || '';
      var bv = (b.children[idx] || {}).textContent || '';
      var an = parseFloat(av.replace(/[^\d.-]/g, ''));
      var bn = parseFloat(bv.replace(/[^\d.-]/g, ''));
      if (!isNaN(an) && !isNaN(bn) && av.trim() !== '' && bv.trim() !== '') {
        return dir === 'asc' ? an - bn : bn - an;
      }
      return dir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
    });
    rows.forEach(function (r) { tbody.appendChild(r); });
  }

  /* ═══════════════════ SAVE HELPERS ═══════════════════ */
  var DOC_MAX = 350 * 1024;
  var DOC_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];

  function saveStudent(data, existing, user) {
    var name = String(data.name || '').trim();
    if (!name) throw new Error('Student name is required.');
    if (!String(data.rollNo || '').trim()) throw new Error('Roll number is required.');
    var tc = N.ctx.teacherClass(user);
    var activeYear = (N.years.active() || {}).label || '';
    var rec = {
      id: existing ? existing.id : u.uid('s'),
      name: name,
      fatherName: String(data.fatherName || '').trim(),
      motherName: String(data.motherName || '').trim(),
      dob: data.dob || '',
      className: tc ? tc.className : String(data.className || '1'),
      section: tc ? tc.section : String(data.section || 'A'),
      rollNo: String(data.rollNo).trim(),
      address: String(data.address || '').trim(),
      phone: String(data.phone || '').trim(),
      admissionDate: data.admissionDate || u.today(),
      academicYear: String(data.academicYear || (existing && existing.academicYear) || activeYear),
      status: data.status || (existing && existing.status) || 'active',
      leavingDate: data.leavingDate || '',
      leavingReason: String(data.leavingReason || '').trim(),
      photo: existing ? existing.photo || '' : '',
      fatherPhoto: existing ? existing.fatherPhoto || '' : '',
      motherPhoto: existing ? existing.motherPhoto || '' : '',
      docs: existing ? Object.assign({}, existing.docs || {}) : {},
      promotions: existing ? (existing.promotions || []) : [],
      aadhaarLast4: String(data.aadhaarLast4 || '').replace(/\D/g, '').slice(0, 4),
      accountNo: existing ? (existing.accountNo || '') : ''
    };
    if (!rec.academicYear) throw new Error('Academic year is required.');
    if (!rec.accountNo) rec.accountNo = N.accounts.next(rec.admissionDate);
    if (rec.status === 'left' && !rec.leavingDate) {
      throw new Error('Please add a leaving date for a student marked Left.');
    }
    var dup = N.d.all('students').find(function (s) {
      return s.id !== rec.id && s.status !== 'left' &&
        String(s.className) === String(rec.className) &&
        (s.section || 'A') === rec.section &&
        String(s.rollNo) === rec.rollNo &&
        s.academicYear === rec.academicYear;
    });
    if (dup) {
      throw new Error('Roll ' + rec.rollNo + ' is already used in Class ' + rec.className + '-' +
        rec.section + ' for ' + rec.academicYear + '.');
    }

    var photoJobs = [
      ['photo', 'Student photo'],
      ['fatherPhoto', "Father's photo"],
      ['motherPhoto', "Mother's photo"]
    ];
    if (!existing) {
      var missing = photoJobs.filter(function (p) {
        var f = data[p[0]];
        return !(f && f.size) && !rec[p[0]];
      }).map(function (p) { return p[1]; });
      if (missing.length) throw new Error('Required for a new admission: ' + missing.join(', ') + '.');
    }

    var docJobs = [];
    N.DOC_TYPES.forEach(function (d) {
      var file = data['doc_' + d.key];
      var remove = data['remove_doc_' + d.key] === 'on';
      if (file && file.size) {
        var typeOk = DOC_TYPES.indexOf(file.type) >= 0 || /\.(pdf|jpe?g|png)$/i.test(file.name || '');
        if (!typeOk) throw new Error(d.label + ' must be a PDF, JPG or PNG.');
        if (file.type === 'application/pdf' && file.size > DOC_MAX) {
          throw new Error(d.label + ' is too large (max 350 KB for PDFs).');
        }
        docJobs.push({ doc: d, file: file });
      } else if (remove && rec.docs[d.key]) {
        docJobs.push({ doc: d, remove: true });
      }
    });

    var photosPromise = Promise.all(photoJobs.map(function (p) {
      var file = data[p[0]];
      if (file && file.size) return u.fileToDataUrl(file, 320);
      return rec[p[0]] || '';
    }));

    return photosPromise.then(function (photos) {
      rec.photo = photos[0] || '';
      rec.fatherPhoto = photos[1] || '';
      rec.motherPhoto = photos[2] || '';
      return docJobs.reduce(function (chain, job) {
        return chain.then(function () {
          if (job.remove) {
            var old = rec.docs[job.doc.key];
            if (old) N.files.del(old.fileId);
            delete rec.docs[job.doc.key];
            return;
          }
          var file = job.file;
          var read = file.type === 'application/pdf'
            ? u.readAsDataUrl(file)
            : u.fileToDataUrl(file, 1400, 0.72);
          return read.then(function (dataUrl) {
            if (dataUrl.length > 520 * 1024) {
              throw new Error(job.doc.label + ' is too large after processing. Please use a smaller file.');
            }
            var fileId = u.uid('file');
            N.files.put(fileId, dataUrl);
            rec.docs[job.doc.key] = { fileId: fileId, name: file.name, type: file.type, size: file.size };
          });
        });
      }, Promise.resolve());
    }).then(function () {
      N.d.save('students', rec);
      return rec;
    });
  }

  function saveTeacher(data, existing) {
    var name = String(data.name || '').trim();
    if (!name) throw new Error('Teacher name is required.');
    var rec = {
      id: existing ? existing.id : u.uid('t'),
      name: name,
      dob: data.dob || '',
      qualification: String(data.qualification || '').trim(),
      subject: String(data.subject || '').trim(),
      classAssigned: String(data.classAssigned || ''),
      section: String(data.section || 'A'),
      joinDate: data.joinDate || u.today(),
      phone: String(data.phone || '').trim(),
      address: String(data.address || '').trim(),
      salary: Math.max(0, Number(data.salary) || 0),
      status: data.status || (existing && existing.status) || 'active',
      leavingDate: data.leavingDate || '',
      photo: existing ? existing.photo || '' : ''
    };
    if (rec.status === 'left' && !rec.leavingDate) throw new Error('Add a leaving date for a teacher marked Left.');
    return Promise.resolve(data.photo && data.photo.size ? u.fileToDataUrl(data.photo, 320) : rec.photo)
      .then(function (photo) {
        rec.photo = photo || '';
        N.d.save('teachers', rec);
        return rec;
      });
  }

  function saveClerk(data, existing) {
    var name = String(data.name || '').trim();
    if (!name) throw new Error('Clerk name is required.');
    var rec = {
      id: existing ? existing.id : u.uid('c'),
      name: name,
      dob: data.dob || '',
      designation: String(data.designation || '').trim(),
      joinDate: data.joinDate || u.today(),
      phone: String(data.phone || '').trim(),
      salary: Math.max(0, Number(data.salary) || 0),
      status: data.status || (existing && existing.status) || 'active',
      leavingDate: data.leavingDate || '',
      photo: existing ? existing.photo || '' : ''
    };
    if (rec.status === 'left' && !rec.leavingDate) throw new Error('Add a leaving date for a clerk marked Left.');
    return Promise.resolve(data.photo && data.photo.size ? u.fileToDataUrl(data.photo, 320) : rec.photo)
      .then(function (photo) {
        rec.photo = photo || '';
        N.d.save('clerks', rec);
        return rec;
      });
  }

  function saveFee(data, user) {
    var student = N.d.byId('students', data.studentId);
    if (!student) throw new Error('Choose a student.');
    if (!data.month) throw new Error('Fee month is required.');
    var amount = Number(data.amount);
    if (!(amount > 0)) throw new Error('Enter an amount greater than zero.');
    var dupMonth = N.d.all('fees').find(function (f) {
      return f.studentId === student.id && f.month === data.month;
    });
    if (dupMonth) throw new Error('A payment for ' + u.fmtMonth(data.month) + ' already exists (' + dupMonth.receiptNo + ').');
    var receiptNo = String(data.receiptNo || '').trim() || N.fees.nextReceipt();
    var dupReceipt = N.d.all('fees').find(function (f) { return f.receiptNo === receiptNo; });
    if (dupReceipt) throw new Error('Receipt number ' + receiptNo + ' is already used.');
    var rec = {
      id: u.uid('f'),
      studentId: student.id,
      className: student.className,
      month: data.month,
      amount: amount,
      paymentDate: data.paymentDate || u.today(),
      receiptNo: receiptNo,
      mode: data.mode || 'Cash',
      recordedBy: user.name,
      createdAt: new Date().toISOString()
    };
    N.d.save('fees', rec);
    return rec;
  }

  /* ── v1.1 save helpers ─────────────────────────────────── */
  function saveGallery(data, existing) {
    var title = String(data.title || '').trim();
    if (!title) throw new Error('Photo title is required.');
    var rec = {
      id: existing ? existing.id : u.uid('g'),
      title: title,
      category: String(data.category || 'School Building'),
      note: String(data.note || '').trim(),
      photo: existing ? existing.photo || '' : '',
      addedAt: existing ? existing.addedAt || u.today() : u.today()
    };
    return Promise.resolve(data.photo && data.photo.size ? u.fileToDataUrl(data.photo, 900, 0.78) : rec.photo)
      .then(function (photo) {
        rec.photo = photo || '';
        N.d.save('gallery', rec);
        return rec;
      });
  }

  function saveScroller(data, existing) {
    var title = String(data.title || '').trim();
    if (!title) throw new Error('Photo title is required.');
    var maxOrder = N.d.all('scroller').reduce(function (m, s) { return Math.max(m, Number(s.order) || 0); }, 0);
    var rec = {
      id: existing ? existing.id : u.uid('sc'),
      title: title,
      photo: existing ? existing.photo || '' : '',
      order: existing ? (existing.order || 0) : maxOrder + 1,
      active: data.active !== 'no'
    };
    return Promise.resolve(data.photo && data.photo.size ? u.fileToDataUrl(data.photo, 1000, 0.78) : rec.photo)
      .then(function (photo) {
        if (!photo) throw new Error('Choose a photo for the strip.');
        rec.photo = photo;
        N.d.save('scroller', rec);
        return rec;
      });
  }

  function saveBook(data, existing) {
    var name = String(data.bookName || '').trim();
    if (!name) throw new Error('Book name is required.');
    N.d.save('books', {
      id: existing ? existing.id : u.uid('bk'),
      className: String(data.className || '1'),
      bookName: name,
      publisher: String(data.publisher || '').trim(),
      lessons: Math.max(0, Number(data.lessons) || 0),
      notes: String(data.notes || '').trim()
    });
  }

  function saveCurriculum(data, existing) {
    if (!/^\d{4}-\d{2}$/.test(String(data.month || ''))) throw new Error('Choose a valid month.');
    N.d.save('curriculum', {
      id: existing ? existing.id : u.uid('cu'),
      month: data.month,
      workingDays: Math.max(0, Number(data.workingDays) || 0),
      leaves: Math.max(0, Number(data.leaves) || 0),
      events: String(data.events || '').trim()
    });
  }

  function saveRoute(data, existing) {
    var route = String(data.route || '').trim();
    if (!route) throw new Error('Route name is required.');
    var rec = {
      id: existing ? existing.id : u.uid('tr'),
      route: route,
      van: String(data.van || '').trim(),
      driver: String(data.driver || '').trim(),
      phone: String(data.phone || '').trim(),
      rent: Math.max(0, Number(data.rent) || 0),
      photo: existing ? existing.photo || '' : ''
    };
    return Promise.resolve(data.photo && data.photo.size ? u.fileToDataUrl(data.photo, 900, 0.78) : rec.photo)
      .then(function (photo) {
        rec.photo = photo || '';
        N.d.save('transport', rec);
        return rec;
      });
  }

  function saveStock(data, existing) {
    var goods = String(data.goods || '').trim();
    if (!goods) throw new Error('Goods name is required.');
    N.d.save('stock', {
      id: existing ? existing.id : u.uid('st'),
      goods: goods,
      quantity: Math.max(0, Number(data.quantity) || 0),
      requirement: Math.max(0, Number(data.requirement) || 0),
      unit: String(data.unit || 'pcs').trim(),
      updatedAt: u.today()
    });
  }

  function saveTimetable(data, existing) {
    if (!data.date) throw new Error('Exam date is required.');
    N.d.save('timetables', {
      id: existing ? existing.id : u.uid('tt'),
      exam: data.exam,
      className: String(data.className),
      date: data.date,
      startTime: data.startTime || '',
      endTime: data.endTime || '',
      subject: data.subject
    });
  }

  function savePaper(data, user) {
    var file = data.paperFile;
    if (!file || !file.size) throw new Error('Choose a question paper file.');
    var typeOk = DOC_TYPES.indexOf(file.type) >= 0 || /\.(pdf|jpe?g|png)$/i.test(file.name || '');
    if (!typeOk) throw new Error('The question paper must be a PDF, JPG or PNG.');
    if (file.type === 'application/pdf' && file.size > DOC_MAX) {
      throw new Error('The PDF is too large (max 350 KB).');
    }
    var read = file.type === 'application/pdf'
      ? u.readAsDataUrl(file)
      : u.fileToDataUrl(file, 1400, 0.72);
    return read.then(function (dataUrl) {
      if (dataUrl.length > 520 * 1024) throw new Error('File is too large after processing.');
      var fileId = u.uid('file');
      N.files.put(fileId, dataUrl);
      N.d.save('papers', {
        id: u.uid('p'),
        exam: data.exam,
        className: String(data.className),
        subject: data.subject,
        fileName: file.name,
        fileType: file.type,
        fileId: fileId,
        uploadedBy: user ? user.name : '',
        uploadedAt: u.today()
      });
    });
  }

  function cascadeStudent(id) {
    ['marks', 'attendance', 'fees'].forEach(function (coll) {
      N.store.set(N.K[coll], N.d.all(coll).filter(function (x) { return x.studentId !== id; }));
    });
    N.d.remove('students', id);
  }

  function removeLinkedUser(profileId) {
    var users = N.d.all('users').filter(function (x) { return x.profileId !== profileId; });
    N.store.set(N.K.users, users);
  }

  function printReceipt() {
    document.body.classList.add('printing');
    window.print();
    setTimeout(function () { document.body.classList.remove('printing'); }, 500);
  }

  /* ═══════════════════ FORM HANDLERS ═══════════════════ */
  function handleMarksEntry(form) {
    var user = N.auth.current();
    if (!user) return;
    var cls = form.dataset.class;
    var exam = form.dataset.exam;
    var subject = form.dataset.subject;
    var tc = N.ctx.teacherClass(user);
    if (tc && (String(cls) !== tc.className || subject !== tc.subject)) {
      N.ui.toast('You can only enter marks for your own class and subject.', 'error');
      return;
    }
    var data = {};
    new FormData(form).forEach(function (v, k) { data[k] = v; });
    var saved = 0;
    Object.keys(data).forEach(function (key) {
      if (key.indexOf('mark_') !== 0) return;
      var studentId = key.slice(5);
      var raw = data[key];
      if (raw === '' || raw == null) return;
      var n = Number(raw);
      if (isNaN(n) || n < 0 || n > 100) {
        throw new Error('Marks must be a number between 0 and 100.');
      }
      N.marks.upsert(studentId, cls, exam, subject, n, user);
      saved++;
    });
    state.marks = { className: cls, exam: exam, subject: subject };
    N.ui.toast(saved ? saved + ' mark' + (saved === 1 ? '' : 's') + ' saved.' : 'No marks entered.', saved ? 'ok' : 'info');
    render();
  }

  function handleAttendance(form) {
    var user = N.auth.current();
    if (!user) return;
    var cls = form.dataset.class;
    var date = form.dataset.date;
    var tc = N.ctx.teacherClass(user);
    if (tc && String(cls) !== tc.className) {
      N.ui.toast('You can only mark attendance for your own class.', 'error');
      return;
    }
    var data = {};
    new FormData(form).forEach(function (v, k) { data[k] = v; });
    var students = N.ctx.activeStudents().filter(function (s) {
      return String(s.className) === String(cls) && (!tc || (s.section || 'A') === tc.section);
    });
    var count = 0;
    students.forEach(function (s) {
      var status = data['att_' + s.id];
      if (!status) return;
      N.att.mark(s.id, cls, s.section || 'A', date, status, user);
      count++;
    });
    state.att = { className: cls, date: date };
    N.ui.toast(count + ' attendance record' + (count === 1 ? '' : 's') + ' saved.', 'ok');
    render();
  }

  function handlePassword(form) {
    var user = N.auth.current();
    if (!user) return;
    var data = {};
    new FormData(form).forEach(function (v, k) { data[k] = v; });
    if (data.newPassword !== data.confirmPassword) {
      N.ui.toast('New passwords do not match.', 'error');
      return;
    }
    try {
      N.auth.changePassword(user.id, data.currentPassword, data.newPassword);
      form.reset();
      N.ui.toast('Password updated.', 'ok');
    } catch (ex) {
      N.ui.toast(ex.message, 'error');
    }
  }

  function handleEnquiry(e) {
    e.preventDefault();
    var form = e.currentTarget || e.target;
    var box = form.querySelector('[data-enquiry-error]');
    var ok = form.querySelector('[data-enquiry-ok]');
    var data = {};
    new FormData(form).forEach(function (v, k) { data[k] = v; });
    var phone = String(data.phone || '').replace(/\D/g, '');
    var source = form.dataset.enquiryForm === 'academics' ? 'academics' : 'contact';
    var problem = '';
    if (source === 'academics' && !String(data.studentName || '').trim()) problem = "Please enter the student's name.";
    else if (!String(data.parentName || '').trim()) problem = 'Please enter your name.';
    else if (phone.length < 7) problem = 'Please enter a valid phone number.';
    if (problem) {
      box.textContent = problem;
      box.hidden = false;
      if (ok) ok.hidden = true;
      return;
    }
    box.hidden = true;
    if (ok) ok.hidden = true;

    var rec = {
      id: u.uid('e'),
      source: source,
      studentName: String(data.studentName || '').trim(),
      parentName: String(data.parentName || '').trim(),
      phone: phone,
      email: String(data.email || '').trim(),
      classInterest: data.classInterest || '',
      subject: data.subject || (source === 'academics' ? 'Admission' : 'General'),
      preferredTime: data.preferredTime || '',
      previousSchool: String(data.previousSchool || '').trim(),
      message: String(data.message || '').trim(),
      date: u.today(),
      status: 'new',
      notified: false
    };

    var btn = form.querySelector('button[type="submit"]');
    var label = btn ? btn.textContent : 'Send';
    if (btn) { btn.disabled = true; btn.textContent = 'Sending…'; }

    N.d.save('enquiries', rec);
    N.notify.enquiry(rec).then(function (res) {
      rec.notified = !!res.sent;
      N.d.save('enquiries', rec);
      if (ok) {
        ok.hidden = false;
        ok.textContent = res.sent
          ? 'Sent to the school office. We will call you back within one working day.'
          : 'Saved for the school office. We will call you back within one working day.';
      }
      form.reset();
      N.ui.toast(res.sent ? 'Enquiry emailed to the school office.' : 'Enquiry saved for the school office.', 'ok');
    }).catch(function () {
      rec.notified = false;
      N.d.save('enquiries', rec);
      if (ok) { ok.hidden = false; ok.textContent = 'Saved, but the email alert could not be sent. The office will still see it.'; }
      N.ui.toast('Enquiry saved; email alert failed.', 'error');
    }).then(function () {
      if (btn) { btn.disabled = false; btn.textContent = form.dataset.submitLabel || label; }
      if (N.auth.current()) render();
    });
  }

  function handleOfficeSettings(form) {
    var data = {};
    new FormData(form).forEach(function (v, k) { data[k] = v; });
    N.notify.set(data.officeEmail, data.officePhone);
    N.ui.toast('Notification settings saved.', 'ok');
    render();
  }

  function handleSiteSettings(form) {
    var data = {};
    new FormData(form).forEach(function (v, k) { data[k] = v; });
    var s = N.settings.get();
    s.site = {
      admissionsLabel: String(data.admissionsLabel || '').trim() || 'Admissions open · 2026–27',
      showAdmissions: data.showAdmissions !== 'no',
      showAcademicsAdmission: data.showAcademicsAdmission !== 'no',
      academicsHeading: String(data.academicsHeading || '').trim() || 'Get admission',
      academicsIntro: String(data.academicsIntro || '').trim() || 'Apply for Nursery to Class 8. Send your details and the school office will call you back within one working day.'
    };
    N.settings.save(s);
    applySiteSettings();
    N.ui.toast('Site settings saved.', 'ok');
    render();
  }

  function applySiteSettings() {
    var s = N.settings.get();
    var site = s.site || {};
    var label = site.admissionsLabel || 'Admissions open · 2026–27';
    var showLabel = site.showAdmissions !== false;

    var heroPill = document.querySelector('.lp-pill');
    if (heroPill) {
      heroPill.innerHTML = '✦ ' + esc(label);
      heroPill.classList.toggle('hidden', !showLabel);
    }

    var card = document.getElementById('academics-admission');
    if (!card) return;
    card.classList.toggle('hidden', site.showAcademicsAdmission === false);
    var eyebrow = card.querySelector('.admission-copy .eyebrow');
    if (eyebrow) {
      eyebrow.textContent = label;
      eyebrow.classList.toggle('hidden', !showLabel);
    }
    var heading = card.querySelector('.admission-copy h2');
    if (heading) heading.textContent = site.academicsHeading || 'Get admission';
    var intro = card.querySelector('.admission-copy > p');
    if (intro) intro.textContent = site.academicsIntro || 'Apply for Nursery to Class 8. Send your details and the school office will call you back within one working day.';
  }

  function handlePromote(form) {
    var ids = $$('input[name^="pick_"]:checked', form).map(function (i) { return i.value; });
    if (!ids.length) throw new Error('Tick at least one student to transfer.');
    var from = form.dataset.from;
    var to = form.dataset.to;
    var cls = form.dataset.class;
    if (!to) throw new Error('Choose the target academic year.');
    if (to === from) throw new Error('Choose a different target academic year.');
    var next = N.nextClass(cls);
    var targetLabel = next ? 'Class ' + next : 'pass out (Class 8 completed)';

    N.ui.confirm('Transfer ' + ids.length + ' student' + (ids.length === 1 ? '' : 's') +
      ' from Class ' + cls + ' (' + from + ') to ' + targetLabel + ' in ' + to + '?',
      { ok: 'Transfer' }).then(function (ok) {
        if (!ok) return;
        var today = u.today();
        ids.forEach(function (sid) {
          var s = N.d.byId('students', sid);
          if (!s) return;
          s.promotions = (s.promotions || []).concat([{
            fromYear: from, toYear: to, fromClass: String(cls),
            toClass: next || 'Passed out', date: today
          }]);
          s.academicYear = to;
          if (next) {
            s.className = next;
          } else {
            s.status = 'left';
            s.leavingDate = today;
            s.leavingReason = 'Completed Class 8';
          }
          N.d.save('students', s);
        });
        render();
        N.ui.toast(ids.length + ' student' + (ids.length === 1 ? '' : 's') + ' transferred to ' + to + '.', 'ok');
      });
  }

  function openDoc(studentId, key) {
    var s = N.d.byId('students', studentId);
    var meta = s && s.docs && s.docs[key];
    if (!meta) { N.ui.toast('No file on record for that document.', 'error'); return; }
    var dataUrl = N.files.get(meta.fileId);
    if (!dataUrl) { N.ui.toast('That file is missing from this browser.', 'error'); return; }
    try {
      var parts = dataUrl.split(',');
      var mime = (parts[0].match(/:(.*?);/) || [])[1] || meta.type || 'application/octet-stream';
      var bin = atob(parts[1]);
      var arr = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      var blob = new Blob([arr], { type: mime });
      var url = URL.createObjectURL(blob);
      var win = window.open(url, '_blank');
      if (!win) { N.ui.toast('Allow pop-ups to open documents.', 'error'); return; }
      setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
    } catch (e) {
      N.ui.toast('Could not open that file.', 'error');
    }
  }

  /* ═══════════════════ ACTIONS ═══════════════════ */
  function openStudentForm(user, student) {
    N.ui.formModal(student ? 'Edit student' : 'Add student',
      N.views.studentFields(user, student),
      function (data) {
        return saveStudent(data, student, user).then(function (rec) {
          N.ui.toast(student ? 'Student updated.' : rec.name + ' added.', 'ok');
          render();
        });
      },
      { submitLabel: student ? 'Save changes' : 'Add student' });
  }

  function openTeacherForm(teacher) {
    N.ui.formModal(teacher ? 'Edit teacher' : 'Add teacher',
      N.views.teacherFields(teacher),
      function (data) {
        return saveTeacher(data, teacher).then(function (rec) {
          N.ui.toast(teacher ? 'Teacher updated.' : rec.name + ' added.', 'ok');
          render();
        });
      },
      { submitLabel: teacher ? 'Save changes' : 'Add teacher' });
  }

  function openClerkForm(clerk) {
    N.ui.formModal(clerk ? 'Edit clerk' : 'Add clerk',
      N.views.clerkFields(clerk),
      function (data) {
        return saveClerk(data, clerk).then(function (rec) {
          N.ui.toast(clerk ? 'Clerk updated.' : rec.name + ' added.', 'ok');
          render();
        });
      },
      { submitLabel: clerk ? 'Save changes' : 'Add clerk' });
  }

  function openFeeForm(user, studentId) {
    var m = N.ui.formModal('Record fee payment', N.views.feeFields(studentId),
      function (data) {
        var rec = saveFee(data, user);
        N.ui.toast('Payment recorded — ' + rec.receiptNo, 'ok');
        render();
        return rec;
      }, { submitLabel: 'Save payment' });

    var form = m.root.querySelector('#modalForm');
    var sel = form.querySelector('select[name="studentId"]');
    var amount = form.querySelector('input[name="amount"]');
    if (sel && amount) {
      sel.addEventListener('change', function () {
        var s = N.d.byId('students', sel.value);
        if (s) amount.value = N.settings.feeFor(s.className);
      });
    }
    var receipt = form.querySelector('input[name="receiptNo"]');
    if (receipt) receipt.readOnly = true;
  }

  function openNoticeForm(notice) {
    N.ui.formModal(notice ? 'Edit notice' : 'New notice',
      N.views.noticeFields(notice),
      function (data) {
        var title = String(data.title || '').trim();
        var body = String(data.body || '').trim();
        if (!title) throw new Error('Notice title is required.');
        if (!body) throw new Error('Notice message is required.');
        N.d.save('notices', {
          id: notice ? notice.id : u.uid('n'),
          title: title,
          body: body,
          date: data.date || u.today(),
          author: String(data.author || 'School').trim(),
          pinned: data.pinned === 'yes',
          audience: 'public'
        });
        renderNotices();
        render();
        N.ui.toast(notice ? 'Notice updated.' : 'Notice published.', 'ok');
      },
      { submitLabel: notice ? 'Save changes' : 'Publish' });
  }

  function openReceipt(feeId) {
    N.ui.modal({
      title: 'Fee receipt',
      size: 'modal-lg',
      body: N.views.receipt(feeId),
      footer: '<button class="btn ghost" type="button" data-close>Close</button>' +
        '<button class="btn" type="button" data-action="print-receipt">Print / Save PDF</button>'
    });
  }

  function openStoredFile(fileId, type) {
    var dataUrl = N.files.get(fileId);
    if (!dataUrl) { N.ui.toast('That file is missing from this browser.', 'error'); return; }
    try {
      var parts = dataUrl.split(',');
      var mime = (parts[0].match(/:(.*?);/) || [])[1] || type || 'application/octet-stream';
      var bin = atob(parts[1]);
      var arr = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      var url = URL.createObjectURL(new Blob([arr], { type: mime }));
      var win = window.open(url, '_blank');
      if (!win) { N.ui.toast('Allow pop-ups to open files.', 'error'); return; }
      setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
    } catch (e) {
      N.ui.toast('Could not open that file.', 'error');
    }
  }

  function openGalleryForm(item) {
    N.ui.formModal(item ? 'Edit gallery photo' : 'Add gallery photo', N.views.galleryFields(item),
      function (data) {
        return saveGallery(data, item).then(function () {
          renderPublicGallery();
          renderHomeGallery();
          render();
          N.ui.toast(item ? 'Photo updated.' : 'Photo added.', 'ok');
        });
      }, { submitLabel: item ? 'Save changes' : 'Add photo' });
  }

  function openScrollerForm(item) {
    N.ui.formModal(item ? 'Edit scrolling photo' : 'Add scrolling photo', N.views.scrollerFields(item),
      function (data) {
        return saveScroller(data, item).then(function () {
          renderHomeScroller();
          render();
          N.ui.toast(item ? 'Scrolling photo updated.' : 'Photo added to the strip.', 'ok');
        });
      }, { submitLabel: item ? 'Save changes' : 'Add photo' });
  }

  function openBookForm(item) {
    N.ui.formModal(item ? 'Edit book' : 'Add book', N.views.bookFields(item),
      function (data) {
        saveBook(data, item);
        render();
        N.ui.toast(item ? 'Book updated.' : 'Book added.', 'ok');
      }, { submitLabel: item ? 'Save changes' : 'Add book' });
  }

  function openCurriculumForm(item) {
    N.ui.formModal(item ? 'Edit month' : 'Add month', N.views.curriculumFields(item),
      function (data) {
        saveCurriculum(data, item);
        render();
        N.ui.toast(item ? 'Month updated.' : 'Month added.', 'ok');
      }, { submitLabel: item ? 'Save changes' : 'Add month' });
  }

  function openRouteForm(item) {
    N.ui.formModal(item ? 'Edit route' : 'Add transport route', N.views.routeFields(item),
      function (data) {
        return saveRoute(data, item).then(function () {
          render();
          N.ui.toast(item ? 'Route updated.' : 'Route added.', 'ok');
        });
      }, { submitLabel: item ? 'Save changes' : 'Add route' });
  }

  function openStockForm(item) {
    N.ui.formModal(item ? 'Edit stock item' : 'Add stock item', N.views.stockFields(item),
      function (data) {
        saveStock(data, item);
        render();
        N.ui.toast(item ? 'Stock updated.' : 'Stock item added.', 'ok');
      }, { submitLabel: item ? 'Save changes' : 'Add item' });
  }

  function openTimetableForm(user) {
    var tc = N.ctx.teacherClass(user);
    N.ui.formModal('Add exam schedule', N.views.timetableFields(null),
      function (data) {
        if (tc) data.className = tc.className;
        saveTimetable(data, null);
        render();
        N.ui.toast('Exam schedule saved.', 'ok');
      }, { submitLabel: 'Save schedule' });
  }

  function openPaperForm(user) {
    var tc = N.ctx.teacherClass(user);
    N.ui.formModal('Upload question paper', N.views.paperFields(null),
      function (data) {
        if (tc) data.className = tc.className;
        return savePaper(data, user).then(function () {
          render();
          N.ui.toast('Question paper uploaded.', 'ok');
        });
      }, { submitLabel: 'Upload' });
  }

  /* ═══════════════════ EVENT WIRING ═══════════════════ */
  function wireEvents() {
    /* public nav */
    document.addEventListener('click', function (e) {
      if (!e.target.closest('[data-nav-drop]')) closeNavDrops();

      var navToggleBtn = e.target.closest('[data-nav-toggle]');
      if (navToggleBtn) {
        e.preventDefault();
        var drop = navToggleBtn.closest('[data-nav-drop]');
        var wasOpen = drop.classList.contains('open');
        closeNavDrops();
        if (!wasOpen) {
          drop.classList.add('open');
          navToggleBtn.setAttribute('aria-expanded', 'true');
        }
        return;
      }

      var pageBtn = e.target.closest('[data-page]');
      if (pageBtn) {
        e.preventDefault();
        closeNavDrops();
        showPage(pageBtn.dataset.page, pageBtn.dataset.target);
        return;
      }

      if (e.target.closest('[data-quick-login]')) { openLogin(); return; }

      var demo = e.target.closest('[data-demo]');
      if (demo) {
        var pair = demo.dataset.demo.split(':');
        var form = $('#loginForm');
        form.username.value = pair[0];
        form.password.value = pair[1];
        form.querySelector('[data-login-error]').hidden = true;
        return;
      }

      if (e.target.closest('[data-login-close]')) { closeLogin(); return; }

      var viewBtn = e.target.closest('[data-view]');
      if (viewBtn) { go(viewBtn.dataset.view); return; }

      var tabBtn = e.target.closest('[data-tab]');
      if (tabBtn) {
        state.tab = tabBtn.dataset.tab;
        render();
        return;
      }

      var examTypeBtn = e.target.closest('[data-exam-type]');
      if (examTypeBtn) {
        state.exam = state.exam || {};
        state.exam.examType = examTypeBtn.dataset.examType;
        state.exam.studentId = '';
        render();
        return;
      }

      var th = e.target.closest('table[data-table] th');
      if (th) { sortByHeader(th); return; }

      var actionBtn = e.target.closest('[data-action]');
      if (actionBtn) { handleAction(actionBtn.dataset.action, actionBtn.dataset.id, actionBtn); }
    });

    /* input / change */
    document.addEventListener('input', function (e) {
      if (e.target.matches('[data-table-search]')) applyFilters();
    });

    document.addEventListener('change', function (e) {
      var t = e.target;
      if (t.matches('[data-filter-class],[data-filter-status],[data-filter-year]')) { applyFilters(); return; }
      if (t.matches('[data-check-all]')) {
        $$('input[name^="pick_"]', t.closest('form') || document).forEach(function (c) { c.checked = t.checked; });
        return;
      }
      if (t.matches('[data-promo]')) {
        state.promo[t.dataset.promo] = t.value;
        if (t.dataset.promo === 'fromYear') state.promo.toYear = '';
        render();
        return;
      }
      if (t.matches('[data-marks]')) {
        var k = t.dataset.marks;
        state.marks[k] = t.value;
        if (k === 'className') state.marks.studentId = '';
        render();
        return;
      }
      if (t.matches('[data-att]')) {
        state.att[t.dataset.att] = t.value;
        render();
        return;
      }
      if (t.matches('[data-report]')) {
        state.report[t.dataset.report] = t.value;
        render();
        return;
      }
      if (t.matches('[data-gallery-cat]')) {
        state.galleryCat = t.value;
        render();
        return;
      }
      if (t.matches('[data-books-class]')) {
        state.booksClass = t.value;
        render();
        return;
      }
      if (t.matches('[data-exam-class]')) {
        state.exam.className = t.value;
        state.exam.studentId = '';
        render();
        return;
      }
      if (t.matches('[data-exam-student]')) {
        state.exam.studentId = t.value;
        render();
      }
    });

    /* inline forms */
    document.addEventListener('submit', function (e) {
      var form = e.target;
      var kind = form.getAttribute('data-form');
      if (!kind) return;
      e.preventDefault();
      try {
        if (kind === 'marks-entry') handleMarksEntry(form);
        else if (kind === 'attendance') handleAttendance(form);
        else if (kind === 'password') handlePassword(form);
        else if (kind === 'promote') handlePromote(form);
        else if (kind === 'office-settings') handleOfficeSettings(form);
        else if (kind === 'site-settings') handleSiteSettings(form);
      } catch (ex) {
        N.ui.toast(ex.message || 'Something went wrong.', 'error');
      }
    });

    /* login form */
    $('#loginForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var form = e.target;
      var err = form.querySelector('[data-login-error]');
      var res = N.auth.login(form.username.value, form.password.value);
      if (res.error) {
        err.textContent = res.error;
        err.hidden = false;
        return;
      }
      err.hidden = true;
      form.reset();
      closeLogin();
      showApp();
      N.ui.toast('Welcome, ' + res.user.name + '.', 'ok');
    });

    $('#loginModal').addEventListener('click', function (e) {
      if (e.target === this) closeLogin();
    });

    $('#loginBtn').addEventListener('click', function () {
      if (N.auth.current()) showApp(); else openLogin();
    });

    $('#logoutBtn').addEventListener('click', function () {
      N.auth.logout();
      closeSidebar();
      showPublic();
      showPage('home');
      N.ui.toast('Signed out.', 'info');
    });

    $('#viewSiteBtn').addEventListener('click', function () {
      closeSidebar();
      showPublic();
      showPage('home');
    });

    $('#publicHamburger').addEventListener('click', function () {
      var nav = $('#siteNav');
      nav.classList.toggle('open');
      this.setAttribute('aria-expanded', nav.classList.contains('open') ? 'true' : 'false');
    });

    $('#menuToggle').addEventListener('click', function () {
      $('#sidebar').classList.toggle('open');
      $('#sidebarScrim').classList.toggle('hidden', !$('#sidebar').classList.contains('open'));
    });

    $('#sidebarScrim').addEventListener('click', closeSidebar);

    /* public enquiry forms (Contact + Academics, kept distinct by source) */
    $$('[data-enquiry-form]').forEach(function (form) {
      form.addEventListener('submit', handleEnquiry);
    });

    /* keyboard: Esc closes modal / login */
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (!$('#loginModal').classList.contains('hidden')) { closeLogin(); return; }
      var host = $('#modalHost');
      if (host && host.innerHTML) { host.innerHTML = ''; document.body.classList.remove('modal-open'); }
      closeNavDrops();
      closeSidebar();
    });
  }

  function handleAction(action, id, el) {
    var user = N.auth.current();
    if (!user) return;
    var role = user.role;

    var deny = function () { N.ui.toast('Your role cannot do that.', 'error'); };

    switch (action) {
      /* students */
      case 'add-student':
        openStudentForm(user, null); break;
      case 'edit-student':
        if (role === 'teacher') return deny();
        openStudentForm(user, N.d.byId('students', id)); break;
      case 'view-student':
        go('studentProfile', { id: id }); break;
      case 'del-student':
        if (role !== 'admin') return deny();
        (function () {
          var s = N.d.byId('students', id);
          if (!s) return;
          N.ui.confirm('Delete ' + s.name + '? Marks, attendance and fee records for this student will also be removed.', { ok: 'Delete student' })
            .then(function (ok) {
              if (!ok) return;
              cascadeStudent(id);
              render();
              N.ui.toast('Student deleted.', 'info');
            });
        })();
        break;

      /* teachers */
      case 'add-teacher':
        if (role === 'teacher') return deny();
        openTeacherForm(null); break;
      case 'edit-teacher':
        if (role === 'teacher') return deny();
        openTeacherForm(N.d.byId('teachers', id)); break;
      case 'view-teacher':
        go('teacherProfile', { id: id }); break;
      case 'del-teacher':
        if (role !== 'admin') return deny();
        (function () {
          var t = N.d.byId('teachers', id);
          if (!t) return;
          N.ui.confirm('Delete ' + t.name + '? Any linked login will be removed.', { ok: 'Delete teacher' })
            .then(function (ok) {
              if (!ok) return;
              removeLinkedUser(t.id);
              N.d.remove('teachers', id);
              render();
              N.ui.toast('Teacher deleted.', 'info');
            });
        })();
        break;

      /* clerks */
      case 'add-clerk':
        if (role !== 'admin') return deny();
        openClerkForm(null); break;
      case 'edit-clerk':
        if (role !== 'admin') return deny();
        openClerkForm(N.d.byId('clerks', id)); break;
      case 'del-clerk':
        if (role !== 'admin') return deny();
        (function () {
          var c = N.d.byId('clerks', id);
          if (!c) return;
          N.ui.confirm('Delete ' + c.name + '? Any linked login will be removed.', { ok: 'Delete clerk' })
            .then(function (ok) {
              if (!ok) return;
              removeLinkedUser(c.id);
              N.d.remove('clerks', id);
              render();
              N.ui.toast('Clerk deleted.', 'info');
            });
        })();
        break;

      /* fees */
      case 'record-fee':
        if (role === 'teacher') return deny();
        openFeeForm(user, id || ''); break;
      case 'view-receipt':
        if (role === 'teacher') return deny();
        openReceipt(id); break;
      case 'print-receipt':
        printReceipt(); break;
      case 'save-fees-setup':
        if (role !== 'admin') return deny();
        $$('[data-fee-class]').forEach(function (input) {
          N.settings.setFee(input.dataset.feeClass, input.value);
        });
        render();
        N.ui.toast('Fee structure saved.', 'ok');
        break;

      /* v1.1: accounts and statements */
      case 'view-statement':
        if (role === 'teacher') return deny();
        N.ui.modal({
          title: 'Fee statement',
          size: 'modal-lg',
          body: N.views.feeStatement(id),
          footer: '<button class="btn ghost" type="button" data-close>Close</button>' +
            '<button class="btn" type="button" data-action="print-receipt">Print / Save PDF</button>'
        });
        break;

      /* gallery */
      case 'add-gallery':
        if (role !== 'admin') return deny();
        openGalleryForm(null); break;
      case 'edit-gallery':
        if (role !== 'admin') return deny();
        openGalleryForm(N.d.byId('gallery', id)); break;
      case 'del-gallery':
        if (role !== 'admin') return deny();
        (function () {
          var g = N.d.byId('gallery', id);
          if (!g) return;
          N.ui.confirm('Delete “' + g.title + '” from the gallery?', { ok: 'Delete photo' })
            .then(function (ok) {
              if (!ok) return;
              N.d.remove('gallery', id);
              renderPublicGallery();
              renderHomeGallery();
              render();
              N.ui.toast('Photo deleted.', 'info');
            });
        })();
        break;

      /* scrolling photo strip */
      case 'add-scroller':
        if (role !== 'admin') return deny();
        openScrollerForm(null); break;
      case 'edit-scroller':
        if (role !== 'admin') return deny();
        openScrollerForm(N.d.byId('scroller', id)); break;
      case 'del-scroller':
        if (role !== 'admin') return deny();
        (function () {
          var s = N.d.byId('scroller', id);
          if (!s) return;
          N.ui.confirm('Remove “' + s.title + '” from the scrolling strip?', { ok: 'Delete photo' })
            .then(function (ok) {
              if (!ok) return;
              N.d.remove('scroller', id);
              renderHomeScroller();
              render();
              N.ui.toast('Photo removed from the strip.', 'info');
            });
        })();
        break;
      case 'toggle-scroller':
        if (role !== 'admin') return deny();
        (function () {
          var s = N.d.byId('scroller', id);
          if (!s) return;
          s.active = s.active === false;
          N.d.save('scroller', s);
          renderHomeScroller();
          render();
          N.ui.toast(s.active ? 'Photo shown in the strip.' : 'Photo hidden from the strip.', 'ok');
        })();
        break;
      case 'move-scroller':
        if (role !== 'admin') return deny();
        (function () {
          var list = N.d.all('scroller').slice().sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
          var i = list.findIndex(function (x) { return x.id === id; });
          var dir = el ? el.dataset.dir : '';
          var j = dir === 'up' ? i - 1 : i + 1;
          if (i < 0 || j < 0 || j >= list.length) return;
          var moved = list.splice(i, 1)[0];
          list.splice(j, 0, moved);
          list.forEach(function (x, k) {
            x.order = k + 1;
            N.d.save('scroller', x);
          });
          render();
          N.ui.toast('Order updated.', 'ok');
        })();
        break;

      /* books */
      case 'add-book':
        if (role !== 'admin') return deny();
        openBookForm(null); break;
      case 'edit-book':
        if (role !== 'admin') return deny();
        openBookForm(N.d.byId('books', id)); break;
      case 'del-book':
        if (role !== 'admin') return deny();
        (function () {
          var b = N.d.byId('books', id);
          if (!b) return;
          N.ui.confirm('Delete “' + b.bookName + '” from the book list?', { ok: 'Delete book' })
            .then(function (ok) {
              if (!ok) return;
              N.d.remove('books', id);
              render();
              N.ui.toast('Book deleted.', 'info');
            });
        })();
        break;

      /* annual curriculum */
      case 'add-curriculum':
        if (role !== 'admin') return deny();
        openCurriculumForm(null); break;
      case 'edit-curriculum':
        if (role !== 'admin') return deny();
        openCurriculumForm(N.d.byId('curriculum', id)); break;
      case 'del-curriculum':
        if (role !== 'admin') return deny();
        (function () {
          var c = N.d.byId('curriculum', id);
          if (!c) return;
          N.ui.confirm('Delete ' + u.fmtMonth(c.month) + ' from the academic calendar?', { ok: 'Delete month' })
            .then(function (ok) {
              if (!ok) return;
              N.d.remove('curriculum', id);
              render();
              N.ui.toast('Month deleted.', 'info');
            });
        })();
        break;

      /* transport */
      case 'add-route':
        if (role !== 'admin') return deny();
        openRouteForm(null); break;
      case 'edit-route':
        if (role !== 'admin') return deny();
        openRouteForm(N.d.byId('transport', id)); break;
      case 'del-route':
        if (role !== 'admin') return deny();
        (function () {
          var r = N.d.byId('transport', id);
          if (!r) return;
          N.ui.confirm('Delete the ' + r.route + ' route?', { ok: 'Delete route' })
            .then(function (ok) {
              if (!ok) return;
              N.d.remove('transport', id);
              render();
              N.ui.toast('Route deleted.', 'info');
            });
        })();
        break;

      /* stock register */
      case 'add-stock':
        if (role !== 'admin') return deny();
        openStockForm(null); break;
      case 'edit-stock':
        if (role !== 'admin') return deny();
        openStockForm(N.d.byId('stock', id)); break;
      case 'del-stock':
        if (role !== 'admin') return deny();
        (function () {
          var s = N.d.byId('stock', id);
          if (!s) return;
          N.ui.confirm('Delete ' + s.goods + ' from the stock register?', { ok: 'Delete item' })
            .then(function (ok) {
              if (!ok) return;
              N.d.remove('stock', id);
              render();
              N.ui.toast('Stock item deleted.', 'info');
            });
        })();
        break;

      /* examination */
      case 'add-timetable':
        if (role !== 'admin') return deny();
        openTimetableForm(user); break;
      case 'del-timetable':
        if (role !== 'admin') return deny();
        N.d.remove('timetables', id);
        render();
        N.ui.toast('Schedule entry removed.', 'info');
        break;
      case 'add-paper':
        if (role !== 'admin') return deny();
        openPaperForm(user); break;
      case 'view-paper':
        (function () {
          var p = N.d.byId('papers', id);
          if (p) openStoredFile(p.fileId, p.fileType);
        })();
        break;
      case 'del-paper':
        if (role !== 'admin') return deny();
        (function () {
          var p = N.d.byId('papers', id);
          if (!p) return;
          N.ui.confirm('Delete the ' + p.subject + ' question paper?', { ok: 'Delete paper' })
            .then(function (ok) {
              if (!ok) return;
              N.files.del(p.fileId);
              N.d.remove('papers', id);
              render();
              N.ui.toast('Question paper deleted.', 'info');
            });
        })();
        break;
      case 'enter-exam-marks':
        if (role === 'clerk') return deny();
        go('marks');
        state.marks = { className: el ? el.dataset.class : '', exam: el ? el.dataset.exam : '', studentId: id };
        state.tab = 'entry';
        render();
        break;

      /* enquiries */
      case 'enquiry-status':
        if (role !== 'admin' && role !== 'clerk') return deny();
        (function () {
          var e = N.d.byId('enquiries', id);
          if (!e) return;
          e.status = el && el.dataset.status ? el.dataset.status : 'new';
          N.d.save('enquiries', e);
          render();
          N.ui.toast('Enquiry marked ' + e.status + '.', 'ok');
        })();
        break;
      case 'email-enquiry':
        if (role !== 'admin' && role !== 'clerk') return deny();
        (function () {
          var e = N.d.byId('enquiries', id);
          var cfg = N.notify.config();
          if (!e) return;
          if (!cfg.email) { N.ui.toast('Add the office email in Notification settings first.', 'error'); return; }
          var subject = 'Re: ' + (e.source === 'academics' ? 'Admission' : 'Contact') + ' enquiry — ' + (e.parentName || e.studentName || '');
          var body = 'Enquiry date: ' + e.date + '\n' +
            'Source: ' + (e.source === 'academics' ? 'Academics — admission' : 'Contact page') + '\n' +
            'Student: ' + (e.studentName || '—') + '\n' +
            'Parent: ' + (e.parentName || '—') + '\n' +
            'Phone: ' + (e.phone || '—') + '\n' +
            'Email: ' + (e.email || '—') + '\n' +
            'Class: ' + (e.classInterest || '—') + '\n' +
            'Message: ' + (e.message || '—');
          window.location.href = 'mailto:' + cfg.email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
        })();
        break;
      case 'sms-enquiry':
        if (role !== 'admin' && role !== 'clerk') return deny();
        (function () {
          var e = N.d.byId('enquiries', id);
          if (!e || !e.phone) { N.ui.toast('No phone number on this enquiry.', 'error'); return; }
          var msg = 'Hello ' + (e.parentName || '') + ', thank you for your enquiry to New Paradise Public School about ' + (e.classInterest || 'admission') + '. The school office will call you back shortly.';
          window.location.href = 'sms:' + e.phone + '?body=' + encodeURIComponent(msg);
        })();
        break;
      case 'sms-office':
        if (role !== 'admin' && role !== 'clerk') return deny();
        (function () {
          var e = N.d.byId('enquiries', id);
          var cfg = N.notify.config();
          if (!e || !cfg.phone) { N.ui.toast('Set the office phone first.', 'error'); return; }
          var msg = 'New ' + (e.source === 'academics' ? 'admission' : 'contact') + ' enquiry: ' +
            (e.studentName ? e.studentName + ' (parent ' + e.parentName + ')' : e.parentName) +
            ', class ' + (e.classInterest || '—') + ', phone ' + (e.phone || '—') + '. ' + (e.message || '');
          window.location.href = 'sms:' + cfg.phone + '?body=' + encodeURIComponent(msg);
        })();
        break;

      /* notices */
      case 'add-notice':
        if (role !== 'admin') return deny();
        openNoticeForm(null); break;
      case 'edit-notice':
        if (role !== 'admin') return deny();
        openNoticeForm(N.d.byId('notices', id)); break;
      case 'del-notice':
        if (role !== 'admin') return deny();
        (function () {
          var n = N.d.byId('notices', id);
          if (!n) return;
          N.ui.confirm('Delete the notice “' + n.title + '”?', { ok: 'Delete notice' })
            .then(function (ok) {
              if (!ok) return;
              N.d.remove('notices', id);
              renderNotices();
              render();
              N.ui.toast('Notice deleted.', 'info');
            });
        })();
        break;

      /* academic years and promotions */
      case 'set-active-year':
        N.years.setActive(id);
        render();
        N.ui.toast('Active academic year updated.', 'ok');
        break;
      case 'view-doc':
        openDoc(id, el ? el.dataset.doc : '');
        break;

      /* misc */
      case 'reset-demo':
        if (role !== 'admin') return deny();
        N.ui.confirm('Reset all demo data? This clears every student, teacher, clerk, fee, mark, attendance record, notice, gallery photo, book, calendar entry, transport route, stock item and question paper stored in this browser.', { ok: 'Reset data' })
          .then(function (ok) {
            if (!ok) return;
            N.resetDemo();
            N.auth.logout();
            showPublic();
            showPage('home');
            N.ui.toast('Demo data reset.', 'info');
          });
        break;
      case 'print':
        window.print(); break;
      case 'back':
        if (state.view === 'studentProfile') go('students');
        else if (state.view === 'teacherProfile') go('teachers');
        else go('overview');
        break;

      default:
        break;
    }
  }

  /* ═══════════════════ BOOT ═══════════════════ */
  /* exposed for debugging and the automated smoke test */
  N.app.go = go;
  N.app.render = render;
  N.app.showApp = showApp;
  N.app.showPublic = showPublic;

  function boot() {
    N.seed();
    N.migrate();
    var y = $('#year');
    if (y) y.textContent = new Date().getFullYear();
    renderNotices();
    renderPublicGallery();
    renderHomeDynamic();
    applySiteSettings();
    wireEvents();
    if (!N.store.available) {
      N.ui.toast('localStorage is blocked — data will not survive a reload.', 'error');
    }
    if (N.auth.current()) showApp(); else { showPublic(); showPage('home'); }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window.NPPS);
