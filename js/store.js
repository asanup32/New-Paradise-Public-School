/* ═══════════════════════════════════════════════════════════
   New Paradise Public School — data layer, seed, auth, helpers
   Plain browser JS. No build step. Data lives in localStorage.
   ═══════════════════════════════════════════════════════════ */
window.NPPS = window.NPPS || {};
(function (N) {
  'use strict';

  /* ── storage keys ─────────────────────────────────────── */
  var K = N.K = {
    users: 'npps_users',
    students: 'npps_students',
    teachers: 'npps_teachers',
    clerks: 'npps_clerks',
    fees: 'npps_fees',
    marks: 'npps_marks',
    attendance: 'npps_attendance',
    notices: 'npps_notices',
    enquiries: 'npps_enquiries',
    session: 'npps_session',
    settings: 'npps_settings',
    years: 'npps_years',
    gallery: 'npps_gallery',
    books: 'npps_books',
    curriculum: 'npps_curriculum',
    transport: 'npps_transport',
    stock: 'npps_stock',
    timetables: 'npps_timetables',
    papers: 'npps_papers',
    scroller: 'npps_scroller',
    seeded: 'npps_seeded_v1',
    seededV11: 'npps_seeded_v11',
    seededScroller: 'npps_seeded_scroller'
  };

  /* Version history: 1.0 — students, staff, fees, marks, attendance,
     notices, promotions. 1.1 — adds gallery, student accounts, books,
     annual curriculum, transport and examination. */
  N.VERSION = '1.9';

  /* Enquiry notifications. Set these to the school office's real details
     to enable email alerts for every visitor (FormSubmit activation email
     is sent on the first submission). Leave blank to disable.
     These are public values, not secrets. */
  N.NOTIFY_EMAIL = '';
  N.NOTIFY_PHONE = '';
  N.EXAM_TYPES = ['Quarterly Exam', 'Half Yearly Exam', 'Annual Exam'];
  N.GALLERY_CATEGORIES = [
    'School Building', 'Classrooms', 'Ground', 'Prayer Area', 'Vehicle/Van',
    'Water Area', 'Toilets', 'Principal Room', 'Staff Room', 'Hall',
    'Computer Room', 'Staircase', 'Decoration', 'Road/Entrance'
  ];

  /* ── localStorage with in-memory fallback ─────────────── */
  var mem = new Map();
  var lsOk = true;
  try {
    localStorage.setItem('__npps_probe__', '1');
    localStorage.removeItem('__npps_probe__');
  } catch (e) { lsOk = false; }

  function rawGet(k) { return lsOk ? localStorage.getItem(k) : (mem.has(k) ? mem.get(k) : null); }
  function rawSet(k, v) {
    if (lsOk) {
      try { localStorage.setItem(k, v); return; }
      catch (e) { mem.set(k, v); if (N.ui) N.ui.toast('Browser storage is full — data kept for this tab only.', 'error'); return; }
    }
    mem.set(k, v);
  }

  N.store = {
    available: lsOk,
    get: function (k, fallback) {
      try { var r = rawGet(k); return r == null ? fallback : JSON.parse(r); }
      catch (e) { return fallback; }
    },
    set: function (k, v) { rawSet(k, JSON.stringify(v)); },
    del: function (k) { if (lsOk) { try { localStorage.removeItem(k); } catch (e) {} } else { mem.delete(k); } }
  };

  /* ── utilities ────────────────────────────────────────── */
  var u = N.util = {
    esc: function (s) {
      return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
      });
    },
    uid: function (p) { return (p || 'id') + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); },
    today: function () {
      var d = new Date();
      return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    },
    thisMonth: function () { return N.util.today().slice(0, 7); },
    fmtDate: function (iso) {
      if (!iso) return '—';
      var d = new Date(iso + 'T00:00:00');
      return isNaN(d) ? iso : d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    },
    fmtMonth: function (m) {
      if (!m) return '—';
      var p = m.split('-');
      var d = new Date(Number(p[0]), Number(p[1]) - 1, 1);
      return d.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
    },
    money: function (n) { return '₹' + Number(n || 0).toLocaleString('en-IN'); },
    initials: function (name) {
      return String(name || '?').trim().split(/\s+/).slice(0, 2)
        .map(function (w) { return w.charAt(0); }).join('').toUpperCase();
    },
    monthsBetween: function (from, to) {
      var out = [];
      if (!from || !to || from > to) return out;
      var a = from.split('-').map(Number), b = to.split('-').map(Number);
      var y = a[0], m = a[1], guard = 0;
      while ((y < b[0] || (y === b[0] && m <= b[1])) && guard++ < 240) {
        out.push(y + '-' + String(m).padStart(2, '0'));
        m++; if (m > 12) { m = 1; y++; }
      }
      return out;
    },
    grade: function (pct) {
      if (pct >= 90) return 'A+';
      if (pct >= 80) return 'A';
      if (pct >= 70) return 'B+';
      if (pct >= 60) return 'B';
      if (pct >= 50) return 'C';
      if (pct >= 40) return 'D';
      return 'E';
    },
    fileToDataUrl: function (file, max, quality) {
      return new Promise(function (resolve, reject) {
        if (!file) return resolve('');
        if (!/^image\//.test(file.type)) return reject(new Error('Please choose an image file.'));
        var reader = new FileReader();
        reader.onerror = function () { reject(new Error('Could not read that image.')); };
        reader.onload = function () {
          var img = new Image();
          img.onerror = function () { reject(new Error('Could not load that image.')); };
          img.onload = function () {
            var scale = Math.min(1, (max || 320) / Math.max(img.width, img.height));
            var c = document.createElement('canvas');
            c.width = Math.round(img.width * scale);
            c.height = Math.round(img.height * scale);
            c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
            resolve(c.toDataURL('image/jpeg', quality || 0.82));
          };
          img.src = reader.result;
        };
        reader.readAsDataURL(file);
      });
    },
    readAsDataUrl: function (file) {
      return new Promise(function (resolve, reject) {
        var reader = new FileReader();
        reader.onerror = function () { reject(new Error('Could not read that file.')); };
        reader.onload = function () { resolve(reader.result); };
        reader.readAsDataURL(file);
      });
    }
  };

  /* ── generic collection access ────────────────────────── */
  var d = N.d = {
    all: function (key) { return N.store.get(K[key], []) || []; },
    save: function (key, item) {
      var arr = d.all(key);
      var i = arr.findIndex(function (x) { return x.id === item.id; });
      if (i >= 0) arr[i] = Object.assign({}, arr[i], item);
      else arr.unshift(item);
      N.store.set(K[key], arr);
      return item;
    },
    remove: function (key, id) {
      N.store.set(K[key], d.all(key).filter(function (x) { return x.id !== id; }));
    },
    byId: function (key, id) { return d.all(key).find(function (x) { return x.id === id; }) || null; }
  };

  /* ── settings (per-class monthly fee) ─────────────────── */
  N.settings = {
    get: function () { return N.store.get(K.settings, null) || { classFees: {}, officeEmail: '', officePhone: '' }; },
    save: function (s) { N.store.set(K.settings, s); },
    feeFor: function (className) {
      var s = N.settings.get();
      var v = s.classFees && s.classFees[String(className)];
      return Number(v || 1500);
    },
    setFee: function (className, amount) {
      var s = N.settings.get();
      s.classFees = s.classFees || {};
      s.classFees[String(className)] = Math.max(0, Number(amount) || 0);
      N.settings.save(s);
    }
  };

  /* ── enquiry notifications ────────────────────────────── */
  /* Email uses FormSubmit's keyless AJAX endpoint: the first message
     sends an activation link to the office address. SMS cannot be sent
     automatically from a static page; the portal offers sms: links. */
  N.notify = {
    config: function () {
      var s = N.settings.get();
      return {
        email: String(N.NOTIFY_EMAIL || s.officeEmail || '').trim(),
        phone: String(N.NOTIFY_PHONE || s.officePhone || '').replace(/[^\d+]/g, '')
      };
    },
    set: function (email, phone) {
      var s = N.settings.get();
      s.officeEmail = String(email || '').trim();
      s.officePhone = String(phone || '').trim();
      N.settings.save(s);
    },
    enquiry: function (e) {
      var cfg = N.notify.config();
      if (!cfg.email) return Promise.resolve({ sent: false, reason: 'no-email' });
      var payload = {
        _subject: 'New ' + (e.source === 'academics' ? 'admission' : 'contact') + ' enquiry — New Paradise Public School',
        _template: 'table',
        _captcha: 'false',
        source: e.source === 'academics' ? 'Academics — admission' : 'Contact page',
        studentName: e.studentName || '—',
        parentName: e.parentName || '—',
        phone: e.phone || '—',
        email: e.email || '—',
        classInterest: e.classInterest || '—',
        subject: e.subject || (e.source === 'academics' ? 'Admission' : '—'),
        preferredTime: e.preferredTime || '—',
        message: e.message || '—',
        received: e.date || N.util.today()
      };
      return fetch('https://formsubmit.co/ajax/' + encodeURIComponent(cfg.email), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload)
      }).then(function (r) {
        return r.json().catch(function () { return null; }).then(function (j) {
          var ok = j && (j.success === true || j.success === 'true');
          return ok ? { sent: true } : { sent: false, reason: 'http-' + r.status };
        });
      }).catch(function () {
        return { sent: false, reason: 'network' };
      });
    }
  };

  /* ── classes and academic years ───────────────────────── */
  var CLASS_FLOW = N.CLASS_FLOW = ['Nursery', 'LKG', 'UKG', '1', '2', '3', '4', '5', '6', '7', '8'];
  N.nextClass = function (className) {
    var i = CLASS_FLOW.indexOf(String(className));
    return i >= 0 && i < CLASS_FLOW.length - 1 ? CLASS_FLOW[i + 1] : null;
  };

  /* Academic year runs April–March. 2026-11-30 → 2026-27; 2027-04-01 → 2027-28. */
  var ACADEMIC_START = 2017;
  N.academic = {
    currentLabel: function (date) {
      var d = date || new Date();
      var y = d.getFullYear();
      var start = d.getMonth() >= 3 ? y : y - 1;
      return start + '-' + String((start + 1) % 100).padStart(2, '0');
    }
  };

  N.DOC_TYPES = [
    { key: 'aadhaarStudent', label: "Student's Aadhaar card" },
    { key: 'aadhaarFather', label: "Father's Aadhaar card" },
    { key: 'aadhaarMother', label: "Mother's Aadhaar card" },
    { key: 'birthCertificate', label: 'Birth certificate' },
    { key: 'leavingCertificate', label: 'Leaving certificate' },
    { key: 'transferCertificate', label: 'Transfer certificate' },
    { key: 'marksheet', label: 'Previous marksheet' }
  ];

  N.years = {
    all: function () {
      return N.store.get(K.years, []) || [];
    },
    save: function (list) { N.store.set(K.years, list); },
    /* Rebuild the list from 2017-18 through the current and next academic year.
       Keeps existing year records; moves "active" forward when the year rolls over. */
    ensure: function () {
      var current = N.academic.currentLabel();
      var currentStart = parseInt(current.slice(0, 4), 10);
      var labels = [];
      for (var y = ACADEMIC_START; y <= currentStart + 1; y++) {
        labels.push(y + '-' + String((y + 1) % 100).padStart(2, '0'));
      }
      var existing = N.years.all();
      var byLabel = {};
      existing.forEach(function (x) { byLabel[x.label] = x; });
      var list = labels.map(function (label) {
        return byLabel[label] || { id: N.util.uid('ay'), label: label, active: false };
      });
      existing.forEach(function (x) {
        if (!list.some(function (y) { return y.label === x.label; })) list.push(x);
      });
      list.sort(function (a, b) { return a.label.localeCompare(b.label); });
      var active = list.find(function (y) { return y.active; });
      if (!active || active.label < current) {
        list.forEach(function (y) { y.active = y.label === current; });
      }
      N.years.save(list);
      return list;
    },
    active: function () {
      var list = N.years.all();
      return list.find(function (y) { return y.active; }) || list[0] || null;
    },
    byLabel: function (label) {
      return N.years.all().find(function (y) { return y.label === label; }) || null;
    },
    labels: function () {
      return N.years.all().map(function (y) { return y.label; });
    },
    add: function (label) {
      var clean = String(label || '').trim();
      if (!/^\d{4}-\d{2}$/.test(clean)) throw new Error('Use the format 2027-28.');
      if (N.years.byLabel(clean)) throw new Error('Academic year ' + clean + ' already exists.');
      var list = N.years.all();
      list.push({ id: N.util.uid('ay'), label: clean, active: false });
      list.sort(function (a, b) { return a.label.localeCompare(b.label); });
      N.years.save(list);
      return N.years.byLabel(clean);
    },
    setActive: function (id) {
      var list = N.years.all();
      list.forEach(function (y) { y.active = y.id === id; });
      N.years.save(list);
    }
  };

  /* ── document storage (localStorage data URLs) ────────── */
  /* IndexedDB hangs on file:// URLs, so documents are data URLs with hard caps.
     Photos are compressed to 320px; documents max 350 KB each. */
  N.files = {
    put: function (id, dataUrl) {
      var key = 'npps_doc_' + id;
      try {
        if (lsOk) localStorage.setItem(key, dataUrl);
        else mem.set(key, dataUrl);
      } catch (e) {
        throw new Error('Browser storage is full. Remove some documents or use the server version.');
      }
    },
    get: function (id) {
      var key = 'npps_doc_' + id;
      return lsOk ? localStorage.getItem(key) : (mem.get(key) || null);
    },
    del: function (id) {
      var key = 'npps_doc_' + id;
      if (lsOk) { try { localStorage.removeItem(key); } catch (e) {} } else { mem.delete(key); }
    },
    usage: function () {
      var total = 0;
      if (!lsOk) { mem.forEach(function (v, k) { total += String(k).length + String(v).length; }); return total; }
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        total += String(k).length + String(localStorage.getItem(k) || '').length;
      }
      return total;
    }
  };

  /* ── auth ─────────────────────────────────────────────── */
  /* Demo-only password digest (FNV-1a pair). Not cryptography. */
  function hashPw(pw) {
    var s = String(pw == null ? '' : pw);
    var h1 = 0x811c9dc5, h2 = (0x811c9dc5 ^ 0x5bd1e995) >>> 0;
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
      h2 = (h2 + Math.imul(c, i + 7)) >>> 0;
    }
    return ('00000000' + h1.toString(16)).slice(-8) + ('00000000' + h2.toString(16)).slice(-8);
  }

  N.auth = {
    hash: hashPw,
    login: function (username, password) {
      var uname = String(username || '').trim().toLowerCase();
      var user = d.all('users').find(function (x) { return String(x.username).toLowerCase() === uname; });
      if (!user) return { error: 'No account found with that username.' };
      if (user.pw !== hashPw(String(password == null ? '' : password))) return { error: 'Incorrect password. Try again.' };
      N.store.set(K.session, { userId: user.id, at: Date.now() });
      return { user: user };
    },
    logout: function () { N.store.del(K.session); },
    current: function () {
      var s = N.store.get(K.session, null);
      if (!s || !s.userId) return null;
      return d.all('users').find(function (x) { return x.id === s.userId; }) || null;
    },
    changePassword: function (userId, oldPw, newPw) {
      var users = d.all('users');
      var user = users.find(function (x) { return x.id === userId; });
      if (!user) throw new Error('Account not found.');
      if (user.pw !== hashPw(oldPw)) throw new Error('Current password is incorrect.');
      if (String(newPw || '').length < 6) throw new Error('New password must be at least 6 characters.');
      user.pw = hashPw(newPw);
      N.store.set(K.users, users);
    }
  };

  /* ── role scoping ─────────────────────────────────────── */
  N.ctx = {
    teacherOf: function (user) {
      return user && user.role === 'teacher' ? d.byId('teachers', user.profileId) : null;
    },
    teacherClass: function (user) {
      var t = N.ctx.teacherOf(user);
      if (!t) return null;
      return { className: String(t.classAssigned), section: t.section || 'A', subject: t.subject };
    },
    studentsFor: function (user) {
      var all = d.all('students');
      var tc = N.ctx.teacherClass(user);
      if (!tc) return all;
      return all.filter(function (s) {
        return String(s.className) === tc.className && (s.section || 'A') === tc.section;
      });
    },
    activeStudents: function () {
      return d.all('students').filter(function (s) { return s.status !== 'left'; });
    }
  };

  /* ── fee calculations ─────────────────────────────────── */
  N.fees = {
    recordsFor: function (studentId) {
      return d.all('fees').filter(function (f) { return f.studentId === studentId; });
    },
    paidMonths: function (studentId) {
      var set = {};
      N.fees.recordsFor(studentId).forEach(function (f) { if (f.month) set[f.month] = true; });
      return set;
    },
    pendingMonths: function (student) {
      var start = String(student.admissionDate || N.util.today()).slice(0, 7);
      var now = N.util.thisMonth();
      if (start > now) return [];
      var paid = N.fees.paidMonths(student.id);
      return N.util.monthsBetween(start, now).filter(function (m) { return !paid[m]; });
    },
    due: function (student) {
      return N.fees.pendingMonths(student).length * N.settings.feeFor(student.className);
    },
    nextReceipt: function () {
      var year = new Date().getFullYear();
      var max = 0;
      d.all('fees').forEach(function (f) {
        var m = String(f.receiptNo || '').match(/(\d+)$/);
        if (m) max = Math.max(max, parseInt(m[1], 10) || 0);
      });
      return 'NPPS-' + year + '-' + String(max + 1).padStart(4, '0');
    }
  };

  /* ── student account numbers (v1.1) ───────────────────── */
  /* Format NPPS-<admission year>-<sequence>, e.g. NPPS-2026-001.
     The year prefix keeps sequences unique across academic years. */
  N.accounts = {
    ensure: function () {
      var list = d.all('students');
      var changed = false;
      var maxByYear = {};
      list.forEach(function (s) {
        var m = String(s.accountNo || '').match(/^NPPS-(\d{4})-(\d+)$/);
        if (m) maxByYear[m[1]] = Math.max(maxByYear[m[1]] || 0, parseInt(m[2], 10) || 0);
      });
      list.filter(function (s) { return !s.accountNo; })
        .sort(function (a, b) { return String(a.admissionDate || '').localeCompare(String(b.admissionDate || '')); })
        .forEach(function (s) {
          var year = String(s.admissionDate || N.util.today()).slice(0, 4) || String(new Date().getFullYear());
          var next = (maxByYear[year] || 0) + 1;
          maxByYear[year] = next;
          s.accountNo = 'NPPS-' + year + '-' + String(next).padStart(3, '0');
          changed = true;
        });
      if (changed) N.store.set(K.students, list);
      return list;
    },
    next: function (date) {
      var year = String(date || N.util.today()).slice(0, 4) || String(new Date().getFullYear());
      var max = 0;
      d.all('students').forEach(function (s) {
        var m = String(s.accountNo || '').match(/^NPPS-(\d{4})-(\d+)$/);
        if (m && m[1] === year) max = Math.max(max, parseInt(m[2], 10) || 0);
      });
      return 'NPPS-' + year + '-' + String(max + 1).padStart(3, '0');
    },
    byNo: function (no) {
      var q = String(no || '').trim().toUpperCase();
      return d.all('students').find(function (s) { return String(s.accountNo || '').toUpperCase() === q; }) || null;
    }
  };

  /* ── marks ────────────────────────────────────────────── */
  N.marks = {
    forStudent: function (studentId, exam) {
      return d.all('marks').filter(function (m) {
        return m.studentId === studentId && (!exam || m.exam === exam);
      });
    },
    upsert: function (studentId, className, exam, subject, score, user) {
      var arr = d.all('marks');
      var i = arr.findIndex(function (m) {
        return m.studentId === studentId && m.exam === exam && m.subject === subject;
      });
      var rec = {
        id: i >= 0 ? arr[i].id : N.util.uid('mk'),
        studentId: studentId,
        className: String(className),
        exam: exam,
        subject: subject,
        marks: Number(score),
        enteredBy: user ? user.name : '',
        updatedAt: new Date().toISOString()
      };
      if (i >= 0) arr[i] = rec; else arr.unshift(rec);
      N.store.set(K.marks, arr);
    }
  };

  /* ── attendance ───────────────────────────────────────── */
  N.att = {
    forDate: function (className, section, date) {
      return d.all('attendance').filter(function (a) {
        return a.date === date && String(a.className) === String(className) &&
          (section == null || (a.section || 'A') === section);
      });
    },
    mark: function (studentId, className, section, date, status, user) {
      var arr = d.all('attendance');
      var i = arr.findIndex(function (a) { return a.studentId === studentId && a.date === date; });
      var rec = {
        id: i >= 0 ? arr[i].id : N.util.uid('at'),
        studentId: studentId,
        className: String(className),
        section: section,
        date: date,
        status: status,
        markedBy: user ? user.name : '',
        updatedAt: new Date().toISOString()
      };
      if (i >= 0) arr[i] = rec; else arr.unshift(rec);
      N.store.set(K.attendance, arr);
    },
    summary: function (studentId, month) {
      var recs = d.all('attendance').filter(function (a) {
        return a.studentId === studentId && String(a.date).slice(0, 7) === month;
      });
      var out = { present: 0, absent: 0, late: 0, total: recs.length };
      recs.forEach(function (r) { if (out[r.status] != null) out[r.status]++; });
      out.pct = out.total ? Math.round(((out.present + out.late) / out.total) * 100) : 0;
      return out;
    }
  };

  /* ── notices ──────────────────────────────────────────── */
  N.notices = {
    sorted: function () {
      return d.all('notices').slice().sort(function (a, b) {
        return String(b.date || '').localeCompare(String(a.date || ''));
      });
    },
    published: function () {
      return N.notices.sorted().filter(function (n) { return n.audience !== 'staff'; });
    }
  };

  /* ── seed data ────────────────────────────────────────── */
  function daysAgo(n) {
    var d = new Date(); d.setDate(d.getDate() - n);
    return d.toISOString().slice(0, 10);
  }
  function monthsAgo(n) {
    var d = new Date(); d.setMonth(d.getMonth() - n);
    return d.toISOString().slice(0, 7);
  }

  /* Placeholder campus images generated locally, so the gallery works
     offline and no external request is made. */
  function svgPhoto(label, color) {
    var safe = String(label).replace(/[<>&"]/g, '');
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400">' +
      '<rect width="640" height="400" fill="' + color + '"/>' +
      '<rect x="22" y="22" width="596" height="356" fill="none" stroke="rgba(255,255,255,.5)" stroke-width="3" rx="10"/>' +
      '<text x="320" y="188" font-family="Poppins,Arial,sans-serif" font-size="34" font-weight="600" fill="#ffffff" text-anchor="middle">' + safe + '</text>' +
      '<text x="320" y="232" font-family="Poppins,Arial,sans-serif" font-size="17" fill="rgba(255,255,255,.85)" text-anchor="middle">New Paradise Public School</text></svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  /* v1.1 collections. Called on first seed and on upgrade from 1.0. */
  function seedV11Collections() {
    var today = N.util.today();
    N.store.set(K.gallery, [
      { id: 'g1', title: 'Main school building', category: 'School Building', photo: svgPhoto('School Building', '#8e3b2f'), note: 'Front elevation and entrance gate.', addedAt: today },
      { id: 'g2', title: 'Primary classrooms', category: 'Classrooms', photo: svgPhoto('Classrooms', '#2563a8'), note: 'Bright, ventilated classrooms with smart boards.', addedAt: today },
      { id: 'g3', title: 'Playground', category: 'Ground', photo: svgPhoto('Ground', '#1e8e5a'), note: 'Assembly ground and sports field.', addedAt: today },
      { id: 'g4', title: 'Prayer area', category: 'Prayer Area', photo: svgPhoto('Prayer Area', '#b7791f'), note: 'Morning assembly and prayer.', addedAt: today },
      { id: 'g5', title: 'School van', category: 'Vehicle/Van', photo: svgPhoto('School Van', '#6b4f9e'), note: 'GPS-tracked transport fleet.', addedAt: today },
      { id: 'g6', title: 'Computer room', category: 'Computer Room', photo: svgPhoto('Computer Room', '#2c3e50'), note: 'Computer literacy classes.', addedAt: today }
    ]);

    N.store.set(K.books, [
      { id: 'bk1', className: '1', bookName: 'English Reader', publisher: 'NCERT', lessons: 12, notes: 'Core reading and phonics.' },
      { id: 'bk2', className: '1', bookName: 'Hindi Pathmala', publisher: 'NCERT', lessons: 14, notes: '' },
      { id: 'bk3', className: '1', bookName: 'Math-Magic', publisher: 'NCERT', lessons: 13, notes: '' },
      { id: 'bk4', className: '5', bookName: 'Honeydew', publisher: 'NCERT', lessons: 10, notes: 'English literature.' },
      { id: 'bk5', className: '5', bookName: 'Vasant', publisher: 'NCERT', lessons: 12, notes: 'Hindi.' },
      { id: 'bk6', className: '5', bookName: 'Math-Magic', publisher: 'NCERT', lessons: 14, notes: 'Mathematics.' },
      { id: 'bk7', className: '5', bookName: 'Science Textbook', publisher: 'NCERT', lessons: 16, notes: '' },
      { id: 'bk8', className: '5', bookName: 'Our Pasts', publisher: 'NCERT', lessons: 12, notes: 'Social Science.' },
      { id: 'bk9', className: '8', bookName: 'Honeydew', publisher: 'NCERT', lessons: 10, notes: '' },
      { id: 'bk10', className: '8', bookName: 'Mathematics', publisher: 'NCERT', lessons: 16, notes: '' }
    ]);

    var label = N.academic.currentLabel();
    var startYear = parseInt(label.slice(0, 4), 10) || new Date().getFullYear();
    var months = [
      ['04', 22, 2, 'New session begins'],
      ['05', 20, 5, 'Summer break'],
      ['06', 24, 1, 'School reopens'],
      ['07', 26, 1, ''],
      ['08', 25, 2, 'Independence Day'],
      ['09', 24, 2, 'Quarterly Exam · Result · PTM'],
      ['10', 20, 6, 'Autumn break'],
      ['11', 25, 1, ''],
      ['12', 22, 4, 'Half Yearly Exam · Result · PTM'],
      ['01', 24, 2, 'Republic Day'],
      ['02', 24, 1, ''],
      ['03', 22, 4, 'Annual Exam · Result · PTM · Session closes']
    ];
    N.store.set(K.curriculum, months.map(function (m, i) {
      var year = i < 9 ? startYear : startYear + 1;
      return {
        id: 'cu' + (i + 1),
        month: year + '-' + m[0],
        workingDays: m[1],
        leaves: m[2],
        events: m[3]
      };
    }));

    N.store.set(K.transport, [
      { id: 'tr1', route: 'Campierganj', van: 'Van 1 · UP 53 AB 1234', driver: 'Ramesh Yadav', phone: '9876500011', rent: 400, photo: svgPhoto('Van 1', '#6b4f9e') },
      { id: 'tr2', route: 'Laxmipur Suras', van: 'Van 2 · UP 53 CD 5678', driver: 'Suresh Prasad', phone: '9876500012', rent: 400, photo: svgPhoto('Van 2', '#2c3e50') },
      { id: 'tr3', route: 'Gorakhpur Road', van: 'Van 3 · UP 53 EF 9012', driver: 'Imran Ali', phone: '9876500013', rent: 600, photo: svgPhoto('Van 3', '#1e8e5a') }
    ]);

    N.store.set(K.stock, [
      { id: 'st1', goods: 'Furniture', quantity: 40, requirement: 10, unit: 'sets', updatedAt: today },
      { id: 'st2', goods: 'Tables', quantity: 35, requirement: 5, unit: 'pcs', updatedAt: today },
      { id: 'st3', goods: 'Chairs', quantity: 120, requirement: 20, unit: 'pcs', updatedAt: today },
      { id: 'st4', goods: 'Pump', quantity: 1, requirement: 0, unit: 'pcs', updatedAt: today },
      { id: 'st5', goods: 'Motor', quantity: 2, requirement: 0, unit: 'pcs', updatedAt: today },
      { id: 'st6', goods: 'Almirah', quantity: 8, requirement: 2, unit: 'pcs', updatedAt: today },
      { id: 'st7', goods: 'Fans', quantity: 24, requirement: 6, unit: 'pcs', updatedAt: today }
    ]);

    var tt = [];
    var subjects = ['English', 'Hindi', 'Mathematics', 'Science', 'Social Science'];
    function schedule(exam, dates) {
      dates.forEach(function (date, i) {
        tt.push({
          id: 'tt_' + exam.slice(0, 2).replace(/\s/g, '') + i,
          exam: exam,
          className: '5',
          date: date,
          startTime: '09:00',
          endTime: '11:00',
          subject: subjects[i]
        });
      });
    }
    schedule('Quarterly Exam', ['2026-09-14', '2026-09-15', '2026-09-16', '2026-09-17', '2026-09-18']);
    schedule('Half Yearly Exam', ['2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18']);
    schedule('Annual Exam', ['2027-03-15', '2027-03-16', '2027-03-17', '2027-03-18', '2027-03-19']);
    N.store.set(K.timetables, tt);
    N.store.set(K.papers, []);
  }

  /* v1.3: the auto-scrolling photo strip on the landing page. */
  var SCROLLER_PHOTOS = {
    sc1: 'assets/highlights/school-building.jpg',
    sc2: 'assets/highlights/classrooms.jpg',
    sc3: 'assets/highlights/playground.jpg',
    sc4: 'assets/highlights/prayer-assembly.jpg',
    sc5: 'assets/highlights/computer-lab.jpg',
    sc6: 'assets/highlights/school-van.jpg',
    sc7: 'assets/highlights/library.jpg',
    sc8: 'assets/highlights/annual-function.jpg'
  };

  function seedScroller() {
    var items = [
      'School Building', 'Classrooms', 'Playground', 'Prayer Assembly',
      'Computer Lab', 'School Van', 'Library', 'Annual Function'
    ];
    var existing = N.store.get(K.scroller, null);
    if (existing && existing.length) return;
    N.store.set(K.scroller, items.map(function (title, i) {
      var id = 'sc' + (i + 1);
      return {
        id: id,
        title: title,
        photo: SCROLLER_PHOTOS[id],
        order: i + 1,
        active: true
      };
    }));
  }

  N.seed = function (force) {
    if (!force && N.store.get(K.seeded, false)) return;

    var users = [
      { id: 'u_admin', name: 'Dr. A. Sharma', username: 'admin', role: 'admin', pw: hashPw('admin123'), profileId: null },
      { id: 'u_clerk', name: 'Sunita Sharma', username: 'clerk', role: 'clerk', pw: hashPw('clerk123'), profileId: 'c1' },
      { id: 'u_teacher', name: 'Rakesh Kumar', username: 'teacher1', role: 'teacher', pw: hashPw('teacher123'), profileId: 't1' }
    ];

    var teachers = [
      { id: 't1', name: 'Rakesh Kumar', dob: '1985-06-12', qualification: 'M.Sc. Mathematics, B.Ed.', subject: 'Mathematics', classAssigned: '5', section: 'A', joinDate: '2018-04-02', phone: '9810000001', address: '12, Park Lane', salary: 42000, photo: '', status: 'active', leavingDate: '' },
      { id: 't2', name: 'Meena Verma', dob: '1990-01-25', qualification: 'M.A. English, B.Ed.', subject: 'English', classAssigned: '6', section: 'A', joinDate: '2020-07-15', phone: '9810000002', address: '8, Rose Garden', salary: 38000, photo: '', status: 'active', leavingDate: '' }
    ];

    var clerks = [
      { id: 'c1', name: 'Sunita Sharma', dob: '1992-11-03', designation: 'Office Clerk', joinDate: '2019-02-11', phone: '9810000003', salary: 26000, photo: '', status: 'active', leavingDate: '' }
    ];

    var students = [
      { id: 's1', name: 'Aarav Singh', fatherName: 'Manish Singh', motherName: 'Pooja Singh', dob: '2014-03-18', className: '5', section: 'A', rollNo: '1', address: '45, Green Colony', phone: '9876500001', admissionDate: daysAgo(420), photo: '', status: 'active' },
      { id: 's2', name: 'Diya Patel', fatherName: 'Rajesh Patel', motherName: 'Nisha Patel', dob: '2014-07-02', className: '5', section: 'A', rollNo: '2', address: '22, Lake View', phone: '9876500002', admissionDate: daysAgo(400), photo: '', status: 'active' },
      { id: 's3', name: 'Kabir Yadav', fatherName: 'Dinesh Yadav', motherName: 'Rekha Yadav', dob: '2014-11-21', className: '5', section: 'A', rollNo: '3', address: '7, Station Road', phone: '9876500003', admissionDate: daysAgo(380), photo: '', status: 'active' },
      { id: 's4', name: 'Ishita Rao', fatherName: 'Suresh Rao', motherName: 'Anita Rao', dob: '2013-05-09', className: '6', section: 'A', rollNo: '1', address: '90, Hill Top', phone: '9876500004', admissionDate: daysAgo(300), photo: '', status: 'active' },
      { id: 's5', name: 'Rohan Gupta', fatherName: 'Vikram Gupta', motherName: 'Sneha Gupta', dob: '2015-01-30', className: '4', section: 'B', rollNo: '4', address: '3, Market Street', phone: '9876500005', admissionDate: daysAgo(210), photo: '', status: 'active' },
      { id: 's6', name: 'Anaya Khan', fatherName: 'Imran Khan', motherName: 'Farah Khan', dob: '2012-09-14', className: '7', section: 'A', rollNo: '1', address: '18, Old Town', phone: '9876500006', admissionDate: daysAgo(600), photo: '', status: 'left', leavingDate: daysAgo(30), leavingReason: 'Family relocated' }
    ];
    var currentYear = N.academic.currentLabel();
    students.forEach(function (s) {
      s.academicYear = currentYear;
      s.fatherPhoto = '';
      s.motherPhoto = '';
      s.docs = {};
      s.promotions = [];
    });

    var fees = [
      { id: 'f1', studentId: 's1', className: '5', month: monthsAgo(1), amount: 1500, paymentDate: daysAgo(34), receiptNo: 'NPPS-' + new Date().getFullYear() + '-0001', mode: 'Cash', recordedBy: 'Sunita Sharma', createdAt: daysAgo(34) },
      { id: 'f2', studentId: 's1', className: '5', month: monthsAgo(0), amount: 1500, paymentDate: daysAgo(5), receiptNo: 'NPPS-' + new Date().getFullYear() + '-0002', mode: 'Online', recordedBy: 'Sunita Sharma', createdAt: daysAgo(5) },
      { id: 'f3', studentId: 's2', className: '5', month: monthsAgo(1), amount: 1500, paymentDate: daysAgo(31), receiptNo: 'NPPS-' + new Date().getFullYear() + '-0003', mode: 'Cash', recordedBy: 'Sunita Sharma', createdAt: daysAgo(31) },
      { id: 'f4', studentId: 's4', className: '6', month: monthsAgo(0), amount: 1600, paymentDate: daysAgo(2), receiptNo: 'NPPS-' + new Date().getFullYear() + '-0004', mode: 'Online', recordedBy: 'Sunita Sharma', createdAt: daysAgo(2) },
      { id: 'f5', studentId: 's5', className: '4', month: monthsAgo(1), amount: 1400, paymentDate: daysAgo(28), receiptNo: 'NPPS-' + new Date().getFullYear() + '-0005', mode: 'Cash', recordedBy: 'Sunita Sharma', createdAt: daysAgo(28) }
    ];

    var subjects = ['English', 'Hindi', 'Mathematics', 'Science', 'Social Science'];
    var marks = [];
    var scoreMap = {
      s1: [85, 78, 92, 88, 74],
      s2: [65, 72, 58, 80, 69],
      s3: [45, 52, 38, 60, 55]
    };
    Object.keys(scoreMap).forEach(function (sid) {
      subjects.forEach(function (sub, i) {
        marks.push({
          id: 'mk_' + sid + '_' + i,
          studentId: sid,
          className: '5',
          exam: 'Unit Test 1',
          subject: sub,
          marks: scoreMap[sid][i],
          enteredBy: 'Rakesh Kumar',
          updatedAt: new Date().toISOString()
        });
      });
    });

    var attendance = [];
    var lastDays = [1, 2, 3, 4, 7];
    ['s1', 's2', 's3'].forEach(function (sid, si) {
      lastDays.forEach(function (n, i) {
        var status = 'present';
        if ((si + i) % 7 === 3) status = 'absent';
        else if ((si + i) % 5 === 2) status = 'late';
        attendance.push({
          id: 'at_' + sid + '_' + n,
          studentId: sid, className: '5', section: 'A',
          date: daysAgo(n), status: status,
          markedBy: 'Rakesh Kumar', updatedAt: new Date().toISOString()
        });
      });
    });

    var notices = [
      { id: 'n1', title: 'Admissions open for 2026–27', body: 'Registration for Nursery to Class 8 is now open. Visit the school office between 8:00 am and 3:00 pm with the child’s birth certificate and previous report card.', date: daysAgo(2), author: 'Principal', pinned: true, audience: 'public' },
      { id: 'n2', title: 'Parent–teacher meeting', body: 'A parent–teacher meeting for Classes 1–8 will be held this Saturday from 9:00 am to 12:30 pm. Report cards will be shared during the meeting.', date: daysAgo(6), author: 'Principal', pinned: false, audience: 'public' },
      { id: 'n3', title: 'Annual sports day', body: 'Annual sports day will be celebrated next month. Students should report to their class teachers for event selection by Friday.', date: daysAgo(11), author: 'Sports Department', pinned: false, audience: 'public' },
      { id: 'n4', title: 'Staff meeting — Friday', body: 'All teaching staff are requested to attend a short meeting in the staff room at 3:15 pm on Friday.', date: daysAgo(4), author: 'Principal', pinned: false, audience: 'staff' }
    ];

    var enquiries = [
      { id: 'e1', parentName: 'Neha Joshi', phone: '9988001122', email: 'neha@example.com', classInterest: '1', message: 'Looking for admission for my daughter. Please share the fee structure.', date: daysAgo(1), status: 'new' },
      { id: 'e2', parentName: 'Amit Deshmukh', phone: '9988003344', email: '', classInterest: '6', message: 'Do you provide transport to Sector 12?', date: daysAgo(3), status: 'new' }
    ];

    N.store.set(K.users, users);
    N.store.set(K.teachers, teachers);
    N.store.set(K.clerks, clerks);
    N.store.set(K.students, students);
    N.store.set(K.fees, fees);
    N.store.set(K.marks, marks);
    N.store.set(K.attendance, attendance);
    N.store.set(K.notices, notices);
    N.store.set(K.enquiries, enquiries);
    N.store.set(K.settings, { classFees: { '1': 1200, '2': 1250, '3': 1300, '4': 1400, '5': 1500, '6': 1600, '7': 1700, '8': 1800 } });
    seedV11Collections();
    seedScroller();
    N.accounts.ensure();
    N.store.set(K.seeded, true);
    N.store.set(K.seededV11, true);
    N.store.set(K.seededScroller, true);
    N.years.ensure();
  };

  /* Upgrade data created by the first version of this demo. */
  N.migrate = function () {
    var years = N.years.ensure();
    var active = (N.years.active() || years[0] || {}).label || '';
    var students = N.d.all('students');
    var changed = false;
    students.forEach(function (s) {
      if (!s.academicYear) { s.academicYear = active; changed = true; }
      if (s.fatherPhoto == null) { s.fatherPhoto = ''; changed = true; }
      if (s.motherPhoto == null) { s.motherPhoto = ''; changed = true; }
      if (!s.docs) { s.docs = {}; changed = true; }
      if (!s.promotions) { s.promotions = []; changed = true; }
    });
    if (changed) N.store.set(K.students, students);

    /* v1.1 upgrade: add the new collections once, then assign account
       numbers to students admitted under 1.0. */
    if (!N.store.get(K.seededV11, false)) {
      seedV11Collections();
      N.store.set(K.seededV11, true);
    }
    if (!N.store.get(K.seededScroller, false)) {
      seedScroller();
      N.store.set(K.seededScroller, true);
    }
    /* Upgrade the 1.3 SVG placeholders to the AI campus photos, without
       touching photos an admin has uploaded themselves. */
    var scroller = N.d.all('scroller');
    var photoChanged = false;
    scroller.forEach(function (s) {
      var p = SCROLLER_PHOTOS[s.id];
      if (p && String(s.photo || '').indexOf('data:image/svg+xml') === 0) {
        s.photo = p;
        photoChanged = true;
      }
    });
    if (photoChanged) N.store.set(K.scroller, scroller);
    N.accounts.ensure();
  };

  N.resetDemo = function () {
    Object.keys(K).forEach(function (k) { N.store.del(K[k]); });
    N.seed(true);
  };
})(window.NPPS);
