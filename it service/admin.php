<?php
declare(strict_types=1);

header('Content-Type: text/html; charset=utf-8');

$dataDir = __DIR__ . DIRECTORY_SEPARATOR . 'data';
$printFile = $dataDir . DIRECTORY_SEPARATOR . 'print_orders.ndjson';
$repairFile = $dataDir . DIRECTORY_SEPARATOR . 'repair_orders.ndjson';
$textFile = $dataDir . DIRECTORY_SEPARATOR . 'text_orders.ndjson';

function read_ndjson(string $path, string $defaultType): array {
  if (!is_file($path)) return [];
  $lines = file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
  if ($lines === false) return [];
  $rows = [];
  foreach ($lines as $line) {
    $decoded = json_decode($line, true);
    if (is_array($decoded)) {
      $decoded['type'] = $decoded['type'] ?? $defaultType;
      $rows[] = $decoded;
    }
  }
  return $rows;
}
$printOrders = read_ndjson($printFile, 'print');
$repairOrders = read_ndjson($repairFile, 'repair');
$textOrders = read_ndjson($textFile, 'text');
$allOrders = array_merge($printOrders, $repairOrders, $textOrders);

usort($allOrders, function($a, $b) {
  return strcmp($b['created_at'] ?? '', $a['created_at'] ?? '');
});

function h($s): string { return str_replace(['<','>','"',"'"], ['&lt;','&gt;','&quot;','&#39;'], (string)$s); }

function fmtDate(string $iso): string {
  $d = date_create($iso);
  return $d ? $d->format('d.m.Y H:i') : $iso;
}

function printKindName(string $code): string {
  $map = ['documents' => 'Документы', 'photo' => 'Фото'];
  return $map[$code] ?? $code;
}

function colorModeName(string $code): string {
  $map = ['bw' => 'Ч/Б', 'color' => 'Цветная'];
  return $map[$code] ?? $code;
}

function paperName(string $code): string {
  $map = [
    'a4_bw' => 'Чёрно-белая печать A4',
    'color' => 'Цветная печать A4',
    'photo' => 'Фотопечать',
    'gloss_115' => 'Глянцевая бумага 115 г/м²',
    'gloss_150' => 'Глянцевая бумага 150 г/м²',
    'gloss_230' => 'Глянцевая бумага 230 г/м²',
    'gloss_300' => 'Глянцевая бумага 300 г/м²',
    'a3' => 'Печать A3',
    'a3_gloss' => 'Глянцевая бумага A3',
  ];
  return $map[$code] ?? $code;
}

function orderService(array $o): string {
  $type = $o['type'] ?? '';
  if ($type === 'print') {
    $paperCode = (string)($o['paper'] ?? '');
    $paper = h(paperName($paperCode));
    $qty = h((string)($o['qty'] ?? ''));
    return "{$paper} × {$qty}";
  }
  if ($type === 'repair') {
    $device = h((string)($o['device'] ?? ''));
    $problem = h(mb_substr((string)($o['problem'] ?? ''), 0, 60));
    return ($device ? "{$device} — " : '') . $problem . (mb_strlen((string)($o['problem'] ?? '')) > 60 ? '…' : '');
  }
  if ($type === 'text') {
    $pages = (int)($o['pages'] ?? 0);
    $source = (string)($o['source_type'] ?? 'upload');
    $srcLabel = $source === 'upload' ? 'Фото/скан' : 'От руки';
    return "Набор текста — {$pages} л. ({$srcLabel})";
  }
  return '—';
}

