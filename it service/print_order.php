<?php
declare(strict_types=1);

header('Content-Type: text/plain; charset=utf-8');

$dataDir = __DIR__ . DIRECTORY_SEPARATOR . 'data';
$uploadsDir = __DIR__ . DIRECTORY_SEPARATOR . 'uploads';
$ordersFile = $dataDir . DIRECTORY_SEPARATOR . 'print_orders.ndjson';

if (!is_dir($dataDir)) { @mkdir($dataDir, 0775, true); }
if (!is_dir($uploadsDir)) { @mkdir($uploadsDir, 0775, true); }

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
  http_response_code(405);
  echo "Method Not Allowed";
  exit;
}

$paper = trim((string)($_POST['paper'] ?? ''));
$qty = (int)($_POST['qty'] ?? 0);
$readyDate = trim((string)($_POST['ready_date'] ?? ''));
$printKind = trim((string)($_POST['print_kind'] ?? ''));
$colorMode = trim((string)($_POST['color_mode'] ?? ''));
$estPrice = (int)($_POST['est_price'] ?? 0);
$name = trim((string)($_POST['name'] ?? ''));
$phone = trim((string)($_POST['phone'] ?? ''));
$email = trim((string)($_POST['email'] ?? ''));
$notes = trim((string)($_POST['notes'] ?? ''));

if ($paper === '' || $qty <= 0 || $readyDate === '' || $name === '' || $phone === '') {
  http_response_code(400);
  echo "Bad Request: missing fields";
  exit;
}

$savedFileName = null;
if (isset($_FILES['file']) && is_array($_FILES['file']) && ($_FILES['file']['error'] ?? UPLOAD_ERR_NO_FILE) === UPLOAD_ERR_OK) {
  $tmpName = (string)$_FILES['file']['tmp_name'];
  $original = (string)($_FILES['file']['name'] ?? 'upload');
  $ext = strtolower(pathinfo($original, PATHINFO_EXTENSION));
  $allowed = ['pdf','doc','docx','jpg','jpeg','png','ppt','pptx','xls','xlsx'];
  if (!in_array($ext, $allowed, true)) {
    http_response_code(400);
    echo "Bad Request: file type not allowed";
    exit;
  }
  $safeBase = preg_replace('/[^a-zA-Z0-9_\-]+/', '_', pathinfo($original, PATHINFO_FILENAME));
  $savedFileName = date('Ymd_His') . '_' . $safeBase . '_' . bin2hex(random_bytes(4)) . '.' . $ext;
  $dest = $uploadsDir . DIRECTORY_SEPARATOR . $savedFileName;
  if (!move_uploaded_file($tmpName, $dest)) {
    http_response_code(500);
    echo "Server Error: failed to save file";
    exit;
  }
} else {
  http_response_code(400);
  echo "Bad Request: file is required";
  exit;
}

$order = [
  'id' => substr(bin2hex(random_bytes(3)), 0, 5),
  'created_at' => date('c'),
  'name' => $name,
  'phone' => $phone,
  'email' => $email !== '' ? $email : null,
  'notes' => $notes !== '' ? $notes : null,
  'print_kind' => $printKind !== '' ? $printKind : null,
  'color_mode' => $colorMode !== '' ? $colorMode : null,
  'paper' => $paper,
  'qty' => $qty,
  'est_price' => $estPrice,
  'ready_date' => $readyDate,
  'file' => $savedFileName,
  'type' => 'print',
  'ip' => $_SERVER['REMOTE_ADDR'] ?? null,
  'ua' => $_SERVER['HTTP_USER_AGENT'] ?? null,
];

$line = json_encode($order, JSON_UNESCAPED_UNICODE) . "\n";
$fp = fopen($ordersFile, 'ab');
if ($fp === false) {
  http_response_code(500);
  echo "Server Error: cannot open orders file";
  exit;
}
flock($fp, LOCK_EX);
fwrite($fp, $line);
flock($fp, LOCK_UN);
fclose($fp);

echo "OK: print order saved\n";
echo "Order ID: " . $order['id'] . "\n";

