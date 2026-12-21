// File: js/services/AcademicManager.js
// Fungsi: Pusat logika: CRUD, statistik, peringkat
// Butuh: semua file models, ApiStore.js

class AcademicManager {
  constructor(store) { this.store = store; this.students = []; this.teachers = []; this.subjects = []; this.grades = []; this.attendance = []; this.events = []; this.notices = []; this.seq = 100; }
  uid(p) { return p + (++this.seq); }
  // CRUD siswa
  addStudent(nama, nis, kelas, gender) { const s = new Student(this.uid("s"), nama, nis, kelas, gender); this.students.push(s); this.attendance.push(new Attendance(s.id)); this.persist(); return s; }
  removeStudent(id) { this.students = this.students.filter(s => s.id !== id); this.grades = this.grades.filter(g => g.studentId !== id); this.attendance = this.attendance.filter(a => a.studentId !== id); this.persist(); }
  // CRUD guru & mapel
  addTeacher(nama, nip) { this.teachers.push(new Teacher(this.uid("t"), nama, nip)); this.persist(); }
  removeTeacher(id) { this.teachers = this.teachers.filter(t => t.id !== id); this.subjects.forEach(s => { if (s.guruId === id) s.guruId = ""; }); this.persist(); }
  addSubject(nama, guruId, kkm) { this.subjects.push(new Subject(this.uid("m"), nama, guruId, kkm)); this.persist(); }
  removeSubject(id) { this.subjects = this.subjects.filter(s => s.id !== id); this.grades = this.grades.filter(g => g.subjectId !== id); this.persist(); }
  // pencarian
  student(id) { return this.students.find(s => s.id === id); }
  teacher(id) { return this.teachers.find(t => t.id === id); }
  subject(id) { return this.subjects.find(s => s.id === id); }
  classes() { return [...new Set(this.students.map(s => s.kelas))].sort(); }
  // nilai
  grade(sid, mid) { let g = this.grades.find(x => x.studentId === sid && x.subjectId === mid); if (!g) { g = new GradeRecord(sid, mid); this.grades.push(g); } return g; }
  setGrade(sid, mid, field, val) { this.grade(sid, mid)[field] = Math.max(0, Math.min(100, +val || 0)); this.persist(); }
  absen(sid) { let a = this.attendance.find(x => x.studentId === sid); if (!a) { a = new Attendance(sid); this.attendance.push(a); } return a; }
  setAbsen(sid, field, val) { this.absen(sid)[field] = Math.max(0, +val || 0); this.persist(); }
  // pengumuman
  addNotice(judul, tanggal, ikon) { this.notices.push(new Notice(this.uid("n"), judul, tanggal, ikon)); this.persist(); }
  updateNotice(id, judul, tanggal, ikon) { const n = this.notices.find(x => x.id === id); if (n) Object.assign(n, { judul, tanggal, ikon }); this.persist(); }
  removeNotice(id) { this.notices = this.notices.filter(n => n.id !== id); this.persist(); }
  sortedNotices() {
    const t = new Date().toLocaleDateString("sv-SE"), up = this.notices.filter(n => n.tanggal >= t).sort((a, b) => a.tanggal.localeCompare(b.tanggal));
    return [...up, ...this.notices.filter(n => n.tanggal < t).sort((a, b) => b.tanggal.localeCompare(a.tanggal))];
  }
  defaultNotices() { return [["Rapat wali kelas semester ganjil", "2026-11-30", "users"], ["Pekan ujian akhir semester", "2026-12-07", "pen"], ["Pembagian rapor semester ganjil", "2026-12-19", "file"], ["Libur akhir semester", "2026-12-21", "cal"]].map(x => new Notice(this.uid("n"), x[0], x[1], x[2])); }
  // kegiatan
  addEvent(judul, tanggal, deskripsi, foto, oleh) { const e = new EventDoc(this.uid("e"), judul, tanggal, deskripsi, foto, oleh); this.events.push(e); if (!this.persist()) { this.events.pop(); return null; } return e; }
  removeEvent(id) { this.events = this.events.filter(e => e.id !== id); this.persist(); }
  event(id) { return this.events.find(e => e.id === id); }
  sortedEvents() { return [...this.events].sort((a, b) => b.tanggal.localeCompare(a.tanggal)); }
  // statistik
  avgStudent(sid) { const gs = this.subjects.map(m => this.grade(sid, m.id).akhir); return gs.length ? +(gs.reduce((a, b) => a + b, 0) / gs.length).toFixed(1) : 0; }
  avgSubject(mid) { const gs = this.students.map(s => this.grade(s.id, mid).akhir); return gs.length ? +(gs.reduce((a, b) => a + b, 0) / gs.length).toFixed(1) : 0; }
  ranking(kelas = "") { return this.students.filter(s => !kelas || s.kelas === kelas).map(s => ({ s, avg: this.avgStudent(s.id) })).sort((a, b) => b.avg - a.avg); }
  rankOf(sid) { return this.ranking().findIndex(r => r.s.id === sid) + 1; }
  passRate() {
    let tot = 0, ok = 0;
    this.students.forEach(s => this.subjects.forEach(m => { tot++; if (this.grade(s.id, m.id).akhir >= m.kkm) ok++; }));
    return tot ? Math.round(ok / tot * 100) : 0;
  }
  distribution() { const d = { A: 0, B: 0, C: 0, D: 0, E: 0 }; this.students.forEach(s => d[this.predOf(this.avgStudent(s.id))]++); return d; }
  predOf(n) { return n >= 90 ? "A" : n >= 80 ? "B" : n >= 70 ? "C" : n >= 60 ? "D" : "E"; }
  overallAvg() { const a = this.students.map(s => this.avgStudent(s.id)); return a.length ? +(a.reduce((x, y) => x + y, 0) / a.length).toFixed(1) : 0; }
  // simpan & muat
  persist() { return this.store.save({ seq: this.seq, students: this.students, teachers: this.teachers, subjects: this.subjects, grades: this.grades, attendance: this.attendance, events: this.events, notices: this.notices }); }
  hydrate(d) {
    this.seq = d.seq;
    this.students = d.students.map(x => new Student(x.id, x.nama, x.nis, x.kelas, x.gender));
    this.teachers = d.teachers.map(x => new Teacher(x.id, x.nama, x.nip));
    this.subjects = d.subjects.map(x => new Subject(x.id, x.nama, x.guruId, x.kkm));
    this.grades = d.grades.map(x => new GradeRecord(x.studentId, x.subjectId, x.tugas, x.kuis, x.uts, x.uas));
    this.attendance = d.attendance.map(x => new Attendance(x.studentId, x.hadir, x.izin, x.sakit, x.alpha));
    this.events = (d.events || []).map(x => new EventDoc(x.id, x.judul, x.tanggal, x.deskripsi, x.foto, x.oleh));
    this.notices = d.notices ? d.notices.map(x => new Notice(x.id, x.judul, x.tanggal, x.ikon)) : this.defaultNotices();
  }
  seed() {
    this.students = []; this.teachers = []; this.subjects = []; this.grades = []; this.attendance = []; this.events = []; this.notices = []; this.seq = 100;
    this.persist();
  }
  seedContoh() {
    this.students = []; this.teachers = []; this.subjects = []; this.grades = []; this.attendance = []; this.seq = 100;
    ["Budi Santoso|Bu Rina Wulandari|198501012010", "Siti Aminah|Pak Dedi Kurniawan|198703152011", "Hendra Pratama|Bu Maya Sari|199002202014"].forEach(t => { const [, n, p] = t.split("|"); this.addTeacher(n, p); });
    const [t1, t2, t3] = this.teachers.map(t => t.id);
    [["Matematika", t1, 75], ["Bahasa Indonesia", t2, 75], ["IPA", t3, 72], ["Bahasa Inggris", t2, 75], ["Informatika", t1, 78]].forEach(m => this.addSubject(...m));
    const sw = [["Aditya Nugraha", "L", "X-A"], ["Bunga Lestari", "P", "X-A"], ["Cahya Ramadhan", "L", "X-A"], ["Dewi Anggraini", "P", "X-B"], ["Eko Prasetyo", "L", "X-B"], ["Fitri Handayani", "P", "X-B"]];
    sw.forEach((x, i) => this.addStudent(x[0], "2026" + String(i + 1).padStart(3, "0"), x[2], x[1]));
    let n = 0, k = 0;
    this.students.forEach(s => { this.subjects.forEach(m => { const r = () => { n++; k = ((n * 2654435761) >>> 0) % 37; return 56 + k + (s.id.length * 0); }; const g = this.grade(s.id, m.id); g.tugas = r(); g.kuis = r(); g.uts = r(); g.uas = r(); });
      const a = this.absen(s.id); a.hadir = 80 + (k % 9); a.izin = k % 3; a.sakit = k % 4; a.alpha = k % 2; });
    this.events = [new EventDoc(this.uid("e"), "Upacara Hari Guru Nasional", "2026-11-25", "Upacara bendera dan penyerahan penghargaan untuk guru berprestasi.", [], "Administrator"), new EventDoc(this.uid("e"), "Lomba Kebersihan Kelas", "2026-11-12", "Lomba antar kelas X-A dan X-B dengan penilaian oleh wali kelas.", [], "Administrator")];
    this.notices = this.defaultNotices();
    this.persist();
  }
  init() { const d = this.store.load(); if (d && d.students) this.hydrate(d); else this.seed(); }
}