function typeLabel(string $type): string {
  return $type === 'print' ? 'Печать' : ($type === 'repair' ? 'Ремонт' : ($type === 'text' ? 'Набор' : '—'));
}
?>
<!doctype html>
<html lang="ru" data-theme="dark">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Админ — Список заказов</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Poppins:wght@500;600;700&display=swap" rel="stylesheet">
<style>
  :root{
    --bg:#0b0c10;
    --bg-2:#13151a;
    --surface:rgba(255,255,255,0.06);
    --surface-2:rgba(255,255,255,0.08);
    --text:#f2f3f6;
    --muted:#9ca3af;
    --accent:#8b5cf6;
    --accent-2:#22d3ee;
    --border:rgba(255,255,255,0.08);
    --radius:16px;
    --shadow:0 10px 40px rgba(0,0,0,0.4);
  }
  *{ box-sizing:border-box; }
  html{ scroll-behavior:smooth; }
  body{ margin:0; background:var(--bg); color:var(--text); font-family:'Inter',system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif; min-height:100vh; }
  .wrap{ max-width:1280px; margin:0 auto; padding:28px 20px; }
  .top{ display:flex; align-items:center; justify-content:space-between; gap:16px; flex-wrap:wrap; margin-bottom:24px; }
  .brand{ display:flex; align-items:center; gap:12px; font-family:'Poppins',sans-serif; font-weight:700; font-size:20px; letter-spacing:-0.3px; }
  .brand-mark{ width:40px; height:40px; border-radius:12px; background:linear-gradient(135deg,var(--accent),var(--accent-2)); display:inline-flex; align-items:center; justify-content:center; color:#fff; font-weight:700; font-size:16px; box-shadow:0 4px 20px rgba(139,92,246,0.4); }
  .count{ background:var(--surface); border:1px solid var(--border); padding:4px 12px; border-radius:999px; font-size:13px; color:var(--muted); font-weight:700; }
  .btn{ display:inline-flex; align-items:center; gap:8px; padding:10px 16px; border-radius:12px; background:var(--surface); border:1px solid var(--border); color:var(--text); text-decoration:none; font-weight:600; font-size:13px; transition:transform .2s,background .2s; }
  .btn:hover{ transform:translateY(-2px); background:var(--surface-2); }
  .btn svg{ width:16px; height:16px; stroke:currentColor; stroke-width:2; fill:none; }
  .card{ background:var(--surface); border:1px solid var(--border); border-radius:var(--radius); padding:20px; box-shadow:var(--shadow); backdrop-filter:blur(12px); }
  .stats-bar{ display:flex; gap:16px; flex-wrap:wrap; margin-bottom:20px; }
  .stat-chip{ display:flex; align-items:center; gap:8px; background:var(--surface); border:1px solid var(--border); padding:10px 16px; border-radius:12px; font-size:13px; }
  .stat-chip strong{ color:var(--text); font-weight:700; }
  .stat-chip .dot{ width:8px; height:8px; border-radius:50%; }
  .dot--print{ background:var(--accent); box-shadow:0 0 10px rgba(139,92,246,0.6); }
  .dot--repair{ background:var(--accent-2); box-shadow:0 0 10px rgba(34,211,238,0.5); }
  table{ width:100%; border-collapse:collapse; font-size:13.5px; }
  thead th{ text-align:left; padding:14px 12px; color:var(--muted); font-weight:600; font-size:11px; text-transform:uppercase; letter-spacing:0.6px; border-bottom:1px solid var(--border); background:transparent; }
  tbody tr{ transition:background .15s; }
  tbody tr:hover td{ background:rgba(255,255,255,0.03); }
  tbody td{ padding:16px 12px; border-bottom:1px solid var(--border); vertical-align:top; }
  .td-num{ width:40px; color:var(--muted); font-weight:500; }
  .td-name{ font-weight:600; }
  .td-phone{ font-family:'Poppins',sans-serif; font-size:13px; }
  .td-service{ max-width:320px; }
  .muted{ color:var(--muted); }
  code.muted{ font-size:12px; background:var(--surface); padding:2px 8px; border-radius:6px; }
  .pill{ display:inline-flex; align-items:center; gap:6px; padding:4px 12px; border-radius:999px; font-size:12px; font-weight:700; }
  .pill--print{ background:rgba(139,92,246,0.15); color:#c4b5fd; border:1px solid rgba(139,92,246,0.3); }
  .pill--repair{ background:rgba(34,211,238,0.12); color:#67e8f9; border:1px solid rgba(34,211,238,0.3); }
  .pill--text{ background:rgba(34,197,94,0.12); color:#4ade80; border:1px solid rgba(34,197,94,0.3); }
  .pill--status{ background:rgba(251,191,36,0.15); color:#fcd34d; border:1px solid rgba(251,191,36,0.3); }
  .pill-dot{ width:6px; height:6px; border-radius:50%; }
  .pill-dot--print{ background:#c4b5fd; }
  .pill-dot--repair{ background:#67e8f9; }
  .pill-dot--text{ background:#4ade80; }
  .pill-dot--status{ background:#fcd34d; }
  .file-link{ display:inline-flex; align-items:center; gap:6px; color:var(--accent); font-weight:600; font-size:12px; }
  .file-link svg{ width:14px; height:14px; stroke:currentColor; stroke-width:2; fill:none; }
  .wa-link{ display:inline-flex; align-items:center; justify-content:center; width:32px; height:32px; border-radius:8px; background:#25d366; color:#fff; transition:transform .2s; }
  .wa-link:hover{ transform:scale(1.1); }
  .toggle-btn{ background:var(--surface); border:1px solid var(--border); color:var(--text); padding:6px 14px; border-radius:8px; cursor:pointer; font-size:12px; font-weight:600; transition:background .2s,transform .2s; }
  .toggle-btn:hover{ background:var(--surface-2); transform:translateY(-1px); }
  .toggle-btn.is-open{ background:var(--accent); color:#fff; border-color:transparent; }
  .detail-row{ display:none; }
  .detail-row.is-open{ display:table-row; }
  .detail-row td{ background:rgba(0,0,0,0.3); border-bottom:1px solid var(--border); padding:22px 24px; }
  .detail-grid{ display:grid; grid-template-columns:repeat(auto-fill,minmax(240px,1fr)); gap:16px 24px; }
  .detail-item{ display:flex; flex-direction:column; gap:4px; background:var(--surface); padding:12px 16px; border-radius:12px; border:1px solid var(--border); }
  .detail-item.wide{ grid-column:1/-1; }
  .detail-label{ font-size:10px; text-transform:uppercase; letter-spacing:0.7px; color:var(--muted); font-weight:700; }
  .detail-value{ font-size:14px; color:var(--text); word-break:break-word; line-height:1.5; }
  .detail-value.pre{ white-space:pre-wrap; font-family:inherit; }
  .empty{ text-align:center; padding:60px 20px; color:var(--muted); }
  .empty-icon{ font-size:48px; margin-bottom:12px; opacity:0.6; }
  .empty-title{ font-size:18px; font-weight:700; color:var(--text); margin-bottom:6px; }
  @media (max-width:860px){
    .wrap{ padding:16px; }
    .top{ margin-bottom:16px; }
    .stats-bar{ gap:10px; }
    .stat-chip{ padding:8px 12px; font-size:12px; }
    thead th{ padding:10px 8px; }
    tbody td{ padding:12px 8px; }
    .td-service{ max-width:200px; font-size:12px; }
    .detail-grid{ grid-template-columns:1fr; }
  }
</style>
</head>
<body>
  <div class="wrap">
    <div class="top">
      <div class="brand">
        <span class="brand-mark">NX</span>
        Админ — Список заказов <span class="count"><?php echo count($allOrders); ?></span>
      </div>
      <a class="btn" href="./index.html">
        <svg viewBox="0 0 24 24"><path d="M9 19l-7-7 7-7M16 19l-7-7 7-7" stroke-linecap="round" stroke-linejoin="round"/></svg>
        На сайт
      </a>
    </div>

    <div class="stats-bar">
      <div class="stat-chip"><span class="dot dot--print"></span><strong><?php echo count(array_filter($allOrders,function($o){return ($o['type']??'')==='print';})); ?></strong> Печать</div>
      <div class="stat-chip"><span class="dot dot--repair"></span><strong><?php echo count(array_filter($allOrders,function($o){return ($o['type']??'')==='repair';})); ?></strong> Ремонт</div>
      <div class="stat-chip"><span class="dot" style="background:#22c55e;box-shadow:0 0 10px rgba(34,197,94,0.5);"></span><strong><?php echo count(array_filter($allOrders,function($o){return ($o['type']??'')==='text';})); ?></strong> Набор</div>
    </div>

    <div class="card">
      <?php if (count($allOrders) === 0): ?>
        <div class="empty">
          <div class="empty-icon">📭</div>
          <div class="empty-title">Пока нет заказов</div>
          <p>Новые заказы появятся здесь автоматически.</p>
        </div>
      <?php else: ?>
        <div style="overflow-x:auto">
          <table>
            <thead>
              <tr>
                <th class="td-num">№</th>
                <th>Дата</th>
                <th>Клиент</th>
                <th>Телефон</th>
                <th style="width:40px">WA</th>
                <th>Услуга</th>
                <th>Тип</th>
                <th>Статус</th>
                <th>Файл</th>
                <th>ID</th>
                <th style="width:80px">Детали</th>
                <th style="width:80px">Удалить</th>
              </tr>
            </thead>
            <tbody>
              <?php foreach ($allOrders as $i => $o):
                $rowId = 'detail_' . $i;
                $type = $o['type'] ?? '';
                $isPrint = $type === 'print';
                $isRepair = $type === 'repair';
              ?>
                <tr>
                  <td class="td-num"><?php echo $i + 1; ?></td>
                  <td><?php echo fmtDate((string)($o['created_at'] ?? '')); ?></td>
                  <td class="td-name"><?php echo h((string)($o['name'] ?? '')); ?></td>
                  <td class="td-phone"><?php echo h((string)($o['phone'] ?? '')); ?></td>
                  <td>
                    <?php
                      $phoneRaw = preg_replace('/[^0-9]/', '', (string)($o['phone'] ?? ''));
                      if ($phoneRaw !== ''):
                    ?>
                      <a class="wa-link" href="https://wa.me/<?php echo $phoneRaw; ?>?text=<?php echo rawurlencode('Здравствуйте, ' . (string)($o['name'] ?? '') . ', ' . (string)($o['email'] ?? '') . ' тип: ' . strtolower(typeLabel($type)) . ' и id заказа ' . (string)($o['id'] ?? '')); ?>" target="_blank" rel="noreferrer" title="Написать в WhatsApp" aria-label="WhatsApp">
                        <svg viewBox="0 0 24 24" width="22" height="22"><path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.521.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                      </a>
                    <?php else: ?><span class="muted">—</span><?php endif; ?>
                  </td>
                  <td class="td-service"><?php echo orderService($o); ?></td>
                  <td>
                    <span class="pill <?php echo $isRepair ? 'pill--repair' : ($isPrint ? 'pill--print' : 'pill--text'); ?>">
                      <span class="pill-dot pill-dot--<?php echo $isRepair ? 'repair' : ($isPrint ? 'print' : 'text'); ?>"></span>
                      <?php echo typeLabel((string)$type); ?>
                    </span>
                  </td>
                  <td><span class="pill pill--status"><span class="pill-dot pill-dot--status"></span>Новый</span></td>
                  <td>
                    <?php if (!empty($o['file'])): ?>
                      <a class="file-link" href="<?php echo './uploads/' . rawurlencode((string)$o['file']); ?>" target="_blank" rel="noreferrer">
                        <svg viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" stroke-linecap="round" stroke-linejoin="round"/></svg>
                        Скачать
                      </a>
                    <?php else: ?>
                      <span class="muted">—</span>
                    <?php endif; ?>
                  </td>
                  <td><code class="muted"><?php echo h((string)($o['id'] ?? '')); ?>…</code></td>
                  <td>
                    <button type="button" class="toggle-btn" id="btn_<?php echo $rowId; ?>" onclick="toggleDetail('<?php echo $rowId; ?>','btn_<?php echo $rowId; ?>')">Развернуть</button>
                  </td>
                  <td>
                    <button type="button" onclick="deleteOrder('<?php echo $o['id']; ?>', '<?php echo $type; ?>')" style="background:none;border:none;color:red;font-size:18px;cursor:pointer;" title="Удалить заказ">🗑️</button>
                  </td>
                </tr>
                <tr class="detail-row" id="<?php echo $rowId; ?>">
                  <td colspan="11">
                    <div class="detail-grid">
                      <div class="detail-item">
                        <span class="detail-label">Email</span>
                        <span class="detail-value"><?php echo !empty($o['email']) ? h((string)$o['email']) : '—'; ?></span>
                      </div>
                      <div class="detail-item">
                        <span class="detail-label">Дата готовности</span>
                        <span class="detail-value"><?php echo !empty($o['ready_date']) ? h((string)$o['ready_date']) : '—'; ?></span>
                      </div>
                      <div class="detail-item">
                        <span class="detail-label">Предв. стоимость</span>
                        <span class="detail-value"><?php echo isset($o['est_price']) && $o['est_price'] !== '' ? h((string)$o['est_price']) . ' сом' : '—'; ?></span>
                      </div>
                      <?php if ($isPrint): ?>
                        <div class="detail-item">
                          <span class="detail-label">Вид печати</span>
                          <span class="detail-value"><?php echo h(printKindName((string)($o['print_kind'] ?? ''))); ?></span>
                        </div>
                        <div class="detail-item">
                          <span class="detail-label">Цветность</span>
                          <span class="detail-value"><?php echo h(colorModeName((string)($o['color_mode'] ?? ''))); ?></span>
                        </div>
                        <div class="detail-item">
                          <span class="detail-label">Количество</span>
                          <span class="detail-value"><?php echo h((string)($o['qty'] ?? '—')); ?></span>
                        </div>
                        <div class="detail-item">
                          <span class="detail-label">Тип бумаги</span>
                          <span class="detail-value"><?php echo h(paperName((string)($o['paper'] ?? ''))); ?></span>
                        </div>
                      <?php endif; ?>
                      <?php if ($isRepair): ?>
                        <div class="detail-item">
                          <span class="detail-label">Устройство</span>
                          <span class="detail-value"><?php echo h((string)($o['device'] ?? '—')); ?></span>
                        </div>
                        <div class="detail-item">
                          <span class="detail-label">Проблема</span>
                          <span class="detail-value pre"><?php echo !empty($o['problem']) ? h((string)$o['problem']) : '—'; ?></span>
                        </div>
                      <?php endif; ?>
                      <?php if ($type === 'text'): ?>
                        <div class="detail-item">
                          <span class="detail-label">Источник</span>
                          <span class="detail-value"><?php echo (string)($o['source_type'] ?? '') === 'upload' ? 'Фото / скан' : 'От руки'; ?></span>
                        </div>
                        <div class="detail-item">
                          <span class="detail-label">Листов</span>
                          <span class="detail-value"><?php echo h((string)($o['pages'] ?? '—')); ?></span>
                        </div>
                        <div class="detail-item">
                          <span class="detail-label">Стоимость</span>
                          <span class="detail-value"><?php echo isset($o['est_price']) ? h((string)$o['est_price']) . ' сом' : '—'; ?></span>
                        </div>
                        <div class="detail-item wide">
                          <span class="detail-label">Текст</span>
                          <span class="detail-value pre"><?php echo !empty($o['text_content']) ? h((string)$o['text_content']) : '—'; ?></span>
                        </div>
                      <?php endif; ?>
                      <div class="detail-item wide">
                        <span class="detail-label">Примечания</span>
                        <span class="detail-value pre"><?php echo !empty($o['notes']) ? h((string)$o['notes']) : '—'; ?></span>
                      </div>
                      <div class="detail-item">
                        <span class="detail-label">IP адрес</span>
                        <span class="detail-value"><?php echo h((string)($o['ip'] ?? '—')); ?></span>
                      </div>
                    </div>
                  </td>
                </tr>
              <?php endforeach; ?>
            </tbody>
          </table>
        </div>
      <?php endif; ?>
    </div>
  </div>
  <script>
    function toggleDetail(id, btnId) {
      var row = document.getElementById(id);
      var btn = document.getElementById(btnId);
      if (row.classList.contains('is-open')) {
        row.classList.remove('is-open');
        btn.classList.remove('is-open');
        btn.textContent = 'Развернуть';
      } else {
        row.classList.add('is-open');
        btn.classList.add('is-open');
        btn.textContent = 'Свернуть';
      }
    }

    function deleteOrder(id, type) {
      if (!confirm('Вы уверены, что хотите удалить этот заказ?')) return;
      fetch('./delete_order.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: 'id=' + encodeURIComponent(id) + '&type=' + encodeURIComponent(type)
      })
      .then(response => response.text())
      .then(text => {
        let data;
        try {
          data = JSON.parse(text);
        } catch (err) {
          alert('Ошибка удаления: некорректный ответ сервера — ' + text);
          return;
        }
        if (data.success) {
          location.reload();
        } else {
          alert('Ошибка удаления: ' + (data.error || 'Неизвестная ошибка'));
        }
      })
      .catch(err => {
        alert('Ошибка сети: ' + err.message);
      });
    }
  </script>
</body>
</html>
