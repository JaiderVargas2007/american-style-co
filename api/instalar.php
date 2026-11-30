<?php
/* Crea el primer usuario administrador. Solo funciona mientras no exista ningún usuario. */
declare(strict_types=1);
require __DIR__ . '/bootstrap.php';
require __DIR__ . '/modelo.php';
header('Content-Type: text/html; charset=utf-8');

$hay = (int)db()->query('SELECT COUNT(*) FROM usuarios')->fetchColumn() > 0;
$msg = '';
if (!$hay && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $u = strtolower(trim((string)($_POST['usuario'] ?? '')));
    $c = (string)($_POST['clave'] ?? '');
    $c2 = (string)($_POST['clave2'] ?? '');
    if (!preg_match('/^[a-z0-9._-]{3,40}$/', $u)) $msg = 'El usuario debe tener entre 3 y 40 letras o números, sin espacios.';
    elseif (strlen($c) < 8) $msg = 'La contraseña debe tener al menos 8 caracteres.';
    elseif ($c !== $c2) $msg = 'Las contraseñas no coinciden.';
    else {
        db()->prepare('INSERT INTO usuarios (usuario, clave, nombre) VALUES (?, ?, ?)')->execute([$u, password_hash($c, PASSWORD_DEFAULT), $u]);
        $defaults = ['nombre' => 'American Style Co', 'responsable' => '', 'ciudad' => 'Bogotá', 'direccion' => '', 'whatsapp' => '3208109722', 'facebook' => 'https://www.facebook.com/share/1HBCheonKe/', 'instagram' => 'https://www.instagram.com/american.style.co/', 'tiktok' => 'https://www.tiktok.com/@american.style.co', 'vendedores' => [], 'categorias' => CATS];
        db()->prepare('INSERT IGNORE INTO ajustes (clave, valor) VALUES (?, ?)')->execute(['negocio', json_encode($defaults, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)]);
        $hay = true;
        $msg = 'ok';
    }
}
$e = fn($s) => htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8');
?><!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Instalar American Style Co</title>
<style>body{font:16px/1.5 system-ui,sans-serif;background:#E8EDF2;color:#062A4F;margin:0;display:grid;place-items:center;min-height:100vh}form,.box{background:#fff;padding:28px;border-radius:8px;max-width:380px;width:92%}h1{margin:0 0 6px;font-size:24px}label{display:block;font-weight:700;margin-top:14px;font-size:14px}input{width:100%;box-sizing:border-box;height:46px;border:2px solid #CFD8E2;border-radius:6px;padding:0 12px;font-size:16px;margin-top:6px}button,a.b{display:block;width:100%;margin-top:20px;height:50px;border:0;border-radius:6px;background:#062A4F;color:#fff;font-weight:700;font-size:16px;cursor:pointer;text-align:center;line-height:50px;text-decoration:none}.err{color:#C24A00;font-weight:700}</style></head><body>
<?php if ($hay && $msg === 'ok'): ?>
<div class="box"><h1>Listo</h1><p>El usuario administrador quedó creado. Por seguridad, borra el archivo <b>api/instalar.php</b> del servidor.</p><a class="b" href="../">Ir a la app</a></div>
<?php elseif ($hay): ?>
<div class="box"><h1>Ya está instalado</h1><p>Ya existe un usuario administrador. Por seguridad, borra el archivo <b>api/instalar.php</b>.</p><a class="b" href="../">Ir a la app</a></div>
<?php else: ?>
<form method="post"><h1>Crear administrador</h1><p>Este será el usuario para entrar al panel.</p>
<?php if ($msg): ?><p class="err"><?= $e($msg) ?></p><?php endif; ?>
<label>Usuario<input name="usuario" required autocomplete="username" value="<?= $e($_POST['usuario'] ?? '') ?>"></label>
<label>Contraseña (mínimo 8)<input name="clave" type="password" required autocomplete="new-password"></label>
<label>Repite la contraseña<input name="clave2" type="password" required autocomplete="new-password"></label>
<button>Crear administrador</button></form>
<?php endif; ?>
</body></html>
