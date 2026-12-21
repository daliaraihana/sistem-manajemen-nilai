// File: js/services/LocalStore.js
// Fungsi: Penyimpanan data di browser (localStorage)
// Butuh: -

class LocalStore {
  constructor(key) { this.key = key; }
  load() { try { const r = localStorage.getItem(this.key); return r ? JSON.parse(r) : null; } catch (e) { return null; } }
  save(d) { try { localStorage.setItem(this.key, JSON.stringify(d)); return true; } catch (e) { return false; } }
  clear() { try { localStorage.removeItem(this.key); } catch (e) { /* abaikan */ } }
}
