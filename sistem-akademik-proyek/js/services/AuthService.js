// File: js/services/AuthService.js
// Fungsi: Proses login, logout, dan sesi
// Butuh: Account.js

class AuthService {
  static KEY = "akd-sesi";
  constructor(mgr) { this.mgr = mgr; this.accounts = []; this.current = null; }
  static async hash(s) {
    try { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("akd:" + s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join(""); }
    catch (e) { let h = 0; for (const c of "akd:" + s) h = (h * 31 + c.charCodeAt(0)) | 0; return "f" + h; }
  }
  async init() {
    const H = AuthService.hash, sid = this.mgr.students[0]?.id || "";
    this.accounts = [new Account("admin", await H("admin123"), "admin", "Administrator"), new Account("guru", await H("guru123"), "guru", "Guru Pengajar"), new Account("siswa", await H("siswa123"), "siswa", this.mgr.students[0]?.nama || "Siswa", sid)];
    try { const u = sessionStorage.getItem(AuthService.KEY); this.current = this.accounts.find(a => a.username === u) || null; } catch (e) { /* abaikan */ }
  }
  async login(user, pass, role) {
    const h = await AuthService.hash(pass), a = this.accounts.find(x => x.username === user.trim().toLowerCase() && x.hash === h && (!role || x.role === role));
    if (!a) return false;
    this.current = a;
    try { sessionStorage.setItem(AuthService.KEY, a.username); } catch (e) { /* abaikan */ }
    return true;
  }
  logout() { this.current = null; try { sessionStorage.removeItem(AuthService.KEY); } catch (e) { /* abaikan */ } }
}
