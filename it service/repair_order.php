<?php
declare(strict_types=1);

header('Content-Type: text/plain; charset=utf-8');

$dataDir = __DIR__ . DIRECTORY_SEPARATOR . 'data';
$ordersFile = $dataDir . DIRECTORY_SEPARATOR . 'repair_orders.ndjson';
if (!is_dir($dataDir)) { @mkdir($dataDir, 0775, true); }

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
  http_response_code(405);
  echo "Method Not Allowed";
  exit;
}

$name = trim((string)($_POST['name'] ?? ''));
$phone = trim((string)($_POST['phone'] ?? ''));
$problem = trim((string)($_POST['problem'] ?? ''));
$date = trim((string)($_POST['date'] ?? ''));
$device = trim((string)($_POST['device'] ?? ''));
$email = trim((string)($_POST['email'] ?? ''));
$notes = trim((string)($_POST['notes'] ?? ''));

if ($name === '' || $phone === '' || $problem === '' || $date === '' || $device === '') {
  http_response_code(400);
  echo "Bad Request: missing fields";
  exit;
}

$order = [
  'id' => substr(bin2hex(random_bytes(3)), 0, 5),
  'created_at' => date('c'),
  'name' => $name,
  'phone' => $phone,
  'email' => $email !== '' ? $email : null,
  'notes' => $notes !== '' ? $notes : null,
  'device' => $device,
  'problem' => $problem,
  'date' => $date,
  'type' => 'repair',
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

echo "OK: repair order saved\n";
echo "Order ID: " . $order['id'] . "\n";

