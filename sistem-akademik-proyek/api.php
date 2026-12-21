<?php
// Fungsi: jembatan antara aplikasi (JavaScript) dan database MySQL
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

$TABEL = [
  'teachers'   => ['id', 'nama', 'nip'],
  'students'   => ['id', 'nama', 'nis', 'kelas', 'gender'],
  'subjects'   => ['id', 'nama', 'guruId', 'kkm'],
  'grades'     => ['studentId', 'subjectId', 'tugas', 'kuis', 'uts', 'uas'],
  'attendance' => ['studentId', 'hadir', 'izin', 'sakit', 'alpha'],
  'events'     => ['id', 'judul', 'tanggal', 'deskripsi', 'oleh'],
  'notices'    => ['id', 'judul', 'tanggal', 'ikon'],
];

try {
  // Pengaturan bawaan XAMPP: user root tanpa password
  $db = new PDO('mysql:host=localhost;dbname=sistem_akademik;charset=utf8mb4', 'root', '', [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
  ]);

  if ($_SERVER['REQUEST_METHOD'] === 'GET') {          // MEMBACA data
    $seq = $db->query('SELECT seq FROM meta WHERE id = 1')->fetchColumn();
    if ($seq === false) { echo 'null'; exit; }         // database masih kosong
    $data = ['seq' => (int)$seq];
    foreach ($TABEL as $t => $kolom) $data[$t] = $db->query("SELECT * FROM $t")->fetchAll();
    foreach ($data['subjects'] as &$s) $s['guruId'] = $s['guruId'] ?? '';
    unset($s);
    $foto = $db->prepare('SELECT data FROM event_photos WHERE eventId = ? ORDER BY urutan');
    foreach ($data['events'] as &$e) { $foto->execute([$e['id']]); $e['foto'] = $foto->fetchAll(PDO::FETCH_COLUMN); }
    unset($e);
    // urutkan sesuai nomor id, supaya urutan sama seperti saat dimasukkan
    foreach (['students', 'teachers', 'subjects', 'events', 'notices'] as $t)
      usort($data[$t], fn($a, $b) => strnatcmp(substr($a['id'], 1), substr($b['id'], 1)));
    echo json_encode($data);
    exit;
  }

  // MENYIMPAN data
  if (stripos($_SERVER['CONTENT_TYPE'] ?? '', 'application/json') !== 0) { http_response_code(415); exit; }
  $d = json_decode(file_get_contents('php://input'), true);
  if (!isset($d['seq'], $d['students'], $d['teachers'], $d['subjects'])) throw new Exception('Data tidak lengkap');

  $db->beginTransaction();                              // semua berhasil, atau semua batal
  foreach (array_reverse(array_keys($TABEL)) as $t) $db->exec("DELETE FROM $t");
  foreach ($TABEL as $t => $kolom) {
    $q = $db->prepare("INSERT INTO $t (" . implode(',', $kolom) . ') VALUES (' . implode(',', array_fill(0, count($kolom), '?')) . ')');
    foreach ($d[$t] ?? [] as $baris)
      $q->execute(array_map(fn($k) => ($k === 'guruId' && ($baris[$k] ?? '') === '') ? null : ($baris[$k] ?? ''), $kolom));
  }
  $foto = $db->prepare('INSERT INTO event_photos (eventId, urutan, data) VALUES (?, ?, ?)');
  foreach ($d['events'] ?? [] as $e)
    foreach ($e['foto'] ?? [] as $i => $isi) $foto->execute([$e['id'], $i, $isi]);
  $db->prepare('REPLACE INTO meta (id, seq) VALUES (1, ?)')->execute([$d['seq']]);
  $db->commit();
  echo '{"ok":true}';
} catch (Throwable $err) {
  if (isset($db) && $db->inTransaction()) $db->rollBack();
  http_response_code(500);
  echo json_encode(['error' => $err->getMessage()]);
}
