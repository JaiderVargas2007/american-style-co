<?php
/* Devuelve toda la información del negocio para el panel (solo administradores). */
require __DIR__ . '/bootstrap.php';
require __DIR__ . '/modelo.php';
requireAdmin();

$pdo = db();
$items = [];
foreach ($pdo->query('SELECT * FROM venta_items ORDER BY venta_id, orden') as $it) $items[$it['venta_id']][] = item_out($it);

out([
    'clientes' => array_map('cliente_out', $pdo->query('SELECT * FROM clientes ORDER BY nombre')->fetchAll()),
    'productos' => array_map('producto_out', $pdo->query('SELECT * FROM productos ORDER BY creado DESC')->fetchAll()),
    'ventas' => array_map(fn($v) => venta_out($v, $items[$v['id']] ?? []), $pdo->query('SELECT * FROM ventas ORDER BY fecha')->fetchAll()),
    'pagos' => array_map('pago_out', $pdo->query('SELECT * FROM pagos ORDER BY fecha')->fetchAll()),
    'gastos' => array_map('gasto_out', $pdo->query('SELECT * FROM gastos ORDER BY fecha')->fetchAll()),
    'pedidos' => array_map('pedido_out', $pdo->query('SELECT * FROM pedidos ORDER BY fecha DESC LIMIT 500')->fetchAll()),
    'historial' => array_map(fn($h) => ['id' => $h['id'], 'fecha' => dt_out($h['fecha']), 'accion' => $h['accion'], 'detalle' => $h['detalle'] . ($h['usuario'] ? " ({$h['usuario']})" : '')], $pdo->query('SELECT * FROM historial ORDER BY fecha DESC LIMIT 300')->fetchAll()),
    'notas' => array_map(fn($n) => ['id' => $n['id'], 'texto' => $n['texto'], 'creado' => dt_out($n['creado'])], $pdo->query('SELECT * FROM notas ORDER BY creado DESC')->fetchAll()),
    'ajustes' => ajustes_get(),
]);
