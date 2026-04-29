<?php
declare(strict_types=1);

header('Content-Type: text/plain; charset=utf-8');

$dataDir = __DIR__ . DIRECTORY_SEPARATOR . 'data';
$uploadsDir = __DIR__ . DIRECTORY_SEPARATOR . 'uploads';
if (!is_dir($dataDir)) { @mkdir($dataDir, 0775, true); }
if (!is_dir($uploadsDir)) { @mkdir($uploadsDir, 0775, true); }

$action = trim((string)($_POST['action'] ?? ''));

// ─── DELETE ───
if ($action === 'delete') {
  $id = trim((string)($_POST['id'] ?? ''));
  $type = trim((string)($_POST['type'] ?? ''));
  $fileMap = ['repair'=>'repair_orders.ndjson','print'=>'print_orders.ndjson','text'=>'text_orders.ndjson'];
  if ($id === '' || !isset($fileMap[$type])) {
    http_response_code(400);
    echo "Bad Request";
    exit;
  }
  $path = $dataDir . DIRECTORY_SEPARATOR . $fileMap[$type];
  if (!is_file($path)) {
    echo "OK: file empty";
    exit;
  }
  $lines = file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
  $filtered = [];
  foreach ($lines as $line) {
    $decoded = json_decode($line, true);
    if (is_array($decoded) && (($decoded['id'] ?? '') !== $id)) {
      $filtered[] = $line;
    }
  }
  file_put_contents($path, implode("\n", $filtered) . (count($filtered) ? "\n" : ""), LOCK_EX);
  echo "OK: deleted";
  exit;
}

// ─── CREATE ORDER ───
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
  http_response_code(405);
  echo "Method Not Allowed";
  exit;
}

$orderType = trim((string)($_POST['order_type'] ?? ''));
$fileMap = ['repair'=>'repair_orders.ndjson','print'=>'print_orders.ndjson','text'=>'text_orders.ndjson'];

if (!isset($fileMap[$orderType])) {
  http_response_code(400);
  echo "Bad Request: unknown order_type";
  exit;
}

$ordersFile = $dataDir . DIRECTORY_SEPARATOR . $fileMap[$orderType];

$name = trim((string)($_POST['name'] ?? ''));
$phone = trim((string)($_POST['phone'] ?? ''));
$email = trim((string)($_POST['email'] ?? ''));
$notes = trim((string)($_POST['notes'] ?? ''));

if ($name === '' || $phone === '') {
  http_response_code(400);
  echo "Bad Request: missing name or phone";
  exit;
}

$order = [
  'id' => ($orderType === 'repair' ? substr(bin2hex(random_bytes(3)), 0, 5) : bin2hex(random_bytes(8))),
  'created_at' => date('c'),
  'name' => $name,
  'phone' => $phone,
  'email' => $email !== '' ? $email : null,
  'notes' => $notes !== '' ? $notes : null,
  'type' => $orderType,
  'ip' => $_SERVER['REMOTE_ADDR'] ?? null,
  'ua' => $_SERVER['HTTP_USER_AGENT'] ?? null,
];

// Type-specific fields
if ($orderType === 'repair') {
  $device = trim((string)($_POST['device'] ?? ''));
  $problem = trim((string)($_POST['problem'] ?? ''));
  $date = trim((string)($_POST['date'] ?? ''));
  if ($device === '' || $problem === '' || $date === '') {
    http_response_code(400);
    echo "Bad Request: missing fields";
    exit;
  }
  $order['device'] = $device;
  $order['problem'] = $problem;
  $order['date'] = $date;
}

if ($orderType === 'print') {
  $paper = trim((string)($_POST['paper'] ?? ''));
  $qty = (int)($_POST['qty'] ?? 0);
  $readyDate = trim((string)($_POST['ready_date'] ?? ''));
  $printKind = trim((string)($_POST['print_kind'] ?? ''));
  $colorMode = trim((string)($_POST['color_mode'] ?? ''));
  $estPrice = (int)($_POST['est_price'] ?? 0);
  if ($paper === '' || $qty <= 0 || $readyDate === '') {
    http_response_code(400);
    echo "Bad Request: missing fields";
    exit;
  }
  $order['paper'] = $paper;
  $order['qty'] = $qty;
  $order['ready_date'] = $readyDate;
  $order['print_kind'] = $printKind !== '' ? $printKind : null;
  $order['color_mode'] = $colorMode !== '' ? $colorMode : null;
  $order['est_price'] = $estPrice;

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
  $order['file'] = $savedFileName;
}

if ($orderType === 'text') {
  $sourceType = trim((string)($_POST['source_type'] ?? 'upload'));
  $pages = (int)($_POST['pages'] ?? 0);
  $readyDate = trim((string)($_POST['ready_date'] ?? ''));
  $textContent = trim((string)($_POST['text_content'] ?? ''));
  if ($readyDate === '' || $pages <= 0) {
    http_response_code(400);
    echo "Bad Request: missing fields";
    exit;
  }
  $order['source_type'] = $sourceType;
  $order['pages'] = $pages;
  $order['ready_date'] = $readyDate;
  $order['est_price'] = $pages * 10;
  $order['text_content'] = $textContent !== '' ? $textContent : null;

  $savedFileName = null;
  if ($sourceType === 'upload' && isset($_FILES['file']) && is_array($_FILES['file']) && ($_FILES['file']['error'] ?? UPLOAD_ERR_NO_FILE) === UPLOAD_ERR_OK) {
    $tmpName = (string)$_FILES['file']['tmp_name'];
    $original = (string)($_FILES['file']['name'] ?? 'upload');
    $ext = strtolower(pathinfo($original, PATHINFO_EXTENSION));
    $allowed = ['pdf','doc','docx','jpg','jpeg','png'];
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
  }
  $order['file'] = $savedFileName;
}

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

echo "OK: order saved\n";
echo "Order ID: " . $order['id'] . "\n";
