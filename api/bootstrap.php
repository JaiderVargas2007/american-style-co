<?php
/* Conexión, sesión, seguridad y utilidades comunes de la API. */
declare(strict_types=1);

ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: same-origin');
header('Cache-Control: no-store');

$cfgFile = __DIR__ . '/config.php';
if (!is_file($cfgFile)) {
    http_response_code(500);
    echo json_encode(['error' => 'Falta api/config.php. Copia config.example.php como config.php y escribe los datos de la base de datos.']);
    exit;
}
$CFG = require $cfgFile;

$https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
session_name('asc_sid');
session_set_cookie_params(['lifetime' => 0, 'path' => '/', 'secure' => $https, 'httponly' => true, 'samesite' => 'Lax']);
session_start();

set_exception_handler(function (Throwable $e) {
    error_log('[ASC] ' . $e->getMessage() . ' en ' . $e->getFile() . ':' . $e->getLine());
    $msg = 'Error del servidor. Intenta de nuevo.';
    if ($e instanceof PDOException && str_contains($e->getMessage(), 'Access denied')) $msg = 'No se pudo entrar a la base de datos. Revisa api/config.php.';
    if ($e instanceof PDOException && str_contains($e->getMessage(), 'Unknown database')) $msg = 'La base de datos no existe. Créala e importa sql/esquema.sql.';
    if ($e instanceof PDOException && str_contains($e->getMessage(), "doesn't exist")) $msg = 'Faltan tablas. Importa sql/esquema.sql en phpMyAdmin.';
    http_response_code(500);
    echo json_encode(['error' => $msg], JSON_UNESCAPED_UNICODE);
    exit;
});

function db(): PDO {
    static $pdo = null;
    global $CFG;
    if ($pdo === null) {
        $pdo = new PDO(
            "mysql:host={$CFG['db_host']};dbname={$CFG['db_name']};charset=utf8mb4",
            $CFG['db_user'], $CFG['db_pass'],
            [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC, PDO::ATTR_EMULATE_PREPARES => false]
        );
        $pdo->exec("SET time_zone = '+00:00'");
    }
    return $pdo;
}

function out(array $data, int $code = 200): never {
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}
function fail(string $msg, int $code = 400): never { out(['error' => $msg], $code); }

function body(): array {
    $raw = file_get_contents('php://input') ?: '';
    if (strlen($raw) > 2_000_000) fail('Datos demasiado grandes.', 413);
    $j = json_decode($raw, true);
    return is_array($j) ? $j : [];
}

function csrf(): string {
    if (empty($_SESSION['csrf'])) $_SESSION['csrf'] = bin2hex(random_bytes(32));
    return $_SESSION['csrf'];
}

/** Exige sesión de administrador y, en escrituras, el token CSRF. */
const INACTIVIDAD = 8 * 3600; // cierra la sesión tras 8 horas sin usar la app
const SIN_LATIDO = 10 * 60;   // la app abierta avisa cada minuto; si pasan 10 min sin aviso es que la cerraron
/** Si la app se cerró (no llegan latidos), la sesión se termina. */
function sesion_viva(): bool {
    if (empty($_SESSION['uid'])) return false;
    if (time() - (int)($_SESSION['latido'] ?? 0) > SIN_LATIDO) { $_SESSION = []; session_destroy(); return false; }
    return true;
}
function requireAdmin(): array {
    if (!sesion_viva()) fail('Tu sesión terminó. Vuelve a entrar.', 401);
    $_SESSION['latido'] = time();
    if (time() - (int)($_SESSION['visto'] ?? time()) > INACTIVIDAD) { $_SESSION = []; session_destroy(); fail('Tu sesión terminó por inactividad. Vuelve a entrar.', 401); }
    $_SESSION['visto'] = time();
    if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
        $t = $_SERVER['HTTP_X_CSRF'] ?? '';
        if (!hash_equals($_SESSION['csrf'] ?? '', $t)) fail('Solicitud no válida. Recarga la página.', 403);
    }
    return ['id' => (int)$_SESSION['uid'], 'usuario' => (string)$_SESSION['usuario']];
}

/* Fechas: la app trabaja en ISO UTC; MySQL guarda DATETIME en UTC. */
function dt_in(?string $iso): ?string {
    if ($iso === null || $iso === '') return null;
    try { return (new DateTime($iso))->setTimezone(new DateTimeZone('UTC'))->format('Y-m-d H:i:s'); }
    catch (Throwable) { fail('Fecha no válida.'); }
}
function dt_out(?string $s): ?string { return $s ? str_replace(' ', 'T', $s) . '.000Z' : null; }

/* Validación sencilla de campos */
function str_f(array $r, string $k, int $max, bool $req = false, string $label = ''): string {
    $v = trim((string)($r[$k] ?? ''));
    if ($req && $v === '') fail('Falta ' . ($label ?: $k) . '.');
    return mb_substr($v, 0, $max);
}
function int_f(array $r, string $k, int $min = 0, int $max = 2_000_000_000): int {
    $v = $r[$k] ?? 0;
    if (!is_numeric($v)) $v = 0;
    return max($min, min($max, (int)round((float)$v)));
}
function id_f(array $r, string $k = 'id'): string {
    $v = (string)($r[$k] ?? '');
    if (!preg_match('/^[a-zA-Z0-9_-]{1,20}$/', $v)) fail('Identificador no válido.');
    return $v;
}
function one_of(string $v, array $ok, string $def): string { return in_array($v, $ok, true) ? $v : $def; }

/** Siguiente consecutivo (V-0001, REF-000001…) de forma segura entre varios usuarios. */
function next_code(string $nombre, string $pre, int $len): string {
    $pdo = db();
    $pdo->prepare('UPDATE contadores SET valor = LAST_INSERT_ID(valor + 1) WHERE nombre = ?')->execute([$nombre]);
    $n = (int)$pdo->query('SELECT LAST_INSERT_ID()')->fetchColumn();
    return $pre . str_pad((string)$n, $len, '0', STR_PAD_LEFT);
}

function client_ip(): string { return substr((string)($_SERVER['REMOTE_ADDR'] ?? ''), 0, 45); }
