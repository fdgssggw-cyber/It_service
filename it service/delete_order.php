<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
  http_response_code(405);
  echo json_encode(['error' => 'Method Not Allowed']);
  exit;
}

$id = trim((string)($_POST['id'] ?? ''));
$type = trim((string)($_POST['type'] ?? ''));

if ($id === '' || !in_array($type, ['print', 'repair'], true)) {
  http_response_code(400);
  echo json_encode(['error' => 'Bad Request: invalid id or type']);
  exit;
}

$dataDir = __DIR__ . DIRECTORY_SEPARATOR . 'data';
$file = $dataDir . DIRECTORY_SEPARATOR . ($type === 'print' ? 'print_orders.ndjson' : 'repair_orders.ndjson');

if (!is_file($file)) {
  http_response_code(404);
  echo json_encode(['error' => 'File not found']);
  exit;
}

$lines = file($file, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
if ($lines === false) {
  http_response_code(500);
  echo json_encode(['error' => 'Cannot read file']);
  exit;
}

$updatedLines = [];
foreach ($lines as $line) {
  $decoded = json_decode($line, true);
  if (is_array($decoded) && ($decoded['id'] ?? '') !== $id) {
    $updatedLines[] = $line;
  }
}

$fp = fopen($file, 'wb');
if ($fp === false) {
  http_response_code(500);
  echo json_encode(['error' => 'Cannot open file for writing']);
  exit;
}
flock($fp, LOCK_EX);
foreach ($updatedLines as $line) {
  fwrite($fp, $line . "\n");
}
flock($fp, LOCK_UN);
fclose($fp);

echo json_encode(['success' => true]);
exit;
</content>
<parameter name="filePath">c:\xampp\htdocs\it service\delete_order.php