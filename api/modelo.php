<?php
/* Conversión entre las filas de MySQL y los objetos que usa la app. */
declare(strict_types=1);

const ORIGENES = ['Referido', 'Contacto directo', 'Redes sociales', 'Otro'];
const MARCAS = ['Columbia', '5.11', 'Otra'];
const CATS = ['Ropa', 'Calzado', 'Accesorios', 'Gorras'];
const ENTREGAS = ['En camino', 'Entregado'];
const GENEROS = ['Hombre', 'Mujer', 'Unisex'];
const ESTADOS_PEDIDO = ['Pendiente', 'Aprobado', 'Rechazado'];

function anulado_out(array $r): ?array {
    return $r['anulado_fecha'] ? ['fecha' => dt_out($r['anulado_fecha']), 'motivo' => $r['anulado_motivo']] : null;
}
function anulado_in(array $reg): array {
    $a = $reg['anulado'] ?? null;
    if (!is_array($a) || empty($a['motivo'])) return [null, null];
    return [dt_in($a['fecha'] ?? gmdate('c')), mb_substr(trim((string)$a['motivo']), 0, 255)];
}

function cliente_out(array $r): array {
    return ['id' => $r['id'], 'codigo' => $r['codigo'], 'nombre' => $r['nombre'], 'telefono' => $r['telefono'], 'cedula' => $r['cedula'], 'ciudad' => $r['ciudad'], 'unidad' => $r['unidad'], 'direccion' => $r['direccion'] ?? '', 'cobrado' => !empty($r['cobrado']) ? dt_out($r['cobrado']) : '', 'origen' => $r['origen'], 'ref' => $r['ref'], 'obs' => $r['obs'] ?? '', 'creado' => dt_out($r['creado'])];
}
/** Fotos del producto con su encuadre. Si solo hay la foto vieja, la devuelve como única foto. */
function fotos_out(array $r): array {
    $f = json_decode((string)($r['fotos'] ?? ''), true);
    if (is_array($f) && $f) return $f;
    return $r['foto'] ? [['url' => $r['foto']]] : [];
}
/** Valida las fotos que manda el panel: solo archivos subidos al servidor, máximo 12, encuadre dentro de rango. */
function fotos_in($v): array {
    $out = [];
    foreach (is_array($v) ? array_slice($v, 0, 12) : [] as $f) {
        if (!is_array($f)) continue;
        $url = (string)($f['url'] ?? '');
        if (!preg_match('#^uploads/productos/[a-f0-9]{32}\.(webp|jpg)$#', $url)) continue;
        $n = fn($k, $a, $b, $d) => is_numeric($f[$k] ?? null) ? max($a, min($b, round((float)$f[$k], 2))) : $d;
        $out[] = ['url' => $url, 'fit' => ($f['fit'] ?? '') === 'contain' ? 'contain' : 'cover', 'zoom' => $n('zoom', 1, 3, 1), 'x' => $n('x', 0, 100, 50), 'y' => $n('y', 0, 100, 50)];
    }
    return $out;
}
/** Datos de compra de un producto en stock (orden, código, costos), guardados juntos. */
const DETALLE = ['pedido' => 60, 'codigo' => 60, 'genero' => 10, 'guia' => 80, 'transportadora' => 60, 'tallasUS' => 120, 'obs' => 500];
const DETALLE_N = ['costoU', 'impuesto', 'iva', 'envio', 'empaque'];
function detalle_out(array $r): array {
    $d = json_decode((string)($r['detalle'] ?? ''), true);
    $o = [];
    foreach (DETALLE as $k => $_) $o[$k] = is_array($d) ? (string)($d[$k] ?? '') : '';
    foreach (DETALLE_N as $k) $o[$k] = is_array($d) ? (int)($d[$k] ?? 0) : 0;
    return $o;
}
function detalle_in(array $reg): string {
    $o = [];
    foreach (DETALLE as $k => $max) $o[$k] = mb_substr(trim((string)($reg[$k] ?? '')), 0, $max);
    foreach (DETALLE_N as $k) $o[$k] = max(0, min(999999999, (int)($reg[$k] ?? 0)));
    return json_encode($o, JSON_UNESCAPED_UNICODE);
}
/** Banners de los catálogos: solo imágenes subidas al servidor, máximo 6 por catálogo. */
function banners_in($v): array {
    $o = ['stock' => [], 'general' => []];
    foreach ($o as $k => $_) foreach ((is_array($v[$k] ?? null) ? array_slice($v[$k], 0, 6) : []) as $b) {
        $url = (string)(is_array($b) ? ($b['url'] ?? '') : $b);
        if (preg_match('#^uploads/productos/[a-f0-9]{32}\.(webp|jpg)$#', $url)) $o[$k][] = ['url' => $url];
    }
    return $o;
}
function producto_out(array $r): array {
    return ['id' => $r['id'], 'marca' => $r['marca'], 'categoria' => $r['categoria'], 'tipo' => $r['tipo'], 'ref' => $r['ref'], 'tallas' => $r['tallas'], 'colores' => $r['colores'], 'costo' => (int)$r['costo'], 'precio' => (int)$r['precio'], 'stock' => (int)$r['stock'], 'visible' => (bool)$r['visible'], 'foto' => $r['foto'], 'fotos' => fotos_out($r), 'catalogo' => ($r['catalogo'] ?? 'stock') === 'general' ? 'general' : 'stock', 'descripcion' => $r['descripcion'] ?? '', ...detalle_out($r), 'enGeneral' => !empty($r['en_general']), 'creado' => dt_out($r['creado'])];
}
function item_out(array $r): array {
    return ['pid' => $r['producto_id'] ?: '', 'marca' => $r['marca'], 'genero' => $r['genero'], 'tipo' => $r['tipo'], 'ref' => $r['ref'], 'codigo' => $r['codigo'] ?? '', 'talla' => $r['talla'], 'tallaUS' => $r['talla_us'], 'color' => $r['color'], 'costoU' => (int)$r['costo_u'], 'impuesto' => (int)$r['impuesto'], 'iva' => (int)($r['iva'] ?? 0), 'envio' => (int)$r['envio'], 'empaque' => (int)$r['empaque'], 'precio' => (int)$r['precio'], 'pedido' => $r['pedido'], 'guia' => $r['guia'], 'transportadora' => $r['transportadora'] ?? ''];
}
function venta_out(array $r, array $items): array {
    return ['id' => $r['id'], 'numero' => $r['numero'], 'clienteId' => $r['cliente_id'], 'fecha' => dt_out($r['fecha']), 'vendedor' => $r['vendedor'], 'cuotas' => (int)$r['cuotas'], 'entrega' => $r['entrega'] === 'Pedido' ? 'En camino' : $r['entrega'], 'fechaEntrega' => dt_out($r['fecha_entrega']) ?? '', 'nota' => $r['nota'] ?? '', 'items' => $items, 'anulado' => anulado_out($r)];
}
function pago_out(array $r): array {
    return ['id' => $r['id'], 'ref' => $r['ref'], 'clienteId' => $r['cliente_id'], 'fecha' => dt_out($r['fecha']), 'total' => (int)$r['total'], 'descuento' => (int)$r['descuento'], 'medio' => $r['medio'], 'entidad' => $r['entidad'], 'comp' => $r['comp'], 'obs' => $r['obs'], 'ventaId' => $r['venta_id'] ?? '', 'creado' => dt_out($r['creado']), 'anulado' => anulado_out($r)];
}
function gasto_out(array $r): array {
    return ['id' => $r['id'], 'fecha' => dt_out($r['fecha']), 'concepto' => $r['concepto'], 'categoria' => $r['categoria'], 'monto' => (int)$r['monto'], 'medio' => $r['medio'], 'obs' => $r['obs'], 'anulado' => anulado_out($r)];
}
function pedido_out(array $r): array {
    return ['id' => $r['id'], 'numero' => $r['numero'], 'fecha' => dt_out($r['fecha']), 'nombre' => $r['nombre'], 'telefono' => $r['telefono'], 'ciudad' => $r['ciudad'], 'items' => json_decode($r['items'], true) ?: [], 'estado' => $r['estado']];
}

