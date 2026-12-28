<?php
/* Catálogo público: solo productos visibles y datos públicos del negocio. Sin costos ni cantidades. */
require __DIR__ . '/bootstrap.php';
require __DIR__ . '/modelo.php';
header('Cache-Control: public, max-age=60');

$rows = db()->query('SELECT id, marca, categoria, tipo, ref, tallas, colores, precio, stock, foto, fotos, catalogo, descripcion, detalle, en_general, creado FROM productos WHERE visible = 1 ORDER BY creado DESC')->fetchAll();
$productos = array_map(fn($r) => [
    'id' => $r['id'], 'marca' => $r['marca'], 'categoria' => $r['categoria'], 'tipo' => $r['tipo'], 'ref' => $r['ref'],
    'tallas' => $r['tallas'], 'colores' => $r['colores'], 'precio' => (int)$r['precio'],
    'catalogo' => $r['catalogo'] === 'general' ? 'general' : 'stock', 'descripcion' => $r['descripcion'] ?? '',
    'genero' => detalle_out($r)['genero'], 'tallasUS' => detalle_out($r)['tallasUS'], // del detalle solo se publica esto
    'enGeneral' => !empty($r['en_general']),
    'disponible' => $r['catalogo'] === 'general' || (int)$r['stock'] > 0, 'foto' => $r['foto'], 'fotos' => fotos_out($r), 'creado' => dt_out($r['creado']),
], $rows);
$a = ajustes_get();
out(['productos' => $productos, 'negocio' => array_intersect_key($a, array_flip(['nombre', 'ciudad', 'direccion', 'whatsapp', 'facebook', 'instagram', 'tiktok', 'categorias', 'banners']))]);
