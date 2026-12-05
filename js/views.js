/* ═══════════════════════════════════════════════════════════
   New Paradise Public School — view templates
   Every function returns an HTML string. app.js decides which
   one to show and wires the interactions.
   ═══════════════════════════════════════════════════════════ */
window.NPPS = window.NPPS || {};
(function (N) {
  'use strict';

  var u = N.util, esc = u.esc;
  var CLASSES = ['Nursery', 'LKG', 'UKG', '1', '2', '3', '4', '5', '6', '7', '8'];
  var SECTIONS = ['A', 'B', 'C', 'D'];
  var EXAM_TYPES = N.EXAM_TYPES || ['Quarterly Exam', 'Half Yearly Exam', 'Annual Exam'];
  var EXAMS = EXAM_TYPES.concat(['Unit Test 1', 'Semester 1', 'Unit Test 2', 'Semester 2']);
  var SUBJECTS = ['English', 'Hindi', 'Mathematics', 'Science', 'Social Science', 'Computer'];
  var GALLERY_CATEGORIES = N.GALLERY_CATEGORIES || ['School Building', 'Classrooms', 'Ground'];
  N.consts = { CLASSES: CLASSES, SECTIONS: SECTIONS, EXAMS: EXAMS, EXAM_TYPES: EXAM_TYPES, SUBJECTS: SUBJECTS };

  /* ── small components ─────────────────────────────────── */
  function badge(status) {
    var map = { active: 'active', left: 'left', present: 'present', absent: 'absent', late: 'late', paid: 'paid', due: 'due', new: 'due' };
    var label = status === 'active' ? 'Active' : status === 'left' ? 'Left' : status;
    return '<span class="badge ' + (map[status] || '') + '">' + esc(label) + '</span>';
  }

  function personCell(name, sub, photo) {
    var av = photo
      ? '<img class="avatar" src="' + esc(photo) + '" alt="">'
      : '<span class="avatar">' + esc(u.initials(name)) + '</span>';
    return '<div class="cell-person">' + av + '<div><strong>' + esc(name) + '</strong>' +
      (sub ? '<small>' + esc(sub) + '</small>' : '') + '</div></div>';
  }

  function stat(ic, value, label, sub) {
    return '<div class="stat"><div class="stat-ic">' + ic + '</div><div>' +
      '<div class="stat-v">' + value + '</div><div class="stat-l">' + esc(label) + '</div>' +
      (sub ? '<div class="stat-s">' + esc(sub) + '</div>' : '') + '</div></div>';
  }

  function panel(title, body, opts) {
    opts = opts || {};
    return '<section class="panel"><div class="panel-head"><h3>' + esc(title) + '</h3>' +
      (opts.actions || '') + '</div>' + body + '</section>';
  }

  function notFound(msg) {
    return '<div class="panel"><div class="panel-body"><p class="empty-note">' + esc(msg) + '</p></div></div>';
  }

  function toolbar(inner) {
    return '<div class="toolbar" style="margin-bottom:.9rem">' + inner + '</div>';
  }

  function table(opts) {
    var cols = opts.cols, rows = opts.rows || [];
    var head = cols.map(function (c) {
      return '<th' + (c.num ? ' class="num"' : '') + '>' + esc(c.label) + '</th>';
    }).join('');
    var body;
    if (!rows.length) {
      body = '<tr><td class="empty" colspan="' + cols.length + '">' + esc(opts.empty || 'Nothing here yet.') + '</td></tr>';
    } else {
      body = rows.map(function (r) {
        var attrs = opts.rowAttrs ? opts.rowAttrs(r) : '';
        return '<tr' + attrs + '>' + cols.map(function (c) {
          var v = c.render ? c.render(r) : esc(r[c.key]);
          return '<td' + (c.num ? ' class="num"' : '') + '>' + v + '</td>';
        }).join('') + '</tr>';
      }).join('');
    }
    return '<div class="table-wrap"><table class="table" data-table><thead><tr>' + head +
      '</tr></thead><tbody>' + body + '</tbody></table></div>';
  }

  function rawTable(headHtml, bodyHtml) {
    return '<div class="table-wrap"><table class="table" data-table><thead><tr>' + headHtml +
      '</tr></thead><tbody>' + bodyHtml + '</tbody></table></div>';
  }

  function field(name, label, opts) {
    opts = opts || {};
    var val = opts.value == null ? '' : opts.value;
    var req = opts.required ? ' required' : '';
    if (opts.type === 'select') {
      var options = (opts.options || []).map(function (o) {
        var v = typeof o === 'string' ? o : o.value;
        var l = typeof o === 'string' ? o : o.label;
        return '<option value="' + esc(v) + '"' + (String(v) === String(val) ? ' selected' : '') + '>' + esc(l) + '</option>';
      }).join('');
      return '<div class="field"><span>' + esc(label) + '</span><select name="' + name + '"' + req + '>' + options + '</select></div>';
    }
    if (opts.type === 'textarea') {
      return '<div class="field"><span>' + esc(label) + '</span><textarea name="' + name + '" rows="' + (opts.rows || 3) + '"' + req + ' maxlength="' + (opts.maxlength || 500) + '">' + esc(val) + '</textarea></div>';
    }
    if (opts.type === 'file') {
      return '<div class="field"><span>' + esc(label) + '</span>' +
        '<div style="display:flex;gap:.9rem;align-items:center">' +
        '<img class="photo-preview" data-image-preview src="' + esc(opts.preview || '') + '" alt="">' +
        '<input type="file" accept="image/*" data-image name="' + name + '">' +
        '</div><small class="muted">Optional. Resized to 320px before saving.</small></div>';
    }
    var extra = '';
    if (opts.placeholder) extra += ' placeholder="' + esc(opts.placeholder) + '"';
    if (opts.min != null) extra += ' min="' + opts.min + '"';
    if (opts.max != null) extra += ' max="' + opts.max + '"';
    if (opts.maxlength != null) extra += ' maxlength="' + opts.maxlength + '"';
    if (opts.readonly) extra += ' readonly';
    return '<div class="field"><span>' + esc(label) + '</span><input type="' + (opts.type || 'text') +
      '" name="' + name + '" value="' + esc(val) + '"' + req + extra + '></div>';
  }

  function tabs(active, items) {
    return '<div class="tabs" style="margin:0 0 0">' + items.map(function (it) {
      return '<button type="button" data-tab="' + it.key + '"' + (it.key === active ? ' class="active"' : '') + '>' + esc(it.label) + '</button>';
    }).join('') + '</div>';
  }

  function classLabel(s) {
    return 'Class ' + s.className + (s.section ? '-' + s.section : '');
  }

  function classOptions(includeAll) {
    var arr = includeAll ? [{ value: '', label: 'All classes' }] : [];
    CLASSES.forEach(function (c) { arr.push({ value: c, label: 'Class ' + c }); });
    return arr;
  }

  function yearOptions(includeAll) {
    var arr = includeAll ? [{ value: '', label: 'All years' }] : [];
    N.years.all().forEach(function (y) {
      arr.push({ value: y.label, label: y.label + (y.active ? ' (active)' : '') });
    });
    if (!arr.length) arr.push({ value: '', label: 'No academic year' });
    return arr;
  }

  function yearSelect(name, value, includeAll, attrs) {
    return '<select class="input" name="' + esc(name) + '"' + (attrs || '') + '>' +
      yearOptions(includeAll).map(function (o) {
        return '<option value="' + esc(o.value) + '"' + (String(o.value) === String(value) ? ' selected' : '') + '>' + esc(o.label) + '</option>';
      }).join('') + '</select>';
  }

  function photoField(name, label, preview, required) {
    return '<div class="field photo-field"><span>' + esc(label) + (required ? ' *' : '') + '</span>' +
      '<div class="photo-row"><img class="photo-preview" data-image-preview src="' + esc(preview || '') + '" alt="">' +
      '<input type="file" accept="image/jpeg,image/png" data-image name="' + name + '"></div>' +
      '<small class="muted">JPG/PNG — resized before saving.</small></div>';
  }

  function docField(doc, meta) {
    return '<div class="doc-field"><span>' + esc(doc.label) + '</span><div class="doc-row">' +
      '<input type="file" name="doc_' + doc.key + '" accept=".pdf,.jpg,.jpeg,.png">' +
      (meta
        ? '<span class="doc-name" title="' + esc(meta.name) + '">' + esc(meta.name) + '</span>' +
          '<label class="doc-remove"><input type="checkbox" name="remove_doc_' + doc.key + '"> Remove</label>'
        : '<span class="muted small">Not uploaded</span>') +
      '</div></div>';
  }

  function photoTile(label, src) {
    return '<div class="photo-tile"><div class="photo-frame">' +
      (src ? '<img src="' + esc(src) + '" alt="">' : '<span class="muted small">Not uploaded</span>') +
      '</div><span>' + esc(label) + '</span></div>';
  }

  /* ═══════════════════════ OVERVIEW ═══════════════════════ */
  function greeting() {
    var h = new Date().getHours();
    return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
  }

  function collectedThisMonth() {
    var m = u.thisMonth();
    return N.d.all('fees').filter(function (f) {
      return String(f.paymentDate || '').slice(0, 7) === m;
    }).reduce(function (n, f) { return n + Number(f.amount || 0); }, 0);
  }

  function defaulters() {
    return N.ctx.activeStudents().map(function (s) {
      return { student: s, months: N.fees.pendingMonths(s), due: N.fees.due(s) };
    }).filter(function (x) { return x.due > 0; });
  }

  function overview(user) {
    var hello = '<div class="hello"><h2>' + esc(greeting()) + ', ' + esc(user.name) + '.</h2><p>' +
      esc(new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })) + '</p></div>';
    if (user.role === 'teacher') return hello + teacherOverview(user);
    if (user.role === 'clerk') return hello + clerkOverview();
    return hello + adminOverview();
  }

  function teacherOverview(user) {
    var tc = N.ctx.teacherClass(user);
    var my = N.ctx.studentsFor(user).filter(function (s) { return s.status !== 'left'; });
    var today = N.att.forDate(tc.className, tc.section, u.today());
    var present = today.filter(function (a) { return a.status === 'present'; }).length;
    var absent = today.filter(function (a) { return a.status === 'absent'; }).length;
    var marksCount = N.d.all('marks').filter(function (m) { return m.enteredBy === user.name; }).length;

    var stats = '<div class="stats">' +
      stat('🎓', my.length, 'Students in my class') +
      stat('✅', present, 'Present today', today.length ? 'attendance marked' : 'not marked yet') +
      stat('⚠️', absent, 'Absent today') +
      stat('📝', marksCount, 'Marks entered by me') +
      '</div>';

    var info = panel('My class',
      '<div class="panel-body"><div class="detail-grid">' +
      '<div class="detail"><span>Class</span><strong>' + esc(classLabel({ className: tc.className, section: tc.section })) + '</strong></div>' +
      '<div class="detail"><span>Subject</span><strong>' + esc(tc.subject) + '</strong></div>' +
      '<div class="detail"><span>Students</span><strong>' + my.length + '</strong></div>' +
      '</div><div style="margin-top:1rem;display:flex;gap:.6rem;flex-wrap:wrap">' +
      '<button class="btn sm" data-view="attendance">Mark attendance</button>' +
      '<button class="btn sm ghost" data-view="marks">Enter marks</button>' +
      '<button class="btn sm ghost" data-view="students">View my students</button>' +
      '</div></div>');

    var rows = my.map(function (s) {
      var rec = today.find(function (a) { return a.studentId === s.id; });
      return { s: s, status: rec ? rec.status : 'not-marked' };
    });
    var list = panel('Today\'s attendance',
      table({
        cols: [
          { label: 'Student', render: function (r) { return personCell(r.s.name, 'Roll ' + (r.s.rollNo || '—'), r.s.photo); } },
          { label: 'Class', render: function (r) { return esc(classLabel(r.s)); } },
          { label: 'Status', render: function (r) { return r.status === 'not-marked' ? '<span class="badge">Not marked</span>' : badge(r.status); } }
        ],
        rows: rows,
        empty: 'No students in your class yet.'
      }));

    return stats + info + list;
  }

  function clerkOverview() {
    var students = N.ctx.activeStudents().length;
    var teachers = N.d.all('teachers').filter(function (t) { return t.status !== 'left'; }).length;
    var defs = defaulters();
    var stats = '<div class="stats">' +
      stat('🎓', students, 'Active students') +
      stat('👩‍🏫', teachers, 'Active teachers') +
      stat('💰', esc(u.money(collectedThisMonth())), 'Collected this month') +
      stat('⚠️', defs.length, 'Students with dues') +
      '</div>';

    var payments = N.d.all('fees').slice()
      .sort(function (a, b) { return String(b.paymentDate).localeCompare(String(a.paymentDate)); })
      .slice(0, 6)
      .map(function (f) {
        var s = N.d.byId('students', f.studentId);
        return { f: f, s: s };
      });
    var recent = panel('Recent fee payments', table({
      cols: [
        { label: 'Receipt', render: function (r) { return esc(r.f.receiptNo); } },
        { label: 'Student', render: function (r) { return r.s ? esc(r.s.name) : '—'; } },
        { label: 'Month', render: function (r) { return esc(u.fmtMonth(r.f.month)); } },
        { label: 'Amount', num: true, render: function (r) { return esc(u.money(r.f.amount)); } },
        { label: 'Date', render: function (r) { return esc(u.fmtDate(r.f.paymentDate)); } }
      ],
      rows: recent,
      empty: 'No payments recorded yet.'
    }), { actions: '<button class="btn sm" data-action="record-fee">Record payment</button>' });

    var dueRows = defs.slice(0, 6).map(function (x) { return { s: x.student, months: x.months.length, due: x.due }; });
    var dues = panel('Fee defaulters', table({
      cols: [
        { label: 'Student', render: function (r) { return personCell(r.s.name, classLabel(r.s), r.s.photo); } },
        { label: 'Pending', num: true, render: function (r) { return r.months + ' month' + (r.months === 1 ? '' : 's'); } },
        { label: 'Due', num: true, render: function (r) { return esc(u.money(r.due)); } }
      ],
      rows: dueRows,
      empty: 'No pending fees. Every student is up to date.'
    }));

    return stats + recent + dues;
  }

  function adminOverview() {
    var students = N.ctx.activeStudents().length;
    var teachers = N.d.all('teachers').filter(function (t) { return t.status !== 'left'; }).length;
    var clerks = N.d.all('clerks').filter(function (c) { return c.status !== 'left'; }).length;
    var stats = '<div class="stats">' +
      stat('🎓', students, 'Active students') +
      stat('👩‍🏫', teachers, 'Teachers') +
      stat('🗂', clerks, 'Clerks') +
      stat('💰', esc(u.money(collectedThisMonth())), 'Collected this month') +
      '</div>';

    var admissions = N.d.all('students').slice()
      .sort(function (a, b) { return String(b.admissionDate).localeCompare(String(a.admissionDate)); })
      .slice(0, 6);
    var recentAdm = panel('Recent admissions', table({
      cols: [
        { label: 'Student', render: function (s) { return personCell(s.name, 'Roll ' + (s.rollNo || '—'), s.photo); } },
        { label: 'Class', render: function (s) { return esc(classLabel(s)); } },
        { label: 'Admitted', render: function (s) { return esc(u.fmtDate(s.admissionDate)); } },
        { label: 'Status', render: function (s) { return badge(s.status || 'active'); } }
      ],
      rows: admissions,
      empty: 'No students yet.'
    }));

    var enquiries = N.d.all('enquiries').slice().sort(function (a, b) {
      return String(b.date).localeCompare(String(a.date));
    }).slice(0, 6);
    var enq = panel('Recent enquiries', table({
      cols: [
        { label: 'Parent', render: function (e) { return personCell(e.parentName, e.email || 'No email'); } },
        { label: 'Phone', render: function (e) { return esc(e.phone); } },
        { label: 'Class', render: function (e) { return 'Class ' + esc(e.classInterest); } },
        { label: 'Received', render: function (e) { return esc(u.fmtDate(e.date)); } }
      ],
      rows: enquiries,
      empty: 'No enquiries yet.'
    }));

    return stats + recentAdm + enq;
  }

  /* ═══════════════════════ STUDENTS ═══════════════════════ */
  function students(user) {
    var tc = N.ctx.teacherClass(user);
    var isTeacher = user.role === 'teacher';
    var activeYear = (N.years.active() || {}).label || '';
    var list = N.d.all('students');
    if (tc) {
      list = list.filter(function (s) {
        return String(s.className) === tc.className && (s.section || 'A') === tc.section &&
          (!activeYear || s.academicYear === activeYear);
      });
    }

    var tools = '<input class="input search" data-table-search placeholder="Search students…" />';
    if (!isTeacher) {
      tools += '<select class="input" data-filter-year>' +
        yearOptions(true).map(function (o) {
          return '<option value="' + esc(o.value) + '">' + esc(o.label) + '</option>';
        }).join('') + '</select>' +
        '<select class="input" data-filter-class>' +
        '<option value="">All classes</option>' +
        CLASSES.map(function (c) { return '<option value="' + esc(c) + '">Class ' + esc(c) + '</option>'; }).join('') +
        '</select>' +
        '<select class="input" data-filter-status><option value="">All statuses</option>' +
        '<option value="active">Active</option><option value="left">Left</option></select>';
    }
    tools += '<button class="btn sm" data-action="add-student" style="margin-left:auto">+ Add student</button>';

    var rows = list.map(function (s) {
      var actions = '<div class="row-actions">' +
        '<button class="btn xs ghost" data-action="view-student" data-id="' + esc(s.id) + '">View</button>' +
        (isTeacher ? '' : '<button class="btn xs ghost" data-action="edit-student" data-id="' + esc(s.id) + '">Edit</button>') +
        (user.role === 'admin' ? '<button class="btn xs danger" data-action="del-student" data-id="' + esc(s.id) + '">Delete</button>' : '') +
        '</div>';
      return { s: s, actions: actions };
    });

    return panel(isTeacher ? 'My class students' : 'Students',
      '<div class="panel-body">' + toolbar(tools) + table({
        cols: [
          { label: 'Student', render: function (r) { return personCell(r.s.name, 'Roll ' + (r.s.rollNo || '—'), r.s.photo); } },
          { label: 'Class', render: function (r) { return esc(classLabel(r.s)); } },
          { label: 'Year', render: function (r) { return '<span class="badge">' + esc(r.s.academicYear || '—') + '</span>'; } },
          { label: 'Guardian', render: function (r) { return esc(r.s.fatherName || '—') + '<br><small class="muted">' + esc(r.s.phone || '') + '</small>'; } },
          { label: 'Status', render: function (r) { return badge(r.s.status || 'active'); } },
          { label: '', num: true, render: function (r) { return r.actions; } }
        ],
        rows: rows,
        empty: 'No students found.',
        rowAttrs: function (r) {
          return ' data-class="' + esc(r.s.className) + '" data-status="' + esc(r.s.status || 'active') +
            '" data-year="' + esc(r.s.academicYear || '') + '"';
        }
      }) + '</div>');
  }

  function studentProfile(user, id) {
    var s = N.d.byId('students', id);
    if (!s) return notFound('Student not found.');
    var tc = N.ctx.teacherClass(user);
    if (tc && (String(s.className) !== tc.className || (s.section || 'A') !== tc.section)) {
      return notFound('That student is not in your class.');
    }
    var isTeacher = user.role === 'teacher';

    var head = '<div class="panel"><div class="panel-body">' +
      '<div class="profile-head">' +
      (s.photo ? '<img class="avatar lg" src="' + esc(s.photo) + '" alt="">' : '<span class="avatar lg">' + esc(u.initials(s.name)) + '</span>') +
      '<div><h2>' + esc(s.name) + '</h2><p class="muted">' + esc(classLabel(s)) + ' · Roll ' + esc(s.rollNo || '—') + ' · ' + esc(s.academicYear || '—') + '</p>' +
      badge(s.status || 'active') + '</div>' +
      '<div style="margin-left:auto;display:flex;gap:.5rem;flex-wrap:wrap">' +
      (isTeacher ? '' : '<button class="btn sm" data-action="edit-student" data-id="' + esc(s.id) + '">Edit</button>') +
      '<button class="btn sm ghost" data-action="print">Print</button>' +
      '<button class="btn sm ghost" data-action="back">Back</button>' +
      '</div></div>' +
      '<div class="detail-grid">' +
      '<div class="detail"><span>Father</span><strong>' + esc(s.fatherName || '—') + '</strong></div>' +
      '<div class="detail"><span>Mother</span><strong>' + esc(s.motherName || '—') + '</strong></div>' +
      '<div class="detail"><span>Date of birth</span><strong>' + esc(u.fmtDate(s.dob)) + '</strong></div>' +
      '<div class="detail"><span>Phone</span><strong>' + esc(s.phone || '—') + '</strong></div>' +
      '<div class="detail"><span>Admission date</span><strong>' + esc(u.fmtDate(s.admissionDate)) + '</strong></div>' +
      '<div class="detail"><span>Academic year</span><strong>' + esc(s.academicYear || '—') + '</strong></div>' +
      '<div class="detail"><span>Account no.</span><strong>' + esc(s.accountNo || '—') + '</strong></div>' +
      '<div class="detail"><span>Aadhaar</span><strong>' + aadhaarText(s) + '</strong></div>' +
      '<div class="detail"><span>Address</span><strong>' + esc(s.address || '—') + '</strong></div>' +
      (s.status === 'left' ? '<div class="detail"><span>Leaving date</span><strong>' + esc(u.fmtDate(s.leavingDate)) + '</strong></div>' : '') +
      '</div></div></div>';

    var photos = panel('Photographs', '<div class="panel-body"><div class="photo-grid">' +
      photoTile('Student', s.photo) + photoTile('Father', s.fatherPhoto) + photoTile('Mother', s.motherPhoto) +
      '</div></div>');

    var docs = s.docs || {};
    var docRows = N.DOC_TYPES.map(function (d) {
      var m = docs[d.key];
      return '<tr><td>' + esc(d.label) + '</td>' +
        '<td>' + (m ? '<span class="badge active">Uploaded</span>' : '<span class="badge">Missing</span>') + '</td>' +
        '<td>' + (m ? esc(m.name) : '—') + '</td>' +
        '<td class="num">' + (m ? '<button class="btn xs ghost" data-action="view-doc" data-id="' + esc(s.id) + '" data-doc="' + esc(d.key) + '">View</button>' : '') + '</td></tr>';
    }).join('');
    var docsPanel = panel('Documents', '<div class="panel-body">' +
      rawTable('<th>Document</th><th>Status</th><th>File</th><th></th>', docRows) + '</div>');

    var promos = s.promotions || [];
    var historyPanel = '';
    if (promos.length) {
      historyPanel = panel('Academic history', table({
        cols: [
          { label: 'Date', render: function (p) { return esc(u.fmtDate(p.date)); } },
          { label: 'From', render: function (p) { return esc('Class ' + p.fromClass + ' · ' + p.fromYear); } },
          { label: 'To', render: function (p) { return esc((p.toClass === 'Passed out' ? 'Passed out' : 'Class ' + p.toClass) + ' · ' + p.toYear); } }
        ],
        rows: promos,
        empty: 'No transfers yet.'
      }));
    }

    var allMarks = N.d.all('marks').filter(function (m) { return m.studentId === s.id; });
    var exams = EXAMS.filter(function (e) { return allMarks.some(function (m) { return m.exam === e; }); });
    var marksHtml = exams.length ? exams.map(function (ex) {
      var recs = allMarks.filter(function (m) { return m.exam === ex; });
      var total = recs.reduce(function (n, m) { return n + Number(m.marks || 0); }, 0);
      var pct = recs.length ? Math.round(total / recs.length) : 0;
      var body = recs.map(function (m) {
        return '<tr><td>' + esc(m.subject) + '</td><td class="num">' + esc(m.marks) + '</td></tr>';
      }).join('');
      return '<h4 style="margin:1rem 0 .4rem">' + esc(ex) + ' — ' + pct + '% (' + esc(u.grade(pct)) + ')</h4>' +
        '<div class="table-wrap"><table class="table"><tbody>' + body +
        '<tr><td><strong>Total</strong></td><td class="num"><strong>' + total + ' / ' + recs.length * 100 + '</strong></td></tr>' +
        '</tbody></table></div>';
    }).join('') : '<p class="empty-note">No marks recorded yet.</p>';
    var marksPanel = panel('Marks', '<div class="panel-body">' + marksHtml + '</div>');

    var sum = N.att.summary(s.id, u.thisMonth());
    var attPanel = panel('Attendance — ' + u.fmtMonth(u.thisMonth()),
      '<div class="panel-body"><div class="detail-grid">' +
      '<div class="detail"><span>Present</span><strong>' + sum.present + '</strong></div>' +
      '<div class="detail"><span>Absent</span><strong>' + sum.absent + '</strong></div>' +
      '<div class="detail"><span>Late</span><strong>' + sum.late + '</strong></div>' +
      '<div class="detail"><span>Attendance</span><strong>' + sum.pct + '%</strong></div>' +
      '</div></div>');

    var feePanel = '';
    if (!isTeacher) {
      var months = N.fees.pendingMonths(s);
      var due = N.fees.due(s);
      feePanel = panel('Fees', '<div class="panel-body">' +
        '<div class="detail-grid">' +
        '<div class="detail"><span>Monthly fee</span><strong>' + esc(u.money(N.settings.feeFor(s.className))) + '</strong></div>' +
        '<div class="detail"><span>Pending months</span><strong>' + months.length + '</strong></div>' +
        '<div class="detail"><span>Outstanding</span><strong style="color:' + (due ? 'var(--red)' : 'var(--green)') + '">' + esc(u.money(due)) + '</strong></div>' +
        '</div>' +
        (months.length ? '<p class="muted small" style="margin:.8rem 0 0">Pending: ' + esc(months.map(u.fmtMonth).join(', ')) + '</p>' : '') +
        '<div style="margin-top:.9rem;display:flex;gap:.5rem;flex-wrap:wrap">' +
        '<button class="btn sm" data-action="record-fee" data-id="' + esc(s.id) + '">Record payment</button>' +
        '<button class="btn sm ghost" data-action="view-statement" data-id="' + esc(s.id) + '">Fee statement</button></div>' +
        '</div>');
    }

    return head + photos + docsPanel + historyPanel + marksPanel + attPanel + feePanel;
  }

  /* ═══════════════════════ TEACHERS ═══════════════════════ */
  function teachers(user) {
    var list = N.d.all('teachers');
    var rows = list.map(function (t) {
      return {
        t: t,
        actions: '<div class="row-actions">' +
          '<button class="btn xs ghost" data-action="view-teacher" data-id="' + esc(t.id) + '">View</button>' +
          '<button class="btn xs ghost" data-action="edit-teacher" data-id="' + esc(t.id) + '">Edit</button>' +
          (user.role === 'admin' ? '<button class="btn xs danger" data-action="del-teacher" data-id="' + esc(t.id) + '">Delete</button>' : '') +
          '</div>'
      };
    });
    var tools = '<input class="input search" data-table-search placeholder="Search teachers…" />' +
      '<button class="btn sm" data-action="add-teacher" style="margin-left:auto">+ Add teacher</button>';
    return panel('Teachers',
      '<div class="panel-body">' + toolbar(tools) + table({
        cols: [
          { label: 'Teacher', render: function (r) { return personCell(r.t.name, r.t.subject, r.t.photo); } },
          { label: 'Qualification', render: function (r) { return esc(r.t.qualification || '—'); } },
          { label: 'Class', render: function (r) { return esc(r.t.classAssigned ? 'Class ' + r.t.classAssigned + (r.t.section ? '-' + r.t.section : '') : '—'); } },
          { label: 'Phone', render: function (r) { return esc(r.t.phone || '—'); } },
          { label: 'Status', render: function (r) { return badge(r.t.status || 'active'); } },
          { label: '', num: true, render: function (r) { return r.actions; } }
        ],
        rows: rows,
        empty: 'No teachers added yet.',
        rowAttrs: function (r) { return ' data-status="' + esc(r.t.status || 'active') + '"'; }
      }) + '</div>');
  }

  function teacherProfile(user, id) {
    var t = N.d.byId('teachers', id);
    if (!t) return notFound('Teacher not found.');
    var marksCount = N.d.all('marks').filter(function (m) { return m.enteredBy === t.name; }).length;
    return '<div class="panel"><div class="panel-body">' +
      '<div class="profile-head">' +
      (t.photo ? '<img class="avatar lg" src="' + esc(t.photo) + '" alt="">' : '<span class="avatar lg">' + esc(u.initials(t.name)) + '</span>') +
      '<div><h2>' + esc(t.name) + '</h2><p class="muted">' + esc(t.subject || '—') + '</p>' + badge(t.status || 'active') + '</div>' +
      '<div style="margin-left:auto;display:flex;gap:.5rem">' +
      '<button class="btn sm" data-action="edit-teacher" data-id="' + esc(t.id) + '">Edit</button>' +
      '<button class="btn sm ghost" data-action="print">Print</button>' +
      '<button class="btn sm ghost" data-action="back">Back</button></div></div>' +
      '<div class="detail-grid">' +
      '<div class="detail"><span>Date of birth</span><strong>' + esc(u.fmtDate(t.dob)) + '</strong></div>' +
      '<div class="detail"><span>Qualification</span><strong>' + esc(t.qualification || '—') + '</strong></div>' +
      '<div class="detail"><span>Assigned class</span><strong>' + esc(t.classAssigned ? 'Class ' + t.classAssigned + (t.section ? '-' + t.section : '') : '—') + '</strong></div>' +
      '<div class="detail"><span>Joined</span><strong>' + esc(u.fmtDate(t.joinDate)) + '</strong></div>' +
      '<div class="detail"><span>Phone</span><strong>' + esc(t.phone || '—') + '</strong></div>' +
      '<div class="detail"><span>Address</span><strong>' + esc(t.address || '—') + '</strong></div>' +
      '<div class="detail"><span>Salary</span><strong>' + esc(u.money(t.salary)) + '</strong></div>' +
      '<div class="detail"><span>Marks entered</span><strong>' + marksCount + '</strong></div>' +
      '</div></div></div>';
  }

  /* ═══════════════════════ CLERKS ═══════════════════════ */
  function clerks() {
    var rows = N.d.all('clerks').map(function (c) {
      return {
        c: c,
        actions: '<div class="row-actions">' +
          '<button class="btn xs ghost" data-action="edit-clerk" data-id="' + esc(c.id) + '">Edit</button>' +
          '<button class="btn xs danger" data-action="del-clerk" data-id="' + esc(c.id) + '">Delete</button></div>'
      };
    });
    var tools = '<input class="input search" data-table-search placeholder="Search clerks…" />' +
      '<button class="btn sm" data-action="add-clerk" style="margin-left:auto">+ Add clerk</button>';
    return panel('Clerks',
      '<div class="panel-body">' + toolbar(tools) + table({
        cols: [
          { label: 'Clerk', render: function (r) { return personCell(r.c.name, r.c.designation, r.c.photo); } },
          { label: 'Joined', render: function (r) { return esc(u.fmtDate(r.c.joinDate)); } },
          { label: 'Phone', render: function (r) { return esc(r.c.phone || '—'); } },
          { label: 'Salary', num: true, render: function (r) { return esc(u.money(r.c.salary)); } },
          { label: 'Status', render: function (r) { return badge(r.c.status || 'active'); } },
          { label: '', num: true, render: function (r) { return r.actions; } }
        ],
        rows: rows,
        empty: 'No clerks added yet.'
      }) + '</div>');
  }

  /* ═══════════════════════ FEES ═══════════════════════ */
  function fees(user) {
    var S = (N.app && N.app.state) || {};
    var allowedFeeTabs = user.role === 'admin' ? ['payments', 'defaulters', 'setup'] : ['payments', 'defaulters'];
    var tab = allowedFeeTabs.indexOf(S.tab) >= 0 ? S.tab : 'payments';
    var all = N.d.all('fees').slice().sort(function (a, b) {
      return String(b.paymentDate).localeCompare(String(a.paymentDate));
    });
    var month = u.thisMonth();
    var collected = all.filter(function (f) { return String(f.paymentDate).slice(0, 7) === month; })
      .reduce(function (n, f) { return n + Number(f.amount || 0); }, 0);
    var defs = defaulters();
    var totalDue = defs.reduce(function (n, x) { return n + x.due; }, 0);

    var stats = '<div class="stats">' +
      stat('💰', esc(u.money(collected)), 'Collected this month') +
      stat('🧾', all.length, 'Receipts recorded') +
      stat('⚠️', defs.length, 'Students with dues') +
      stat('📉', esc(u.money(totalDue)), 'Total outstanding') +
      '</div>';

    var head = '<div class="panel-head"><h3>Fees</h3>' +
      '<div class="toolbar"><button class="btn sm" data-action="record-fee">+ Record payment</button></div></div>';

    var body = '';
    if (tab === 'payments') {
      var rows = all.map(function (f) {
        var s = N.d.byId('students', f.studentId);
        return {
          f: f, s: s,
          actions: '<button class="btn xs ghost" data-action="view-receipt" data-id="' + esc(f.id) + '">Receipt</button>'
        };
      });
      body = '<div class="tab-panel">' + toolbar('<input class="input search" data-table-search placeholder="Search receipts, students…" />') +
        table({
          cols: [
            { label: 'Receipt', render: function (r) { return '<code>' + esc(r.f.receiptNo) + '</code>'; } },
            { label: 'Student', render: function (r) { return r.s ? personCell(r.s.name, classLabel(r.s), r.s.photo) : '—'; } },
            { label: 'Month', render: function (r) { return esc(u.fmtMonth(r.f.month)); } },
            { label: 'Amount', num: true, render: function (r) { return esc(u.money(r.f.amount)); } },
            { label: 'Mode', render: function (r) { return esc(r.f.mode); } },
            { label: 'Paid on', render: function (r) { return esc(u.fmtDate(r.f.paymentDate)); } },
            { label: '', num: true, render: function (r) { return r.actions; } }
          ],
          rows: rows,
          empty: 'No fee payments recorded yet.'
        }) + '</div>';
    } else if (tab === 'defaulters') {
      var dRows = defs.map(function (x) {
        return {
          x: x,
          actions: '<button class="btn xs" data-action="record-fee" data-id="' + esc(x.student.id) + '">Collect</button>'
        };
      });
      body = '<div class="tab-panel">' + toolbar('<input class="input search" data-table-search placeholder="Search defaulters…" />') +
        table({
          cols: [
            { label: 'Student', render: function (r) { return personCell(r.x.student.name, classLabel(r.x.student), r.x.student.photo); } },
            { label: 'Guardian', render: function (r) { return esc(r.x.student.fatherName || '—') + '<br><small class="muted">' + esc(r.x.student.phone || '') + '</small>'; } },
            { label: 'Pending months', num: true, render: function (r) { return r.x.months.length; } },
            { label: 'Amount due', num: true, render: function (r) { return esc(u.money(r.x.due)); } },
            { label: '', num: true, render: function (r) { return r.actions; } }
          ],
          rows: dRows,
          empty: 'No defaulters. Every student is up to date.'
        }) + '</div>';
    } else {
      var setupRows = CLASSES.map(function (c) {
        return '<div class="field" style="max-width:260px"><span>Class ' + esc(c) + ' — monthly fee (₹)</span>' +
          '<input type="number" min="0" step="50" data-fee-class="' + esc(c) + '" value="' + N.settings.feeFor(c) + '"></div>';
      }).join('');
      body = '<div class="tab-panel"><p class="muted">Used to calculate pending fees and the defaulters list.</p>' +
        '<div class="form-row-3" style="align-items:end">' + setupRows + '</div>' +
        '<button class="btn" data-action="save-fees-setup" style="margin-top:.4rem">Save fee structure</button></div>';
    }

    var feeTabItems = [
      { key: 'payments', label: 'Payments' },
      { key: 'defaulters', label: 'Defaulters (' + defs.length + ')' }
    ];
    if (user.role === 'admin') feeTabItems.push({ key: 'setup', label: 'Fee setup' });
    var tabsHtml = tabs(tab, feeTabItems);

    return stats + '<section class="panel">' + head + tabsHtml + body + '</section>';
  }

  function receipt(feeId) {
    var f = N.d.byId('fees', feeId);
    if (!f) return '<p class="empty-note">Receipt not found.</p>';
    var s = N.d.byId('students', f.studentId);
    return '<div class="print-sheet" id="printSheet">' +
      '<div class="receipt-head"><div style="display:flex;gap:.8rem;align-items:center">' +
      '<img src="assets/logo.png" alt="">' +
      '<div><h3 style="margin:0">New Paradise Public School</h3>' +
      '<div class="muted small">Main Road, Near City Park · Your City</div></div></div>' +
      '<div style="text-align:right"><strong>FEE RECEIPT</strong><div class="small">' + esc(f.receiptNo) + '</div></div></div>' +
      '<div class="receipt-meta">' +
      '<div><strong>Student:</strong> ' + esc(s ? s.name : '—') + '<br><strong>Class:</strong> ' +
      esc(f.className) + (s && s.section ? '-' + esc(s.section) : '') + '</div>' +
      '<div><strong>Date:</strong> ' + esc(u.fmtDate(f.paymentDate)) + '<br><strong>Mode:</strong> ' + esc(f.mode) + '</div></div>' +
      '<table class="receipt-table"><thead><tr><th>Description</th><th>Period</th><th style="text-align:right">Amount</th></tr></thead>' +
      '<tbody><tr><td>School fee</td><td>' + esc(u.fmtMonth(f.month)) + '</td>' +
      '<td style="text-align:right">' + esc(u.money(f.amount)) + '</td></tr></tbody></table>' +
      '<div class="receipt-total">Total paid: ' + esc(u.money(f.amount)) + '</div>' +
      '<div class="sign-row"><span>Received by: ' + esc(f.recordedBy || '—') + '</span><span>Authorised signatory</span></div>' +
      '<p class="muted small" style="margin-top:1.4rem">Computer-generated demo receipt. Not a tax document.</p>' +
      '</div>';
  }

  /* ═══════════════════════ MARKS ═══════════════════════ */
  function marks(user) {
    var S = (N.app && N.app.state) || {};
    var st = S.marks || {};
    var isTeacher = user.role === 'teacher';
    var tc = N.ctx.teacherClass(user);
    var allowedTabs = isTeacher ? ['entry', 'sheet']
      : user.role === 'clerk' ? ['sheet', 'summary']
        : ['entry', 'sheet', 'summary'];
    var tab = S.tab && allowedTabs.indexOf(S.tab) >= 0 ? S.tab : allowedTabs[0];

    var classVal = st.className || (tc ? tc.className : '5');
    var examVal = st.exam || EXAMS[0];
    var subjectVal = st.subject || (tc ? tc.subject : 'Mathematics');
    var studentVal = st.studentId || '';

    var stats = '';
    var tabsHtml = '';

    if (tab === 'entry') {
      var list = N.ctx.activeStudents().filter(function (s) {
        return String(s.className) === String(classVal) &&
          (!tc || (s.section || 'A') === tc.section);
      });
      var existing = {};
      N.d.all('marks').forEach(function (m) {
        if (m.exam === examVal && m.subject === subjectVal) existing[m.studentId] = m.marks;
      });
      var rowsHtml = list.map(function (s) {
        return '<div class="entry-row"><div class="who">' +
          personCell(s.name, 'Roll ' + (s.rollNo || '—') + ' · ' + classLabel(s), s.photo) +
          '</div><input class="marks-input" type="number" min="0" max="100" name="mark_' + esc(s.id) +
          '" value="' + (existing[s.id] != null ? esc(existing[s.id]) : '') + '" placeholder="—"><span class="muted small">/ 100</span></div>';
      }).join('');
      var filters = '';
      if (!tc) {
        filters += '<select class="input" data-marks="className">' +
          CLASSES.map(function (c) { return '<option value="' + esc(c) + '"' + (c === String(classVal) ? ' selected' : '') + '>Class ' + esc(c) + '</option>'; }).join('') + '</select>';
        filters += '<select class="input" data-marks="subject">' +
          SUBJECTS.map(function (s) { return '<option' + (s === subjectVal ? ' selected' : '') + '>' + esc(s) + '</option>'; }).join('') + '</select>';
      } else {
        filters += '<span class="badge active">' + esc(classLabel({ className: tc.className, section: tc.section })) + '</span>' +
          '<span class="badge">' + esc(tc.subject) + '</span>';
      }
      filters += '<select class="input" data-marks="exam">' +
        EXAMS.map(function (e) { return '<option' + (e === examVal ? ' selected' : '') + '>' + esc(e) + '</option>'; }).join('') + '</select>';

      stats = '<div class="panel"><div class="panel-head"><h3>Enter marks</h3><div class="toolbar">' + filters + '</div></div>' +
        '<div class="tab-panel">' +
        (list.length
          ? '<form data-form="marks-entry" data-class="' + esc(classVal) + '" data-exam="' + esc(examVal) + '" data-subject="' + esc(subjectVal) + '">' +
            '<div class="entry-list">' + rowsHtml + '</div>' +
            '<div class="form-actions" style="margin-top:1rem"><button class="btn" type="submit">Save marks</button></div></form>'
          : '<p class="empty-note">No students in this class.</p>') +
        '</div></div>';
    }

    if (tab === 'sheet') {
      var cls = classVal;
      var studentsInClass = N.ctx.activeStudents().filter(function (s) {
        return String(s.className) === String(cls) && (!tc || (s.section || 'A') === tc.section);
      });
      if (!studentsInClass.some(function (s) { return s.id === studentVal; })) studentVal = studentsInClass.length ? studentsInClass[0].id : '';
      var recs = N.marks.forStudent(studentVal, examVal);
      if (isTeacher) recs = recs.filter(function (m) { return m.enteredBy === user.name; });
      var teacherView = isTeacher;
      var filterHtml = '';
      if (!teacherView) {
        filterHtml += '<select class="input" data-marks="className">' + CLASSES.map(function (c) {
          return '<option value="' + esc(c) + '"' + (c === String(cls) ? ' selected' : '') + '>Class ' + esc(c) + '</option>';
        }).join('') + '</select>';
        filterHtml += '<select class="input" data-marks="studentId">' + studentsInClass.map(function (s) {
          return '<option value="' + esc(s.id) + '"' + (s.id === studentVal ? ' selected' : '') + '>' + esc(s.name) + '</option>';
        }).join('') + '</select>';
      }
      filterHtml += '<select class="input" data-marks="exam">' + EXAMS.map(function (e) {
        return '<option' + (e === examVal ? ' selected' : '') + '>' + esc(e) + '</option>';
      }).join('') + '</select>';

      var total = recs.reduce(function (n, m) { return n + Number(m.marks || 0); }, 0);
      var pct = recs.length ? Math.round(total / recs.length) : 0;
      var recRows = recs.map(function (m) {
        return '<tr><td>' + esc(m.subject) + '</td><td class="num">' + esc(m.marks) + ' / 100</td><td>' + esc(u.grade(Number(m.marks))) + '</td></tr>';
      }).join('');
      stats = '<div class="panel"><div class="panel-head"><h3>Marksheet</h3><div class="toolbar">' + filterHtml + '</div></div>' +
        '<div class="tab-panel">' +
        (recs.length
          ? '<div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:1rem;margin-bottom:.8rem">' +
            '<div><strong>' + esc((N.d.byId('students', studentVal) || {}).name || '—') + '</strong><div class="muted small">' + esc(examVal) + '</div></div>' +
            '<div><strong>' + pct + '%</strong> <span class="badge active">' + esc(u.grade(pct)) + '</span></div></div>' +
            '<table class="table"><thead><tr><th>Subject</th><th class="num">Marks</th><th>Grade</th></tr></thead><tbody>' +
            recRows + '<tr><td><strong>Total</strong></td><td class="num"><strong>' + total + ' / ' + recs.length * 100 + '</strong></td><td></td></tr>' +
            '</tbody></table>'
          : '<p class="empty-note">No marks recorded for this exam yet.</p>') +
        '</div></div>';
    }

    if (tab === 'summary') {
      var cls2 = classVal;
      var sts = N.ctx.activeStudents().filter(function (s) { return String(s.className) === String(cls2); });
      var recs2 = N.d.all('marks').filter(function (m) { return m.exam === examVal && String(m.className) === String(cls2); });
      var headHtml = '<th>Student</th>' + SUBJECTS.map(function (s) { return '<th class="num">' + esc(s) + '</th>'; }).join('') +
        '<th class="num">Total</th><th class="num">%</th><th>Grade</th>';
      var bodyHtml = sts.length ? sts.map(function (s) {
        var marks = SUBJECTS.map(function (sub) {
          var rec = recs2.find(function (m) { return m.studentId === s.id && m.subject === sub; });
          return rec ? Number(rec.marks) : null;
        });
        var vals = marks.filter(function (v) { return v != null; });
        var total = vals.reduce(function (a, b) { return a + b; }, 0);
        var pct = vals.length ? Math.round(total / vals.length) : 0;
        return '<tr><td>' + esc(s.name) + '<div class="muted small">Roll ' + esc(s.rollNo || '—') + '</div></td>' +
          marks.map(function (v) { return '<td class="num">' + (v == null ? '<span class="muted">—</span>' : v) + '</td>'; }).join('') +
          '<td class="num">' + total + '</td><td class="num">' + pct + '%</td><td>' + esc(u.grade(pct)) + '</td></tr>';
      }).join('') : '<tr><td class="empty" colspan="' + (SUBJECTS.length + 4) + '">No students in this class.</td></tr>';
      var filter2 = '<select class="input" data-marks="className">' + CLASSES.map(function (c) {
        return '<option value="' + esc(c) + '"' + (c === String(cls2) ? ' selected' : '') + '>Class ' + esc(c) + '</option>';
      }).join('') + '</select><select class="input" data-marks="exam">' + EXAMS.map(function (e) {
        return '<option' + (e === examVal ? ' selected' : '') + '>' + esc(e) + '</option>';
      }).join('') + '</select>';
      stats = '<div class="panel"><div class="panel-head"><h3>Class result summary</h3><div class="toolbar">' + filter2 + '</div></div>' +
        '<div class="tab-panel">' + rawTable(headHtml, bodyHtml) + '</div></div>';
    }

    var tabsHtml2 = tabs(tab, isTeacher
      ? [{ key: 'entry', label: 'Marks entry' }, { key: 'sheet', label: 'My entries' }]
      : user.role === 'clerk'
        ? [{ key: 'sheet', label: 'Marksheets' }, { key: 'summary', label: 'Class summary' }]
        : [{ key: 'entry', label: 'Marks entry' }, { key: 'sheet', label: 'Marksheet' }, { key: 'summary', label: 'Class summary' }]);

    return '<div style="margin-bottom:1rem">' + tabsHtml2 + '</div>' + stats;
  }

  /* ═══════════════════════ ATTENDANCE ═══════════════════════ */
  function attendance(user) {
    var S = (N.app && N.app.state) || {};
    var st = S.att || {};
    var tc = N.ctx.teacherClass(user);
    var tab = S.tab || 'mark';
    var classVal = st.className || (tc ? tc.className : '5');
    var dateVal = st.date || u.today();
    var monthVal = st.month || u.thisMonth();

    if (tab === 'mark') {
      var list = N.ctx.activeStudents().filter(function (s) {
        return String(s.className) === String(classVal) && (!tc || (s.section || 'A') === tc.section);
      });
      var recs = N.att.forDate(classVal, tc ? tc.section : null, dateVal);
      var filters = '';
      if (!tc) {
        filters += '<select class="input" data-att="className">' + CLASSES.map(function (c) {
          return '<option value="' + esc(c) + '"' + (c === String(classVal) ? ' selected' : '') + '>Class ' + esc(c) + '</option>';
        }).join('') + '</select>';
      } else {
        filters += '<span class="badge active">' + esc(classLabel({ className: tc.className, section: tc.section })) + '</span>';
      }
      filters += '<input class="input" type="date" data-att="date" value="' + esc(dateVal) + '">';

      var rowsHtml = list.map(function (s) {
        var rec = recs.find(function (a) { return a.studentId === s.id; });
        var cur = rec ? rec.status : 'present';
        var seg = ['present', 'absent', 'late'].map(function (k) {
          return '<label><input type="radio" name="att_' + esc(s.id) + '" value="' + k + '"' + (cur === k ? ' checked' : '') + '><span>' + k.charAt(0).toUpperCase() + k.slice(1) + '</span></label>';
        }).join('');
        return '<div class="entry-row"><div class="who">' + personCell(s.name, 'Roll ' + (s.rollNo || '—'), s.photo) + '</div>' +
          '<div class="seg">' + seg + '</div></div>';
      }).join('');

      return '<div class="panel"><div class="panel-head"><h3>Mark attendance</h3><div class="toolbar">' + filters + '</div></div>' +
        '<div class="tab-panel">' +
        (list.length
          ? '<form data-form="attendance" data-class="' + esc(classVal) + '" data-date="' + esc(dateVal) + '">' +
            '<div class="entry-list">' + rowsHtml + '</div>' +
            '<div class="form-actions" style="margin-top:1rem"><button class="btn" type="submit">Save attendance</button></div></form>'
          : '<p class="empty-note">No students in this class.</p>') +
        '</div></div>';
    }

    var cls = classVal;
    var studentsInClass = N.ctx.activeStudents().filter(function (s) {
      return String(s.className) === String(cls) && (!tc || (s.section || 'A') === tc.section);
    });
    var filterHtml = '';
    if (!tc) {
      filterHtml += '<select class="input" data-att="className">' + CLASSES.map(function (c) {
        return '<option value="' + esc(c) + '"' + (c === String(cls) ? ' selected' : '') + '>Class ' + esc(c) + '</option>';
      }).join('') + '</select>';
    }
    filterHtml += '<input class="input" type="month" data-att="month" value="' + esc(monthVal) + '">';
    var rows = studentsInClass.map(function (s) {
      var sum = N.att.summary(s.id, monthVal);
      return { s: s, sum: sum };
    });
    return '<div class="panel"><div class="panel-head"><h3>Attendance report</h3><div class="toolbar">' + filterHtml + '</div></div>' +
      '<div class="tab-panel">' + table({
        cols: [
          { label: 'Student', render: function (r) { return personCell(r.s.name, 'Roll ' + (r.s.rollNo || '—'), r.s.photo); } },
          { label: 'Present', num: true, render: function (r) { return r.sum.present; } },
          { label: 'Absent', num: true, render: function (r) { return r.sum.absent; } },
          { label: 'Late', num: true, render: function (r) { return r.sum.late; } },
          { label: 'Attendance', num: true, render: function (r) { return r.sum.pct + '%'; } }
        ],
        rows: rows,
        empty: 'No attendance recorded for this class and month.'
      }) + '</div></div>';
  }

  /* ═══════════════════════ NOTICES ═══════════════════════ */
  function noticesAdmin() {
    var rows = N.notices.sorted().map(function (n) {
      return {
        n: n,
        actions: '<div class="row-actions">' +
          '<button class="btn xs ghost" data-action="edit-notice" data-id="' + esc(n.id) + '">Edit</button>' +
          '<button class="btn xs danger" data-action="del-notice" data-id="' + esc(n.id) + '">Delete</button></div>'
      };
    });
    var tools = '<input class="input search" data-table-search placeholder="Search notices…" />' +
      '<button class="btn sm" data-action="add-notice" style="margin-left:auto">+ New notice</button>';
    return panel('Notice board',
      '<div class="panel-body">' + toolbar(tools) + table({
        cols: [
          { label: 'Title', render: function (r) { return '<strong>' + esc(r.n.title) + '</strong>' + (r.n.pinned ? ' <span class="badge due">Pinned</span>' : '') + '<div class="muted small">' + esc(r.n.body.slice(0, 90)) + (r.n.body.length > 90 ? '…' : '') + '</div>'; } },
          { label: 'Published', render: function (r) { return esc(u.fmtDate(r.n.date)); } },
          { label: 'Author', render: function (r) { return esc(r.n.author || '—'); } },
          { label: '', num: true, render: function (r) { return r.actions; } }
        ],
        rows: rows,
        empty: 'No notices yet. Create the first one.'
      }) + '</div>');
  }

  /* ═══════════════════════ PROMOTIONS ═══════════════════════ */
  function promotions() {
    var S = (N.app && N.app.state) || {};
    var st = S.promo || {};
    var years = N.years.all();
    var labels = years.map(function (y) { return y.label; });
    var currentLabel = N.academic.currentLabel();
    var from = st.fromYear || currentLabel;
    var fromIdx = labels.indexOf(from);
    var to = st.toYear || labels[fromIdx + 1] || '';
    var cls = st.className || '1';
    var section = st.section || '';
    var next = N.nextClass(cls);
    var list = N.d.all('students').filter(function (s) {
      return s.academicYear === from && String(s.className) === String(cls) && s.status !== 'left' &&
        (!section || (s.section || 'A') === section);
    });

    var yearRows = years.map(function (y) {
      return {
        y: y,
        action: y.active ? ''
          : '<button class="btn xs ghost" data-action="set-active-year" data-id="' + esc(y.id) + '">Set active</button>'
      };
    });
    var yearsPanel = panel('Academic years', '<div class="panel-body">' + table({
      cols: [
        { label: 'Year', render: function (r) { return '<strong>' + esc(r.y.label) + '</strong>'; } },
        { label: 'Status', render: function (r) { return r.y.active ? '<span class="badge active">Active</span>' : '<span class="badge">Inactive</span>'; } },
        { label: '', num: true, render: function (r) { return r.action; } }
      ],
      rows: yearRows,
      empty: 'No academic years yet.'
    }) +
      '<p class="muted small" style="margin:1rem 0 0">Years are generated automatically from 2017-18 through the current and next academic year. The active year moves forward each April.</p></div>');

    function sel(name, options, value) {
      return '<select class="input" data-promo="' + name + '">' + options.map(function (o) {
        return '<option value="' + esc(o.value) + '"' + (String(o.value) === String(value) ? ' selected' : '') + '>' + esc(o.label) + '</option>';
      }).join('') + '</select>';
    }

    var filters = sel('fromYear', labels.map(function (l) { return { value: l, label: 'From ' + l }; }), from) +
      sel('toYear', labels.map(function (l) { return { value: l, label: 'To ' + l }; }), to) +
      sel('className', CLASSES.map(function (c) { return { value: c, label: 'Class ' + c }; }), cls) +
      sel('section', [{ value: '', label: 'All sections' }].concat(SECTIONS.map(function (s) {
        return { value: s, label: 'Section ' + s };
      })), section);

    var rowsHtml = list.map(function (s) {
      return '<tr><td class="check"><input type="checkbox" name="pick_' + esc(s.id) + '" value="' + esc(s.id) + '"></td>' +
        '<td>' + personCell(s.name, 'Roll ' + (s.rollNo || '—'), s.photo) + '</td>' +
        '<td>' + esc(classLabel(s)) + '</td>' +
        '<td><span class="badge">' + esc(s.academicYear || '—') + '</span></td>' +
        '<td>' + esc(s.fatherName || '—') + '</td></tr>';
    }).join('');

    var tableHtml = list.length
      ? '<div class="table-wrap"><table class="table" data-table><thead><tr>' +
        '<th class="check"><input type="checkbox" data-check-all></th><th>Student</th><th>Class</th><th>Year</th><th>Guardian</th>' +
        '</tr></thead><tbody>' + rowsHtml + '</tbody></table></div>'
      : '<p class="empty-note">No active students in Class ' + esc(cls) + ' for ' + esc(from) + '.</p>';

    var targetText = next ? 'Class ' + next : 'Passed out (Class 8 completed)';
    var transfer = panel('Transfer batch to a new academic year',
      '<div class="panel-body">' +
      '<div class="toolbar" style="margin-bottom:1rem">' + filters + '</div>' +
      '<p class="muted small">Target: <strong>' + esc(targetText) + '</strong> in <strong>' + esc(to || '—') + '</strong>. Tick students, or use the header checkbox to select all.</p>' +
      '<form data-form="promote" data-from="' + esc(from) + '" data-to="' + esc(to) + '" data-class="' + esc(cls) + '">' +
      tableHtml +
      '<div class="form-actions" style="margin-top:1rem"><button class="btn" type="submit"' + (list.length && to ? '' : ' disabled') + '>Transfer selected</button></div>' +
      '</form></div>');

    return yearsPanel + transfer;
  }

  /* ═══════════════════════ REPORTS ═══════════════════════ */
  function reports(user) {
    var S = (N.app && N.app.state) || {};
    var st = S.report || {};
    var cls = st.className || '5';
    var month = st.month || u.thisMonth();

    var classStudents = N.ctx.activeStudents().filter(function (s) { return String(s.className) === String(cls); });

    var p1 = '<div class="panel"><div class="panel-head"><h3>Student list by class</h3>' +
      '<div class="toolbar"><select class="input" data-report="className">' +
      CLASSES.map(function (c) { return '<option value="' + esc(c) + '"' + (c === String(cls) ? ' selected' : '') + '>Class ' + esc(c) + '</option>'; }).join('') +
      '</select><button class="btn sm ghost" data-action="print">Print</button></div></div>' +
      '<div class="tab-panel">' + table({
        cols: [
          { label: 'Roll', render: function (s) { return esc(s.rollNo || '—'); } },
          { label: 'Student', render: function (s) { return personCell(s.name, s.fatherName || '', s.photo); } },
          { label: 'Section', render: function (s) { return esc(s.section || '—'); } },
          { label: 'Phone', render: function (s) { return esc(s.phone || '—'); } },
          { label: 'Admission', render: function (s) { return esc(u.fmtDate(s.admissionDate)); } }
        ],
        rows: classStudents,
        empty: 'No students in this class.'
      }) + '</div></div>';

    var monthFees = N.d.all('fees').filter(function (f) { return String(f.paymentDate).slice(0, 7) === month; });
    var total = monthFees.reduce(function (n, f) { return n + Number(f.amount || 0); }, 0);
    var p2 = '<div class="panel"><div class="panel-head"><h3>Fee collection — ' + esc(u.fmtMonth(month)) + '</h3>' +
      '<div class="toolbar"><input class="input" type="month" data-report="month" value="' + esc(month) + '">' +
      '<button class="btn sm ghost" data-action="print">Print</button></div></div>' +
      '<div class="tab-panel">' + table({
        cols: [
          { label: 'Receipt', render: function (f) { return '<code>' + esc(f.receiptNo) + '</code>'; } },
          { label: 'Student', render: function (f) { var s = N.d.byId('students', f.studentId); return s ? esc(s.name) : '—'; } },
          { label: 'Class', render: function (f) { return esc(f.className); } },
          { label: 'Mode', render: function (f) { return esc(f.mode); } },
          { label: 'Date', render: function (f) { return esc(u.fmtDate(f.paymentDate)); } },
          { label: 'Amount', num: true, render: function (f) { return esc(u.money(f.amount)); } }
        ],
        rows: monthFees,
        empty: 'No collections in this month.'
      }) + '<div style="text-align:right;margin-top:.9rem;font-weight:700">Total: ' + esc(u.money(total)) + '</div></div></div>';

    return p1 + p2;
  }

  /* ═══════════════════════ PROFILE ═══════════════════════ */
  function profile(user) {
    var card = '';
    if (user.role === 'teacher') {
      var t = N.ctx.teacherOf(user);
      if (t) {
        card = panel('My details', '<div class="panel-body"><div class="detail-grid">' +
          '<div class="detail"><span>Name</span><strong>' + esc(t.name) + '</strong></div>' +
          '<div class="detail"><span>Qualification</span><strong>' + esc(t.qualification || '—') + '</strong></div>' +
          '<div class="detail"><span>Subject</span><strong>' + esc(t.subject || '—') + '</strong></div>' +
          '<div class="detail"><span>Class assigned</span><strong>' + esc(t.classAssigned ? 'Class ' + t.classAssigned + '-' + (t.section || 'A') : '—') + '</strong></div>' +
          '<div class="detail"><span>Joined</span><strong>' + esc(u.fmtDate(t.joinDate)) + '</strong></div>' +
          '<div class="detail"><span>Phone</span><strong>' + esc(t.phone || '—') + '</strong></div>' +
          '<div class="detail"><span>Salary</span><strong>' + esc(u.money(t.salary)) + '</strong></div>' +
          '<div class="detail"><span>Status</span><strong>' + badge(t.status || 'active') + '</strong></div>' +
          '</div></div>');
      }
    } else if (user.role === 'clerk') {
      var c = N.d.byId('clerks', user.profileId);
      if (c) {
        card = panel('My details', '<div class="panel-body"><div class="detail-grid">' +
          '<div class="detail"><span>Name</span><strong>' + esc(c.name) + '</strong></div>' +
          '<div class="detail"><span>Designation</span><strong>' + esc(c.designation || '—') + '</strong></div>' +
          '<div class="detail"><span>Joined</span><strong>' + esc(u.fmtDate(c.joinDate)) + '</strong></div>' +
          '<div class="detail"><span>Phone</span><strong>' + esc(c.phone || '—') + '</strong></div>' +
          '<div class="detail"><span>Salary</span><strong>' + esc(u.money(c.salary)) + '</strong></div>' +
          '<div class="detail"><span>Status</span><strong>' + badge(c.status || 'active') + '</strong></div>' +
          '</div></div>');
      }
    } else {
      card = panel('My account', '<div class="panel-body"><div class="detail-grid">' +
        '<div class="detail"><span>Name</span><strong>' + esc(user.name) + '</strong></div>' +
        '<div class="detail"><span>Username</span><strong>' + esc(user.username) + '</strong></div>' +
        '<div class="detail"><span>Role</span><strong>' + badge('active') + ' Administrator</strong></div>' +
        '</div><div style="margin-top:1rem"><button class="btn sm danger" data-action="reset-demo">Reset demo data</button>' +
        '<p class="muted small" style="margin:.5rem 0 0">Clears students, staff, fees, marks, attendance and notices from this browser, then re-seeds the demo.</p></div></div>');
    }

    var pw = panel('Change password', '<div class="panel-body">' +
      '<form data-form="password" style="max-width:420px">' +
      field('currentPassword', 'Current password', { type: 'password', required: true }) +
      field('newPassword', 'New password', { type: 'password', required: true, placeholder: 'At least 6 characters' }) +
      field('confirmPassword', 'Confirm new password', { type: 'password', required: true }) +
      '<button class="btn" type="submit">Update password</button>' +
      '</form></div>');

    return card + pw;
  }

  /* ═══════════════════════ V1.1 MODULES ═══════════════════════ */

  function aadhaarText(s) {
    return s && s.aadhaarLast4 ? 'XXXX XXXX ' + esc(s.aadhaarLast4) : '—';
  }

  function galleryTile(g, user) {
    var actions = '';
    if (user.role === 'admin') {
      actions = '<div class="gallery-actions">' +
        '<button class="btn xs ghost" data-action="edit-gallery" data-id="' + esc(g.id) + '">Edit</button>' +
        '<button class="btn xs danger" data-action="del-gallery" data-id="' + esc(g.id) + '">Delete</button></div>';
    }
    return '<figure class="gallery-item">' +
      (g.photo ? '<img src="' + esc(g.photo) + '" alt="' + esc(g.title) + '">'
        : '<div class="gallery-empty">No photo</div>') +
      '<figcaption><strong>' + esc(g.title) + '</strong>' +
      '<span class="badge">' + esc(g.category) + '</span>' +
      (g.note ? '<small>' + esc(g.note) + '</small>' : '') + actions + '</figcaption></figure>';
  }

  function scrollerPanel(user) {
    if (user.role !== 'admin') return '';
    var list = N.d.all('scroller').slice().sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
    var tiles = list.map(function (s, i) {
      var hidden = s.active === false;
      return '<figure class="scroller-admin-item' + (hidden ? ' inactive' : '') + '">' +
        (s.photo ? '<img src="' + esc(s.photo) + '" alt="">' : '<div class="gallery-empty">No photo</div>') +
        '<figcaption><strong>' + esc(s.title) + '</strong>' +
        '<span class="badge' + (hidden ? '' : ' active') + '">' + (hidden ? 'Hidden' : 'Showing') + '</span>' +
        '<div class="scroller-admin-actions">' +
        '<button class="btn xs ghost" data-action="move-scroller" data-id="' + esc(s.id) + '" data-dir="up"' + (i === 0 ? ' disabled' : '') + '>↑</button>' +
        '<button class="btn xs ghost" data-action="move-scroller" data-id="' + esc(s.id) + '" data-dir="down"' + (i === list.length - 1 ? ' disabled' : '') + '>↓</button>' +
        '<button class="btn xs ghost" data-action="toggle-scroller" data-id="' + esc(s.id) + '">' + (hidden ? 'Show' : 'Hide') + '</button>' +
        '<button class="btn xs ghost" data-action="edit-scroller" data-id="' + esc(s.id) + '">Edit</button>' +
        '<button class="btn xs danger" data-action="del-scroller" data-id="' + esc(s.id) + '">Delete</button>' +
        '</div></figcaption></figure>';
    }).join('');
    return panel('Scrolling photo strip',
      '<div class="panel-body"><div class="toolbar" style="margin-bottom:.9rem">' +
      '<p class="muted small" style="margin:0;flex:1;min-width:220px">These photos scroll continuously on the public landing page. Use ↑ ↓ to set order; Hide removes one without deleting it.</p>' +
      '<button class="btn sm" data-action="add-scroller">+ Add photo</button></div>' +
      (tiles ? '<div class="scroller-admin-grid">' + tiles + '</div>'
        : '<p class="empty-note">No photos in the strip yet.</p>') +
      '</div>');
  }

  function structure(user) {
    var S = (N.app && N.app.state) || {};
    var cat = S.galleryCat || '';
    var all = N.d.all('gallery');
    var items = cat ? all.filter(function (g) { return g.category === cat; }) : all;
    var tools = '<select class="input" data-gallery-cat><option value="">All categories</option>' +
      GALLERY_CATEGORIES.map(function (c) {
        return '<option value="' + esc(c) + '"' + (c === cat ? ' selected' : '') + '>' + esc(c) + '</option>';
      }).join('') + '</select>';
    if (user.role === 'admin') {
      tools += '<button class="btn sm" data-action="add-gallery" style="margin-left:auto">+ Add photo</button>';
    }
    var groups = {};
    items.forEach(function (g) { (groups[g.category] = groups[g.category] || []).push(g); });
    var keys = Object.keys(groups).sort();
    var body = keys.length ? keys.map(function (k) {
      return panel(k, '<div class="panel-body"><div class="gallery-grid">' +
        groups[k].map(function (g) { return galleryTile(g, user); }).join('') + '</div></div>');
    }).join('') : '<div class="panel"><div class="panel-body"><p class="empty-note">No photos in this category yet.</p></div></div>';
    return (user.role === 'admin' ? scrollerPanel(user) : '') +
      panel('School structure & gallery',
        '<div class="panel-body">' + toolbar(tools) +
        '<p class="muted small" style="margin:0">Campus photographs grouped by area. Admin can upload and categorise.</p></div>') + body;
  }

  function publicGallery() {
    var items = N.d.all('gallery');
    if (!items.length) return '<p class="muted">No campus photos yet.</p>';
    return '<div class="gallery-grid">' + items.map(function (g) {
      return galleryTile(g, { role: '' });
    }).join('') + '</div>';
  }

  function accounts(user) {
    var list = N.accounts.ensure().filter(function (s) { return s.status !== 'left'; });
    var tools = '<input class="input search" data-table-search placeholder="Search account, student, father, mobile…" />';
    var rows = list.map(function (s) {
      return {
        s: s,
        action: '<button class="btn xs ghost" data-action="view-statement" data-id="' + esc(s.id) + '">Statement</button>'
      };
    });
    return panel('Student accounts',
      '<div class="panel-body">' + toolbar(tools) + table({
        cols: [
          { label: 'Account no.', render: function (r) { return '<code>' + esc(r.s.accountNo || '—') + '</code>'; } },
          { label: 'Student', render: function (r) { return personCell(r.s.name, classLabel(r.s), r.s.photo); } },
          { label: 'Father', render: function (r) { return esc(r.s.fatherName || '—'); } },
          { label: 'Mother', render: function (r) { return esc(r.s.motherName || '—'); } },
          { label: 'DOB', render: function (r) { return esc(u.fmtDate(r.s.dob)); } },
          { label: 'Aadhaar', render: function (r) { return aadhaarText(r.s); } },
          { label: 'Mobile', render: function (r) { return esc(r.s.phone || '—'); } },
          { label: '', num: true, render: function (r) { return r.action; } }
        ],
        rows: rows,
        empty: 'No active students yet.'
      }) + '</div>');
  }

  function feeStatement(studentId) {
    var s = N.d.byId('students', studentId);
    if (!s) return '<p class="empty-note">Student not found.</p>';
    var fee = N.settings.feeFor(s.className);
    var recs = N.fees.recordsFor(s.id);
    var start = String(s.admissionDate || u.today()).slice(0, 7);
    var months = u.monthsBetween(start, u.thisMonth());
    var rows = months.map(function (m) {
      var rec = recs.find(function (r) { return r.month === m; });
      return '<tr><td>' + esc(u.fmtMonth(m)) + '</td>' +
        '<td class="num">' + esc(u.money(rec ? rec.amount : fee)) + '</td>' +
        '<td>' + (rec ? esc(u.fmtDate(rec.paymentDate)) : '<span class="muted">—</span>') + '</td>' +
        '<td>' + (rec ? '<code>' + esc(rec.receiptNo) + '</code>' : '<span class="muted">—</span>') + '</td>' +
        '<td>' + (rec ? '<span class="badge active">Paid</span>' : '<span class="badge due">Due</span>') + '</td></tr>';
    }).join('');
    var paidTotal = recs.reduce(function (n, r) { return n + Number(r.amount || 0); }, 0);
    var dueTotal = N.fees.due(s);
    return '<div class="print-sheet" id="printSheet">' +
      schoolHead('FEE STATEMENT', s.accountNo || '') +
      '<div class="detail-grid" style="margin:1rem 0">' +
      '<div class="detail"><span>Student</span><strong>' + esc(s.name) + '</strong></div>' +
      '<div class="detail"><span>Account no.</span><strong>' + esc(s.accountNo || '—') + '</strong></div>' +
      '<div class="detail"><span>Class</span><strong>' + esc(classLabel(s)) + '</strong></div>' +
      '<div class="detail"><span>Father</span><strong>' + esc(s.fatherName || '—') + '</strong></div>' +
      '<div class="detail"><span>Mother</span><strong>' + esc(s.motherName || '—') + '</strong></div>' +
      '<div class="detail"><span>DOB</span><strong>' + esc(u.fmtDate(s.dob)) + '</strong></div>' +
      '<div class="detail"><span>Aadhaar</span><strong>' + aadhaarText(s) + '</strong></div>' +
      '<div class="detail"><span>Mobile</span><strong>' + esc(s.phone || '—') + '</strong></div>' +
      '</div>' +
      '<div class="table-wrap"><table class="table"><thead><tr><th>Month</th><th class="num">Amount</th><th>Paid on</th><th>Receipt</th><th>Status</th></tr></thead><tbody>' +
      (rows || '<tr><td class="empty" colspan="5">No months to show.</td></tr>') + '</tbody></table></div>' +
      '<div class="detail-grid" style="margin-top:1rem">' +
      '<div class="detail"><span>Total paid</span><strong>' + esc(u.money(paidTotal)) + '</strong></div>' +
      '<div class="detail"><span>Outstanding</span><strong style="color:' + (dueTotal ? 'var(--red)' : 'var(--green)') + '">' + esc(u.money(dueTotal)) + '</strong></div>' +
      '<div class="detail"><span>Monthly fee</span><strong>' + esc(u.money(fee)) + '</strong></div>' +
      '</div></div>';
  }

  function books(user) {
    var S = (N.app && N.app.state) || {};
    var cls = S.booksClass || '5';
    var list = N.d.all('books').filter(function (b) { return String(b.className) === cls; });
    var tools = '<select class="input" data-books-class>' + CLASSES.map(function (c) {
      return '<option value="' + esc(c) + '"' + (c === cls ? ' selected' : '') + '>Class ' + esc(c) + '</option>';
    }).join('') + '</select><input class="input search" data-table-search placeholder="Search books…" />';
    if (user.role === 'admin') tools += '<button class="btn sm" data-action="add-book" style="margin-left:auto">+ Add book</button>';
    var rows = list.map(function (b) {
      return {
        b: b,
        action: user.role === 'admin'
          ? '<div class="row-actions"><button class="btn xs ghost" data-action="edit-book" data-id="' + esc(b.id) + '">Edit</button>' +
            '<button class="btn xs danger" data-action="del-book" data-id="' + esc(b.id) + '">Delete</button></div>'
          : ''
      };
    });
    return panel('Books & syllabus — Class ' + cls,
      '<div class="panel-body">' + toolbar(tools) + table({
        cols: [
          { label: 'Book', render: function (r) { return '<strong>' + esc(r.b.bookName) + '</strong>'; } },
          { label: 'Publisher', render: function (r) { return esc(r.b.publisher || '—'); } },
          { label: 'Lessons / chapters', num: true, render: function (r) { return esc(r.b.lessons == null ? '—' : r.b.lessons); } },
          { label: 'Notes', render: function (r) { return esc(r.b.notes || '—'); } },
          { label: '', num: true, render: function (r) { return r.action; } }
        ],
        rows: rows,
        empty: 'No books listed for this class yet.'
      }) + '</div>');
  }

  function curriculum(user) {
    var list = N.d.all('curriculum').slice().sort(function (a, b) { return a.month.localeCompare(b.month); });
    var tools = '<input class="input search" data-table-search placeholder="Search month or event…" />';
    if (user.role === 'admin') tools += '<button class="btn sm" data-action="add-curriculum" style="margin-left:auto">+ Add month</button>';
    var rows = list.map(function (c) {
      var total = Math.max(0, Number(c.workingDays || 0) - Number(c.leaves || 0));
      return {
        c: c, total: total,
        action: user.role === 'admin'
          ? '<div class="row-actions"><button class="btn xs ghost" data-action="edit-curriculum" data-id="' + esc(c.id) + '">Edit</button>' +
            '<button class="btn xs danger" data-action="del-curriculum" data-id="' + esc(c.id) + '">Delete</button></div>'
          : ''
      };
    });
    return panel('Annual curriculum',
      '<div class="panel-body">' + toolbar(tools) + table({
        cols: [
          { label: 'Month', render: function (r) { return '<strong>' + esc(u.fmtMonth(r.c.month)) + '</strong>'; } },
          { label: 'Working days', num: true, render: function (r) { return esc(r.c.workingDays); } },
          { label: 'Leaves', num: true, render: function (r) { return esc(r.c.leaves); } },
          { label: 'Total working days', num: true, render: function (r) { return esc(r.total); } },
          { label: 'Events', render: function (r) { return esc(r.c.events || '—'); } },
          { label: '', num: true, render: function (r) { return r.action; } }
        ],
        rows: rows,
        empty: 'No academic calendar recorded yet.'
      }) + '</div>');
  }

  function transport(user) {
    var list = N.d.all('transport');
    var cards = list.filter(function (r) { return r.photo; }).map(function (r) {
      return '<figure class="gallery-item van-card">' +
        '<img src="' + esc(r.photo) + '" alt="' + esc(r.route) + '">' +
        '<figcaption><strong>' + esc(r.route) + '</strong><span class="badge">' + esc(r.van) + '</span>' +
        '<small>' + esc(r.driver || '—') + ' · ' + esc(r.phone || '—') + ' · ' + esc(u.money(r.rent)) + '/month</small></figcaption></figure>';
    }).join('');
    var tools = '<input class="input search" data-table-search placeholder="Search route, van, driver…" />';
    if (user.role === 'admin') tools += '<button class="btn sm" data-action="add-route" style="margin-left:auto">+ Add route</button>';
    var rows = list.map(function (r) {
      return {
        r: r,
        action: user.role === 'admin'
          ? '<div class="row-actions"><button class="btn xs ghost" data-action="edit-route" data-id="' + esc(r.id) + '">Edit</button>' +
            '<button class="btn xs danger" data-action="del-route" data-id="' + esc(r.id) + '">Delete</button></div>'
          : ''
      };
    });
    return panel('Transport', '<div class="panel-body">' + toolbar(tools) +
      (cards ? '<div class="gallery-grid van-grid">' + cards + '</div>' : '<p class="empty-note">No van photos yet.</p>') +
      '</div>') +
      panel('Routes & rent', table({
        cols: [
          { label: 'Route / area', render: function (r) { return '<strong>' + esc(r.r.route) + '</strong>'; } },
          { label: 'Van assigned', render: function (r) { return esc(r.r.van || '—'); } },
          { label: 'Driver', render: function (r) { return esc(r.r.driver || '—') + '<br><small class="muted">' + esc(r.r.phone || '') + '</small>'; } },
          { label: 'Monthly rent', num: true, render: function (r) { return esc(u.money(r.r.rent)); } },
          { label: '', num: true, render: function (r) { return r.action; } }
        ],
        rows: rows,
        empty: 'No transport routes yet.'
      }));
  }

  function stock(user) {
    var list = N.d.all('stock');
    var short = list.filter(function (s) { return Number(s.quantity || 0) < Number(s.requirement || 0); }).length;
    var stats = '<div class="stats">' +
      stat('📦', list.length, 'Item types') +
      stat('⚠️', short, 'Below requirement') +
      stat('✅', list.length - short, 'Adequate') +
      stat('🧮', list.reduce(function (n, s) { return n + Number(s.quantity || 0); }, 0), 'Total units') +
      '</div>';
    var tools = '<input class="input search" data-table-search placeholder="Search goods…" />';
    if (user.role === 'admin') tools += '<button class="btn sm" data-action="add-stock" style="margin-left:auto">+ Add item</button>';
    var rows = list.map(function (s) {
      return {
        s: s,
        action: user.role === 'admin'
          ? '<div class="row-actions"><button class="btn xs ghost" data-action="edit-stock" data-id="' + esc(s.id) + '">Edit</button>' +
            '<button class="btn xs danger" data-action="del-stock" data-id="' + esc(s.id) + '">Delete</button></div>'
          : ''
      };
    });
    return stats + panel('Stock register',
      '<div class="panel-body">' + toolbar(tools) + table({
        cols: [
          { label: 'Goods', render: function (r) { return '<strong>' + esc(r.s.goods) + '</strong>'; } },
          { label: 'Current quantity', num: true, render: function (r) { return esc(r.s.quantity) + ' ' + esc(r.s.unit || ''); } },
          { label: 'Requirement', num: true, render: function (r) { return esc(r.s.requirement) + ' ' + esc(r.s.unit || ''); } },
          { label: 'Status', render: function (r) { return Number(r.s.quantity || 0) < Number(r.s.requirement || 0) ? '<span class="badge due">Short</span>' : '<span class="badge active">Adequate</span>'; } },
          { label: '', num: true, render: function (r) { return r.action; } }
        ],
        rows: rows,
        empty: 'No stock items yet.'
      }) + '</div>');
  }

  function schoolHead(title, subtitle) {
    return '<div class="receipt-head"><div style="display:flex;gap:.8rem;align-items:center">' +
      '<img src="assets/logo.png" alt="">' +
      '<div><h3 style="margin:0">New Paradise Public School</h3>' +
      '<div class="muted small">Laxmipur Suras, Campierganj, Gorakhpur, UP 273158</div>' +
      '<div class="muted small">UP Board · English Medium · Nursery to Class 8</div>' +
      '<div class="muted small">Reg. No. 1740/2017-18 · UDISE 09501606805</div></div></div>' +
      '<div style="text-align:right"><strong>' + esc(title) + '</strong>' +
      (subtitle ? '<div class="small">' + esc(subtitle) + '</div>' : '') + '</div></div>';
  }

  function subjectDay(iso) {
    var d = new Date(iso + 'T00:00:00');
    return isNaN(d) ? '' : d.toLocaleDateString('en-IN', { weekday: 'long' });
  }

  function admitCard(studentId, examType) {
    var s = N.d.byId('students', studentId);
    if (!s) return '<p class="empty-note">Choose a student.</p>';
    var tt = N.d.all('timetables').filter(function (t) {
      return t.exam === examType && String(t.className) === String(s.className);
    }).sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); });
    var rows = tt.length ? tt.map(function (t) {
      return '<tr><td>' + esc(u.fmtDate(t.date)) + '</td><td>' + esc(subjectDay(t.date)) + '</td>' +
        '<td>' + esc(t.subject) + '</td><td>' + esc((t.startTime || '') + '–' + (t.endTime || '')) + '</td></tr>';
    }).join('') : '<tr><td class="empty" colspan="4">Time table not published yet.</td></tr>';
    return '<div class="print-sheet card-sheet" id="printSheet">' +
      schoolHead('ADMIT CARD', examType) +
      '<div class="card-person">' + (s.photo ? '<img src="' + esc(s.photo) + '" alt="">' : '<span class="avatar lg">' + esc(u.initials(s.name)) + '</span>') +
      '<div class="detail-grid">' +
      '<div class="detail"><span>Name</span><strong>' + esc(s.name) + '</strong></div>' +
      '<div class="detail"><span>Class</span><strong>' + esc(classLabel(s)) + '</strong></div>' +
      '<div class="detail"><span>Roll no.</span><strong>' + esc(s.rollNo || '—') + '</strong></div>' +
      '<div class="detail"><span>Account no.</span><strong>' + esc(s.accountNo || '—') + '</strong></div>' +
      '<div class="detail"><span>Father</span><strong>' + esc(s.fatherName || '—') + '</strong></div>' +
      '<div class="detail"><span>Mother</span><strong>' + esc(s.motherName || '—') + '</strong></div>' +
      '</div></div>' +
      '<table class="table"><thead><tr><th>Date</th><th>Day</th><th>Subject</th><th>Time</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<ol class="card-notes"><li>Bring this admit card on every exam day.</li><li>Report 15 minutes before the start time.</li><li>Mobile phones are not allowed in the examination hall.</li></ol>' +
      '<div class="sign-row"><span>Class teacher</span><span>Principal</span></div></div>';
  }

  function resultCard(studentId, examType) {
    var s = N.d.byId('students', studentId);
    if (!s) return '<p class="empty-note">Choose a student.</p>';
    var recs = N.marks.forStudent(s.id, examType);
    var total = recs.reduce(function (n, m) { return n + Number(m.marks || 0); }, 0);
    var pct = recs.length ? Math.round(total / recs.length) : 0;
    var rows = SUBJECTS.map(function (sub) {
      var m = recs.find(function (r) { return r.subject === sub; });
      return '<tr><td>' + esc(sub) + '</td><td class="num">' + (m ? esc(m.marks) : '<span class="muted">—</span>') + '</td>' +
        '<td>' + (m ? esc(u.grade(Number(m.marks))) : '—') + '</td></tr>';
    }).join('');
    return '<div class="print-sheet card-sheet" id="printSheet">' +
      schoolHead('RESULT CARD', examType) +
      '<div class="card-person">' + (s.photo ? '<img src="' + esc(s.photo) + '" alt="">' : '<span class="avatar lg">' + esc(u.initials(s.name)) + '</span>') +
      '<div class="detail-grid">' +
      '<div class="detail"><span>Name</span><strong>' + esc(s.name) + '</strong></div>' +
      '<div class="detail"><span>Class</span><strong>' + esc(classLabel(s)) + '</strong></div>' +
      '<div class="detail"><span>Roll no.</span><strong>' + esc(s.rollNo || '—') + '</strong></div>' +
      '<div class="detail"><span>Account no.</span><strong>' + esc(s.accountNo || '—') + '</strong></div>' +
      '</div></div>' +
      '<table class="table"><thead><tr><th>Subject</th><th class="num">Marks / 100</th><th>Grade</th></tr></thead><tbody>' + rows +
      '<tr><td><strong>Total</strong></td><td class="num"><strong>' + total + ' / ' + (recs.length * 100) + '</strong></td><td><strong>' + esc(u.grade(pct)) + '</strong></td></tr></tbody></table>' +
      '<div class="detail-grid" style="margin-top:1rem">' +
      '<div class="detail"><span>Percentage</span><strong>' + pct + '%</strong></div>' +
      '<div class="detail"><span>Result</span><strong>' + (recs.length ? (pct >= 33 ? '<span class="badge active">Pass</span>' : '<span class="badge due">Fail</span>') : '<span class="badge">Not evaluated</span>') + '</strong></div>' +
      '</div>' +
      '<div class="sign-row"><span>Class teacher</span><span>Principal</span></div></div>';
  }

  function examinations(user) {
    var S = (N.app && N.app.state) || {};
    var st = S.exam || {};
    var isTeacher = user.role === 'teacher';
    var tc = N.ctx.teacherClass(user);
    var examType = st.examType || EXAM_TYPES[0];
    var cls = tc ? tc.className : (st.className || '5');
    var sectionKeys = ['timetable', 'admit', 'papers', 'results', 'card'];
    var tab = sectionKeys.indexOf(S.tab) >= 0 ? S.tab : 'timetable';
    var canManage = user.role === 'admin';
    var canEnterMarks = user.role === 'admin' || isTeacher;

    var typeTabs = '<div class="toolbar" style="margin-bottom:.9rem">' + EXAM_TYPES.map(function (e) {
      return '<button class="btn sm' + (e === examType ? '' : ' ghost') + '" data-exam-type="' + esc(e) + '">' + esc(e) + '</button>';
    }).join('') + '</div>';

    var classFilter = '';
    if (!tc) {
      classFilter = '<select class="input" data-exam-class>' + CLASSES.map(function (c) {
        return '<option value="' + esc(c) + '"' + (c === String(cls) ? ' selected' : '') + '>Class ' + esc(c) + '</option>';
      }).join('') + '</select>';
    } else {
      classFilter = '<span class="badge active">' + esc(classLabel({ className: tc.className, section: tc.section })) + '</span>';
    }

    var content = '';
    if (tab === 'timetable') {
      var tt = N.d.all('timetables').filter(function (t) {
        return t.exam === examType && String(t.className) === String(cls);
      }).sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); });
      var ttRows = tt.map(function (t) {
        return {
          t: t,
          action: canManage ? '<button class="btn xs danger" data-action="del-timetable" data-id="' + esc(t.id) + '">Remove</button>' : ''
        };
      });
      content = table({
        cols: [
          { label: 'Date', render: function (r) { return esc(u.fmtDate(r.t.date)) + '<div class="muted small">' + esc(subjectDay(r.t.date)) + '</div>'; } },
          { label: 'Subject', render: function (r) { return esc(r.t.subject); } },
          { label: 'Time', render: function (r) { return esc((r.t.startTime || '—') + ' – ' + (r.t.endTime || '—')); } },
          { label: '', num: true, render: function (r) { return r.action; } }
        ],
        rows: ttRows,
        empty: 'No time table for this class and exam yet.'
      }) + (canManage ? '<div style="margin-top:.9rem"><button class="btn sm" data-action="add-timetable">+ Add paper schedule</button></div>' : '');
    } else if (tab === 'admit' || tab === 'card') {
      var students = N.ctx.activeStudents().filter(function (s) { return String(s.className) === String(cls); });
      var sid = st.studentId;
      if (!students.some(function (s) { return s.id === sid; })) sid = students.length ? students[0].id : '';
      var studentSel = students.length
        ? '<select class="input" data-exam-student>' + students.map(function (s) {
            return '<option value="' + esc(s.id) + '"' + (s.id === sid ? ' selected' : '') + '>' + esc(s.name) + ' · Roll ' + esc(s.rollNo || '—') + '</option>';
          }).join('') + '</select>'
        : '<span class="muted small">No students in this class.</span>';
      content = '<div class="toolbar" style="margin-bottom:1rem">' + studentSel +
        '<button class="btn sm ghost" data-action="print-receipt">Print / Save PDF</button></div>' +
        (tab === 'admit' ? admitCard(sid, examType) : resultCard(sid, examType));
    } else if (tab === 'papers') {
      var papers = N.d.all('papers').filter(function (p) {
        return p.exam === examType && String(p.className) === String(cls);
      });
      var pRows = papers.map(function (p) {
        return {
          p: p,
          action: '<button class="btn xs ghost" data-action="view-paper" data-id="' + esc(p.id) + '">Open</button>' +
            (canManage ? '<button class="btn xs danger" data-action="del-paper" data-id="' + esc(p.id) + '">Delete</button>' : '')
        };
      });
      content = table({
        cols: [
          { label: 'Subject', render: function (r) { return '<strong>' + esc(r.p.subject) + '</strong>'; } },
          { label: 'File', render: function (r) { return esc(r.p.fileName || '—'); } },
          { label: 'Uploaded by', render: function (r) { return esc(r.p.uploadedBy || '—') + '<div class="muted small">' + esc(u.fmtDate(r.p.uploadedAt)) + '</div>'; } },
          { label: '', num: true, render: function (r) { return '<div class="row-actions">' + r.action + '</div>'; } }
        ],
        rows: pRows,
        empty: 'No question papers uploaded for this exam.'
      }) + (canManage ? '<div style="margin-top:.9rem"><button class="btn sm" data-action="add-paper">+ Upload question paper</button></div>' : '');
    } else if (tab === 'results') {
      var sts = N.ctx.activeStudents().filter(function (s) { return String(s.className) === String(cls); });
      var recs = N.d.all('marks').filter(function (m) { return m.exam === examType && String(m.className) === String(cls); });
      var rRows = sts.map(function (s) {
        var total = 0, n = 0;
        SUBJECTS.forEach(function (sub) {
          var m = recs.find(function (x) { return x.studentId === s.id && x.subject === sub; });
          if (m) { total += Number(m.marks || 0); n++; }
        });
        var pct = n ? Math.round(total / n) : 0;
        return {
          s: s, total: total, pct: pct, n: n,
          action: canEnterMarks ? '<button class="btn xs ghost" data-action="enter-exam-marks" data-id="' + esc(s.id) + '" data-exam="' + esc(examType) + '" data-class="' + esc(cls) + '">Enter marks</button>' : ''
        };
      });
      content = table({
        cols: [
          { label: 'Student', render: function (r) { return personCell(r.s.name, 'Roll ' + (r.s.rollNo || '—'), r.s.photo); } },
          { label: 'Subjects recorded', num: true, render: function (r) { return r.n; } },
          { label: 'Total', num: true, render: function (r) { return r.total; } },
          { label: '%', num: true, render: function (r) { return r.n ? r.pct + '%' : '—'; } },
          { label: 'Grade', render: function (r) { return r.n ? esc(u.grade(r.pct)) : '—'; } },
          { label: '', num: true, render: function (r) { return r.action; } }
        ],
        rows: rRows,
        empty: 'No students in this class.'
      });
    }

    return typeTabs + '<div class="panel"><div class="panel-head"><h3>' + esc(examType) + ' — Class ' + esc(cls) + '</h3>' +
      '<div class="toolbar">' + classFilter + '</div></div>' +
      tabs(tab, [
        { key: 'timetable', label: 'Time table' },
        { key: 'admit', label: 'Admit card' },
        { key: 'papers', label: 'Question papers' },
        { key: 'results', label: 'Result sheet' },
        { key: 'card', label: 'Result card' }
      ]) + '<div class="tab-panel">' + content + '</div></div>';
  }

  /* ═══════════════════════ FORM BUILDERS ═══════════════════════ */
  function studentFields(user, student) {
    var s = student || {};
    var tc = N.ctx.teacherClass(user);
    var cls = tc ? tc.className : (s.className || '1');
    var sec = tc ? tc.section : (s.section || 'A');
    var active = (N.years.active() || {}).label || '';
    var yearVal = s.academicYear || active;

    var out = '';
    if (!student) {
      out += '<p class="muted small" style="margin:0 0 .9rem">Student, father and mother photographs are required for a new admission. Documents are optional but recommended.</p>';
    }
    out += field('academicYear', 'Academic year', { type: 'select', options: yearOptions(false), value: yearVal, required: true }) +
      field('name', 'Full name', { value: s.name, required: true, placeholder: 'Student name' }) +
      '<div class="form-row">' + field('fatherName', "Father's name", { value: s.fatherName }) +
      field('motherName', "Mother's name", { value: s.motherName }) + '</div>' +
      '<div class="form-row">' + field('dob', 'Date of birth', { type: 'date', value: s.dob }) +
      field('phone', 'Phone', { value: s.phone, placeholder: 'Guardian mobile' }) + '</div>' +
      field('aadhaarLast4', 'Aadhaar (last 4 digits only)', { value: s.aadhaarLast4, maxlength: 4, placeholder: '1234' });
    if (tc) {
      out += '<div class="form-row"><div class="field"><span>Class</span><input value="Class ' + esc(cls) + '-' + esc(sec) + '" readonly></div>' +
        field('rollNo', 'Roll no.', { value: s.rollNo, required: true }) + '</div>';
    } else {
      out += '<div class="form-row-3">' +
        field('className', 'Class', { type: 'select', options: CLASSES, value: cls, required: true }) +
        field('section', 'Section', { type: 'select', options: SECTIONS, value: sec, required: true }) +
        field('rollNo', 'Roll no.', { value: s.rollNo, required: true }) + '</div>';
    }
    out += field('address', 'Address', { type: 'textarea', value: s.address }) +
      '<div class="form-row">' + field('admissionDate', 'Admission date', { type: 'date', value: s.admissionDate || u.today() }) +
      field('status', 'Status', { type: 'select', options: [{ value: 'active', label: 'Active' }, { value: 'left', label: 'Left' }], value: s.status || 'active' }) + '</div>' +
      '<div class="form-row">' + field('leavingDate', 'Leaving date (if left)', { type: 'date', value: s.leavingDate }) +
      field('leavingReason', 'Leaving reason', { value: s.leavingReason }) + '</div>' +
      '<h4 class="form-section">Photographs</h4><div class="photo-grid">' +
      photoField('photo', 'Student photo', s.photo, true) +
      photoField('fatherPhoto', "Father's photo", s.fatherPhoto, true) +
      photoField('motherPhoto', "Mother's photo", s.motherPhoto, true) +
      '</div>' +
      '<h4 class="form-section">Documents <span class="muted small">PDF / JPG / PNG · max 350 KB each</span></h4>' +
      N.DOC_TYPES.map(function (d) { return docField(d, (s.docs || {})[d.key]); }).join('');
    return out;
  }

  function teacherFields(t) {
    t = t || {};
    return field('name', 'Full name', { value: t.name, required: true }) +
      '<div class="form-row">' + field('dob', 'Date of birth', { type: 'date', value: t.dob }) +
      field('qualification', 'Qualification', { value: t.qualification, placeholder: 'M.A., B.Ed.' }) + '</div>' +
      '<div class="form-row">' + field('subject', 'Subject', { value: t.subject, placeholder: 'Mathematics' }) +
      field('phone', 'Phone', { value: t.phone }) + '</div>' +
      '<div class="form-row-3">' +
      field('classAssigned', 'Class assigned', { type: 'select', options: [{ value: '', label: '—' }].concat(CLASSES), value: t.classAssigned || '' }) +
      field('section', 'Section', { type: 'select', options: SECTIONS, value: t.section || 'A' }) +
      field('joinDate', 'Joining date', { type: 'date', value: t.joinDate || u.today() }) + '</div>' +
      '<div class="form-row">' + field('salary', 'Salary (₹)', { type: 'number', value: t.salary, min: 0 }) +
      field('photo', 'Photo', { type: 'file', preview: t.photo }) + '</div>' +
      field('address', 'Address', { type: 'textarea', value: t.address }) +
      '<div class="form-row">' +
      field('status', 'Status', { type: 'select', options: [{ value: 'active', label: 'Active' }, { value: 'left', label: 'Left' }], value: t.status || 'active' }) +
      field('leavingDate', 'Leaving date (if left)', { type: 'date', value: t.leavingDate }) + '</div>';
  }

  function clerkFields(c) {
    c = c || {};
    return field('name', 'Full name', { value: c.name, required: true }) +
      '<div class="form-row">' + field('dob', 'Date of birth', { type: 'date', value: c.dob }) +
      field('designation', 'Designation', { value: c.designation, placeholder: 'Office Clerk' }) + '</div>' +
      '<div class="form-row">' + field('phone', 'Phone', { value: c.phone }) +
      field('joinDate', 'Joining date', { type: 'date', value: c.joinDate || u.today() }) + '</div>' +
      '<div class="form-row">' + field('salary', 'Salary (₹)', { type: 'number', value: c.salary, min: 0 }) +
      field('photo', 'Photo', { type: 'file', preview: c.photo }) + '</div>' +
      '<div class="form-row">' +
      field('status', 'Status', { type: 'select', options: [{ value: 'active', label: 'Active' }, { value: 'left', label: 'Left' }], value: c.status || 'active' }) +
      field('leavingDate', 'Leaving date (if left)', { type: 'date', value: c.leavingDate }) + '</div>';
  }

  function feeFields(prefillStudentId) {
    var students = N.ctx.activeStudents();
    return field('studentId', 'Student', {
      type: 'select',
      options: students.map(function (s) {
        return { value: s.id, label: s.name + ' — ' + classLabel(s) };
      }),
      value: prefillStudentId || (students[0] ? students[0].id : ''),
      required: true
    }) +
      '<div class="form-row">' +
      field('month', 'Fee month', { type: 'month', value: u.thisMonth(), required: true }) +
      field('amount', 'Amount (₹)', { type: 'number', value: 1500, min: 1, required: true }) + '</div>' +
      '<div class="form-row">' +
      field('paymentDate', 'Payment date', { type: 'date', value: u.today(), required: true }) +
      field('mode', 'Mode', { type: 'select', options: ['Cash', 'Online', 'Cheque', 'UPI'], value: 'Cash' }) + '</div>' +
      field('receiptNo', 'Receipt number', { value: N.fees.nextReceipt() });
  }

  function noticeFields(n) {
    n = n || {};
    return field('title', 'Title', { value: n.title, required: true, placeholder: 'Notice title' }) +
      field('body', 'Message', { type: 'textarea', value: n.body, required: true, rows: 5 }) +
      '<div class="form-row">' + field('date', 'Publish date', { type: 'date', value: n.date || u.today(), required: true }) +
      field('author', 'Author', { value: n.author || 'Principal' }) + '</div>' +
      '<div class="field"><span>Visibility</span><select name="pinned">' +
      '<option value="no"' + (!n.pinned ? ' selected' : '') + '>Standard notice</option>' +
      '<option value="yes"' + (n.pinned ? ' selected' : '') + '>Pinned (highlighted)</option>' +
      '</select></div>';
  }

  /* ── export ───────────────────────────────────────────── */
  function galleryFields(g) {
    g = g || {};
    return field('title', 'Title', { value: g.title, required: true, placeholder: 'Main building' }) +
      field('category', 'Category', { type: 'select', options: GALLERY_CATEGORIES, value: g.category || GALLERY_CATEGORIES[0], required: true }) +
      field('note', 'Description', { type: 'textarea', value: g.note, rows: 2 }) +
      field('photo', 'Photo', { type: 'file', preview: g.photo });
  }

  function scrollerFields(s) {
    s = s || {};
    return field('title', 'Title', { value: s.title, required: true, placeholder: 'Annual function' }) +
      field('photo', 'Photo (landscape works best)', { type: 'file', preview: s.photo }) +
      field('active', 'Visibility', {
        type: 'select',
        options: [{ value: 'yes', label: 'Show in the strip' }, { value: 'no', label: 'Hidden' }],
        value: s.active === false ? 'no' : 'yes'
      });
  }

  function bookFields(b) {
    b = b || {};
    return '<div class="form-row">' +
      field('className', 'Class', { type: 'select', options: CLASSES, value: b.className || '5', required: true }) +
      field('lessons', 'Lessons / chapters', { type: 'number', value: b.lessons, min: 0 }) + '</div>' +
      field('bookName', 'Book name', { value: b.bookName, required: true }) +
      field('publisher', 'Publisher', { value: b.publisher, placeholder: 'NCERT' }) +
      field('notes', 'Notes', { type: 'textarea', value: b.notes, rows: 2 });
  }

  function curriculumFields(c) {
    c = c || {};
    return '<div class="form-row">' +
      field('month', 'Month', { type: 'month', value: c.month, required: true }) +
      field('workingDays', 'Working days', { type: 'number', value: c.workingDays == null ? 24 : c.workingDays, min: 0, max: 31 }) +
      field('leaves', 'Leaves', { type: 'number', value: c.leaves == null ? 0 : c.leaves, min: 0, max: 31 }) + '</div>' +
      field('events', 'Events / exams / PTM', { type: 'textarea', value: c.events, rows: 3, placeholder: 'Quarterly Exam · Result · PTM' });
  }

  function routeFields(r) {
    r = r || {};
    return '<div class="form-row">' +
      field('route', 'Route / area', { value: r.route, required: true }) +
      field('rent', 'Monthly rent (₹)', { type: 'number', value: r.rent == null ? 400 : r.rent, min: 0 }) + '</div>' +
      '<div class="form-row">' +
      field('van', 'Van assigned', { value: r.van, placeholder: 'Van 1 · UP 53 AB 1234' }) +
      field('phone', 'Driver phone', { value: r.phone }) + '</div>' +
      field('driver', 'Driver name', { value: r.driver }) +
      field('photo', 'Van photo', { type: 'file', preview: r.photo });
  }

  function stockFields(s) {
    s = s || {};
    return field('goods', 'Goods name', { value: s.goods, required: true }) +
      '<div class="form-row">' +
      field('quantity', 'Current quantity', { type: 'number', value: s.quantity == null ? 0 : s.quantity, min: 0 }) +
      field('requirement', 'Requirement', { type: 'number', value: s.requirement == null ? 0 : s.requirement, min: 0 }) +
      field('unit', 'Unit', { value: s.unit || 'pcs', placeholder: 'pcs / sets' }) + '</div>';
  }

  function timetableFields(t) {
    t = t || {};
    var S = (N.app && N.app.state) || {};
    var st = S.exam || {};
    return '<div class="form-row">' +
      field('exam', 'Exam', { type: 'select', options: EXAM_TYPES, value: t.exam || st.examType || EXAM_TYPES[0], required: true }) +
      field('className', 'Class', { type: 'select', options: CLASSES, value: t.className || st.className || '5', required: true }) + '</div>' +
      '<div class="form-row">' +
      field('date', 'Exam date', { type: 'date', value: t.date, required: true }) +
      field('subject', 'Subject', { type: 'select', options: SUBJECTS, value: t.subject || 'English', required: true }) + '</div>' +
      '<div class="form-row">' +
      field('startTime', 'Start time', { type: 'time', value: t.startTime || '09:00' }) +
      field('endTime', 'End time', { type: 'time', value: t.endTime || '11:00' }) + '</div>';
  }

  function paperFields(p) {
    p = p || {};
    var S = (N.app && N.app.state) || {};
    var st = S.exam || {};
    return '<div class="form-row">' +
      field('exam', 'Exam', { type: 'select', options: EXAM_TYPES, value: p.exam || st.examType || EXAM_TYPES[0], required: true }) +
      field('className', 'Class', { type: 'select', options: CLASSES, value: p.className || st.className || '5', required: true }) + '</div>' +
      field('subject', 'Subject', { type: 'select', options: SUBJECTS, value: p.subject || 'English', required: true }) +
      '<div class="field"><span>Question paper (PDF / JPG / PNG · max 350 KB)</span>' +
      '<input type="file" name="paperFile" accept=".pdf,.jpg,.jpeg,.png"></div>';
  }

  function enquirySourceBadge(e) {
    return e.source === 'academics'
      ? '<span class="badge due">Academics · Admission</span>'
      : '<span class="badge">Contact</span>';
  }

  function enquiryStatusBadge(status) {
    var s = status || 'new';
    if (s === 'contacted') return '<span class="badge active">Contacted</span>';
    if (s === 'closed') return '<span class="badge left">Closed</span>';
    return '<span class="badge due">New</span>';
  }

  function enquiries(user) {
    var list = N.d.all('enquiries').slice().sort(function (a, b) {
      return String(b.date || '').localeCompare(String(a.date || ''));
    });
    var fresh = list.filter(function (e) { return (e.status || 'new') === 'new'; }).length;
    var academic = list.filter(function (e) { return e.source === 'academics'; }).length;
    var cfg = N.notify.config();

    var stats = '<div class="stats">' +
      stat('📨', list.length, 'Total enquiries') +
      stat('🆕', fresh, 'New / unread') +
      stat('🎓', academic, 'Academics admission') +
      stat('✉️', cfg.email ? 'On' : 'Off', 'Email notification') +
      '</div>';

    var rows = list.map(function (e) {
      var status = e.status || 'new';
      var actions = '<div class="row-actions">';
      if (status === 'new') actions += '<button class="btn xs" data-action="enquiry-status" data-id="' + esc(e.id) + '" data-status="contacted">Contacted</button>';
      if (status !== 'closed') actions += '<button class="btn xs ghost" data-action="enquiry-status" data-id="' + esc(e.id) + '" data-status="closed">Close</button>';
      actions += '<button class="btn xs ghost" data-action="email-enquiry" data-id="' + esc(e.id) + '">Email office</button>';
      actions += '<button class="btn xs ghost" data-action="sms-enquiry" data-id="' + esc(e.id) + '">SMS parent</button>';
      if (cfg.phone) actions += '<button class="btn xs ghost" data-action="sms-office" data-id="' + esc(e.id) + '">SMS office</button>';
      actions += '</div>';
      return { e: e, status: status, actions: actions };
    });

    var tablePanel = panel('Admission & contact enquiries',
      '<div class="panel-body">' + toolbar('<input class="input search" data-table-search placeholder="Search enquiries…" />') +
      table({
        cols: [
          { label: 'Date', render: function (r) { return esc(u.fmtDate(r.e.date)); } },
          { label: 'Source', render: function (r) { return enquirySourceBadge(r.e); } },
          { label: 'Name', render: function (r) { return '<strong>' + esc(r.e.studentName || r.e.parentName || '—') + '</strong>' +
              (r.e.studentName ? '<div class="muted small">Parent: ' + esc(r.e.parentName || '—') + '</div>' : '') +
              (r.e.notified ? '<div class="muted small">✉️ emailed</div>' : ''); } },
          { label: 'Contact', render: function (r) { return esc(r.e.phone || '—') + '<div class="muted small">' + esc(r.e.email || '') + '</div>'; } },
          { label: 'Class / subject', render: function (r) { return esc(r.e.classInterest || '—') +
              '<div class="muted small">' + esc(r.e.source === 'academics' ? (r.e.preferredTime || 'Admission') : (r.e.subject || 'General')) + '</div>' +
              (r.e.previousSchool ? '<div class="muted small">Prev: ' + esc(r.e.previousSchool) + '</div>' : ''); } },
          { label: 'Message', render: function (r) { return '<span class="small">' + esc((r.e.message || '').slice(0, 70)) + ((r.e.message || '').length > 70 ? '…' : '') + '</span>'; } },
          { label: 'Status', render: function (r) { return enquiryStatusBadge(r.status); } },
          { label: '', num: true, render: function (r) { return r.actions; } }
        ],
        rows: rows,
        empty: 'No enquiries yet. Leads from the Academics and Contact forms appear here.'
      }) + '</div>');

    var settings = '';
    if (user.role === 'admin') {
      settings = panel('Notification settings',
        '<div class="panel-body"><form data-form="office-settings">' +
        '<div class="form-row">' +
        field('officeEmail', 'Office email for new-enquiry alerts', { type: 'email', value: cfg.email, placeholder: 'office@yourschool.com' }) +
        field('officePhone', 'Office phone for SMS links', { value: cfg.phone, placeholder: '+91 9xxxxxxxxx' }) +
        '</div>' +
        '<button class="btn" type="submit">Save notification settings</button>' +
        '<p class="muted small" style="margin:.8rem 0 0">For production, set <code>N.NOTIFY_EMAIL</code> and <code>N.NOTIFY_PHONE</code> in <code>js/store.js</code> — those values reach every visitor. The fields above are a same-browser demo override. Email uses formsubmit.co (first enquiry sends an activation link). SMS buttons open your phone’s messaging app; fully automatic SMS needs Twilio/MSG91 with DLT.</p>' +
        '</form></div>');
    }

    return stats + tablePanel + settings;
  }

  function settings(user) {
    if (user.role !== 'admin') return notFound('Only an administrator can change site settings.');
    var s = N.settings.get();
    var site = s.site || {};
    var label = site.admissionsLabel || 'Admissions open · 2026–27';
    var showAdm = site.showAdmissions !== false;
    var showBlock = site.showAcademicsAdmission !== false;
    var heading = site.academicsHeading || 'Get admission';
    var intro = site.academicsIntro || 'Apply for Nursery to Class 8. Send your details and the school office will call you back within one working day.';
    return panel('Public site settings',
      '<div class="panel-body"><form data-form="site-settings">' +
      field('admissionsLabel', 'Admissions label', { value: label, placeholder: 'Admissions open · 2026–27' }) +
      '<div class="form-row">' +
      field('showAdmissions', 'Show admissions label', { type: 'select', options: [{ value: 'yes', label: 'Show' }, { value: 'no', label: 'Hide' }], value: showAdm ? 'yes' : 'no' }) +
      field('showAcademicsAdmission', 'Academics admission block', { type: 'select', options: [{ value: 'yes', label: 'Show' }, { value: 'no', label: 'Hide' }], value: showBlock ? 'yes' : 'no' }) +
      '</div>' +
      field('academicsHeading', 'Academics block heading', { value: heading }) +
      field('academicsIntro', 'Academics block intro', { type: 'textarea', value: intro, rows: 3 }) +
      '<button class="btn" type="submit">Save site settings</button>' +
      '<p class="muted small" style="margin:.8rem 0 0">The admissions label appears on the hero and above the Academics admission form. Hiding the block removes the entire “Get admission” card from the public Academics page.</p>' +
      '</form></div>');
  }

  N.views = {
    overview: overview,
    students: students,
    studentProfile: studentProfile,
    teachers: teachers,
    teacherProfile: teacherProfile,
    clerks: clerks,
    fees: fees,
    marks: marks,
    attendance: attendance,
    notices: noticesAdmin,
    promotions: promotions,
    reports: reports,
    profile: profile,
    receipt: receipt,
    structure: structure,
    publicGallery: publicGallery,
    accounts: accounts,
    feeStatement: feeStatement,
    books: books,
    curriculum: curriculum,
    transport: transport,
    stock: stock,
    enquiries: enquiries,
    settings: settings,
    examinations: examinations,
    admitCard: admitCard,
    resultCard: resultCard,
    galleryFields: galleryFields,
    scrollerFields: scrollerFields,
    bookFields: bookFields,
    curriculumFields: curriculumFields,
    routeFields: routeFields,
    stockFields: stockFields,
    timetableFields: timetableFields,
    paperFields: paperFields,
    studentFields: studentFields,
    teacherFields: teacherFields,
    clerkFields: clerkFields,
    feeFields: feeFields,
    noticeFields: noticeFields
  };
})(window.NPPS);
