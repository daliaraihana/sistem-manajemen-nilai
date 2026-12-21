// File: js/ui/App.js
// Fungsi: Tampilan, navigasi, form, tema, dan event
// Butuh: semua file di atas

class App {
  constructor(mgr, auth) { this.m = mgr; this.auth = auth; this.view = "dasbor"; this.sel = { mapel: "", siswa: "", kelas: "" }; this.q = ""; }
  static esc(s) { return String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
  can(a) { return !!this.auth.current && this.auth.current.can(a); }
  get tabs() { const ok = this.auth.current ? this.auth.current.allowed : []; return [["dasbor", "Dasbor", "grid"], ["siswa", "Siswa", "cap"], ["mapel", "Mapel dan guru", "book"], ["nilai", "Input nilai", "pen"], ["absensi", "Absensi", "cal"], ["rapor", "Rapor", "file"], ["peringkat", "Peringkat", "chart"], ["kegiatan", "Dokumentasi", "cam"]].filter(t => ok.includes(t[0])); }
  start() {
    this.initTheme();
    document.addEventListener("click", e => { if (e.target.closest(".thm")) this.setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark"); });
    document.getElementById("gq").addEventListener("input", e => { if (this.can("siswa")) { this.q = e.target.value; this.view = "siswa"; this.render(); } });
    const nav = document.getElementById("nav");
    
    nav.onclick = e => { const b = e.target.closest("[data-v]"); if (b) { this.view = b.dataset.v; this.render(); } };
    document.getElementById("reset").onclick = () => this.ask("Kosongkan semua data? Siswa, guru, mapel, nilai, absensi, pengumuman, dan kegiatan akan terhapus.", () => { this.m.seed(); this.render(); });
    document.getElementById("main").addEventListener("input", e => this.onInput(e));
    document.getElementById("main").addEventListener("click", e => this.onClick(e));
    document.getElementById("main").addEventListener("keydown", e => { if (e.key === "Enter" && e.target.dataset.a === "ev-open") this.detail(e.target.dataset.id); });
    document.getElementById("out").onclick = () => { this.auth.logout(); this.gate(); };
    const lf = document.getElementById("lf");
    this.loginRole = "admin";
    lf.onclick = e => {
      const r = e.target.closest("[data-role]");
      if (r) {
        this.loginRole = r.dataset.role;
        lf.querySelectorAll(".seg button").forEach(b => b.classList.toggle("on", b === r));
        const n = r.textContent.toLowerCase();
        document.getElementById("llu").textContent = "Nama pengguna " + n;
        lf.lu.placeholder = "Masukkan nama pengguna " + n;
      }
      if (e.target.closest("#eye")) lf.lp.type = lf.lp.type === "password" ? "text" : "password";
      if (e.target.closest("#fill")) { lf.lu.value = this.loginRole; lf.lp.value = this.loginRole + "123"; }
      if (e.target.closest("#forgot")) document.getElementById("lerr").textContent = "Hubungi administrator sekolah untuk mengatur ulang kata sandi.";
    };
    lf.onsubmit = async e => {
      e.preventDefault();
      const ok = await this.auth.login(lf.lu.value, lf.lp.value, this.loginRole);
      document.getElementById("lerr").textContent = ok ? "" : "Nama pengguna, kata sandi, atau peran tidak cocok.";
      if (ok) { lf.lp.value = ""; this.view = ""; this.gate(); }
    };
    this.gate();
  }
  gate() {
    const u = this.auth.current, lg = document.getElementById("login");
    document.body.classList.toggle("locked", !u);
    lg.hidden = !!u;
    if (!u) return;
    document.getElementById("wn").textContent = u.nama;
    document.getElementById("wr").textContent = u.peran;
    document.getElementById("av").textContent = u.nama.split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase();
    document.querySelector(".srch").hidden = !u.can("siswa");
    document.getElementById("reset").hidden = !u.can("kelola");
    const tabs = this.tabs;
    document.getElementById("nav").innerHTML = tabs.map(t => `<button data-v="${t[0]}">${App.ico(t[2])}<span>${t[1]}</span></button>`).join("");
    if (!tabs.some(t => t[0] === this.view)) this.view = tabs[0][0];
    if (u.role === "siswa") this.sel.siswa = u.studentId || (this.m.students[0] && this.m.students[0].id) || "";
    this.render();
  }
  render() {
    document.querySelectorAll("#nav button").forEach(b => b.classList.toggle("on", b.dataset.v === this.view));
    const html = this["v_" + this.view]();
    document.getElementById("main").innerHTML = html;
  }
  opts(list, val, label, empty) { return (empty ? `<option value="">${empty}</option>` : "") + list.map(x => `<option value="${x.id ?? x}" ${(x.id ?? x) === val ? "selected" : ""}>${App.esc(label(x))}</option>`).join(""); }
  tag(ok, a, b) { return `<span class="tag ${ok ? "ok" : "bad"}">${ok ? a : b}</span>`; }

  static IC = {
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    cap: '<path d="M22 9l-10-4l-10 4l10 4l10-4v6"/><path d="M6 10.6v5.4a6 3 0 0 0 12 0v-5.4"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.5 3-5.5 6.5-5.5s6.5 2 6.5 5.5M16 4.5a3.5 3.5 0 0 1 0 7M18 14.8c2.2.6 3.5 2.3 3.5 5.2"/>',
    book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5M8 7h7"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    pen: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
    cal: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M8 3v4M16 3v4M4 10h16"/>',
    file: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>',
    moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
    cam: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'
  };
  static ico(n) { return `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${App.IC[n]}</svg>`; }
  can(a) { return !!this.auth.current && this.auth.current.can(a); }
  initTheme() {
    let t = null; try { t = localStorage.getItem("akd-tema"); } catch (e) { /* abaikan */ }
    if (!t) t = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    this.setTheme(t);
  }
  setTheme(t) {
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem("akd-tema", t); } catch (e) { /* abaikan */ }
    document.querySelectorAll(".thm").forEach(b => { b.innerHTML = App.ico(t === "dark" ? "sun" : "moon"); });
  }
  donut(l, p) {
    const t = l + p, r = 60, c = 2 * Math.PI * r, a = t ? l / t * c : 0;
    return `<svg viewBox="0 0 160 160" style="width:180px;height:180px" role="img" aria-label="Siswa berdasarkan gender"><circle cx="80" cy="80" r="${r}" fill="none" stroke-width="22" class="${p ? "d2" : "d0"}"/><circle cx="80" cy="80" r="${r}" fill="none" stroke-width="22" class="d1" stroke-dasharray="${a} ${c}" transform="rotate(-90 80 80)"/><text x="80" y="89" text-anchor="middle" class="dn">${t}</text></svg>`;
  }
  chartAbsen(list) {
    const m = this.m, W = 520, H = 210, L = 34, T = 10, ph = H - 24 - T;
    const data = list.map(s => { const a = m.absen(s.id); return { n: s.nama.split(" ")[0], h: a.hadir, t: a.izin + a.sakit + a.alpha }; });
    const top = Math.ceil(Math.max(10, ...data.map(d => d.h)) / 20) * 20, gw = (W - L) / data.length, bh = v => ph * v / top;
    let g = "";
    for (let i = 0; i <= 4; i++) { const y = T + ph - ph * i / 4; g += `<line x1="${L}" x2="${W}" y1="${y}" y2="${y}" class="gl" stroke-dasharray="3 4"/><text x="${L - 6}" y="${y + 4}" text-anchor="end" class="tx">${Math.round(top * i / 4)}</text>`; }
    data.forEach((d, i) => { const x = L + gw * i + gw / 2; g += `<rect x="${x - 15}" y="${T + ph - bh(d.h)}" width="14" height="${bh(d.h)}" rx="4" class="c1"/><rect x="${x + 1}" y="${T + ph - bh(d.t)}" width="14" height="${Math.max(2, bh(d.t))}" rx="4" class="c2"/><text x="${x}" y="${H - 6}" text-anchor="middle" class="tx">${App.esc(d.n)}</text>`; });
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Grafik kehadiran per siswa" style="width:100%;height:auto">${g}</svg>`;
  }
  calendar() {
    const now = new Date(), d = new Date(now.getFullYear(), now.getMonth() + (this.cal || 0), 1), y = d.getFullYear(), mo = d.getMonth();
    const off = (d.getDay() + 6) % 7, n = new Date(y, mo + 1, 0).getDate();
    const ym = `${y}-${String(mo + 1).padStart(2, "0")}`, ev = this.m.notices.filter(x => x.tanggal.startsWith(ym)).map(x => +x.tanggal.slice(8, 10));
    let c = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"].map(x => `<b>${x}</b>`).join("") + "<span></span>".repeat(off);
    for (let i = 1; i <= n; i++) c += `<span class="${y === now.getFullYear() && mo === now.getMonth() && i === now.getDate() ? "td" : ""} ${ev.includes(i) ? "ev" : ""}">${i}</span>`;
    return `<div class="row" style="justify-content:space-between"><button class="btn alt sm" data-a="cal" data-id="-1" aria-label="Bulan sebelumnya">&lsaquo;</button><b>${d.toLocaleDateString("id-ID", { month: "long", year: "numeric" })}</b><button class="btn alt sm" data-a="cal" data-id="1" aria-label="Bulan berikutnya">&rsaquo;</button></div><div class="cl">${c}</div>`;
  }
  v_dasbor() {
    const m = this.m, L = m.students.filter(s => s.gender === "L").length, P = m.students.length - L;
    const lst = m.students.filter(s => !this.sel.kelas || s.kelas === this.sel.kelas);
    const st = [["cap", m.students.length, "Total siswa"], ["users", m.teachers.length, "Total guru"], ["book", m.subjects.length, "Mata pelajaran"], ["chart", m.overallAvg(), "Rata-rata nilai"]]
      .map(x => `<div class="st"><span class="ic">${App.ico(x[0])}</span><div><small>${x[2]}</small><b>${x[1]}</b></div></div>`).join("");
    const bars = m.subjects.map(s => { const v = m.avgSubject(s.id); return `<div class="bar"><span>${App.esc(s.nama)}</span><div><i style="width:${v}%"></i></div><b>${v}</b></div>`; }).join("") || '<p class="empty">Belum ada mapel.</p>';
    const top = m.ranking().slice(0, 3).map((r, i) => `<div class="nt"><span class="rank r${i + 1}">${i + 1}</span><span style="flex:1">${App.esc(r.s.nama)} <small style="color:var(--muted)">${App.esc(r.s.kelas)}</small></span><b>${r.avg}</b></div>`).join("") || '<p class="empty">Belum ada data.</p>';
    const mg = this.can("unggah");
    const notes = m.sortedNotices().slice(0, 6).map(x => `<div class="nt"><span class="th">${App.ico(x.ikon)}</span><span style="flex:1">${App.esc(x.judul)}</span><span class="dt">${x.tanggalIndo}</span>${mg ? `<button class="btn alt sm" data-a="nt-edit" data-id="${x.id}">Ubah</button><button class="btn del sm" data-a="nt-del" data-id="${x.id}">Hapus</button>` : ""}</div>`).join("") || '<p class="empty">Belum ada pengumuman.</p>';
    return `<div class="dg dg4">${st}</div>
    <div class="dg r12"><div class="card"><div class="ch"><h3>Siswa berdasarkan gender</h3></div><div style="display:grid;place-items:center">${this.donut(L, P)}</div><div class="lgd" style="justify-content:center;margin-top:8px"><span><i style="background:var(--royal)"></i>Laki-laki: ${L}</span><span><i style="background:var(--sky)"></i>Perempuan: ${P}</span></div></div>
    <div class="card"><div class="ch"><h3>Kehadiran</h3><select id="selDash">${this.opts(m.classes(), this.sel.kelas, x => "Kelas " + x, "Semua kelas")}</select></div><div class="lgd"><span><i style="background:var(--royal)"></i>Hadir</span><span><i style="background:var(--sky)"></i>Tidak hadir</span></div>${lst.length ? this.chartAbsen(lst) : '<p class="empty">Belum ada data.</p>'}</div></div>
    <div class="dg r21"><div class="card"><div class="ch"><h3>Papan pengumuman</h3>${mg ? '<button class="btn sm" data-a="nt-add">Tambah</button>' : ""}</div>${notes}</div><div class="card"><div class="ch"><h3>Kalender kegiatan</h3></div>${this.calendar()}</div></div>
    <div class="dg r11"><div class="card"><h3>Rata-rata per mapel</h3>${bars}</div><div class="card"><h3>Tiga siswa teratas</h3>${top}</div></div>`;
  }

  v_siswa() {
    const m = this.m, q = this.q.toLowerCase();
    const rows = m.students.filter(s => (s.nama + s.nis + s.kelas).toLowerCase().includes(q));
    return `<h2>Data siswa</h2><div class="row"><input class="grow" id="q" placeholder="Cari nama, NIS, atau kelas" value="${App.esc(this.q)}">${this.can("kelola") ? '<button class="btn" data-a="add-siswa">Tambah siswa</button>' : ""}</div>
    <div class="card tw">${rows.length ? `<table><tr><th>NIS</th><th>Nama</th><th>Kelas</th><th>Gender</th><th>Rata-rata</th><th></th></tr>${rows.map(s => `<tr><td>${App.esc(s.nis)}</td><td>${App.esc(s.nama)}</td><td><span class="tag">${App.esc(s.kelas)}</span></td><td>${s.gender === "L" ? "Laki-laki" : "Perempuan"}</td><td><b>${m.avgStudent(s.id)}</b></td><td>${this.can("kelola") ? `<button class="btn del sm" data-a="del-siswa" data-id="${s.id}">Hapus</button>` : ""}</td></tr>`).join("")}</table>` : '<p class="empty">Tidak ada siswa. Klik “Tambah siswa” untuk mulai.</p>'}</div>`;
  }

  v_mapel() {
    const m = this.m;
    return `<div class="two"><div><div class="row"><h2 class="grow" style="margin:0">Mata pelajaran</h2><button class="btn" data-a="add-mapel">Tambah mapel</button></div>
    <div class="card tw">${m.subjects.length ? `<table><tr><th>Mapel</th><th>Guru</th><th>KKM</th><th></th></tr>${m.subjects.map(s => `<tr><td>${App.esc(s.nama)}</td><td>${App.esc(m.teacher(s.guruId)?.nama || "-")}</td><td>${s.kkm}</td><td><button class="btn del sm" data-a="del-mapel" data-id="${s.id}">Hapus</button></td></tr>`).join("")}</table>` : '<p class="empty">Belum ada mapel.</p>'}</div></div>
    <div><div class="row"><h2 class="grow" style="margin:0">Guru pengajar</h2><button class="btn" data-a="add-guru">Tambah guru</button></div>
    <div class="card tw">${m.teachers.length ? `<table><tr><th>Nama</th><th>NIP</th><th></th></tr>${m.teachers.map(t => `<tr><td>${App.esc(t.nama)}</td><td>${App.esc(t.nip)}</td><td><button class="btn del sm" data-a="del-guru" data-id="${t.id}">Hapus</button></td></tr>`).join("")}</table>` : '<p class="empty">Belum ada guru.</p>'}</div></div></div>
    <p class="sub" style="color:var(--muted)">Bobot nilai akhir: tugas 20%, kuis 20%, UTS 25%, UAS 35%.</p>`;
  }

  v_nilai() {
    const m = this.m; if (!this.sel.mapel && m.subjects[0]) this.sel.mapel = m.subjects[0].id;
    const sub = m.subject(this.sel.mapel);
    const body = sub ? m.students.map(s => { const g = m.grade(s.id, sub.id);
      return `<tr data-s="${s.id}"><td>${App.esc(s.nama)}</td>${["tugas", "kuis", "uts", "uas"].map(f => `<td><input type="number" min="0" max="100" data-f="${f}" data-s="${s.id}" value="${g[f]}" aria-label="${f} ${App.esc(s.nama)}"></td>`).join("")}<td class="fin"><b>${g.akhir}</b></td><td class="prd"><span class="tag">${g.predikat}</span> ${this.tag(g.akhir >= sub.kkm, "Tuntas", "Remedial")}</td></tr>`; }).join("") : "";
    return `<h2>Input nilai</h2><div class="row"><select id="selMapel" class="grow">${this.opts(m.subjects, this.sel.mapel, s => s.nama)}</select>${sub ? `<span class="tag">KKM ${sub.kkm}</span>` : ""}</div>
    <div class="card tw">${sub && m.students.length ? `<table><tr><th>Siswa</th><th>Tugas</th><th>Kuis</th><th>UTS</th><th>UAS</th><th>Akhir</th><th>Status</th></tr>${body}</table>` : '<p class="empty">Tambahkan mapel dan siswa lebih dulu.</p>'}</div>
    <p style="color:var(--muted);font-size:13px">Nilai tersimpan otomatis saat diubah.</p>`;
  }

  v_absensi() {
    const m = this.m;
    return `<h2>Absensi siswa</h2><div class="card tw">${m.students.length ? `<table><tr><th>Siswa</th><th>Hadir</th><th>Izin</th><th>Sakit</th><th>Alpha</th><th>Kehadiran</th></tr>${m.students.map(s => { const a = m.absen(s.id);
      return `<tr><td>${App.esc(s.nama)}</td>${["hadir", "izin", "sakit", "alpha"].map(f => `<td><input type="number" min="0" data-ab="${f}" data-s="${s.id}" value="${a[f]}" aria-label="${f} ${App.esc(s.nama)}"></td>`).join("")}<td class="pa" data-s="${s.id}">${this.tag(a.persen >= 90, a.persen + "%", a.persen + "%")}</td></tr>`; }).join("")}</table>` : '<p class="empty">Belum ada siswa.</p>'}</div>`;
  }

  v_rapor() {
    const m = this.m; if (!this.sel.siswa && m.students[0]) this.sel.siswa = m.students[0].id;
    const s = m.student(this.sel.siswa);
    let body = '<p class="empty">Pilih siswa untuk melihat rapor.</p>';
    if (s) { const a = m.absen(s.id), avg = m.avgStudent(s.id);
      body = `<div class="rapor-head"><div><h2 style="margin:0">Rapor: ${App.esc(s.nama)}</h2><span style="color:var(--muted)">NIS ${App.esc(s.nis)} · Kelas ${App.esc(s.kelas)}</span></div><div><span class="tag">Rata-rata ${avg}</span> <span class="tag">Peringkat ${m.rankOf(s.id)} dari ${m.students.length}</span> <span class="tag">Hadir ${a.persen}%</span></div></div>
      <div class="tw"><table><tr><th>Mapel</th><th>Guru</th><th>Tugas</th><th>Kuis</th><th>UTS</th><th>UAS</th><th>Akhir</th><th>Predikat</th><th>Status</th></tr>${m.subjects.map(x => { const g = m.grade(s.id, x.id);
        return `<tr><td>${App.esc(x.nama)}</td><td>${App.esc(m.teacher(x.guruId)?.nama || "-")}</td><td>${g.tugas}</td><td>${g.kuis}</td><td>${g.uts}</td><td>${g.uas}</td><td><b>${g.akhir}</b></td><td><span class="tag">${g.predikat}</span></td><td>${this.tag(g.akhir >= x.kkm, "Tuntas", "Remedial")}</td></tr>`; }).join("")}</table></div>
      <p>Absensi: hadir ${a.hadir}, izin ${a.izin}, sakit ${a.sakit}, alpha ${a.alpha}.</p>`; }
    return `<div class="row">${this.auth.current.role === "siswa" ? '<span class="grow"></span>' : `<select id="selSiswa" class="grow">${this.opts(m.students, this.sel.siswa, x => x.nama + " (" + x.kelas + ")")}</select>`}<button class="btn" data-a="rapor-dl">Cetak rapor</button></div><div class="card">${body}</div>`;
  }

  v_peringkat() {
    const m = this.m, r = m.ranking(this.sel.kelas);
    return `<h2>Peringkat siswa</h2><div class="row"><select id="selKelas">${this.opts(m.classes(), this.sel.kelas, x => "Kelas " + x, "Semua kelas")}</select></div>
    <div class="card tw">${r.length ? `<table><tr><th>Peringkat</th><th>Nama</th><th>Kelas</th><th>Rata-rata</th><th>Predikat</th></tr>${r.map((x, i) => `<tr><td><span class="rank ${i < 3 ? "r" + (i + 1) : ""}">${i + 1}</span></td><td>${App.esc(x.s.nama)}</td><td>${App.esc(x.s.kelas)}</td><td><b>${x.avg}</b></td><td><span class="tag">${m.predOf(x.avg)}</span></td></tr>`).join("")}</table>` : '<p class="empty">Belum ada data.</p>'}</div>`;
  }

  /* ---------- Event ---------- */
  onInput(e) {
    const t = e.target, m = this.m;
    if (t.id === "q") { this.q = t.value; const pos = t.selectionStart; this.render(); const n = document.getElementById("q"); n.focus(); n.setSelectionRange(pos, pos); return; }
    if (t.id === "selMapel") { this.sel.mapel = t.value; this.render(); return; }
    if (t.id === "selSiswa") { this.sel.siswa = t.value; this.render(); return; }
    if ((t.id === "selKelas" || t.id === "selDash")) { this.sel.kelas = t.value; this.render(); return; }
    if (t.dataset.f) {
      m.setGrade(t.dataset.s, this.sel.mapel, t.dataset.f, t.value);
      const g = m.grade(t.dataset.s, this.sel.mapel), tr = t.closest("tr"), sub = m.subject(this.sel.mapel);
      tr.querySelector(".fin").innerHTML = `<b>${g.akhir}</b>`;
      tr.querySelector(".prd").innerHTML = `<span class="tag">${g.predikat}</span> ${this.tag(g.akhir >= sub.kkm, "Tuntas", "Remedial")}`;
    }
    if (t.dataset.ab) {
      m.setAbsen(t.dataset.s, t.dataset.ab, t.value);
      const a = m.absen(t.dataset.s), c = t.closest("tr").querySelector(".pa");
      c.innerHTML = this.tag(a.persen >= 90, a.persen + "%", a.persen + "%");
    }
  }
  onClick(e) {
    const b = e.target.closest("[data-a]"); if (!b) return; const a = b.dataset.a, m = this.m, id = b.dataset.id;
    const done = () => this.render();
    if (a === "cal") { this.cal = (this.cal || 0) + Number(id); done(); return; }
    if (a === "rapor-dl") { window.print(); return; }
    if (a === "ev-open") { this.detail(id); return; }
    if (a === "ev-add") { this.addEventForm(); return; }
    if (a === "contoh") { this.ask("Isi data contoh? Data yang ada sekarang akan diganti.", () => { m.seedContoh(); done(); }); return; }
    if (a === "nt-add") { this.noticeForm(); return; }
    if (a === "nt-edit") { this.noticeForm(m.notices.find(x => x.id === id)); return; }
    if (a === "nt-del") { this.ask("Hapus pengumuman ini?", () => { m.removeNotice(id); done(); }); return; }
    if (a === "add-siswa") this.form("Tambah siswa", [["nama", "Nama lengkap"], ["nis", "NIS"], ["kelas", "Kelas (contoh: X-A)"], ["gender", "Jenis kelamin", "select", [["L", "Laki-laki"], ["P", "Perempuan"]]]], v => { m.addStudent(v.nama, v.nis, v.kelas, v.gender); done(); });
    if (a === "add-guru") this.form("Tambah guru", [["nama", "Nama guru"], ["nip", "NIP"]], v => { m.addTeacher(v.nama, v.nip); done(); });
    if (a === "add-mapel") this.form("Tambah mapel", [["nama", "Nama mapel"], ["guru", "Guru pengajar", "select", [["", "Belum ditentukan"], ...m.teachers.map(t => [t.id, t.nama])]], ["kkm", "KKM", "number", null, 75]], v => { m.addSubject(v.nama, v.guru, v.kkm); done(); });
    if (a === "del-siswa") this.ask("Hapus siswa beserta nilainya?", () => { m.removeStudent(id); done(); });
    if (a === "del-guru") this.ask("Hapus guru ini?", () => { m.removeTeacher(id); done(); });
    if (a === "del-mapel") this.ask("Hapus mapel beserta nilainya?", () => { m.removeSubject(id); done(); });
  }
  noticeForm(n) {
    const today = new Date().toLocaleDateString("sv-SE");
    this.form(n ? "Ubah pengumuman" : "Tambah pengumuman", [["judul", "Judul pengumuman", "text", null, n ? n.judul : ""], ["tanggal", "Tanggal", "date", null, n ? n.tanggal : today], ["ikon", "Jenis", "select", [["users", "Rapat"], ["pen", "Ujian"], ["file", "Dokumen"], ["cal", "Acara atau libur"]], n ? n.ikon : "cal"]], v => {
      if (n) this.m.updateNotice(n.id, v.judul, v.tanggal, v.ikon); else this.m.addNotice(v.judul, v.tanggal, v.ikon);
      this.render();
    });
  }
  static async compress(file, max = 1000) {
    const url = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(file); });
    const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url; });
    const k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement("canvas");
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.72);
  }
  v_kegiatan() {
    const list = this.m.sortedEvents();
    const cards = list.map(e => `<div class="ev-c" role="button" tabindex="0" data-a="ev-open" data-id="${e.id}" aria-label="Buka kegiatan ${App.esc(e.judul)}"><div class="ev-img">${e.cover ? `<img src="${e.cover}" alt="${App.esc(e.judul)}">` : App.ico("cam")}</div><div class="ev-b"><span class="dt">${e.tanggalIndo}</span><h3>${App.esc(e.judul)}</h3><p>${App.esc(e.deskripsi.slice(0, 90))}</p><small>${e.foto.length} foto &middot; ${App.esc(e.oleh || "-")}</small></div></div>`).join("");
    return `<div class="row"><h2 class="grow" style="margin:0">Dokumentasi kegiatan</h2>${this.can("unggah") ? '<button class="btn" data-a="ev-add">Unggah kegiatan</button>' : ""}</div>
    ${list.length ? `<div class="ev-g">${cards}</div>` : '<div class="card"><p class="empty">Belum ada kegiatan. Admin atau guru bisa mengunggahnya.</p></div>'}`;
  }
  addEventForm() {
    const today = new Date().toISOString().slice(0, 10);
    this.form("Unggah kegiatan", [["judul", "Nama kegiatan"], ["tanggal", "Tanggal", "date", null, today], ["deskripsi", "Keterangan", "textarea"], ["foto", "Foto kegiatan (maksimal 6)", "file"]], async (v, f) => {
      const files = [...f.elements.foto.files].filter(x => x.type.startsWith("image/")).slice(0, 6), foto = [];
      for (const x of files) { try { foto.push(await App.compress(x)); } catch (e) { /* lewati foto rusak */ } }
      const ev = this.m.addEvent(v.judul, v.tanggal, v.deskripsi || "", foto, this.auth.current.nama);
      if (!ev) this.info("Gagal menyimpan kegiatan. Kurangi jumlah foto atau hapus kegiatan lama.");
      this.render();
    });
  }
  detail(id) {
    const e = this.m.event(id); if (!e) return;
    this.modal(`<h2>${App.esc(e.judul)}</h2><p style="color:var(--muted);margin:0 0 10px">${e.tanggalIndo} &middot; diunggah ${App.esc(e.oleh || "-")}</p><p>${App.esc(e.deskripsi)}</p>
      <div class="ev-ph">${e.foto.map((u, i) => `<img src="${u}" alt="Foto ${i + 1} ${App.esc(e.judul)}">`).join("") || '<p class="empty">Belum ada foto.</p>'}</div>
      <div class="row" style="margin-top:14px;justify-content:flex-end">${this.can("kelola") ? '<button type="button" class="btn del" id="evdel">Hapus</button>' : ""}<button class="btn alt" value="cancel">Tutup</button></div>`, null, true);
    const d = document.getElementById("evdel");
    if (d) d.onclick = () => this.ask("Hapus kegiatan beserta fotonya?", () => { this.m.removeEvent(id); this.render(); });
  }
  modal(html, onSubmit, wide) {
    const f = document.getElementById("frm"), d = document.getElementById("dlg");
    f.innerHTML = html; f.onsubmit = onSubmit || null; d.classList.toggle("wide", !!wide);
    if (!d.open) d.showModal();
  }
  ask(text, onYes) {
    this.modal(`<h2>Konfirmasi</h2><p>${App.esc(text)}</p><div class="row" style="justify-content:flex-end;margin-top:14px"><button class="btn alt" value="cancel">Batal</button><button class="btn" value="ok">Ya, lanjutkan</button></div>`, ev => { if (ev.submitter && ev.submitter.value === "ok") onYes(); });
  }
  info(text) { this.modal(`<h2>Pemberitahuan</h2><p>${App.esc(text)}</p><div class="row" style="justify-content:flex-end"><button class="btn" value="cancel">Mengerti</button></div>`); }
  form(title, fields, onSave) {
    const f = document.getElementById("frm");
    const inp = ([k, l, type, opts, def]) => `<label for="f_${k}">${l}</label>` + (type === "select" ? `<select id="f_${k}" name="${k}">${opts.map(o => `<option value="${o[0]}" ${o[0] === def ? "selected" : ""}>${App.esc(o[1])}</option>`).join("")}</select>` : type === "textarea" ? `<textarea id="f_${k}" name="${k}" rows="3"></textarea>` : type === "file" ? `<input id="f_${k}" name="${k}" type="file" accept="image/*" multiple>` : `<input id="f_${k}" name="${k}" type="${type || "text"}" value="${App.esc(def ?? "")}" required>`);
    this.modal(`<h2>${title}</h2>` + fields.map(inp).join("") + `<div class="row" style="margin-top:16px;justify-content:flex-end"><button class="btn alt" value="cancel" formnovalidate>Batal</button><button class="btn" value="ok">Simpan</button></div>`, ev => { if (ev.submitter && ev.submitter.value === "ok") onSave(Object.fromEntries(new FormData(f)), f); });
  }
}
