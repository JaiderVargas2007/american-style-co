<?php
/*
 * Guarda (crea o actualiza) un registro. POST { tabla, reg }.
 * Nunca borra: ventas, abonos y gastos se anulan con motivo.
 * Los consecutivos (V-0001, REF-000001, CLI-0001, P-0001) los asigna el servidor.
 */
require __DIR__ . '/bootstrap.php';
require __DIR__ . '/modelo.php';
$user = requireAdmin();
if ($_SERVER['REQUEST_METHOD'] !== 'POST') fail('Método no permitido.', 405);

$b = body();
$tabla = (string)($b['tabla'] ?? '');
$reg = is_array($b['reg'] ?? null) ? $b['reg'] : [];
$pdo = db();

function existe(string $tabla, string $id): bool {
    $s = db()->prepare("SELECT 1 FROM $tabla WHERE id = ?");
    $s->execute([$id]);
    return (bool)$s->fetchColumn();
}
function historial(string $accion, string $detalle, string $usuario): void {
    db()->prepare('INSERT INTO historial (id, fecha, accion, detalle, usuario) VALUES (?, UTC_TIMESTAMP(), ?, ?, ?)')
        ->execute([substr(bin2hex(random_bytes(10)), 0, 20), mb_substr($accion, 0, 80), mb_substr($detalle, 0, 255), $usuario]);
}