function ajustes_get(): array {
    $v = db()->query("SELECT valor FROM ajustes WHERE clave = 'negocio'")->fetchColumn();
    $a = $v ? (json_decode($v, true) ?: []) : [];
    return $a + ['nombre' => 'American Style Co', 'responsable' => '', 'ciudad' => 'Bogotá', 'direccion' => '', 'whatsapp' => '3208109722', 'facebook' => 'https://www.facebook.com/share/1HBCheonKe/', 'instagram' => 'https://www.instagram.com/american.style.co/', 'tiktok' => 'https://www.tiktok.com/@american.style.co', 'vendedores' => [], 'categorias' => CATS];
}

function leer(string $tabla, string $id): ?array {
    $pdo = db();
    $q = fn($sql) => (function () use ($pdo, $sql, $id) { $s = $pdo->prepare($sql); $s->execute([$id]); return $s->fetch() ?: null; })();
    switch ($tabla) {
        case 'clientes': $r = $q('SELECT * FROM clientes WHERE id = ?'); return $r ? cliente_out($r) : null;
        case 'productos': $r = $q('SELECT * FROM productos WHERE id = ?'); return $r ? producto_out($r) : null;
        case 'pagos': $r = $q('SELECT * FROM pagos WHERE id = ?'); return $r ? pago_out($r) : null;
        case 'gastos': $r = $q('SELECT * FROM gastos WHERE id = ?'); return $r ? gasto_out($r) : null;
        case 'pedidos': $r = $q('SELECT * FROM pedidos WHERE id = ?'); return $r ? pedido_out($r) : null;
        case 'ventas':
            $r = $q('SELECT * FROM ventas WHERE id = ?'); if (!$r) return null;
            $s = $pdo->prepare('SELECT * FROM venta_items WHERE venta_id = ? ORDER BY orden'); $s->execute([$id]);
            return venta_out($r, array_map('item_out', $s->fetchAll()));
    }
    return null;
}
