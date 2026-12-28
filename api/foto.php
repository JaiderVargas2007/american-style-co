<?php
/*
 * Sube la foto de un producto (solo administradores).
 * La imagen se vuelve a dibujar desde cero: se descarta cualquier código escondido y la ubicación GPS.
 */
require __DIR__ . '/bootstrap.php';
requireAdmin();
if ($_SERVER['REQUEST_METHOD'] !== 'POST') fail('Método no permitido.', 405);

$f = $_FILES['foto'] ?? null;
if (!$f || $f['error'] !== UPLOAD_ERR_OK) fail('No llegó la foto. Intenta de nuevo.');
if ($f['size'] > 10 * 1024 * 1024) fail('La foto pesa más de 10 MB.');
$info = @getimagesize($f['tmp_name']);
if (!$info || !in_array($info[2], [IMAGETYPE_JPEG, IMAGETYPE_PNG, IMAGETYPE_WEBP, IMAGETYPE_GIF], true)) fail('El archivo no es una imagen válida (JPG, PNG, WEBP o GIF).');

$src = @imagecreatefromstring((string)file_get_contents($f['tmp_name']));
if (!$src) fail('No se pudo leer la imagen.');
$w = imagesx($src); $h = imagesy($src);
if (($_POST['uso'] ?? '') === 'banner') { // los banners son anchos: se respeta su forma
    $k = min(1, 1800 / max($w, $h));
    $nw = (int)round($w * $k); $nh = (int)round($h * $k);
    $dst = imagecreatetruecolor($nw, $nh);
    imagefill($dst, 0, 0, imagecolorallocate($dst, 255, 255, 255));
    imagecopyresampled($dst, $src, 0, 0, 0, 0, $nw, $nh, $w, $h);
} else { // fotos de producto: todas cuadradas de 1000 x 1000, centradas y con fondo blanco
    $L = 1000; $m = 40;
    $k = min(($L - 2 * $m) / $w, ($L - 2 * $m) / $h);
    $nw = (int)round($w * $k); $nh = (int)round($h * $k);
    $dst = imagecreatetruecolor($L, $L);
    imagefill($dst, 0, 0, imagecolorallocate($dst, 255, 255, 255));
    imagecopyresampled($dst, $src, intdiv($L - $nw, 2), intdiv($L - $nh, 2), 0, 0, $nw, $nh, $w, $h);
}

$dir = dirname(__DIR__) . '/uploads/productos';
if (!is_dir($dir)) mkdir($dir, 0755, true);
$name = bin2hex(random_bytes(16));
if (function_exists('imagewebp')) { $file = "$name.webp"; imagewebp($dst, "$dir/$file", 80); }
else { $file = "$name.jpg"; imagejpeg($dst, "$dir/$file", 82); }
imagedestroy($src); imagedestroy($dst);

out(['ok' => true, 'url' => "uploads/productos/$file"]);