$pdo->beginTransaction();
try {
    switch ($tabla) {
        case 'clientes': {
            $id = id_f($reg);
            $nombre = str_f($reg, 'nombre', 150, true, 'el nombre');
            $tel = preg_replace('/\D/', '', (string)($reg['telefono'] ?? ''));
            if ($tel !== '' && (strlen($tel) < 7 || strlen($tel) > 12)) fail('El teléfono debe tener entre 7 y 12 números.');
            if ($tel !== '') { $s = $pdo->prepare('SELECT nombre FROM clientes WHERE telefono = ? AND id <> ?'); $s->execute([$tel, $id]); if ($o = $s->fetchColumn()) fail("Ese teléfono ya es de $o."); }
            $ced = substr(preg_replace('/\D/', '', (string)($reg['cedula'] ?? '')), 0, 20);
            if ($ced !== '') { $s = $pdo->prepare('SELECT nombre FROM clientes WHERE cedula = ? AND id <> ?'); $s->execute([$ced, $id]); if ($o = $s->fetchColumn()) fail("Esa cédula ya es de $o."); }
            $s = $pdo->prepare('SELECT codigo FROM clientes WHERE LOWER(TRIM(nombre)) = LOWER(?) AND id <> ?'); $s->execute([preg_replace('/\s+/u', ' ', $nombre), $id]);
            if ($o = $s->fetchColumn()) fail("Ya hay un cliente con ese mismo nombre ($o).");
            // Fecha de registro elegida en el panel (no puede ser futura).
            $creado = dt_in((string)($reg['creado'] ?? ''));
            if ($creado && $creado > gmdate('Y-m-d H:i:s', time() + 86400)) $creado = null;
            $cobrado = dt_in((string)($reg['cobrado'] ?? '')); // marca del tablero de cobros (vacía = sin cobrar)
            $f = [$nombre, $tel, substr(preg_replace('/\D/', '', (string)($reg['cedula'] ?? '')), 0, 20), str_f($reg, 'ciudad', 80), str_f($reg, 'unidad', 80), str_f($reg, 'direccion', 150), one_of((string)($reg['origen'] ?? ''), ORIGENES, 'Otro'), str_f($reg, 'ref', 150), str_f($reg, 'obs', 2000)];
            if (existe('clientes', $id)) {
                $pdo->prepare('UPDATE clientes SET nombre=?, telefono=?, cedula=?, ciudad=?, unidad=?, direccion=?, origen=?, ref=?, obs=?, creado=COALESCE(?, creado), cobrado=? WHERE id=?')->execute([...$f, $creado, $cobrado, $id]);
            } else {
                $pdo->prepare('INSERT INTO clientes (nombre, telefono, cedula, ciudad, unidad, direccion, origen, ref, obs, id, codigo, creado, cobrado) VALUES (?,?,?,?,?,?,?,?,?,?,?,COALESCE(?, UTC_TIMESTAMP()),?)')->execute([...$f, $id, next_code('cliente', 'CLI-', 4), $creado, $cobrado]);
            }
            break;
        }
        case 'productos': {
            $id = id_f($reg);
            $fotos = fotos_in($reg['fotos'] ?? []);
            $foto = $fotos[0]['url'] ?? '';
            $cat = ($reg['catalogo'] ?? '') === 'general' ? 'general' : 'stock';
            $desc = mb_substr(trim((string)($reg['descripcion'] ?? '')), 0, 800);
            $fj = json_encode($fotos, JSON_UNESCAPED_SLASHES);
            $eg = ($cat === 'stock' && !empty($reg['enGeneral'])) ? 1 : 0;
            if ($cat === 'stock' && trim((string)($reg['pedido'] ?? '')) === '') fail('Falta el N.º de orden de compra. Es obligatorio para guardar en stock.');
            $pcreado = dt_in((string)($reg['creado'] ?? ''));
            if ($pcreado && $pcreado > gmdate('Y-m-d H:i:s', time() + 86400)) $pcreado = null;
            $f = [one_of((string)($reg['marca'] ?? ''), MARCAS, 'Otra'), one_of((string)($reg['categoria'] ?? ''), ajustes_get()['categorias'], ''), str_f($reg, 'tipo', 60, true, 'el tipo'), str_f($reg, 'ref', 120, true, 'la referencia'), str_f($reg, 'tallas', 120), str_f($reg, 'colores', 120), int_f($reg, 'costo'), int_f($reg, 'precio'), int_f($reg, 'stock', 0, 100000), empty($reg['visible']) ? 0 : 1, $foto];
            if ($f[7] <= 0) fail('Falta el precio de venta.');
            if (existe('productos', $id)) $pdo->prepare('UPDATE productos SET marca=?, categoria=?, tipo=?, ref=?, tallas=?, colores=?, costo=?, precio=?, stock=?, visible=?, foto=?, fotos=?, catalogo=?, descripcion=?, detalle=?, creado=COALESCE(?, creado), en_general=? WHERE id=?')->execute([...$f, $fj, $cat, $desc, detalle_in($reg), $pcreado, $eg, $id]);
            else $pdo->prepare('INSERT INTO productos (marca, categoria, tipo, ref, tallas, colores, costo, precio, stock, visible, foto, fotos, catalogo, descripcion, detalle, id, creado, en_general) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,COALESCE(?, UTC_TIMESTAMP()),?)')->execute([...$f, $fj, $cat, $desc, detalle_in($reg), $id, $pcreado, $eg]);
            break;
        }
        case 'ventas': {
            $id = id_f($reg);
            $cid = id_f($reg, 'clienteId');
            if (!existe('clientes', $cid)) fail('El cliente no existe.');
            $items = is_array($reg['items'] ?? null) ? $reg['items'] : [];
            if (!$items || count($items) > 40) fail('La venta debe tener entre 1 y 40 productos.');
            [$anF, $anM] = anulado_in($reg);
            $f = [$cid, dt_in((string)($reg['fecha'] ?? '')) ?? gmdate('Y-m-d H:i:s'), str_f($reg, 'vendedor', 60), int_f($reg, 'cuotas', 1, 5), one_of((string)($reg['entrega'] ?? ''), ENTREGAS, 'En camino'), dt_in($reg['fechaEntrega'] ?? null), str_f($reg, 'nota', 2000), $anF, $anM];
            $nuevo = !existe('ventas', $id);
            if (!$nuevo) {
                $s = $pdo->prepare('SELECT anulado_fecha FROM ventas WHERE id = ?'); $s->execute([$id]);
                $yaAnulada = (bool)$s->fetchColumn();
                $pdo->prepare('UPDATE ventas SET cliente_id=?, fecha=?, vendedor=?, cuotas=?, entrega=?, fecha_entrega=?, nota=?, anulado_fecha=?, anulado_motivo=? WHERE id=?')->execute([...$f, $id]);
                if ($anF && !$yaAnulada) historial('Venta anulada', (string)($reg['numero'] ?? $id) . ": $anM", $user['usuario']);
            } else {
                $pdo->prepare('INSERT INTO ventas (cliente_id, fecha, vendedor, cuotas, entrega, fecha_entrega, nota, anulado_fecha, anulado_motivo, id, numero) VALUES (?,?,?,?,?,?,?,?,?,?,?)')->execute([...$f, $id, next_code('venta', 'V-', 4)]);
            }
            $pdo->prepare('DELETE FROM venta_items WHERE venta_id = ?')->execute([$id]);
            $ins = $pdo->prepare('INSERT INTO venta_items (venta_id, orden, producto_id, marca, genero, tipo, ref, codigo, talla, talla_us, color, costo_u, impuesto, iva, envio, empaque, precio, pedido, guia, transportadora) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)');
            foreach (array_values($items) as $k => $it) {
                if (!is_array($it)) continue;
                $pid = preg_match('/^[a-zA-Z0-9_-]{1,20}$/', (string)($it['pid'] ?? '')) ? $it['pid'] : null;
                $precio = int_f($it, 'precio');
                if ($precio <= 0) fail('Cada producto necesita precio de venta.');
                if (trim((string)($it['pedido'] ?? '')) === '') fail('Cada producto necesita el número de orden de compra.');
                $ins->execute([$id, $k, $pid, str_f($it, 'marca', 30), one_of((string)($it['genero'] ?? ''), GENEROS, 'Unisex'), str_f($it, 'tipo', 60), str_f($it, 'ref', 120), str_f($it, 'codigo', 60), str_f($it, 'talla', 20), str_f($it, 'tallaUS', 20), str_f($it, 'color', 60), int_f($it, 'costoU'), int_f($it, 'impuesto'), int_f($it, 'iva'), int_f($it, 'envio'), int_f($it, 'empaque'), $precio, str_f($it, 'pedido', 60), str_f($it, 'guia', 80), str_f($it, 'transportadora', 60)]);
            }
            break;
        }
        case 'pagos': {
            $id = id_f($reg);
            $cid = id_f($reg, 'clienteId');
            if (!existe('clientes', $cid)) fail('El cliente no existe.');
            $total = int_f($reg, 'total'); $desc = int_f($reg, 'descuento');
            if ($total <= 0) fail('Falta el valor de la transacción.');
            if ($desc >= $total) fail('Los otros conceptos no pueden ser iguales o mayores que la transacción.');
            $vid = (string)($reg['ventaId'] ?? '');
            $vid = preg_match('/^[a-zA-Z0-9_-]{1,20}$/', $vid) && existe('ventas', $vid) ? $vid : null;
            [$anF, $anM] = anulado_in($reg);
            if (existe('pagos', $id)) {
                $s = $pdo->prepare('SELECT anulado_fecha FROM pagos WHERE id = ?'); $s->execute([$id]);
                $yaAnulado = (bool)$s->fetchColumn();
                if ($anF && !$yaAnulado) {
                    $pdo->prepare('UPDATE pagos SET anulado_fecha = ?, anulado_motivo = ? WHERE id = ?')->execute([$anF, $anM, $id]);
                    historial('Abono anulado', (string)($reg['ref'] ?? $id) . ": $anM", $user['usuario']);
                } elseif (!$anF && !$yaAnulado) {
                    // Editar un abono: la REF y la fecha de creación no cambian. Un abono anulado ya no se edita.
                    $pdo->prepare('UPDATE pagos SET cliente_id=?, fecha=?, total=?, descuento=?, medio=?, entidad=?, comp=?, obs=?, venta_id=? WHERE id=?')
                        ->execute([$cid, dt_in((string)($reg['fecha'] ?? '')) ?? gmdate('Y-m-d H:i:s'), $total, $desc, str_f($reg, 'medio', 20), str_f($reg, 'entidad', 30), str_f($reg, 'comp', 60), str_f($reg, 'obs', 500), $vid, $id]);
                }
            } else {
                $pdo->prepare('INSERT INTO pagos (id, ref, cliente_id, fecha, total, descuento, medio, entidad, comp, obs, venta_id, creado) VALUES (?,?,?,?,?,?,?,?,?,?,?,UTC_TIMESTAMP())')
                    ->execute([$id, next_code('pago', 'REF-', 6), $cid, dt_in((string)($reg['fecha'] ?? '')) ?? gmdate('Y-m-d H:i:s'), $total, $desc, str_f($reg, 'medio', 20), str_f($reg, 'entidad', 30), str_f($reg, 'comp', 60), str_f($reg, 'obs', 255), $vid]);
            }
            break;
        }
        case 'gastos': {
            $id = id_f($reg);
            [$anF, $anM] = anulado_in($reg);
            if (existe('gastos', $id)) {
                $s = $pdo->prepare('SELECT anulado_fecha FROM gastos WHERE id = ?'); $s->execute([$id]);
                $yaAnulado = (bool)$s->fetchColumn();
                if ($anF && !$yaAnulado) {
                    $pdo->prepare('UPDATE gastos SET anulado_fecha = ?, anulado_motivo = ? WHERE id = ?')->execute([$anF, $anM, $id]);
                    historial('Gasto anulado', mb_substr((string)($reg['concepto'] ?? $id), 0, 80) . ": $anM", $user['usuario']);
                } elseif (!$anF && !$yaAnulado) {
                    $monto = int_f($reg, 'monto');
                    if ($monto <= 0) fail('Falta el valor del gasto.');
                    $pdo->prepare('UPDATE gastos SET fecha=?, concepto=?, categoria=?, monto=?, medio=?, obs=? WHERE id=?')
                        ->execute([dt_in((string)($reg['fecha'] ?? '')) ?? gmdate('Y-m-d H:i:s'), str_f($reg, 'concepto', 150, true, 'el concepto'), str_f($reg, 'categoria', 40), $monto, str_f($reg, 'medio', 20), str_f($reg, 'obs', 500), $id]);
                }
            } else {
                $monto = int_f($reg, 'monto');
                if ($monto <= 0) fail('Falta el valor del gasto.');
                $pdo->prepare('INSERT INTO gastos (id, fecha, concepto, categoria, monto, medio, obs) VALUES (?,?,?,?,?,?,?)')
                    ->execute([$id, dt_in((string)($reg['fecha'] ?? '')) ?? gmdate('Y-m-d H:i:s'), str_f($reg, 'concepto', 150, true, 'el concepto'), str_f($reg, 'categoria', 40), $monto, str_f($reg, 'medio', 20), str_f($reg, 'obs', 255)]);
            }
            break;
        }
        case 'pedidos': {
            $id = id_f($reg);
            if (!existe('pedidos', $id)) fail('El pedido no existe.');
            $estado = one_of((string)($reg['estado'] ?? ''), ESTADOS_PEDIDO, 'Pendiente');
            $pdo->prepare('UPDATE pedidos SET estado = ? WHERE id = ?')->execute([$estado, $id]);
            break;
        }
        case 'ajustes': {
            $a = ajustes_get();
            unset($a['razon'], $a['nit'], $a['correo']);
            foreach (['nombre' => 120, 'responsable' => 120, 'ciudad' => 80, 'direccion' => 150] as $k => $max) $a[$k] = str_f($reg, $k, $max);
            $a['whatsapp'] = substr(preg_replace('/\D/', '', (string)($reg['whatsapp'] ?? '')), 0, 12);
            foreach (['facebook', 'instagram', 'tiktok'] as $k) { $u = str_f($reg, $k, 200); $a[$k] = preg_match('#^https://[^\s"<>]+$#', $u) ? $u : ''; }
            $a['vendedores'] = array_values(array_slice(array_filter(array_map(fn($v) => mb_substr(trim((string)$v), 0, 60), is_array($reg['vendedores'] ?? null) ? $reg['vendedores'] : [])), 0, 20));
            $cs = []; foreach ((is_array($reg['categorias'] ?? null) ? $reg['categorias'] : []) as $c) { $c = mb_substr(trim(preg_replace('/\s+/u', ' ', (string)$c)), 0, 40); if ($c !== '' && !in_array(mb_strtolower($c), array_map('mb_strtolower', $cs), true)) $cs[] = $c; }
            $a['categorias'] = $cs ? array_slice($cs, 0, 30) : CATS;
            $a['banners'] = banners_in($reg['banners'] ?? []);
            $pdo->prepare('INSERT INTO ajustes (clave, valor) VALUES (?, ?) ON DUPLICATE KEY UPDATE valor = VALUES(valor)')->execute(['negocio', json_encode($a, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)]);
            $pdo->commit();
            out(['ok' => true, 'reg' => $a]);
        }
        case 'notas': {
            // Recordatorios de Inicio: se agregan y se quitan cuando quieran.
            $id = id_f($reg);
            if (!empty($reg['borrar'])) { $pdo->prepare('DELETE FROM notas WHERE id = ?')->execute([$id]); $pdo->commit(); out(['ok' => true]); }
            $tx = mb_substr(trim(preg_replace('/\s+/u', ' ', (string)($reg['texto'] ?? ''))), 0, 200);
            if ($tx === '') fail('Escribe el recordatorio.');
            $pdo->prepare('INSERT INTO notas (id, texto, creado) VALUES (?,?,UTC_TIMESTAMP()) ON DUPLICATE KEY UPDATE texto = VALUES(texto)')->execute([$id, $tx]);
            $pdo->commit();
            out(['ok' => true, 'reg' => ['id' => $id, 'texto' => $tx]]);
        }
        case 'cobros_reset': {
            $n = $pdo->exec('UPDATE clientes SET cobrado = NULL WHERE cobrado IS NOT NULL');
            historial('Cobros reiniciados', "$n clientes", $user['usuario']);
            $pdo->commit();
            out(['ok' => true, 'n' => $n]);
        }
        case 'historial': {
            $id = id_f($reg);
            if (!existe('historial', $id)) historial(str_f($reg, 'accion', 80), str_f($reg, 'detalle', 255), $user['usuario']);
            $pdo->commit();
            out(['ok' => true]);
        }
        default:
            fail('Tabla no válida.');
    }
    $pdo->commit();
} catch (Throwable $e) {
    if ($pdo->inTransaction()) $pdo->rollBack();
    throw $e;
}
out(['ok' => true, 'reg' => leer($tabla, (string)$reg['id'])]);
