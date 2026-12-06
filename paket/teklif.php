<?php
/* Aspak Bodrum teklif formu: talebi info@aspakbodrum.com adresine e-posta olarak iletir.
   Talep sunucuda saklanmaz. Kötüye kullanıma karşı aynı bağlantıdan saatte en çok 5 gönderim kabul edilir. */

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');
date_default_timezone_set('Europe/Istanbul');

function cevap($ok, $kod = 200) {
  http_response_code($kod);
  echo json_encode(['ok' => $ok]);
  exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
  header('Allow: POST');
  cevap(false, 405);
}

function al($ad, $uzunluk = 200) {
  $v = isset($_POST[$ad]) ? trim((string) $_POST[$ad]) : '';
  $v = preg_replace('/[\x00-\x1F\x7F]+/u', ' ', $v);
  return mb_substr(trim($v), 0, $uzunluk, 'UTF-8');
}

/* Bot tuzağı: insanlar bu gizli alanı görmez ve doldurmaz */
if (al('web') !== '') cevap(true);

$tesis   = al('tesis-adi', 150);
$tipK    = al('tesis-tipi', 20);
$oda     = al('oda-sayisi', 10);
$donemK  = al('calisma-donemi', 20);
$konum   = al('konum', 120);
$yetkili = al('yetkili', 120);
$gorev   = al('gorev', 120);
$telefon = al('telefon', 30);
$eposta  = al('eposta', 150);
$miktar  = al('miktar', 120);
$kvkk    = al('kvkk', 10);

$donemler = ['yil-boyu' => 'Yıl boyu açık', 'sezonluk' => 'Sezonluk'];
$donem = isset($donemler[$donemK]) ? $donemler[$donemK] : '';
$tipler = ['otel' => 'Otel / Resort', 'butik' => 'Butik otel', 'apart' => 'Apart', 'restoran' => 'Restoran', 'diger' => 'Diğer'];
$tip = isset($tipler[$tipK]) ? $tipler[$tipK] : '';

if ($tesis === '' || $tip === '' || $oda === '' || $donem === '' || $yetkili === '' || $kvkk === '' ||
    !preg_match('/^[0-9+() .\-]{10,20}$/', $telefon)) {
  cevap(false, 400);
}
if ($eposta !== '' && !filter_var($eposta, FILTER_VALIDATE_EMAIL)) $eposta = '';

/* Aynı bağlantıdan saatte en çok 5 gönderim (adres yalnızca özetlenmiş olarak, bir saatliğine tutulur) */
$iz = sys_get_temp_dir() . '/aspak-teklif-' . substr(hash('sha256', 'aspak-teklif|' . ($_SERVER['REMOTE_ADDR'] ?? '')), 0, 24);
$simdi = time();
$zamanlar = [];
if (is_file($iz)) {
  foreach (explode(',', (string) @file_get_contents($iz)) as $t) {
    if ((int) $t > $simdi - 3600) $zamanlar[] = (int) $t;
  }
}
if (count($zamanlar) >= 5) cevap(false, 429);
$zamanlar[] = $simdi;
@file_put_contents($iz, implode(',', $zamanlar), LOCK_EX);

$satirlar = [
  'Otel / tesis adı'      => $tesis,
  'Tesis tipi'            => $tip,
  'Oda sayısı'            => $oda,
  'Çalışma dönemi'        => $donem,
  'Konum'                 => $konum,
  'Yetkili kişi'          => $yetkili,
  'Görevi'                => $gorev,
  'Telefon'               => $telefon,
  'E-posta'               => $eposta,
  'Günlük tahmini miktar' => $miktar,
];
$govde = "aspakbodrum.com teklif formundan yeni talep geldi.\n\n";
foreach ($satirlar as $etiket => $deger) {
  if ($deger !== '') $govde .= $etiket . ': ' . $deger . "\n";
}
$govde .= "\nKVKK onayı: verildi\nGönderim: " . date('d.m.Y H:i') . " (İstanbul saati)\n";

$hedef = 'info@aspakbodrum.com';
$konu = '=?UTF-8?B?' . base64_encode('Teklif talebi: ' . $tesis) . '?=';
$basliklar  = 'From: =?UTF-8?B?' . base64_encode('Aspak Bodrum Web Sitesi') . "?= <info@aspakbodrum.com>\r\n";
if ($eposta !== '') $basliklar .= 'Reply-To: ' . $eposta . "\r\n";
$basliklar .= "MIME-Version: 1.0\r\n";
$basliklar .= "Content-Type: text/plain; charset=UTF-8\r\n";
$basliklar .= "Content-Transfer-Encoding: base64\r\n";

$ok = @mail($hedef, $konu, chunk_split(base64_encode($govde)), $basliklar, '-finfo@aspakbodrum.com');
cevap((bool) $ok, $ok ? 200 : 500);
