// File: js/main.js
// Fungsi: titik awal aplikasi, merakit semua kelas
// Butuh: semua file lain (dimuat paling akhir)

const manager = new AcademicManager(new ApiStore("api.php"));
manager.init();
(async () => { const auth = new AuthService(manager); await auth.init(); new App(manager, auth).start(); })();
