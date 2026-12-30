<?php
/* Inicio y cierre de sesión. GET ?accion=estado · POST ?accion=login · POST ?accion=logout */
require __DIR__ . '/bootstrap.php';

$accion = $_GET['accion'] ?? 'estado';

if ($accion === 'latido') { // la app sigue abierta
    $viva = sesion_viva();
    if ($viva) $_SESSION['latido'] = time();
    out(['logueado' => $viva]);
}

if ($accion === 'estado') {
    sesion_viva();
    $hayUsuarios = (int)db()->query('SELECT COUNT(*) FROM usuarios')->fetchColumn() > 0;
    out(['modo' => 'servidor', 'logueado' => !empty($_SESSION['uid']), 'usuario' => $_SESSION['usuario'] ?? null, 'csrf' => csrf(), 'instalado' => $hayUsuarios]);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') fail('Método no permitido.', 405);

if ($accion === 'logout') {
    $_SESSION = [];
    session_destroy();
    out(['ok' => true]);
}

if ($accion === 'login') {
    $b = body();
    $usuario = strtolower(trim((string)($b['usuario'] ?? '')));
    $clave = (string)($b['clave'] ?? '');
    if ($usuario === '' || $clave === '') fail('Escribe usuario y contraseña.');

    $st = db()->prepare('SELECT * FROM usuarios WHERE usuario = ?');
    $st->execute([$usuario]);
    $u = $st->fetch();

    if ($u && $u['bloqueado_hasta'] && strtotime($u['bloqueado_hasta'] . ' UTC') > time()) {
        fail('Demasiados intentos. Espera 15 minutos y vuelve a intentar.', 429);
    }
    if (!$u || !password_verify($clave, $u['clave'])) {
        if ($u) {
            $intentos = (int)$u['intentos'] + 1;
            $bloqueo = $intentos >= 5 ? gmdate('Y-m-d H:i:s', time() + 900) : null;
            db()->prepare('UPDATE usuarios SET intentos = ?, bloqueado_hasta = ? WHERE id = ?')->execute([$bloqueo ? 0 : $intentos, $bloqueo, $u['id']]);
        }
        usleep(400000);
        fail('Usuario o contraseña incorrectos.', 401);
    }
    db()->prepare('UPDATE usuarios SET intentos = 0, bloqueado_hasta = NULL WHERE id = ?')->execute([$u['id']]);
    if (password_needs_rehash($u['clave'], PASSWORD_DEFAULT)) {
        db()->prepare('UPDATE usuarios SET clave = ? WHERE id = ?')->execute([password_hash($clave, PASSWORD_DEFAULT), $u['id']]);
    }
    session_regenerate_id(true);
    $_SESSION['uid'] = (int)$u['id'];
    $_SESSION['usuario'] = $u['usuario'];
    $_SESSION['visto'] = time();
    $_SESSION['latido'] = time();
    unset($_SESSION['csrf']);
    out(['ok' => true, 'usuario' => $u['usuario'], 'csrf' => csrf()]);
}

fail('Acción no válida.');
