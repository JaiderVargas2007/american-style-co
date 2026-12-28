# American Style Co: panel de ventas y catálogo

HTML + CSS + JavaScript (sin compilar nada) con PHP 8 y MySQL/MariaDB. Funciona igual en XAMPP (tu PC) y en Hostinger.

En GitHub Pages o abriendo `index.html` en tu PC sin PHP entra en **modo de prueba**: guarda todo solo en ese navegador (usuario `admin`, clave `asc2026`). En un dominio real ese modo no existe. Con PHP y la base de datos configurada, entra en **modo servidor** y pide el usuario que crees en el instalador.

## Probar en tu PC con XAMPP

1. Instala XAMPP (versión con PHP 8.1 o superior) y abre el panel. Enciende **Apache** y **MySQL**.
2. Copia la carpeta `asc` dentro de `C:\xampp\htdocs\` (debe quedar `C:\xampp\htdocs\asc\index.html`).
3. Entra a http://localhost/phpmyadmin
   - Pestaña **Bases de datos** → crea `asc_db` con cotejamiento `utf8mb4_unicode_ci`.
   - Entra a `asc_db` → pestaña **Importar** → elige `sql/esquema.sql` → **Importar**.
4. En la carpeta `api`, copia `config.example.php` y renómbralo `config.php`. Para XAMPP déjalo así:
   ```php
   return ['db_host' => '127.0.0.1', 'db_name' => 'asc_db', 'db_user' => 'root', 'db_pass' => ''];
   ```
5. Abre http://localhost/asc/api/instalar.php y crea el administrador (mínimo 8 caracteres).
6. Abre http://localhost/asc/ y entra con ese usuario. El catálogo público queda en http://localhost/asc/#tienda

Para empezar de cero: en phpMyAdmin borra la base `asc_db`, créala otra vez e importa `esquema.sql`.

## Si ya habías importado la base antes de diciembre de 2026

Abre phpMyAdmin → tu base → pestaña **SQL**, pega el contenido de `sql/actualizacion-2026-12.sql` y ejecútalo una sola vez. Agrega los campos nuevos (dirección del cliente, código de producto, transportadora, cobros, recordatorios, etc.). Si vas a importar la base desde cero, no hace falta.

## Subir a Hostinger

1. hPanel → **Bases de datos → MySQL**: crea la base, el usuario y la contraseña. Anota los tres (Hostinger les pone un prefijo, por ejemplo `u123456_asc`).
2. hPanel → **phpMyAdmin** de esa base → **Importar** → `sql/esquema.sql`.
3. **Administrador de archivos** → `public_html`: sube todo el contenido de la carpeta (no la carpeta en sí, salvo que quieras la app en `tudominio.com/asc`).
4. Crea `api/config.php` con los datos del paso 1 (`db_host` normalmente es `localhost`).
5. Abre `https://tudominio.com/api/instalar.php`, crea el administrador y **borra `api/instalar.php`** del servidor.
6. Activa el SSL gratis en hPanel y quita el `#` de las tres líneas de HTTPS al inicio del `.htaccess` de la raíz.
7. Comparte los catálogos desde el panel (Catálogo → Compartir este catálogo):
   - Stock: `https://tudominio.com/#tienda`
   - General: `https://tudominio.com/#tienda-general`
8. Si al subir fotos sale un error, revisa en el Administrador de archivos que la carpeta `uploads/productos` tenga permisos 755.

## Copias de seguridad

- En el panel: **Ajustes → Descargar copia de seguridad**. Baja un Excel con todo (clientes, ventas, productos vendidos, abonos, gastos, catálogo, pedidos e historial, incluidos los anulados). Recomendado: una vez por semana, guardado en el PC o en Drive.
- En hPanel → **Archivos → Copias de seguridad** también se puede descargar la base completa.

## Qué hay en cada carpeta

| Ruta | Para qué |
|---|---|
| `index.html`, `app.css`, `app.js` | La aplicación (panel y catálogo) |
| `logo/` | Logos del negocio |
| `api/` | PHP: sesión, datos, catálogo público, pedidos y fotos |
| `sql/esquema.sql` | Tablas de la base de datos |
| `uploads/productos/` | Fotos que suben desde el catálogo (se convierten a WebP) |

## Seguridad que ya trae

- Contraseñas cifradas, bloqueo de 15 minutos tras 5 intentos fallidos y cookie de sesión protegida.
- Protección CSRF en todo lo que guarda datos.
- El catálogo público solo ve productos visibles, sin costos ni cantidades. Los precios de los pedidos se toman de la base de datos, no del navegador.
- Límite de pedidos por persona (1 por minuto, 5 por hora) y trampa para robots.
- Las fotos se revisan y se vuelven a generar en el servidor; en `uploads` no se puede ejecutar código.
- Nada se borra: ventas, abonos y gastos se anulan con motivo y quedan en el historial.
- La sesión se cierra sola tras 8 horas sin usar la app.
- Política de seguridad de contenido (CSP): el navegador solo ejecuta el código propio de la app, así que un texto malicioso escrito en un pedido no puede ejecutarse.
- Archivos ocultos (`.git`, `.env`, `.gitignore`) bloqueados desde internet.
- En el dominio real no existe la versión de prueba: si el servidor falla, la página muestra "Estamos en mantenimiento" y no deja entrar.
- "Inspeccionar" solo muestra el código de la pantalla, nunca datos: todo lo privado se pide al servidor y este exige la sesión del administrador.
