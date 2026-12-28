<?php
/*
 * Recibe un pedido del catálogo público.
 * Los precios se toman de la base de datos, nunca de lo que envía el navegador.
 * Protecciones: campo trampa para robots, límite de pedidos por conexión y validación de datos.
 */
require __DIR__ . '/bootstrap.php';
require __DIR__ . '/modelo.php';
if ($_SERVER['REQUEST_METHOD'] !== 'POST') fail('Método no permitido.', 405);

$b = body();
if (!empty($b['web'])) out(['ok' => true, 'numero' => 'P-0000', 'items' => [], 'total' => 0]); // robot: respuesta falsa

$nombre = str_f($b, 'nombre', 120, true, 'tu nombre');
$tel = preg_replace('/\D/', '', (string)($b['telefono'] ?? ''));
if (strlen($tel) < 7 || strlen($tel) > 12) fail('Escribe un celular válido.');
if (empty($b['acepta'])) fail('Debes autorizar el tratamiento de datos para enviar el pedido.');
$ciudad = str_f($b, 'ciudad', 80);

$ip = client_ip();
$s = db()->prepare('SELECT COUNT(*) FROM pedidos WHERE ip = ? AND fecha > UTC_TIMESTAMP() - INTERVAL 1 MINUTE');
$s->execute([$ip]);
if ((int)$s->fetchColumn() > 0) fail('Espera un minuto antes de enviar otro pedido.', 429);
$s = db()->prepare('SELECT COUNT(*) FROM pedidos WHERE ip = ? AND fecha > UTC_TIMESTAMP() - INTERVAL 1 HOUR');
$s->execute([$ip]);
if ((int)$s->fetchColumn() >= 5) fail('Recibimos varios pedidos desde tu conexión. Escríbenos por WhatsApp.', 429);

$pedidos = is_array($b['items'] ?? null) ? array_slice($b['items'], 0, 20) : [];
$items = [];
$q = db()->prepare('SELECT id, tipo, ref, precio, tallas FROM productos WHERE id = ? AND visible = 1 AND (stock > 0 OR catalogo = \'general\' OR en_general = 1)');
foreach ($pedidos as $it) {
    if (!is_array($it)) continue;
    $pid = (string)($it['pid'] ?? '');
    if (!preg_match('/^[a-zA-Z0-9_-]{1,20}$/', $pid)) continue;
    $q->execute([$pid]);
    $p = $q->fetch();
    if (!$p) continue;
    $talla = mb_substr(trim((string)($it['talla'] ?? '')), 0, 20);
    $permitidas = array_map('trim', explode(',', $p['tallas']));
    if ($talla !== '' && $p['tallas'] !== '' && !in_array($talla, $permitidas, true)) $talla = '';
    $items[] = ['pid' => $p['id'], 'tipo' => $p['tipo'], 'ref' => $p['ref'], 'talla' => $talla, 'precio' => (int)$p['precio']];
}
if (!$items) fail('Tu pedido está vacío o los productos se agotaron.');

$id = substr(bin2hex(random_bytes(10)), 0, 20);
$numero = next_code('pedido', 'P-', 4);
db()->prepare('INSERT INTO pedidos (id, numero, fecha, nombre, telefono, ciudad, items, estado, ip) VALUES (?,?,UTC_TIMESTAMP(),?,?,?,?,?,?)')
    ->execute([$id, $numero, $nombre, $tel, $ciudad, json_encode($items, JSON_UNESCAPED_UNICODE), 'Pendiente', $ip]);

out(['ok' => true, 'numero' => $numero, 'items' => $items, 'total' => array_sum(array_column($items, 'precio')), 'whatsapp' => ajustes_get()['whatsapp']]);
