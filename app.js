{
/* =========================================================
   American Style Co · panel de ventas, cartera y catálogo
   Datos en el navegador (localStorage). En producción: API PHP + MySQL.
   ========================================================= */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (sel) => [...document.querySelectorAll(sel)];
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = (v) => String(v ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const has = (txt, q) => norm(txt).includes(norm(q));
const cop = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });
const money = (v) => cop.format(Math.round(v || 0)).replace(/\s/g, '');
const pct = (v) => (isFinite(v) ? (v * 100).toFixed(1).replace('.', ',') : '0') + ' %';
const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const DIA = 86400000;
const fdate = (iso) => { const d = new Date(iso); return `${d.getDate()} ${MES[d.getMonth()].slice(0, 3)} ${d.getFullYear() !== new Date().getFullYear() ? d.getFullYear() : ''}`.trim(); };
const fdateL = (iso) => { const d = new Date(iso); return `${d.getDate()} de ${MES[d.getMonth()]} de ${d.getFullYear()}`; };
const fdateS = (iso) => { const d = new Date(iso); return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`; };
const isoDay = (d = new Date()) => { const x = new Date(d); x.setMinutes(x.getMinutes() - x.getTimezoneOffset()); return x.toISOString().slice(0, 10); };
const fromDay = (s, h = '12:00') => new Date(`${s}T${h || '12:00'}:00`).toISOString();
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);
const num = (x) => +String(x ?? '').replace(/\D/g, '') || 0;
const fmtIn = (v) => (v ? Number(v).toLocaleString('es-CO') : '');
/** Cuántos dígitos hay antes del cursor (los puntos de miles no cuentan). */
const digitosAntes = (el) => el.value.slice(0, el.selectionStart ?? el.value.length).replace(/\D/g, '').length;
/** Pone el cursor justo después de esos mismos dígitos, aunque se hayan agregado o quitado puntos. */
function cursorTras(el, d) { let i = 0, c = 0; const v = el.value; while (i < v.length && c < d) { if (/\d/.test(v[i])) c++; i++; } try { el.setSelectionRange(i, i); } catch {} }
const MEDIOS = ['Bre-B', 'Transferencia', 'Efectivo'];
const GMEDIOS = [...MEDIOS, 'Saldo en caja', 'Tarjeta de crédito'];
const GCATS = ['Empaques', 'Envíos', 'Publicidad', 'Nómina', 'Equipos', 'Administrativos', 'Papelería', 'Servicios', 'Logísticos', 'Compras', 'Otros'];
const TRANSP = ['Coordinadora', 'Deblex'];
const GENEROS = ['Hombre', 'Mujer', 'Unisex'];
const ENTIDADES = ['Falabella', 'Nequi', 'BBVA', 'Daviplata', 'Efectivo', 'Otra'];
const COLORES = ['Negro', 'Blanco', 'Gris', 'Gris oscuro', 'Azul', 'Azul oscuro', 'Azul claro', 'Verde', 'Verde oliva', 'Verde militar', 'Café', 'Beige', 'Khaki', 'Arena', 'Rojo', 'Vinotinto', 'Naranja', 'Amarillo', 'Rosado', 'Morado', 'Camuflado', 'Multicolor'];
const ANIOS = (fechas) => [...new Set([String(new Date().getFullYear()), ...fechas.filter(Boolean).map((f) => String(new Date(f).getFullYear()))])].sort().reverse();
const chipRow = (label, k, opts, cur) => `<div class="field" style="margin-top:10px">${label}<div class="chips">${opts.map(([v, l]) => `<button class="${String(cur) === String(v) ? 'on' : ''}" data-act="set" data-k="${k}" data-v="${esc(v)}">${esc(l)}</button>`).join('')}</div></div>`;
/** Filtro de mes y año: cur es 'todo', '2026' o '2026-03'. */
const enMesAnio = (iso, cur) => cur === 'todo' || (cur.length === 4 ? String(new Date(iso).getFullYear()) === cur : isoDay(iso).slice(0, 7) === cur);
const mesAnioUI = (k, cur, fechas) => { const y = cur === 'todo' ? '' : cur.slice(0, 4); return chipRow('Año', k, [['todo', 'Todos'], ...ANIOS(fechas).map((a) => [a, a])], y || 'todo') + (y ? chipRow('Mes', k, [[y, 'Todo el año'], ...MES.map((m, i) => [`${y}-${String(i + 1).padStart(2, '0')}`, m.slice(0, 1).toUpperCase() + m.slice(1, 3)])], cur) : ''); };
const ORIGENES = ['Referido', 'Contacto directo', 'Redes sociales', 'Otro'];
const MARCAS = ['Columbia', '5.11', 'Otra'];
const CATS = ['Ropa', 'Calzado', 'Accesorios', 'Gorras'];
const cats = () => (Array.isArray(db.ajustes?.categorias) && db.ajustes.categorias.length ? db.ajustes.categorias : CATS);
const TIPOS = ['Zapatillas', 'Botas', 'Gorra', 'Buso', 'Morral', 'Polo', 'Camisa manga corta', 'Camisa manga larga', 'Camiseta', 'Pantalón', 'Chaqueta', 'Chaqueta impermeable', 'Cinturón', 'Parche', 'Reloj', 'Gafas', 'Llavero', 'Riñonera', 'Medias', 'Otro'];
const ENTREGAS = ['En camino', 'Entregado'];
const EMPAQUE = 4000;
/* Equivalencias de calzado tomadas de sus propios registros (COL ↔ USA). */
const TALLAS = {
  Hombre: [[6.5, 36], [7, 37], [7.5, 38], [8, 39], [8.5, 40], [9, 41], [9.5, 42], [10, 43], [11, 44], [12, 45], [13, 46]],
  get Unisex() { return this.Hombre; },
  Mujer: [[5, 35], [5.5, 35.5], [6, 36], [6.5, 36.5], [7, 37], [7.5, 38], [8, 39], [8.5, 39.5], [9, 40], [10, 41]],
};
const pnum = (x) => { const n = parseFloat(String(x).replace(',', '.')); return isFinite(n) ? n : null; };
const toCol = (g, us) => { const n = pnum(us); const r = TALLAS[g]?.find(([u]) => u === n); return r ? String(r[1]).replace('.', ',') : ''; };
/* Listas de tallas: "39, 40" ↔ "8, 8.5". Se separan con coma y espacio, o con / o ;. */
const splitT = (x) => String(x || '').split(/\s*[;/]\s*|,\s+/).map((t) => t.trim()).filter(Boolean);
const convLista = (g, x, fn) => { const ts = splitT(x); if (!ts.length) return ''; const r = ts.map((t) => fn(GENEROS.includes(g) && g !== 'Unisex' ? g : 'Hombre', t)); return r.every(Boolean) ? r.map((t) => t.replace(',', '.')).join(', ') : ''; };
const transpDe = (i) => (i.transportadora || '').trim();
const transpGrupo = (t) => (!t ? '' : TRANSP.find((x) => norm(x) === norm(t)) || 'Otra');
const toUs = (g, col) => { const n = pnum(col); const r = TALLAS[g]?.find(([, c]) => c === n); return r ? String(r[0]).replace('.', ',') : ''; };
const catDe = (p) => (p.catalogo === 'general' ? 'general' : 'stock');
const paraDe = (p) => (GENEROS.includes(p.genero) ? p.genero : '');
const enCatalogo = (p, K) => catDe(p) === K || (K === 'general' && catDe(p) === 'stock' && !!p.enGeneral);
const disponibleEn = (p, K) => catDe(p) === 'general' || (K === 'general' && p.enGeneral) || p.stock > 0;
const disponible = (p) => disponibleEn(p, ui.tK || 'stock');
const fotosDe = (p) => (Array.isArray(p.fotos) && p.fotos.length ? p.fotos : p.foto ? [{ url: p.foto }] : []);
const clampN = (v, a, b, d) => { const n = +v; return isFinite(n) ? Math.min(b, Math.max(a, n)) : d; };
/** Encuadre de una foto: recortada o completa, con zoom y punto de enfoque, igual en tarjetas y vistas. */
const fotoStyle = (f) => { const x = clampN(f.x, 0, 100, 50), y = clampN(f.y, 0, 100, 50), z = clampN(f.zoom, 1, 3, 1); return `object-fit:${f.fit === 'contain' ? 'contain' : 'cover'};object-position:${x}% ${y}%;transform:scale(${z});transform-origin:${x}% ${y}%`; };
const fotoImg = (f, alt) => `<img src="${esc(f.url)}" alt="${esc(alt)}" style="${fotoStyle(f)}" loading="lazy" draggable="false">`;
const portada = (p) => { const f = fotosDe(p)[0]; return f ? fotoImg(f, `${p.tipo} ${p.ref}`) : '<img class="mono" src="logo/mono-azul.png" alt="">'; };
const minPrice = (c) => Math.ceil(c / 0.75 / 1000) * 1000;
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); return true; } catch { return false; } }, del(k) { try { localStorage.removeItem(k); } catch {} } };
const sget = (k) => { try { return sessionStorage.getItem(k); } catch { return null; } };
const sset = (k, v) => { try { sessionStorage.setItem(k, v); } catch {} };
/** La contraseña se escribe en una casilla que el navegador no guarda ni rellena (se ve con puntos igual). */
const CLAVE_OCULTA = typeof CSS !== 'undefined' && CSS.supports && CSS.supports('-webkit-text-security', 'disc');
const KEY = 'asc_live_v2';

/* ---------- Tema claro / oscuro ---------- */
const applyTheme = () => { const t = store.get('asc_theme'); if (t) document.documentElement.dataset.theme = t; };
const isDark = () => (document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')) === 'dark';
const themeBtn = () => `<button class="tbtn" data-act="theme" aria-label="${isDark() ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}" title="${isDark() ? 'Modo claro' : 'Modo oscuro'}">${isDark()
  ? '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>'
  : '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>'}</button>`;
applyTheme();

/* ---------- Datos de ejemplo ---------- */
const ago = (n, h = 10) => { const d = new Date(); d.setDate(d.getDate() - n); d.setHours(h, (n * 7) % 60, 0, 0); return d.toISOString(); };
const item = (o) => ({ marca: 'Columbia', genero: 'Hombre', tipo: '', ref: '', codigo: '', talla: '', tallaUS: '', color: '', transportadora: '', costoU: 0, impuesto: 0, iva: 0, envio: 0, empaque: EMPAQUE, precio: 0, pedido: '', guia: '', ...o });
function seed() {
  const c = (id, n, nombre, tel, ciudad, unidad, origen, ref, d) => ({ id, codigo: 'CLI-' + String(n).padStart(4, '0'), nombre, telefono: tel, cedula: '', ciudad, unidad, origen, ref, obs: '', creado: ago(d) });
  const clientes = [
    c('c1', 1, 'Carlos Rodríguez', '3100000001', 'Bogotá', 'Constructora Andina', 'Referido', 'Andrés Martínez', 420),
    c('c2', 2, 'Laura Gómez', '3100000002', 'Medellín', '', 'Redes sociales', '', 200),
    c('c3', 3, 'Andrés Martínez', '3100000003', 'Bogotá', 'Clínica del Norte', 'Contacto directo', '', 500),
    c('c4', 4, 'Diana Castro', '3100000004', 'Villavicencio', 'Transportes del Llano', 'Referido', 'Laura Gómez', 130),
    c('c5', 5, 'Julián Pérez', '3100000005', 'San José del Guaviare', '', 'Referido', 'Diana Castro', 150),
    c('c6', 6, 'Mónica Herrera', '3100000006', 'Bogotá', '', 'Contacto directo', '', 20),
    c('c7', 7, 'Sergio Caraballo', '3100000007', 'Arauca', 'Ferretería El Puerto', 'Referido', 'Carlos Rodríguez', 60),
  ];
  const p = (id, marca, cat0, tipo, ref, tallas, colores, costo, precio, stock, d, categoria = cat0 === 'Caballeros' || cat0 === 'Damas' ? 'Ropa' : cat0, genero = cat0 === 'Damas' ? 'Mujer' : cat0 === 'Caballeros' ? 'Hombre' : 'Unisex') => ({ id, marca, categoria, genero, tipo, ref, tallas, colores, costo, precio, stock, visible: true, foto: '', fotos: [], catalogo: 'stock', descripcion: '', creado: ago(d) });
  const productos = [
    p('p1', '5.11', 'Accesorios', 'Morral', 'RUSH 24 2.0 · 37 L', '37 L', 'Negro, café', 478400, 650000, 3, 30),
    p('p2', 'Columbia', 'Calzado', 'Zapatillas', 'Terrastride ARO', '38, 39, 41', 'Negro', 274000, 366000, 2, 29),
    p('p3', 'Columbia', 'Caballeros', 'Buso', 'Steens Mountain 2.0', 'S, M, L', 'Negro, verde', 151000, 210000, 5, 25),
    p('p4', 'Columbia', 'Caballeros', 'Camisa manga corta', 'PFG Tamiami II', 'M, L', 'Azul', 118000, 160000, 1, 20),
    p('p5', '5.11', 'Accesorios', 'Cinturón', 'Skyhawk 1,5"', 'M, L', 'Negro', 125000, 180000, 0, 15),
    p('p6', 'Columbia', 'Gorras', 'Gorra', 'PFG Fish Flag', 'Única', 'Azul oscuro', 89000, 150000, 4, 12),
    p('p7', 'Columbia', 'Damas', 'Buso', 'Benton Springs', 'S, M', 'Negro, verde', 147000, 200000, 2, 10),
    p('p8', 'Columbia', 'Calzado', 'Botas', 'Konos TRS OutDry Mid', '39, 40, 41', 'Negro', 377000, 520000, 0, 8),
    { ...p('p9', '5.11', 'Caballeros', 'Pantalón', 'Stryke', '30, 32, 34, 36', 'Negro, khaki', 0, 420000, 0, 6), catalogo: 'general', descripcion: 'Pantalón táctico con tela elástica y bolsillos de carga. Se pide por encargo.' },
    { ...p('p10', 'Columbia', 'Damas', 'Chaqueta impermeable', 'Arcadia II', 'S, M, L', 'Negro, azul', 0, 480000, 0, 5), catalogo: 'general', descripcion: 'Chaqueta impermeable y liviana, con capucha que se guarda en el cuello.' },
  ];
  const v = (id, n, cid, d, items, cuotas, entrega, vendedor = '') => ({ id, numero: 'V-' + String(n).padStart(4, '0'), clienteId: cid, fecha: ago(d), vendedor, items, cuotas, entrega, fechaEntrega: entrega === 'Entregado' ? ago(Math.max(0, d - 6)) : '', nota: '' });
  const ventas = [
    v('v1', 1, 'c3', 400, [item({ tipo: 'Buso', ref: 'Steens Mountain 2.0', talla: 'M', color: 'Negro', costoU: 147000, precio: 210000, pedido: '111-0853372-6811454' })], 2, 'Entregado'),
    v('v2', 2, 'c1', 380, [item({ marca: '5.11', tipo: 'Morral', ref: 'RUSH 72 2.0 · 55 L', color: 'Verde', costoU: 550000, precio: 720000 })], 5, 'Entregado'),
    v('v3', 3, 'c5', 140, [item({ tipo: 'Botas', ref: 'Konos TRS OutDry Mid', talla: '41', tallaUS: '9', color: 'Negro', costoU: 373000, precio: 520000 }), item({ tipo: 'Gorra', ref: 'PFG Fish Flag', talla: 'Única', costoU: 85000, precio: 150000 })], 5, 'Entregado'),
    v('v4', 4, 'c4', 95, [item({ tipo: 'Camisa manga larga', ref: 'Sharptail', talla: 'M', color: 'Verde', costoU: 178000, precio: 250000 })], 3, 'Entregado'),
    v('v5', 5, 'c1', 40, [item({ marca: '5.11', tipo: 'Morral', ref: 'RUSH 24 2.0 · 37 L', color: 'Negro', costoU: 528500, impuesto: 36986, envio: 86000, precio: 900000, pedido: '20101534092' }), item({ tipo: 'Zapatillas', ref: 'Terrastride ARO', talla: '41', tallaUS: '9', color: 'Negro', costoU: 270000, precio: 350000 })], 4, 'Entregado'),
    v('v6', 6, 'c2', 25, [item({ tipo: 'Gorra', ref: 'PFG gorra de malla', talla: 'S/M', color: 'Café', costoU: 52000, precio: 120000 })], 1, 'Entregado'),
    v('v8', 8, 'c7', 50, [item({ marca: '5.11', tipo: 'Polo', ref: 'Professional', talla: 'L', color: 'Negro', costoU: 175000, precio: 300000 })], 3, 'Entregado'),
    v('v7', 7, 'c6', 6, [item({ tipo: 'Polo', ref: 'Utilizer', talla: 'L', color: 'Azul', costoU: 98000, precio: 160000 })], 3, 'En camino'),
  ];
  let r = 0;
  const pg = (cid, d, total, desc, medio, entidad, comp, obs = '', ventaId = '') => ({ id: uid(), ref: 'REF-' + String(++r).padStart(6, '0'), clienteId: cid, fecha: ago(d, 9 + (d % 9)), total, descuento: desc, medio, entidad, comp, obs, ventaId, creado: ago(d, 9 + (d % 9)) });
  const pagos = [
    pg('c3', 398, 110000, 0, 'Efectivo', 'Efectivo', ''), pg('c3', 370, 100000, 0, 'Transferencia', 'Nequi', 'M22347269'),
    pg('c1', 378, 150000, 0, 'Bre-B', 'Falabella', '53513'), pg('c1', 340, 225000, 25000, 'Bre-B', 'Falabella', '16176', '5.000 YouTube y 20.000 aguacate'), pg('c1', 300, 150000, 0, 'Transferencia', 'Nequi', 'M01153828'), pg('c1', 260, 220000, 0, 'Bre-B', 'BBVA', '03030'),
    pg('c5', 138, 200000, 0, 'Transferencia', 'Nequi', 'M00657032'), pg('c5', 100, 168000, 18000, 'Transferencia', 'Nequi', 'M04759478', 'Pago envío 18.000 Interrapidísimo'),
    pg('c4', 70, 100000, 0, 'Efectivo', 'Efectivo', ''), pg('c7', 45, 100000, 0, 'Bre-B', 'Falabella', '37909'),
    pg('c1', 40, 300000, 0, 'Bre-B', 'Falabella', '505448'), pg('c1', 12, 250000, 0, 'Transferencia', 'Nequi', 'M11351919'),
    pg('c2', 25, 120000, 0, 'Bre-B', 'NU', '950640'),
    pg('c6', 6, 60000, 0, 'Transferencia', 'Daviplata', '334346'),
  ];
  const gastos = [
    { id: 'g1', fecha: ago(300), concepto: 'Empaques bolsas', categoria: 'Empaques', monto: 2357150, medio: 'Transferencia', obs: '' },
    { id: 'g2', fecha: ago(45), concepto: 'Empaques cajas', categoria: 'Empaques', monto: 1350500, medio: 'Transferencia', obs: '' },
    { id: 'g3', fecha: ago(28), concepto: 'Logo', categoria: 'Publicidad', monto: 200000, medio: 'Efectivo', obs: '' },
    { id: 'g4', fecha: ago(3), concepto: 'Tarjetas de presentación', categoria: 'Publicidad', monto: 130000, medio: 'Efectivo', obs: '' },
  ];
  return { v: 2, clientes, productos, ventas, pagos, gastos, pedidos: [], historial: [], notas: [], ajustes: { nombre: 'American Style Co', responsable: '', ciudad: 'Bogotá', direccion: '', whatsapp: '3208109722', facebook: 'https://www.facebook.com/share/1HBCheonKe/', instagram: 'https://www.instagram.com/american.style.co/', tiktok: 'https://www.tiktok.com/@american.style.co', vendedores: [], categorias: [...CATS], banners: { stock: [], general: [] } } };
}
const vacio = () => { const s = seed(); return { ...s, clientes: [], productos: [], ventas: [], pagos: [], gastos: [], pedidos: [], historial: [] }; };
let db;
try { db = JSON.parse(store.get(KEY)); } catch { db = null; }
if (!db || db.v !== 2) db = seed();
{ /* datos guardados antes de configurar el negocio: completa WhatsApp, redes y categorías */
  const d = seed().ajustes, a = (db.ajustes = { ...d, ...db.ajustes });
  ['whatsapp', 'facebook', 'instagram', 'tiktok'].forEach((k) => { if (!a[k]) a[k] = d[k]; });
  if (!Array.isArray(a.categorias) || !a.categorias.length) a.categorias = [...CATS];
  if (!a.banners || typeof a.banners !== 'object') a.banners = { stock: [], general: [] };
  /* Caballeros y Damas pasan a ser el campo Para (Hombre/Mujer); la categoría queda como Ropa. */
  if (a.categorias.some((c) => c === 'Caballeros' || c === 'Damas')) {
    db.productos.forEach((x) => { if (x.categoria === 'Caballeros' || x.categoria === 'Damas') { if (!x.genero) x.genero = x.categoria === 'Damas' ? 'Mujer' : 'Hombre'; x.categoria = 'Ropa'; } });
    a.categorias = [...new Set(a.categorias.map((c) => (c === 'Caballeros' || c === 'Damas' ? 'Ropa' : c)))];
  }
  delete a.razon; delete a.nit; delete a.correo;
  db.ventas.forEach((v) => { if (v.entrega === 'Pedido') v.entrega = 'En camino'; });
  if (!Array.isArray(db.notas)) db.notas = [];
  db.clientes.forEach((c) => { if (c.cobrado === undefined) c.cobrado = ''; });
  /* La guía vieja guardaba el nombre de la transportadora: pasa a su casilla. */
  const moverGuia = (i) => { if (!i.transportadora && i.guia && !/\d/.test(i.guia)) { i.transportadora = i.guia; i.guia = ''; } };
  db.ventas.forEach((v) => v.items.forEach(moverGuia)); db.productos.forEach(moverGuia);
  db.productos.forEach((x) => { if (!x.catalogo) x.catalogo = 'stock'; if (!Array.isArray(x.fotos)) x.fotos = x.foto ? [{ url: x.foto }] : []; });
}
/* MODE 'demo': todo en este navegador. MODE 'server': API PHP + MySQL (Hostinger o XAMPP). */
let MODE = 'demo', CSRF = '', SESION = false, catLoaded = false;
const save = () => { if (MODE === 'server') return; if (!store.set(KEY, JSON.stringify(db))) toast('No hay espacio en el navegador. Usa fotos más livianas.'); };
async function api(path, data, method = 'POST') {
  let res;
  try { res = await fetch('api/' + path, { method, credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-CSRF': CSRF }, body: method === 'GET' ? undefined : JSON.stringify(data || {}) }); }
  catch { throw new Error('No hay conexión con el servidor.'); }
  const j = await res.json().catch(() => ({ error: 'El servidor respondió algo inesperado.' }));
  if (res.status === 401 && SESION) { SESION = false; toast('Tu sesión terminó. Vuelve a entrar.'); render(); }
  if (!res.ok || j.error) throw new Error(j.error || 'No se pudo completar.');
  return j;
}
async function cargarDatos() { const d = await api('datos.php', null, 'GET'); db = { ...vacio(), ...d, ajustes: { ...vacio().ajustes, ...d.ajustes } }; if (!db.ajustes.banners || Array.isArray(db.ajustes.banners)) db.ajustes.banners = { stock: [], general: [] }; }
async function cargarCatalogo() { const d = await api('catalogo.php', null, 'GET'); db.productos = d.productos.map((x) => ({ ...x, stock: x.disponible ? 1 : 0, visible: true, fotos: Array.isArray(x.fotos) ? x.fotos : x.foto ? [{ url: x.foto }] : [] })); db.ajustes = { ...db.ajustes, ...d.negocio }; catLoaded = true; }
/** Guarda un registro. En servidor espera la respuesta (que trae los consecutivos) y la mezcla. */
async function put(tabla, reg) {
  if (MODE !== 'server') { save(); return reg; }
  try { const r = await api('guardar.php', { tabla, reg }); if (r.reg) Object.assign(reg, r.reg); return reg; }
  catch (e) { toast(e.message); try { await cargarDatos(); } catch {} render(); throw e; }
}
const log = (accion, detalle) => { const h = { id: uid(), fecha: new Date().toISOString(), accion, detalle }; db.historial.unshift(h); if (MODE === 'server') api('guardar.php', { tabla: 'historial', reg: h }).catch(() => {}); };
save();

/* ---------- Cálculos ---------- */
/* Cuenta de empaques: lo que cada venta aparta para empaque (ya va en el costo del producto)
   menos lo gastado en la categoría Empaques. Por eso los gastos de empaques no se restan otra vez de la ganancia. */
const esEmpaque = (g) => norm(g.categoria || '') === 'empaques';
const gastosNegocio = (arr) => vivas(arr).filter((g) => !esEmpaque(g));
function cuentaEmpaques(dentro = () => true) {
  const entra = vivas(db.ventas).filter((v) => dentro(v.fecha)).reduce((a, v) => a + v.items.reduce((t, i) => t + (+i.empaque || 0), 0), 0);
  const sale = vivas(db.gastos).filter((g) => esEmpaque(g) && dentro(g.fecha)).reduce((a, g) => a + g.monto, 0);
  return { entra, sale, saldo: entra - sale };
}
const empaqueBox = (E, titulo, nota) => `<div class="empq"><div class="empq-h"><b>${titulo}</b><span class="hint" style="margin:0">${nota}</span></div><div class="empq-n"><div><small>Apartado en ventas</small><b class="x">${money(E.entra)}</b></div><div><small>Gastado en empaques</small><b class="x">${money(E.sale)}</b></div><div><small>${E.saldo < 0 ? 'Por recuperar con ventas' : 'Disponible para empaques'}</small><b class="x ${E.saldo < 0 ? 'money-debt' : 'money-ok'}">${money(Math.abs(E.saldo))}</b></div></div></div>`;
const costoItem = (i) => (i.costoU || 0) + (i.impuesto || 0) + (+i.iva || 0) + (i.envio || 0) + (i.empaque || 0);
const tot = (v) => v.items.reduce((s, i) => s + (i.precio || 0), 0);
const cost = (v) => v.items.reduce((s, i) => s + costoItem(i), 0);
const abono = (p) => Math.max(0, (p.total || 0) - (p.descuento || 0));
const vivas = (arr) => arr.filter((x) => !x.anulado);
const cli = (id) => db.clientes.find((c) => c.id === id);
const nextCode = (arr, f, pre, len = 4) => pre + String(arr.reduce((m, x) => Math.max(m, parseInt(String(x[f]).replace(/\D/g, ''), 10) || 0), 0) + 1).padStart(len, '0');
const descItem = (i) => [i.tipo, i.ref].filter(Boolean).join(' ') + (i.codigo ? ` (cód. ${i.codigo})` : '') + (i.talla ? `, talla ${i.talla}${i.tallaUS && i.tallaUS !== i.talla ? ` (USA ${i.tallaUS})` : ''}` : i.tallaUS ? `, talla US ${i.tallaUS}` : '') + (i.color ? `, ${i.color.toLowerCase()}` : '');

/** Reparte los abonos de un cliente entre sus ventas: primero a la venta indicada, si no a la más antigua con saldo. */
function cuenta(cid) {
  const vs = vivas(db.ventas).filter((v) => v.clienteId === cid).sort((a, b) => a.fecha.localeCompare(b.fecha));
  const ps = vivas(db.pagos).filter((p) => p.clienteId === cid).sort((a, b) => a.fecha.localeCompare(b.fecha));
  const m = new Map(vs.map((v) => [v.id, { v, total: tot(v), pagado: 0, abonos: [] }]));
  let favor = 0;
  for (const p of ps) {
    let rest = abono(p);
    const order = [...(p.ventaId && m.has(p.ventaId) ? [m.get(p.ventaId)] : []), ...[...m.values()].filter((x) => x.v.id !== p.ventaId)];
    for (const x of order) {
      if (rest <= 0) break;
      const falta = x.total - x.pagado; if (falta <= 0) continue;
      const a = Math.min(falta, rest); x.pagado += a; rest -= a; x.abonos.push({ p, monto: a });
    }
    favor += rest;
  }
  const comprado = vs.reduce((s, v) => s + tot(v), 0), pagado = ps.reduce((s, p) => s + abono(p), 0);
  return { ventas: m, comprado, pagado, saldo: Math.max(0, comprado - pagado), favor: Math.max(0, pagado - comprado), ultimoPago: ps.at(-1)?.fecha, ps, vs };
}
/** Semáforo: días desde el último pago (o desde la venta más antigua con saldo si nunca ha pagado). */
function mora(cid, cu = cuenta(cid)) {
  if (cu.saldo <= 0) return { nivel: 'paz', label: 'Paz y salvo', dias: 0, color: '#0A7D50' };
  const pend = [...cu.ventas.values()].filter((x) => x.total > x.pagado).map((x) => x.v.fecha).sort()[0];
  const desde = cu.ultimoPago && cu.ultimoPago > pend ? cu.ultimoPago : pend;
  const dias = Math.floor((Date.now() - new Date(desde)) / DIA);
  if (dias < 30) return { nivel: 'verde', label: 'Al día', dias, color: '#0A7D50' };
  if (dias < 60) return { nivel: 'amarillo', label: '1 mes sin pagar', dias, color: '#E0B000' };
  if (dias < 90) return { nivel: 'naranja', label: '2 meses sin pagar', dias, color: '#C24A00' };
  return { nivel: 'rojo', label: `${Math.floor(dias / 30)} meses sin pagar`, dias, color: '#B3261E' };
}
const pill = (m) => `<span class="pill p-${m.nivel}">${esc(m.label)}</span>`;
const punches = (n, max, total = Math.max(max, n)) => `<span class="punch" aria-label="${n} de ${max} abonos">${Array.from({ length: Math.min(total, 8) }, (_, i) => `<i class="${i < n ? (i >= max ? 'over' : 'on') : ''}"></i>`).join('')}</span>`;

/* ---------- Estado de la interfaz ---------- */
const ui = { periodo: 'mes', vfiltro: 'todas', ventrega: 'todas', gcat: 'Todas', vtransp: 'Todas', kcobro: 'todos', vanio: 'todo', vmarca: 'Todas', ames: 'todo', amedio: 'Todos', aent: 'Todas', pmes: 'todo', pord: 'recientes', vq: '', vper: 'mes', vdesde: isoDay(new Date(Date.now() - 6 * DIA)), vhasta: isoDay(), cq: '', cfiltro: 'Todos', canio: 'Todos', ganio: 'Todos', pq: '', pfiltro: 'Todo', pcat: 'stock', gal: 0, pmarca: 'Todas', ppara: 'Todos', ptipo: 'Todos', kmes: 'todo', cliAnio: 'todo', rinv: 'normal', kfiltro: 'todos', kq: '', mfiltro: 'todo', mq: '', mlim: 60, aq: '', alim: 60,
  r: { per: 'mes', desde: isoDay(new Date(Date.now() - 29 * DIA)), hasta: isoDay(), marca: 'Todas' }, t: { q: '', cat: 'Todo', marca: 'Todas', para: 'Todos', tipo: 'Todos' } };
let draft = null, cart = [];
const logged = () => (MODE === 'server' ? SESION : true);
const toast = (t) => { const el = document.createElement('div'); el.className = 'cookie'; el.style.bottom = '90px'; el.setAttribute('role', 'status'); el.textContent = t; document.body.appendChild(el); setTimeout(() => el.remove(), 3200); };

/* ---------- Navegación ---------- */
const route = () => (location.hash || '#inicio').slice(1);
const PUBLIC = ['tienda', 'tienda-general', 'terminos', 'privacidad', 'cookies'];
const go = (h) => { if (location.hash === '#' + h) render(true); else location.hash = h; };
window.addEventListener('hashchange', () => { closeModal(); if (route().startsWith('cliente-') && ui.cliPrev !== route()) { ui.cliAnio = 'todo'; ui.cliPrev = route(); } if (draft?.editId && route() !== 'nueva') draft = null; render(true); });
const NAV = [['inicio', 'Inicio'], ['ventas', 'Ventas'], ['abonos', 'Abonos'], ['cartera', 'Cartera'], ['clientes', 'Clientes'], ['movimientos', 'Movimientos'], ['catalogo', 'Catálogo'], ['pedidos', 'Pedidos del catálogo'], ['gastos', 'Gastos'], ['reportes', 'Reportes'], ['ajustes', 'Ajustes']];
const section = (r) => r.startsWith('venta-') || r === 'nueva' ? 'ventas' : r.startsWith('cliente-') ? 'cartera' : r;

function shell(content, active) {
  const pend = db.pedidos.filter((p) => p.estado === 'Pendiente').length;
  return `<div class="app">
    <aside class="side"><img src="logo/logo-blanco.png" alt="American Style Co">
      ${NAV.map(([h, l]) => `<a href="#${h}" class="${active === h ? 'on' : ''}">${l}${h === 'pedidos' && pend ? `<span class="badge">${pend}</span>` : ''}</a>`).join('')}
      <a href="#nueva" class="new">Registrar venta</a>
      <a href="#tienda" target="_self">Ver catálogo público</a>
      <button data-act="theme">${isDark() ? 'Modo claro' : 'Modo oscuro'}</button>
      ${MODE === 'server' ? '<button data-act="logout">Cerrar sesión</button>' : ''}</aside>
    <main class="main">${content}</main>
    <nav class="nav" aria-label="Menú">
      <a href="#inicio" class="${active === 'inicio' ? 'on' : ''}">Inicio</a>
      <a href="#ventas" class="${active === 'ventas' ? 'on' : ''}">Ventas</a>
      <a href="#nueva" class="plus" aria-label="Registrar venta">+</a>
      <a href="#cartera" class="${active === 'cartera' ? 'on' : ''}">Cartera</a>
      <button data-act="menu" class="${['inicio', 'ventas', 'cartera'].includes(active) ? '' : 'on'}">Más${pend ? ` (${pend})` : ''}</button>
    </nav></div>`;
}
const band = (inner, opts = {}) => `<header class="band"><div class="topbar">${opts.back ? `<a href="#${opts.back}" style="font-weight:700;text-decoration:none">‹ ${esc(opts.backLabel || 'Volver')}</a>` : '<img class="lg" src="logo/logo-blanco.png" alt="American Style Co">'}<span style="flex:1"></span>${themeBtn()}</div>${inner}</header><div class="perf"></div>`;
const searchBox = (key, val, ph) => `<label class="search"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#4A5D73" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input data-in="${key}" value="${esc(val)}" placeholder="${esc(ph)}" aria-label="${esc(ph)}"></label>`;
const tabs = (key, opts, cur) => `<div class="tabs">${opts.map(([k, l]) => `<button class="${cur === k ? 'on' : ''}" data-act="set" data-k="${key}" data-v="${esc(k)}">${l}</button>`).join('')}</div>`;
const skeleton = () => `<div class="band" style="height:150px"></div><div class="perf"></div><div class="wrap" style="display:flex;flex-direction:column;gap:12px;margin-top:16px"><div class="sk" style="height:22px;width:60%"></div><div class="sk" style="height:58px"></div><div class="sk" style="height:120px"></div><div class="sk" style="height:120px"></div></div>`;
let rvn = 0; const rv = () => `rv" style="animation-delay:${(rvn++) * 60}ms`;

/* ---------- Inicio ---------- */
function inRange(iso, per) {
  const d = new Date(iso), n = new Date();
  if (per === 'todo') return true;
  if (per === 'semana') return n - d < 7 * DIA;
  if (per === 'año') return d.getFullYear() === n.getFullYear();
  return d.getFullYear() === n.getFullYear() && d.getMonth() === n.getMonth();
}
function vInicio() {
  const now = new Date(), P = ui.periodo;
  const vs = vivas(db.ventas).filter((v) => inRange(v.fecha, P));
  const vendido = vs.reduce((s, v) => s + tot(v), 0), util = vs.reduce((s, v) => s + tot(v) - cost(v), 0);
  const gastos = gastosNegocio(db.gastos).filter((g) => inRange(g.fecha, P)).reduce((s, g) => s + g.monto, 0);
  const cobrado = vivas(db.pagos).filter((p) => inRange(p.fecha, P)).reduce((s, p) => s + abono(p), 0);
  const cart_ = db.clientes.map((c) => { const cu = cuenta(c.id); return { c, cu, m: mora(c.id, cu) }; }).filter((x) => x.cu.saldo > 0).sort((a, b) => b.m.dias - a.m.dias);
  const porCobrar = cart_.reduce((s, x) => s + x.cu.saldo, 0);
  const meses = Array.from({ length: 12 }, (_, m) => vivas(db.ventas).filter((v) => { const d = new Date(v.fecha); return d.getFullYear() === now.getFullYear() && d.getMonth() === m; }).reduce((s, v) => s + tot(v) - cost(v), 0));
  const max = Math.max(...meses, 1);
  const titulo = { semana: 'Utilidad de los últimos 7 días', mes: `Utilidad de ${MES[now.getMonth()]}`, año: `Utilidad de ${now.getFullYear()}`, todo: 'Utilidad total' }[P];
  const cnt = (n) => cart_.filter((x) => x.m.nivel === n).length;
  const pend = db.pedidos.filter((p) => p.estado === 'Pendiente').length;
  rvn = 0;
  const pendL = db.pedidos.filter((p) => p.estado === 'Pendiente').sort((a, b) => b.fecha.localeCompare(a.fecha));
  return shell(`${band(`<div class="lbl">${titulo}</div><div class="x big" data-count="${util}">$0</div>`)}
  <div class="wrap">
    <section class="notas sec" aria-label="Recordatorios"><div class="notas-h"><b>Recordatorios</b>${(db.notas || []).length ? `<span class="hint" style="margin:0">${db.notas.length}</span>` : ''}</div>
      ${(db.notas || []).length ? `<ul>${db.notas.map((n) => `<li><span class="grow">${esc(n.texto)}</span><button class="nota-x" data-act="notaDel" data-id="${n.id}" aria-label="Quitar recordatorio: ${esc(n.texto)}" title="Quitar">✕</button></li>`).join('')}</ul>` : ''}
      <form id="fNota" class="nota-add"><input name="t" maxlength="200" placeholder="Agregar un recordatorio, por ejemplo: llamar a Laura el viernes" autocomplete="off"><button class="btn sm solid">Agregar</button></form></section>
    ${pendL.length ? `<a class="aviso sec" href="#pedidos"><span class="aviso-n x">${pendL.length}</span><span class="grow"><b>${pendL.length === 1 ? 'Tienes un pedido nuevo del catálogo' : `Tienes ${pendL.length} pedidos nuevos del catálogo`}</b><br><span style="font-size:14px">${esc(pendL.slice(0, 3).map((p) => `${p.numero} de ${p.nombre}`).join(', '))}${pendL.length > 3 ? '…' : ''}. ${pendL.length === 1 ? 'Revísalo para aprobarlo o rechazarlo.' : 'Revísalos para aprobarlos o rechazarlos.'}</span></span><span aria-hidden="true" style="font-size:22px">›</span></a>` : ''}
    ${tabs('periodo', [['semana', 'Semana'], ['mes', 'Mes'], ['año', 'Año'], ['todo', 'Todo']], P)}
    <div class="stats" style="margin-top:12px">
      <div><small>Vendido</small><b class="x" data-count="${vendido}">$0</b></div>
      <div><small>Cobrado</small><b class="x money-ok" data-count="${cobrado}">$0</b></div>
      <div><small>Gastos</small><b class="x" data-count="${gastos}">$0</b></div>
      <div><small>Utilidad menos gastos</small><b class="x" data-count="${util - gastos}">$0</b></div>
    </div>
    
    <div class="cols">
      <div>
        <div class="sec" style="display:flex;flex-direction:column;gap:10px">
          <a href="#nueva" class="btn solid bigb">Registrar venta <span aria-hidden="true" style="font-size:24px">+</span></a>
          <div class="btns"><button class="btn" data-act="pago">Registrar abono</button><button class="btn" data-act="gasto">Registrar gasto</button></div>
        </div>
        <section class="sec"><div class="sechead"><h2 class="x">Por cobrar</h2><span class="x money-debt" style="font-size:20px">${money(porCobrar)}</span></div>
          <div class="sema">${[['verde', 'Al día', '#0A7D50'], ['amarillo', '1 mes', '#E0B000'], ['naranja', '2 meses', '#C24A00'], ['rojo', '3 o más', '#B3261E']].map(([k, l, c]) => `<a href="#cartera" data-act="set" data-k="kfiltro" data-v="${k}" style="--c:${c};text-decoration:none;background:var(--card);border-radius:6px;padding:12px 14px;border-top:6px solid ${c};color:var(--ink)"><b class="x" style="font-size:24px;display:block">${cnt(k)}</b><span style="font-size:13px">${l}</span></a>`).join('')}</div>
          <div style="margin-top:10px"><div class="panel ${rv()}">${cart_.slice(0, 5).map(({ c, cu, m }) => `<a class="row" href="#cliente-${c.id}"><span class="dot" style="background:${m.color}"></span><div class="grow"><div class="t">${esc(c.nombre)}</div><div class="s">Debe ${money(cu.saldo)}. ${cu.ultimoPago ? `Último pago ${fdate(cu.ultimoPago)}` : 'Sin pagos'}</div></div>${pill(m)}</a>`).join('') || '<div class="row">Nadie debe en este momento.</div>'}
          ${cart_.length > 5 ? `<a class="row" href="#cartera" style="font-weight:700;color:var(--link)">Ver los ${cart_.length} clientes con saldo</a>` : ''}</div></div>
        </section>
      </div>
      <div>
        <section class="sec"><div class="sechead"><h2 class="x">Utilidad por mes</h2><span style="color:var(--mut)">${now.getFullYear()}</span></div>
          <div class="panel pad ${rv()}"><div class="chart">${meses.map((v, i) => `<div class="${i === now.getMonth() ? 'cur' : ''}" title="${MES[i]}: ${money(v)}" style="height:${v > 0 ? Math.max(3, v / max * 100) : 1}%;animation-delay:${250 + i * 50}ms"></div>`).join('')}</div>
          <div class="months">${MES.map((m) => `<span>${m.slice(0, 3)}</span>`).join('')}</div><a href="#reportes" style="display:inline-block;margin-top:12px;font-weight:700">Ver reportes completos</a></div>
        </section>
        <section class="sec"><div class="sechead"><h2 class="x">Últimos movimientos</h2><a href="#movimientos" style="font-weight:700">Ver todos</a></div>
          ${movimientos().slice(0, 6).map((m) => movRow(m)).join('') || '<p>Aún no hay movimientos.</p>'}
        </section>
      </div>
    </div>
  </div>`, 'inicio');
}

/* ---------- Movimientos (todo, sin borrar nada) ---------- */
function movimientos() {
  return [
    ...db.ventas.map((v) => ({ f: v.fecha, tipo: 'venta', t: `Venta ${v.numero}, ${cli(v.clienteId)?.nombre ?? 'cliente'}`, s: v.items.map(descItem).join(' + '), m: money(tot(v)), c: '', h: 'venta-' + v.id, an: v.anulado })),
    ...db.pagos.map((p) => ({ f: p.fecha, tipo: 'abono', t: `Abono ${p.ref}, ${cli(p.clienteId)?.nombre ?? 'cliente'}`, s: `${p.medio}${p.entidad && p.entidad !== p.medio ? ' ' + p.entidad : ''}${p.comp ? `, comprobante ${p.comp}` : ''}${p.descuento ? `. Transacción ${money(p.total)}, otros conceptos ${money(p.descuento)}` : ''}`, m: '+' + money(abono(p)), c: 'money-ok', h: 'cliente-' + p.clienteId, an: p.anulado })),
    ...db.ventas.filter((v) => v.entrega === 'Entregado' && v.fechaEntrega && !v.anulado).map((v) => ({ f: v.fechaEntrega, tipo: 'entrega', t: `Entregada ${v.numero}, ${cli(v.clienteId)?.nombre ?? 'cliente'}`, s: v.items.map(descItem).join(' + '), m: '✓', c: 'money-ok', h: 'venta-' + v.id, an: null })),
    ...db.clientes.filter((c) => c.creado).map((c) => ({ f: c.creado, tipo: 'cliente', t: `Cliente nuevo: ${c.nombre}`, s: [c.codigo, c.origen + (c.ref ? ` por ${c.ref}` : ''), c.ciudad].filter(Boolean).join(', '), m: '', c: '', h: 'cliente-' + c.id, an: null })),
    ...db.productos.filter((p) => catDe(p) === 'stock' && p.creado).map((p) => ({ f: p.creado, tipo: 'stock', t: `Producto en stock: ${p.tipo} ${p.ref}`, s: [p.marca, p.pedido ? `orden ${p.pedido}` : '', p.codigo ? `código ${p.codigo}` : '', `${p.stock} en stock`].filter(Boolean).join(', '), m: money(p.precio), c: '', h: 'catalogo', an: null })),
    ...db.gastos.map((g) => ({ f: g.fecha, tipo: 'gasto', t: `Gasto: ${g.concepto}`, s: `${g.categoria || 'Sin categoría'}, ${g.medio}`, m: '−' + money(g.monto), c: 'money-debt', h: 'gastos', an: g.anulado })),
  ].sort((a, b) => b.f.localeCompare(a.f));
}
const movRow = (m) => `<a class="mov ${m.an ? '' : ''}" href="#${m.h}"><div class="grow"><div style="font-weight:600" class="${m.an ? 'void' : ''}">${esc(m.t)}</div><div style="font-size:13px;color:var(--mut)">${fdate(m.f)}. ${esc(m.s)}${m.an ? ` <b class="warn">Anulado: ${esc(m.an.motivo)}</b>` : ''}</div></div><span class="x num ${m.an ? 'void' : m.c}">${m.m}</span></a>`;
function vMovimientos() {
  const q = ui.mq;
  const list = movimientos().filter((m) => ui.mfiltro === 'todo' || (ui.mfiltro === 'anulados' ? m.an : m.tipo === ui.mfiltro)).filter((m) => !q || has(`${m.t} ${m.s}`, q));
  return shell(`${band(`<h1 class="x">Movimientos</h1><div style="font-size:17px;font-weight:600;margin-top:6px">Todo lo registrado, de todos los clientes. Lo anulado se conserva tachado.</div>${searchBox('mq', ui.mq, 'Cliente, REF, número de venta o comprobante')}`)}
  <div class="wrap">${tabs('mfiltro', [['todo', 'Todo'], ['venta', 'Ventas'], ['abono', 'Abonos'], ['gasto', 'Gastos'], ['entrega', 'Entregas'], ['cliente', 'Clientes'], ['stock', 'Catálogo de stock'], ['anulados', 'Anulados']], ui.mfiltro)}
    <p style="color:var(--mut);font-size:14px">${list.length} movimientos</p>
    <div>${list.slice(0, ui.mlim).map(movRow).join('') || '<p>No hay movimientos con ese filtro.</p>'}</div>
    ${list.length > ui.mlim ? `<button class="btn sec" data-act="more" data-k="mlim">Ver más</button>` : ''}
    <section class="sec"><h2 class="x" style="font-size:17px">Registro de cambios</h2><p style="color:var(--mut);font-size:14px;margin:4px 0 10px">Quién hizo qué y cuándo: anulaciones, ediciones y aprobaciones.</p>
      <div class="panel">${db.historial.slice(0, 30).map((h) => `<div class="row"><div class="grow"><div class="t">${esc(h.accion)}</div><div class="s">${fdate(h.fecha)}. ${esc(h.detalle)}</div></div></div>`).join('') || '<div class="row">Sin cambios registrados.</div>'}</div></section>
  </div>`, 'movimientos');
}

/* ---------- Ventas ---------- */
function enPeriodo(iso, per, desde, hasta) {
  const d = new Date(iso), n = new Date(), day = (x) => isoDay(x);
  if (per === 'todo') return true;
  if (per === 'hoy') return day(d) === day(n);
  if (per === 'ayer') return day(d) === day(new Date(n - DIA));
  if (per === 'semana') { const lu = new Date(n); lu.setHours(0, 0, 0, 0); lu.setDate(lu.getDate() - ((lu.getDay() + 6) % 7)); return d >= lu; }
  if (per === 'mes') return d.getFullYear() === n.getFullYear() && d.getMonth() === n.getMonth();
  if (per === 'año') return d.getFullYear() === n.getFullYear();
  return day(d) >= desde && day(d) <= hasta;
}
function vVentas() {
  const q = ui.vq;
  const list = [...db.ventas].sort((a, b) => b.fecha.localeCompare(a.fecha)).filter((v) => enPeriodo(v.fecha, ui.vper, ui.vdesde, ui.vhasta)).filter((v) => enMesAnio(v.fecha, ui.vanio)).filter((v) => ui.vmarca === 'Todas' || v.items.some((i) => i.marca === ui.vmarca)).filter((v) => ui.vtransp === 'Todas' || v.items.some((i) => transpGrupo(transpDe(i)) === ui.vtransp)).map((v) => { const cu = cuenta(v.clienteId), x = cu.ventas.get(v.id); return { v, x }; })
    .filter(({ v, x }) => ui.vfiltro === 'todas' || (ui.vfiltro === 'anuladas' ? v.anulado : !v.anulado && (ui.vfiltro === 'debe' ? x && x.total > x.pagado : x && x.total <= x.pagado)))
    .filter(({ v }) => !q || has(`${v.numero} ${cli(v.clienteId)?.nombre} ${v.items.map((i) => descItem(i) + ' ' + i.pedido + ' ' + (i.codigo || '') + ' ' + (i.guia || '') + ' ' + transpDe(i)).join(' ')}`, q));
  const ent = (v) => (v.entrega === 'Entregado' ? 'Entregado' : 'En camino');
  const cuentaEnt = (k) => list.filter(({ v }) => !v.anulado && ent(v) === k).length;
  const lista = list.filter(({ v }) => ui.ventrega === 'todas' || (!v.anulado && ent(v) === ui.ventrega));
  rvn = 0;
  return shell(`${band(`<h1 class="x">Ventas</h1>${searchBox('vq', ui.vq, 'Cliente, número, producto o pedido')}`)}
  <div class="wrap">${tabs('vper', [['hoy', 'Hoy'], ['ayer', 'Ayer'], ['semana', 'Esta semana'], ['mes', 'Este mes'], ['año', 'Este año'], ['todo', 'Todas las fechas'], ['rango', 'Elegir fechas']], ui.vper)}
    ${ui.vper === 'rango' ? `<div class="two"><label class="field">Desde<input type="date" data-in="vdesde" value="${ui.vdesde}"></label><label class="field">Hasta<input type="date" data-in="vhasta" value="${ui.vhasta}"></label></div>` : ''}
    ${mesAnioUI('vanio', ui.vanio, db.ventas.map((v) => v.fecha))}
    ${chipRow('Marca', 'vmarca', [['Todas', 'Todas'], ...MARCAS.map((m) => [m, m === '5.11' ? '5.11 Tactical' : m])], ui.vmarca)}
    ${chipRow('Transportadora', 'vtransp', [['Todas', 'Todas'], ...TRANSP.map((t) => [t, t]), ['Otra', 'Otra']], ui.vtransp)}
    <div class="chips" style="margin-top:12px">${[['todas', 'Todas'], ['debe', 'Con saldo'], ['pagadas', 'Pagadas'], ['anuladas', 'Anuladas']].map(([k, l]) => `<button class="${ui.vfiltro === k ? 'on' : ''}" data-act="set" data-k="vfiltro" data-v="${k}">${l}</button>`).join('')}</div>
    <div class="field" style="margin-top:12px">Entrega<div class="chips">${[['todas', 'Todas'], ['En camino', `En camino (${cuentaEnt('En camino')})`], ['Entregado', `Entregado (${cuentaEnt('Entregado')})`]].map(([k, l]) => `<button class="${ui.ventrega === k ? 'on' : ''}" data-act="set" data-k="ventrega" data-v="${k}">${l}</button>`).join('')}</div></div>
    ${(() => { const vv = lista.filter(({ v }) => !v.anulado), its = vv.flatMap(({ v }) => v.items);
      const S = (k) => its.reduce((a, i) => a + (+i[k] || 0), 0), tv = vv.reduce((a, { v }) => a + tot(v), 0), tu = vv.reduce((a, { v }) => a + tot(v) - cost(v), 0);
      return `<div class="stats sec"><div><small>Ventas</small><b class="x">${vv.length}</b></div><div><small>Productos</small><b class="x">${its.length}</b></div><div><small>Vendido</small><b class="x">${money(tv)}</b></div><div><small>Precio de compra</small><b class="x">${money(S('costoU'))}</b></div><div><small>Impuesto</small><b class="x">${money(S('impuesto'))}</b></div><div><small>IVA</small><b class="x">${money(S('iva'))}</b></div><div><small>Envío</small><b class="x">${money(S('envio'))}</b></div><div><small>Empaque</small><b class="x">${money(S('empaque'))}</b></div><div><small>Ganancia</small><b class="x money-ok">${money(tu)}</b></div></div>`; })()}
    <a href="#nueva" class="btn solid sec">Registrar venta</a>
    <div class="panel" style="margin-top:16px">${lista.map(({ v, x }) => { const s = x ? x.total - x.pagado : 0; return `<a class="row ${rv()}" href="#venta-${v.id}">
      <div class="grow"><div class="t ${v.anulado ? 'void' : ''}"><span class="x">${v.numero}</span> ${esc(cli(v.clienteId)?.nombre ?? 'Cliente eliminado')}</div><div class="s">${fdate(v.fecha)}. ${esc(v.items.map(descItem).join(' + '))}</div>
      <div class="s">${v.anulado ? '<b class="warn">Anulada</b>' : s > 0 ? `<span class="money-debt">Debe ${money(s)}</span>` : '<span class="money-ok">Pagada</span>'}. ${v.anulado ? '' : ent(v) === 'Entregado' ? '<b class="money-ok">✓ Entregado</b>' : '<b class="encamino">● En camino</b>'}</div></div>
      ${v.anulado ? '' : punches(x?.abonos.length || 0, v.cuotas)}<span class="x num" style="min-width:96px;text-align:right">${money(tot(v))}</span></a>`; }).join('') || `<div class="row">No hay ventas con ese filtro.</div>`}</div>
  </div>`, 'ventas');
}

function cliResults(q, act, max = 8) {
  if (!q) return `<div class="row" style="color:var(--mut)">Escribe para buscar entre ${db.clientes.length} clientes.</div>`;
  const l = db.clientes.filter((c) => has(`${c.nombre} ${c.telefono} ${c.unidad} ${c.ciudad} ${c.codigo} ${c.cedula}`, q)).sort((a, b) => a.nombre.localeCompare(b.nombre));
  return l.slice(0, max).map((c) => { const s = cuenta(c.id).saldo; return `<button type="button" class="row" style="border-left:0;border-right:0;border-bottom:0;background:none;cursor:pointer" data-act="${act}" data-id="${c.id}"><div class="grow"><div class="t">${esc(c.nombre)}</div><div class="s">${esc([c.unidad, c.ciudad, c.telefono].filter(Boolean).join(', '))}</div></div><span class="x num ${s ? 'money-debt' : 'money-ok'}">${s ? money(s) : 'Al día'}</span></button>`; }).join('')
    + (l.length > max ? `<div class="row s">${l.length - max} más. Escribe más letras para afinar.</div>` : '') || '<div class="row">No hay clientes con ese nombre. Créalo con el botón de abajo.</div>';
}
function newDraft() {
  return { cq: '', clienteId: '', fecha: isoDay(), vendedor: '', items: [item({})], cuotas: 5, inicial: '', medio: 'Bre-B', entidad: 'Falabella', comp: '', entrega: 'En camino', nota: '', err: '', pedidoId: '', editId: '' };
}
function vNueva() {
  if (!draft) draft = newDraft();
  const d = draft, T = d.items.reduce((s, i) => s + (i.precio || 0), 0), C = d.items.reduce((s, i) => s + costoItem(i), 0);
  const ini = num(d.inicial);
  const plan = !T ? '' : d.cuotas === 1 ? `Un solo pago de ${money(T)}.` : `${ini ? `Abono inicial de ${money(ini)}. ` : ''}Quedan ${money(T - ini)} en ${d.cuotas - (ini ? 1 : 0)} abonos de aproximadamente ${money((T - ini) / Math.max(1, d.cuotas - (ini ? 1 : 0)))}.`;
  const f = (i, k, label, o = {}) => `<label class="field" style="margin-top:10px">${label}<input ${o.n ? 'class="x" inputmode="numeric"' : ''} data-in="it.${i}.${k}" value="${esc(o.n ? fmtIn(d.items[i][k]) : d.items[i][k] ?? '')}" ${o.ph ? `placeholder="${esc(o.ph)}"` : ''} ${o.list ? `list="${o.list}"` : ''}${o.req && d.err && !String(d.items[i][k] ?? '').trim() ? ' aria-invalid="true" style="border-color:var(--debt)"' : ''}>${o.hint ? `<span class="hint">${o.hint}</span>` : ''}</label>`;
  return shell(`${band(d.editId ? `<h1 class="x">Editar venta</h1><div style="font-size:19px;font-weight:700;margin-top:6px">${esc(db.ventas.find((x) => x.id === d.editId)?.numero || '')}</div>` : `<h1 class="x">Nueva venta</h1><div style="font-size:19px;font-weight:700;margin-top:6px">${nextCode(db.ventas, 'numero', 'V-')}${d.pedidoId ? ', desde un pedido del catálogo' : ''}</div>`, { back: d.editId ? 'venta-' + d.editId : 'ventas', backLabel: d.editId ? 'Volver a la venta' : 'Ventas' })}
  <datalist id="tipos">${TIPOS.map((t) => `<option value="${t}">`).join('')}</datalist><datalist id="colores">${COLORES.map((t) => `<option value="${t}">`).join('')}</datalist>
  <div class="wrap fgrid" style="padding-bottom:120px">
    <section class="sec"><h2 class="x">Cliente y fecha</h2>
      ${d.clienteId ? (() => { const c = cli(d.clienteId), cu = cuenta(d.clienteId); return `<div class="panel pad" style="margin-top:10px;display:flex;align-items:center;gap:12px;flex-wrap:wrap"><div class="grow"><div style="font-weight:700;font-size:17px">${esc(c?.nombre)}</div><div style="font-size:13px;color:var(--mut)">${esc([c?.codigo, c?.unidad, c?.ciudad].filter(Boolean).join(', '))}. Debe ${money(cu.saldo)}</div></div>${pill(mora(d.clienteId, cu))}<button class="btn sm" data-act="clearCli">Cambiar</button></div>`; })()
        : `<label class="search" style="background:var(--card);color:var(--ink);border:2px solid var(--line)"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input data-in="d.cq" value="${esc(d.cq || '')}" placeholder="Buscar cliente por nombre, teléfono o unidad" aria-label="Buscar cliente" style="color:var(--ink)"></label>
        <div class="panel" style="margin-top:8px">${cliResults(d.cq, 'pickCli')}</div>`}
      <button class="btn" style="margin-top:10px" data-act="cliente">Cliente nuevo</button>
      <label class="field">Fecha de la venta<input type="date" data-in="d.fecha" value="${d.fecha}"><span class="hint">Puedes registrar ventas de días o años anteriores.</span></label>
    </section>
    <section class="sec"><h2 class="x">Productos</h2><p style="color:var(--mut);margin:4px 0 0;font-size:14px">Escribe el producto como lo pediste al proveedor. Si está en stock, puedes tomarlo del catálogo.</p>
      ${d.items.map((it, i) => { const c = costoItem(it), m = it.precio ? (it.precio - c) / it.precio : 0; return `<div class="panel pad" style="margin-top:12px">
        <div style="display:flex;justify-content:space-between;align-items:center"><b>Producto ${i + 1}${it.pid ? ', del stock' : ''}</b>${d.items.length > 1 ? `<button class="btn danger sm" data-act="delItem" data-i="${i}">Quitar</button>` : ''}</div>
        <div class="field" style="margin-top:10px">Marca<div class="chips">${MARCAS.map((mk) => `<button class="${it.marca === mk ? 'on' : ''}" data-act="itMarca" data-i="${i}" data-v="${mk}">${mk}</button>`).join('')}</div></div>
        ${f(i, 'pedido', 'N.º de orden de compra (obligatorio)', { ph: '111-1541253-7489013', hint: 'El número del pedido al proveedor. Sin él no se guarda la venta.', req: 1 })}
        <div class="two">${f(i, 'tipo', 'Tipo de producto', { list: 'tipos', ph: 'Zapatillas, gorra…', hint: 'Qué es: zapatillas, buso, morral…' })}${f(i, 'ref', 'Modelo o referencia', { ph: 'Terrastride ARO', hint: 'El nombre del modelo como sale en la tienda del proveedor.' })}</div>
        ${f(i, 'codigo', 'Código de producto', { ph: 'BM0712-010', hint: 'El código o SKU que trae la etiqueta o la página del proveedor.' })}
        <div class="field" style="margin-top:10px">Para<div class="chips">${GENEROS.map((g) => `<button class="${it.genero === g ? 'on' : ''}" data-act="itGen" data-i="${i}" data-v="${g}">${g}</button>`).join('')}</div></div>
        <div class="two">${f(i, 'talla', 'Talla Colombia', { ph: '39, M, única' })}${f(i, 'tallaUS', 'Talla US', { ph: '8, M' })}</div>
        <p class="hint" style="margin:6px 0 0;font-size:13px;color:var(--mut)">En calzado escribe una de las dos y la otra se llena sola${it.genero === 'Unisex' ? ' (unisex usa la tabla de hombre)' : ''}. <button class="btn sm" style="min-height:32px" data-act="tallas" data-v="${it.genero === 'Mujer' ? 'Mujer' : 'Hombre'}">Ver tabla de tallas</button></p>
        ${f(i, 'color', 'Color', { list: 'colores', ph: 'Negro', hint: 'Elige de la lista o escribe otro.' })}
        <h3 style="margin:16px 0 0;font-size:15px">Costos</h3>
        <div class="two">${f(i, 'costoU', 'Precio de compra', { n: 1, hint: 'Lo que pagaste en la tienda (Amazon, 5.11…).' })}${f(i, 'impuesto', 'Impuesto', { n: 1, hint: 'El impuesto de esa compra, si hubo.' })}</div>
        <div class="two">${f(i, 'iva', 'IVA', { n: 1, hint: 'El IVA que cobra la tienda o página, si lo cobra. Se suma al costo.' })}<span></span></div>
        <div class="two">${f(i, 'envio', 'Envío', { n: 1, hint: 'Lo que costó traerlo: casillero o transportadora.' })}${f(i, 'guia', 'Número de guía', { ph: '7500123456' })}</div>
        ${f(i, 'transportadora', 'Transportadora', { ph: 'Escribe o elige una' })}<div class="chips" style="margin-top:6px" aria-label="Transportadoras sugeridas">${TRANSP.map((t) => `<button class="${norm(transpDe(it)) === norm(t) ? 'on' : ''}" data-act="itTransp" data-i="${i}" data-v="${t}">${t}</button>`).join('')}<span class="hint" style="align-self:center;margin:0">Sugeridas</span></div>
        ${f(i, 'empaque', 'Empaque', { n: 1, hint: 'Caja o bolsa. $4.000 por defecto.' })}
        <div class="note">${it.costoU ? `Costo total <b class="num">${money(c)}</b>. Con 25 % de margen se vendería en <b class="num">${money(minPrice(c))}</b>. <button class="btn sm" data-act="usar25" data-i="${i}">Usar este precio</button>` : 'Escribe el precio de compra para calcular el costo total y el precio sugerido con 25 % de margen.'}</div>
        <label class="field">Precio de venta (lo eliges tú)<input class="x" inputmode="numeric" data-in="it.${i}.precio" value="${fmtIn(it.precio)}" style="font-size:20px"></label>
        ${it.precio && c ? `<p style="margin:6px 0 0;font-size:14px" class="${m < 0.25 ? 'warn' : 'money-ok'}">Ganancia ${money(it.precio - c)}, ${pct(m)}${m < 0.25 ? '. Está por debajo del 25 % de referencia.' : ''}</p>` : ''}
      </div>`; }).join('')}
      <div class="btns" style="margin-top:12px"><button class="btn" data-act="addItem">Agregar otro producto</button><button class="btn" data-act="fromStock">Tomar del stock</button></div>
    </section>
    <section class="sec"><h2 class="x">Abonos</h2>
      <div class="field">¿En cuántos abonos lo va a pagar? (máximo 5)<div class="chips">${[1, 2, 3, 4, 5].map((k) => `<button class="${d.cuotas === k ? 'on' : ''}" style="width:52px" data-act="cuotas" data-v="${k}" aria-label="${k} abonos">${k}</button>`).join('')}</div></div>
      ${d.editId ? '<p class="note">Los abonos de esta venta se manejan en Abonos. Aquí solo cambias los productos, el plan y la entrega.</p>' : `<label class="field">Abono que deja hoy (opcional)<input class="x" inputmode="numeric" data-in="d.inicial" value="${fmtIn(d.inicial)}" placeholder="0"><span class="hint">Los demás abonos se registran después en Abonos, con su fecha real.</span></label>`}
      ${ini && !d.editId ? `<div class="field">Medio de pago<div class="chips">${MEDIOS.map((m) => `<button class="${d.medio === m ? 'on' : ''}" data-act="dset" data-k="medio" data-v="${m}">${m}</button>`).join('')}</div></div>
      <div class="field">Entidad<div class="chips">${ENTIDADES.map((m) => `<button class="${d.entidad === m ? 'on' : ''}" data-act="dset" data-k="entidad" data-v="${m}">${m}</button>`).join('')}</div></div>
      <label class="field">Comprobante<input data-in="d.comp" value="${esc(d.comp)}" placeholder="Opcional"></label>` : ''}
      ${plan && !d.editId ? `<div class="note">${plan}</div>` : ''}
    </section>
    <section class="sec"><h2 class="x">Entrega</h2><div class="seg" style="margin-top:10px">${ENTREGAS.map((e) => `<button class="${d.entrega === e ? (e === 'Entregado' ? 'ok' : 'camino') : ''}" data-act="dset" data-k="entrega" data-v="${e}">${e}</button>`).join('')}</div>
      <label class="field">Observaciones<textarea data-in="d.nota" placeholder="Opcional">${esc(d.nota)}</textarea></label></section>
    ${d.err ? `<p class="err" role="alert">${esc(d.err)}</p>` : ''}
  </div>
  <div class="sticky"><div class="grow"><div style="font-size:13px;color:var(--mut)">Total${T ? `, ganancia ${money(T - C)}` : ''}</div><div class="x" style="font-size:24px">${money(T)}</div></div>${d.editId ? `<a class="btn" href="#venta-${d.editId}">Cancelar</a>` : ''}<button class="btn solid" data-act="guardarVenta">${d.editId ? 'Guardar cambios' : 'Guardar venta'}</button></div>`, 'ventas');
}

function vVenta(id) {
  const v = db.ventas.find((x) => x.id === id);
  if (!v) return shell(`${band('<h1 class="x">Venta no encontrada</h1>', { back: 'ventas', backLabel: 'Ventas' })}<div class="wrap sec"><a class="btn" href="#ventas">Volver</a></div>`, 'ventas');
  const c = cli(v.clienteId), cu = cuenta(v.clienteId), x = cu.ventas.get(v.id) || { total: tot(v), pagado: 0, abonos: [] };
  const T = tot(v), C = cost(v), S = Math.max(0, x.total - x.pagado), idx = 0;
  const n = Math.max(v.cuotas, x.abonos.length);
  return shell(`${band(`<div class="lbl">Venta</div><div class="x big">${v.numero}</div>`, { back: 'ventas', backLabel: 'Ventas' })}
  <div class="wrap fgrid" style="margin-top:16px;padding-bottom:110px">
    ${v.anulado ? `<p class="note warn" style="font-size:15px">Venta anulada el ${fdate(v.anulado.fecha)}. Motivo: ${esc(v.anulado.motivo)}. No suma en reportes ni en la cuenta del cliente.</p>` : ''}
    <article class="ticket rv ${v.anulado ? 'void' : ''}">
      <div class="tk"><div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px"><div><div style="font-size:18px;font-weight:700">${esc(c?.nombre ?? 'Cliente eliminado')}</div><div style="color:var(--mut)">${fdateL(v.fecha)}</div></div>
        <span class="pill" style="background:${v.anulado ? '#4A5D73' : S > 0 ? '#C24A00' : '#0A7D50'};color:#fff">${v.anulado ? 'Anulada' : S > 0 ? 'Debe' : 'Pagada'}</span></div>
        ${c ? `<a href="#cliente-${c.id}" style="display:inline-block;margin-top:8px;font-weight:700">Ver cuenta completa del cliente</a>` : ''}</div>
      <div class="cut"></div>
      <div class="tk scroll"><table><thead><tr><th>Producto</th><th class="r">Costo</th><th class="r">Precio</th></tr></thead><tbody>${v.items.map((i) => `<tr><td><b>${esc(i.marca)}</b> ${esc(descItem(i))}${i.pedido ? `<br><small style="color:var(--mut)">Pedido ${esc(i.pedido)}${i.guia ? `, guía ${esc(i.guia)}` : ''}${transpDe(i) ? `, ${esc(transpDe(i))}` : ''}</small>` : ''}</td><td class="r num">${money(costoItem(i))}</td><td class="r num x">${money(i.precio)}</td></tr>`).join('')}</tbody></table>
        <p class="money-ok" style="font-weight:600;margin:10px 0 0">Ganancia ${money(T - C)} (${pct(T ? (T - C) / T : 0)})</p></div>
      <div class="cut"></div>
      <div class="tk" style="display:flex;flex-direction:column;gap:16px">
        <div style="display:flex;justify-content:space-between;align-items:baseline"><h2 class="x" style="font-size:19px">Abonos</h2><span style="color:var(--mut);font-size:14px">${x.abonos.length} de ${v.cuotas} acordados</span></div>
        <div class="holes" style="grid-template-columns:repeat(${Math.min(5, Math.max(3, n))},minmax(0,1fr))">${Array.from({ length: n }, (_, k) => { const a = x.abonos[k]; return `<div><div class="hole ${a ? 'on' : ''}">${k + 1}</div>${a ? `<div class="x" style="font-size:12px">${money(a.monto)}</div><div style="font-size:12px;color:var(--mut)">${fdate(a.p.fecha)}<br>${esc(a.p.ref)}</div>` : `<div style="font-size:12px;color:var(--mut)">Pendiente</div>`}</div>`; }).join('')}</div>
        ${x.abonos.length > 5 ? '<p class="warn">Esta venta pasó de 5 abonos.</p>' : ''}
        <div class="sum"><div><small>Total</small><b class="x">${money(T)}</b></div><div><small>Abonado</small><b class="x money-ok">${money(x.pagado)}</b></div><div><small>Saldo</small><b class="x money-debt">${money(S)}</b></div></div>
        <p style="font-size:13px;color:var(--mut);margin:0">Los abonos se aplican primero a la venta que se indique y, si no, a la deuda más antigua del cliente.</p>
      </div>
    </article>
    <section class="sec"><h2 class="x" style="font-size:19px;margin-bottom:10px">Entrega</h2>
      <div class="seg">${ENTREGAS.map((p) => `<button class="${(v.entrega === 'Entregado' ? 'Entregado' : 'En camino') === p ? (p === 'Entregado' ? 'ok' : 'camino') : ''}" data-act="entrega" data-id="${v.id}" data-v="${p}" ${v.anulado ? 'disabled' : ''}>${p === 'Entregado' && v.entrega === p ? '✓ ' : ''}${p}</button>`).join('')}</div>
      ${v.fechaEntrega ? `<p style="color:var(--mut);font-size:14px">Entregado el ${fdateL(v.fechaEntrega)}</p>` : ''}${v.nota ? `<p class="note">${esc(v.nota)}</p>` : ''}</section>
    ${v.anulado ? '' : `<div class="btns sec"><button class="btn" data-act="editVenta" data-id="${v.id}">Editar venta</button><button class="btn danger" data-act="anular" data-t="ventas" data-id="${v.id}">Anular venta</button></div>`}
  </div>
  ${v.anulado ? '' : `<div class="sticky"><a class="btn" href="#cliente-${v.clienteId}">Estado de cuenta</a>${S > 0 ? `<button class="btn solid grow" data-act="pago" data-c="${v.clienteId}" data-v="${v.id}">Registrar abono</button>` : '<div class="grow money-ok" style="font-weight:700;text-align:center">Venta pagada</div>'}</div>`}`, 'ventas');
}

/* ---------- Abonos (pagos) ---------- */
function vAbonos() {
  const q = ui.aq;
  const list = [...db.pagos].sort((a, b) => b.fecha.localeCompare(a.fecha)).filter((p) => enMesAnio(p.fecha, ui.ames) && (ui.amedio === 'Todos' || p.medio === ui.amedio) && (ui.aent === 'Todas' || p.entidad === ui.aent)).filter((p) => !q || has(`${p.ref} ${cli(p.clienteId)?.nombre} ${p.comp} ${p.entidad} ${p.obs}`, q));
  const filtrado = ui.ames !== 'todo' || ui.amedio !== 'Todos' || ui.aent !== 'Todas';
  const totalMes = vivas(db.pagos).filter((p) => inRange(p.fecha, 'mes')).reduce((s, p) => s + abono(p), 0), totalF = vivas(list).reduce((s, p) => s + abono(p), 0);
  const etiqueta = ui.ames === 'todo' ? 'todas las fechas' : ui.ames.length === 4 ? ui.ames : `${MES[+ui.ames.slice(5) - 1]} de ${ui.ames.slice(0, 4)}`;
  const ents = [...new Set([...ENTIDADES, ...db.pagos.map((p) => p.entidad).filter(Boolean)])];
  rvn = 0;
  return shell(`${band((filtrado ? `<div class="lbl">Abonado: ${esc(etiqueta)}${ui.amedio !== 'Todos' ? ', ' + esc(ui.amedio) : ''}${ui.aent !== 'Todas' ? ', ' + esc(ui.aent) : ''}</div><div class="x big" data-count="${totalF}">$0</div><div style="font-size:17px;font-weight:600;margin-top:6px">${vivas(list).length} abonos</div>` : `<div class="lbl">Abonado en ${MES[new Date().getMonth()]}</div><div class="x big" data-count="${totalMes}">$0</div>`) + searchBox('aq', ui.aq, 'Cliente, REF, comprobante o entidad'))}
  <div class="wrap">${mesAnioUI('ames', ui.ames, db.pagos.map((p) => p.fecha))}
    ${chipRow('Medio de pago', 'amedio', [['Todos', 'Todos'], ...MEDIOS.map((m) => [m, m])], ui.amedio)}
    ${chipRow('Entidad', 'aent', [['Todas', 'Todas'], ...ents.map((m) => [m, m])], ui.aent)}
    <button class="btn solid sec" data-act="pago">Registrar abono</button>
    <p style="color:var(--mut);font-size:14px">Los abonos se registran a mano, con la fecha real en que llegó la plata, aunque sea de otro año.</p>
    <div class="panel g2">${list.slice(0, ui.alim).map((p) => `<div class="row ${rv()}"><div class="grow"><div class="t ${p.anulado ? 'void' : ''}">${esc(cli(p.clienteId)?.nombre ?? 'Cliente')} <span style="color:var(--mut);font-weight:600">${esc(p.ref)}</span></div>
      <div class="s">${fdateS(p.fecha)} ${new Date(p.fecha).toTimeString().slice(0, 5)}. ${esc(p.medio)}${p.entidad && p.entidad !== p.medio ? ', ' + esc(p.entidad) : ''}${p.comp ? `, comprobante ${esc(p.comp)}` : ''}</div>
      ${p.descuento ? `<div class="s">Transacción ${money(p.total)}, otros conceptos ${money(p.descuento)}${p.obs ? `: ${esc(p.obs)}` : ''}</div>` : p.obs ? `<div class="s">${esc(p.obs)}</div>` : ''}
      ${p.anulado ? `<div class="warn">Anulado: ${esc(p.anulado.motivo)}</div>` : ''}</div>
      <span class="x num money-ok ${p.anulado ? 'void' : ''}">${money(abono(p))}</span>${p.anulado ? '' : `<button class="btn sm" data-act="editPago" data-id="${p.id}">Editar</button><button class="btn sm" data-act="anular" data-t="pagos" data-id="${p.id}">Anular</button>`}</div>`).join('') || `<div class="row">${filtrado ? 'No hay abonos con ese filtro.' : 'Aún no hay abonos.'}</div>`}</div>
    ${list.length > ui.alim ? `<button class="btn sec" data-act="more" data-k="alim">Ver más</button>` : ''}
  </div>`, 'abonos');
}

/* ---------- Cartera ---------- */
function vCartera() {
  const P = ui.kmes, conP = P !== 'todo';
  /* Por periodo: solo las ventas de ese año o mes, con lo que se abonó a ellas y lo que aún deben. */
  const per = (cu) => { const xs = [...cu.ventas.values()].filter((x) => enMesAnio(x.v.fecha, P)); return { n: xs.length, comprado: xs.reduce((a, x) => a + x.total, 0), abonado: xs.reduce((a, x) => a + Math.min(x.pagado, x.total), 0), debe: xs.reduce((a, x) => a + Math.max(0, x.total - x.pagado), 0), util: xs.reduce((a, x) => a + tot(x.v) - cost(x.v), 0) }; };
  const all = db.clientes.map((c) => { const cu = cuenta(c.id); return { c, cu, m: mora(c.id, cu), pp: conP ? per(cu) : null }; }).filter((x) => !conP || x.pp.n);
  const q = ui.kq;
  const F = ui.kfiltro;
  const base0 = all.filter((x) => (F === 'todos' ? (conP ? true : x.cu.saldo > 0) : F === 'paz' ? x.m.nivel === 'paz' : x.m.nivel === F)).filter((x) => !q || has(`${x.c.nombre} ${x.c.unidad} ${x.c.ciudad} ${x.c.codigo}`, q));
  const nCob = base0.filter((x) => x.c.cobrado).length;
  const list = base0.filter((x) => ui.kcobro === 'todos' || (ui.kcobro === 'si' ? !!x.c.cobrado : !x.c.cobrado)).sort((a, b) => (conP ? b.pp.util - a.pp.util : 0) || b.m.dias - a.m.dias || b.cu.saldo - a.cu.saldo);
  const T = conP ? list.reduce((a, x) => ({ comprado: a.comprado + x.pp.comprado, abonado: a.abonado + x.pp.abonado, debe: a.debe + x.pp.debe, util: a.util + x.pp.util }), { comprado: 0, abonado: 0, debe: 0, util: 0 }) : null;
  const etiq = P === 'todo' ? '' : P.length === 4 ? P : `${MES[+P.slice(5) - 1]} de ${P.slice(0, 4)}`;
  const S = (n) => all.filter((x) => x.m.nivel === n);
  const sum = (arr) => arr.reduce((s, x) => s + x.cu.saldo, 0);
  const lv = [['verde', 'Al día', 'Pagó hace menos de 1 mes', '#0A7D50'], ['amarillo', '1 mes', 'Entre 1 y 2 meses sin pagar', '#E0B000'], ['naranja', '2 meses', 'Entre 2 y 3 meses', '#C24A00'], ['rojo', '3 meses o más', 'Morosos', '#B3261E']];
  const total = sum(all);
  rvn = 0;
  return shell(`${band((conP ? `<div class="lbl">Ventas de ${esc(etiq)}: saldo pendiente</div><div class="x big" data-count="${T.debe}">$0</div><div style="font-size:17px;font-weight:700;margin-top:6px">Vendido ${money(T.comprado)} · Abonado ${money(T.abonado)} · Utilidad ${money(T.util)}</div>` : `<div class="lbl">Total por cobrar</div><div class="x big" data-count="${total}">$0</div>`) + searchBox('kq', ui.kq, 'Buscar cliente, empresa o ciudad'))}
  <div class="wrap">${mesAnioUI('kmes', P, db.ventas.map((v) => v.fecha))}
    ${conP ? `<div class="stats sec"><div><small>Clientes</small><b class="x">${list.length}</b></div><div><small>Vendido</small><b class="x">${money(T.comprado)}</b></div><div><small>Abonado</small><b class="x money-ok">${money(T.abonado)}</b></div><div><small>Debe</small><b class="x money-debt">${money(T.debe)}</b></div><div class="destacado"><small>Utilidad</small><b class="x money-ok">${money(T.util)}</b></div></div>` : ''}
    <div class="sema sec">${lv.map(([k, l, d, c]) => `<button style="--c:${c}" class="${F === k ? 'on' : ''}" data-act="set" data-k="kfiltro" data-v="${k}"><b class="x">${S(k).length}</b><span style="font-weight:700">${l}</span><br><span style="font-size:13px;color:var(--mut)">${money(sum(S(k)))}</span></button>`).join('')}</div>
    ${tabs('kfiltro', [['todos', 'Todos con saldo'], ...lv.map(([k, l]) => [k, l]), ['paz', 'Paz y salvo']], F)}
    <div class="cobros sec"><div class="seg" role="group" aria-label="Control de cobros">${[['todos', `Todos (${base0.length})`], ['no', `Sin cobrar (${base0.length - nCob})`], ['si', `Cobrados (${nCob})`]].map(([k, l]) => `<button class="${ui.kcobro === k ? 'on' : ''}" data-act="set" data-k="kcobro" data-v="${k}">${l}</button>`).join('')}</div>
      <div class="cobros-acc">${F === 'paz' ? '' : `<button class="btn sm" data-act="xlsCartera" data-v="${F}">Descargar Excel</button>`}${db.clientes.some((c) => c.cobrado) ? '<button class="btn sm" data-act="cobroReset">Reiniciar cobros</button>' : ''}</div></div>
    <div class="panel g2" style="margin-top:14px">${list.map(({ c, cu, m, pp }) => `<div class="row krow ${rv()}"><a class="klink" href="#cliente-${c.id}"><span class="dot" style="background:${m.color}"></span>
      <div class="grow"><div class="t">${esc(c.nombre)}</div><div class="s">${pp ? `${pp.n} venta${pp.n === 1 ? '' : 's'} en ${esc(etiq)}: compró ${money(pp.comprado)}, <b class="money-ok">utilidad ${money(pp.util)}</b>` : `${esc([c.unidad, c.ciudad].filter(Boolean).join(', ') || 'Sin datos')}. ${cu.ultimoPago ? `Último pago ${fdate(cu.ultimoPago)}, hace ${m.dias} días` : 'Nunca ha pagado'}`}</div></div>
      <div style="text-align:right"><div class="x num ${(pp ? pp.debe : cu.saldo) ? 'money-debt' : 'money-ok'}">${money(pp ? pp.debe : cu.saldo)}</div>${pill(m)}</div></a><button class="cobro ${c.cobrado ? 'on' : ''}" data-act="cobro" data-id="${c.id}" aria-pressed="${!!c.cobrado}" title="${c.cobrado ? 'Cobrado el ' + fdateS(c.cobrado) + '. Toca para quitar.' : 'Marcar que ya se le cobró'}">${c.cobrado ? '✓ Cobrado' : 'Cobrar'}</button></div>`).join('') || '<div class="row">No hay clientes en este grupo.</div>'}</div>
    <p style="font-size:13px;color:var(--mut)">"Cobrado" solo marca que ya se le cobró al cliente; no registra pagos (esos van en Abonos). Reiniciar cobros quita todas las marcas para empezar otra ronda. El color depende del tiempo desde el último abono. Si el cliente nunca ha abonado, se cuenta desde la venta más antigua que debe.</p>
  </div>`, 'cartera');
}

/* ---------- Cliente: estado de cuenta ---------- */
function extracto(cid) {
  const cu = cuenta(cid);
  const ev = [
    ...cu.vs.map((v) => ({ f: v.fecha, concepto: `Compra ${v.numero}: ${v.items.map(descItem).join(' + ')}`, tit: `Compra ${v.numero}`, det: v.items.map(descItem).join(' + '), cargo: tot(v), abono: 0, ref: v.numero })),
    ...cu.ps.map((p) => ({ f: p.fecha, concepto: `Abono ${p.ref} (${p.entidad || p.medio})${p.comp ? `, comprobante ${p.comp}` : ''}`, tit: `Abono ${p.ref}`, det: `${p.entidad || p.medio}${p.comp ? `, comprobante ${p.comp}` : ''}`, cargo: 0, abono: abono(p), ref: p.ref })),
  ].sort((a, b) => a.f.localeCompare(b.f) || b.cargo - a.cargo);
  let s = 0; ev.forEach((e) => { s += e.cargo - e.abono; e.saldo = s; });
  return { cu, ev };
}
function vCliente(id) {
  const c = cli(id);
  if (!c) return shell(`${band('<h1 class="x">Cliente no encontrado</h1>', { back: 'cartera', backLabel: 'Cartera' })}`, 'cartera');
  const { cu, ev } = extracto(id), m = mora(id, cu);
  const anul = [...db.ventas.filter((v) => v.anulado && v.clienteId === id), ...db.pagos.filter((p) => p.anulado && p.clienteId === id)];
  return shell(`${band(`<div class="lbl">${esc(c.codigo)}</div><h1 class="x" style="margin-top:4px">${esc(c.nombre)}</h1>${[c.telefono, c.cedula ? `C.C. ${c.cedula}` : '', c.direccion, c.ciudad].filter(Boolean).length ? `<div style="margin-top:6px;font-weight:600;opacity:.92">${esc([c.telefono, c.cedula ? `C.C. ${c.cedula}` : '', c.direccion, c.ciudad].filter(Boolean).join(' · '))}</div>` : ''}<div style="margin-top:10px">${pill(m)}</div>`, { back: 'cartera', backLabel: 'Cartera' })}
  <div class="wrap fgrid">
    ${(() => { const Y = ui.cliAnio, conY = Y !== 'todo';
      const fechas = [...cu.vs.map((v) => v.fecha), ...cu.ps.map((p) => p.fecha)];
      const anios = [...new Set(fechas.map((f) => String(new Date(f).getFullYear())))].sort().reverse();
      const xs = [...cu.ventas.values()].filter((x) => !conY || enMesAnio(x.v.fecha, Y)), psY = cu.ps.filter((p) => !conY || enMesAnio(p.fecha, Y));
      const comp = conY ? xs.reduce((a, x) => a + x.total, 0) : cu.comprado, debe = conY ? xs.reduce((a, x) => a + Math.max(0, x.total - x.pagado), 0) : cu.saldo, util = xs.reduce((a, x) => a + tot(x.v) - cost(x.v), 0);
      const abonY = conY ? psY.reduce((a, p) => a + abono(p), 0) : cu.pagado;
      const etq = !conY ? '' : Y.length === 4 ? Y : `${MES[+Y.slice(5) - 1].slice(0, 3)} ${Y.slice(0, 4)}`;
      const yy = conY ? Y.slice(0, 4) : '';
      const filtros = anios.length ? `<div class="full">${chipRow('Ver por año', 'cliAnio', [['todo', 'Todo'], ...anios.map((a) => [a, a])], yy || 'todo')}${yy ? chipRow('Mes', 'cliAnio', [[yy, 'Todo el año'], ...MES.map((mm, k) => [`${yy}-${String(k + 1).padStart(2, '0')}`, mm.slice(0, 1).toUpperCase() + mm.slice(1, 3)])], Y) : ''}</div>` : '';
      return `${filtros}<div class="stats sec"><div><small>${conY ? 'Comprado en ' + etq : 'Total comprado'}</small><b class="x">${money(comp)}</b></div><div><small>${conY ? 'Abonado en ' + etq : 'Total abonado'}</small><b class="x money-ok">${money(abonY)}</b></div><div><small>${conY ? 'Debe de esas compras' : 'Debe'}</small><b class="x money-debt">${money(debe)}</b></div><div class="destacado"><small>${conY ? 'Utilidad en ' + etq : 'Utilidad del cliente'}</small><b class="x money-ok">${money(util)}</b></div>${cu.favor && !conY ? `<div><small>Saldo a favor</small><b class="x money-ok">${money(cu.favor)}</b></div>` : ''}</div>${conY ? `<p class="hint" style="margin:6px 0 0">${xs.length} compra${xs.length === 1 ? '' : 's'} y ${psY.length} abono${psY.length === 1 ? '' : 's'} en ${esc(etq)}. El saldo total del cliente hoy es ${money(cu.saldo)}.</p>` : ''}`; })()}
    <div class="btns sec"><button class="btn solid" data-act="pago" data-c="${id}">Registrar abono</button><a class="btn" href="#nueva" data-act="ventaPara" data-c="${id}">Nueva venta</a><button class="btn" data-act="editCliente" data-id="${id}">Editar datos</button></div>
    <section class="sec"><div class="sechead"><h2 class="x">Estado de cuenta</h2><span style="color:var(--mut);font-size:14px">Corte ${fdateL(new Date().toISOString())}</span></div>
      <div class="statement rv" id="statement">
        <div class="hdr"><div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap"><img src="logo/logo-blanco.png" alt="American Style Co" style="height:26px"><span style="font-weight:700">Estado de cuenta</span></div>
          <div style="margin-top:14px;font-size:19px;font-weight:700">${esc(c.nombre)}</div><div style="font-size:15px">Saldo a la fecha</div><div class="x" style="font-size:36px;line-height:1.1">${money(cu.saldo)}</div></div>
        ${ui.cliAnio !== 'todo' ? `<p class="hint" style="margin:0;padding:10px 16px 2px;color:var(--mut)">Mostrando solo ${ui.cliAnio.length === 4 ? ui.cliAnio : `${MES[+ui.cliAnio.slice(5) - 1]} de ${ui.cliAnio.slice(0, 4)}`}. El saldo de cada línea es el acumulado real de la cuenta.</p>` : ''}
        <div>${ev.filter((e) => enMesAnio(e.f, ui.cliAnio)).map((e) => `<div class="row" style="align-items:flex-start"><div class="grow"><div class="t">${esc(e.tit)}</div><div class="s">${fdateS(e.f)}. ${esc(e.det)}</div></div><div style="text-align:right"><div class="x num ${e.abono ? 'money-ok' : ''}">${e.abono ? '−' + money(e.abono) : money(e.cargo)}</div><div class="s num">Saldo ${money(e.saldo)}</div></div></div>`).join('') || '<div class="row">Sin movimientos.</div>'}</div>
      </div>
      <h3 style="margin:18px 0 8px;font-size:16px">Enviar al cliente</h3>
      <div class="btns"><button class="btn solid" data-act="verPng" data-id="${id}">Ver imagen</button><button class="btn" data-act="png" data-id="${id}">Descargar imagen</button><button class="btn" data-act="pdfCliente" data-id="${id}">Descargar PDF</button><button class="btn" data-act="copyCliente" data-id="${id}">Copiar resumen</button>${c.telefono ? `<a class="btn" target="_blank" rel="noopener" href="https://wa.me/57${esc(c.telefono)}?text=${encodeURIComponent(resumenCliente(id))}">Enviar por WhatsApp</a>` : ''}</div>
      <p style="font-size:13px;color:var(--mut)">Lo que se envía al cliente sale con su código (${esc(c.codigo)}), no con el nombre que tienes guardado. La imagen, el resumen y WhatsApp muestran solo lo pendiente por pagar y el último abono. El PDF trae todo el historial. Ver imagen la muestra sin guardarla en el equipo.</p>
    </section>
    <section class="sec"><h2 class="x" style="margin-bottom:10px">Compras</h2><div class="panel">${[...cu.ventas.values()].reverse().map((x) => `<a class="row" href="#venta-${x.v.id}"><div class="grow"><div class="t"><span class="x">${x.v.numero}</span> ${fdate(x.v.fecha)}</div><div class="s">${esc(x.v.items.map(descItem).join(' + '))}</div></div>${punches(x.abonos.length, x.v.cuotas)}<div style="text-align:right"><div class="x num">${money(x.total)}</div><div class="s ${x.total > x.pagado ? 'money-debt' : 'money-ok'}">${x.total > x.pagado ? 'Debe ' + money(x.total - x.pagado) : 'Pagada'}</div></div></a>`).join('') || '<div class="row">Sin compras.</div>'}</div></section>
    ${anul.length ? `<section class="sec"><h2 class="x" style="font-size:17px">Registros anulados</h2><div class="panel">${anul.map((a) => `<div class="row void"><div class="grow">${esc(a.numero || a.ref)} ${fdate(a.fecha)}. ${esc(a.anulado.motivo)}</div></div>`).join('')}</div></section>` : ''}
    <section class="sec panel pad"><h2 class="x" style="font-size:17px">Datos del cliente</h2>
      <p style="margin:8px 0 0;line-height:1.7">${[['Teléfono', c.telefono], ['Cédula', c.cedula], ['Ciudad', c.ciudad], ['Empresa', c.unidad], ['Cómo llegó', c.origen + (c.ref ? `, referido por ${c.ref}` : '')], ['Cliente desde', fdateL(c.creado)], ['Observaciones', c.obs]].filter(([, v]) => v).map(([k, v]) => `<b>${k}:</b> ${esc(v)}`).join('<br>')}</p></section>
  </div>`, 'cartera');
}
/** Lo que se le envía al cliente: su código, lo pendiente por pagar y el último abono. */
function cuentaParaCliente(id) {
  const c = cli(id), cu = cuenta(id);
  const pend = [...cu.ventas.values()].filter((x) => x.total > x.pagado).map((x) => ({ v: x.v, total: x.total, pagado: x.pagado, debe: x.total - x.pagado }));
  const up = cu.ps.at(-1);
  return { c, cu, pend, ultimo: up ? { f: up.fecha, ref: up.ref, monto: abono(up), medio: [up.medio, up.entidad !== up.medio ? up.entidad : ''].filter(Boolean).join(', ') } : null };
}
const lineaItem = (i) => `${[i.tipo, i.ref].filter(Boolean).join(' ')}${i.talla ? ` talla ${i.talla}` : ''}${i.color ? `, ${i.color}` : ''}`;
function resumenCliente(id) {
  const { c, cu, pend, ultimo } = cuentaParaCliente(id);
  const bloques = pend.map((x) => `*${x.v.numero}* (${fdateS(x.v.fecha)})\n${x.v.items.map((i) => `• ${lineaItem(i)}: ${money(i.precio)}`).join('\n')}\nTotal ${money(x.total)} · Abonado ${money(x.pagado)} · *Debe ${money(x.debe)}*`);
  return `*${db.ajustes.nombre}*\nEstado de cuenta · Cliente ${c.codigo}\nCorte: ${fdateL(new Date().toISOString())}\n\n${pend.length ? `*Pendiente por pagar*\n${bloques.join('\n\n')}` : 'No tienes productos pendientes por pagar.'}${ultimo ? `\n\n*Último abono*\n${fdateS(ultimo.f)} · ${ultimo.ref} · ${money(ultimo.monto)}${ultimo.medio ? ` (${ultimo.medio})` : ''}` : ''}\n\n*Saldo a la fecha: ${money(cu.saldo)}*${cu.favor ? `\nSaldo a favor: ${money(cu.favor)}` : ''}`;
}

/* ---------- Clientes ---------- */
function vClientes() {
  const q = ui.cq, anioDe = (c) => String(new Date(c.creado || Date.now()).getFullYear());
  const porOrigen = (c) => ui.cfiltro === 'Todos' || c.origen === ui.cfiltro, porAnio = (c) => ui.canio === 'Todos' || anioDe(c) === ui.canio;
  const anios = [...new Set(db.clientes.map(anioDe))].sort().reverse();
  const list = db.clientes.filter(porOrigen).filter(porAnio).filter((c) => !q || has(`${c.nombre} ${c.ciudad} ${c.telefono} ${c.unidad} ${c.codigo} ${c.cedula} ${c.direccion || ''}`, q)).sort((a, b) => a.nombre.localeCompare(b.nombre));
  const enAnio = db.clientes.filter(porAnio), enOrigen = db.clientes.filter(porOrigen);
  rvn = 0;
  return shell(`${band(`<h1 class="x">Clientes</h1><div style="font-size:17px;font-weight:600;margin-top:6px">${db.clientes.length} registrados${ui.canio !== 'Todos' ? `, ${enAnio.length} en ${ui.canio}` : ''}</div>${searchBox('cq', ui.cq, 'Nombre, empresa, ciudad, teléfono, cédula o dirección')}`)}
  <div class="wrap">${tabs('cfiltro', [['Todos', `Todos (${enAnio.length})`], ...ORIGENES.map((o) => [o, `${o} (${enAnio.filter((c) => c.origen === o).length})`])], ui.cfiltro)}
    <div class="field" style="margin-top:10px">Año de registro<div class="chips">${[['Todos', `Todos (${enOrigen.length})`], ...anios.map((a) => [a, `${a} (${enOrigen.filter((c) => anioDe(c) === a).length})`])].map(([k, l]) => `<button class="${ui.canio === k ? 'on' : ''}" data-act="set" data-k="canio" data-v="${k}">${l}</button>`).join('')}</div></div>
    <button class="btn solid sec" data-act="cliente">Agregar cliente</button>
    <div class="panel g2" style="margin-top:16px">${list.map((c) => { const cu = cuenta(c.id), m = mora(c.id, cu); return `<a class="row ${rv()}" href="#cliente-${c.id}"><span class="dot" style="background:${m.color}"></span>
      <div class="grow"><div class="t">${esc(c.nombre)}</div><div class="s">${esc([c.codigo, [c.unidad, c.ciudad].filter(Boolean).join(', '), c.origen + (c.ref ? ` por ${c.ref}` : ''), `Desde ${anioDe(c)}`].filter(Boolean).join('. '))}</div></div>
      <span class="x num ${cu.saldo ? 'money-debt' : 'money-ok'}">${cu.saldo ? money(cu.saldo) : 'Al día'}</span></a>`; }).join('') || '<div class="row">No hay clientes con ese filtro.</div>'}</div></div>`, 'clientes');
}

/* ---------- Catálogo (admin) ---------- */
function vCatalogo() {
  const q = ui.pq, K = ui.pcat, de = db.productos.filter((p) => enCatalogo(p, K));
  const utilP = (p) => p.precio - (+p.costo || 0);
  const ORD = { recientes: (a, b) => b.creado.localeCompare(a.creado), 'precio-': (a, b) => b.precio - a.precio, 'precio+': (a, b) => a.precio - b.precio, 'costo-': (a, b) => (b.costo || 0) - (a.costo || 0), 'costo+': (a, b) => (a.costo || 0) - (b.costo || 0), 'util-': (a, b) => utilP(b) - utilP(a), 'util+': (a, b) => utilP(a) - utilP(b) };
  const tiposCat = [...new Set(de.map((p) => p.tipo).filter(Boolean))].sort();
  const list = de.filter((p) => enMesAnio(p.creado, ui.pmes)).filter((p) => (ui.pmarca === 'Todas' || p.marca === ui.pmarca) && (ui.ppara === 'Todos' || paraDe(p) === ui.ppara) && (ui.ptipo === 'Todos' || p.tipo === ui.ptipo)).filter((p) => ui.pfiltro === 'Todo' || p.categoria === ui.pfiltro || (ui.pfiltro === 'Sin categoría' && !cats().includes(p.categoria)) || p.marca === ui.pfiltro || (ui.pfiltro === 'Agotados' && p.stock === 0) || (ui.pfiltro === 'Ocultos' && !p.visible)).filter((p) => !q || has(`${p.tipo} ${p.ref} ${p.tallas} ${p.colores} ${p.descripcion || ''} ${p.pedido || ''} ${p.codigo || ''}`, q)).sort(ORD[ui.pord] || ORD.recientes);
  const uds = list.reduce((a, p) => a + (+p.stock || 0), 0);
  const resumen = K === 'stock' ? `<div class="stats sec"><div><small>Productos</small><b class="x">${list.length}</b></div><div><small>Unidades</small><b class="x">${uds}</b></div><div><small>Costo del inventario</small><b class="x">${money(list.reduce((a, p) => a + (p.costo || 0) * p.stock, 0))}</b></div><div><small>Impuesto</small><b class="x">${money(list.reduce((a, p) => a + (+p.impuesto || 0) * p.stock, 0))}</b></div><div><small>IVA</small><b class="x">${money(list.reduce((a, p) => a + (+p.iva || 0) * p.stock, 0))}</b></div><div><small>Envío</small><b class="x">${money(list.reduce((a, p) => a + (+p.envio || 0) * p.stock, 0))}</b></div><div><small>Valor de venta</small><b class="x">${money(list.reduce((a, p) => a + p.precio * p.stock, 0))}</b></div><div><small>Utilidad esperada</small><b class="x money-ok">${money(list.reduce((a, p) => a + utilP(p) * p.stock, 0))}</b></div></div>`
    : `<div class="stats sec"><div><small>Productos</small><b class="x">${list.length}</b></div><div><small>Precio promedio</small><b class="x">${money(list.length ? Math.round(list.reduce((a, p) => a + p.precio, 0) / list.length) : 0)}</b></div><div><small>Utilidad promedio</small><b class="x money-ok">${money(list.length ? Math.round(list.reduce((a, p) => a + utilP(p), 0) / list.length) : 0)}</b></div></div>`;
  const pub = de.filter((p) => p.visible).length;
  rvn = 0;
  return shell(`${band(`<h1 class="x">Catálogo</h1><div style="font-size:17px;font-weight:600;margin-top:6px">${K === 'stock' ? 'Lo que tienen en stock. Tú eliges qué se publica.' : 'Todo lo que pueden conseguir por encargo, aunque no esté en stock.'} ${pub} de ${de.length} publicados.</div>${searchBox('pq', ui.pq, 'Morral, gorra, talla 41…')}`)}
  <div class="wrap"><div class="seg sec" style="max-width:520px">${[['stock', `En stock (${db.productos.filter((p) => catDe(p) === 'stock').length})`], ['general', `Catálogo general (${db.productos.filter((p) => enCatalogo(p, 'general')).length})`]].map(([k, l]) => `<button class="${K === k ? 'on' : ''}" data-act="set" data-k="pcat" data-v="${k}">${l}</button>`).join('')}</div>
    ${tabs('pfiltro', [['Todo', 'Todo'], ...cats().map((c) => [c, c]), ['Sin categoría', 'Sin categoría'], ...(K === 'stock' ? [['Agotados', 'Agotados']] : []), ['Ocultos', 'Ocultos']], ui.pfiltro)}
    ${chipRow('Marca', 'pmarca', [['Todas', 'Todas'], ...MARCAS.map((m) => [m, m === '5.11' ? '5.11 Tactical' : m])], ui.pmarca)}
    ${chipRow('Para', 'ppara', [['Todos', 'Todos'], ...GENEROS.map((g) => [g, g])], ui.ppara)}
    ${tiposCat.length ? chipRow('Tipo de producto', 'ptipo', [['Todos', 'Todos'], ...tiposCat.map((t) => [t, t])], ui.ptipo) : ''}
    ${mesAnioUI('pmes', ui.pmes, de.map((p) => p.creado))}
    ${chipRow('Ordenar por', 'pord', [['recientes', 'Más recientes'], ['precio-', 'Mayor precio'], ['precio+', 'Menor precio'], ['costo-', 'Mayor costo'], ['costo+', 'Menor costo'], ['util-', 'Mayor utilidad'], ['util+', 'Menor utilidad']], ui.pord)}
    ${resumen}
    <div class="btns sec"><button class="btn solid" data-act="producto">Agregar producto</button><button class="btn" data-act="categorias">Categorías</button><button class="btn" data-act="banner" data-v="${K}">Banner${bannersDe(K).length ? ` (${bannersDe(K).length})` : ''}</button><a class="btn" href="#${K === 'stock' ? 'tienda' : 'tienda-general'}">Ver como cliente</a><button class="btn" data-act="compartir" data-v="${K}">Compartir este catálogo</button></div>
    <div class="tags">${list.map((p) => { const n = fotosDe(p).length; return `<button class="tag ${rv()} ${K === 'stock' && !p.stock ? 'out' : ''} ${p.visible ? '' : 'hid'}" data-act="producto" data-id="${p.id}">
      <span class="ph">${portada(p)}${K === 'stock' && !p.stock ? '<span class="soldout">Agotado</span>' : ''}${n > 1 ? `<span class="nfotos">${n} fotos</span>` : ''}</span>
      <span style="font-size:12px;font-weight:700;color:var(--link)">${esc(p.marca)}, ${esc(p.categoria || 'Sin categoría')}</span><span style="font-weight:700;line-height:1.2">${esc(p.tipo)} ${esc(p.ref)}</span><span style="font-size:13px;color:var(--mut)">${esc(p.tallas)}</span>${paraDe(p) ? `<span style="font-size:12px;color:var(--mut)">Para ${esc(paraDe(p))}</span>` : ''}${p.costo ? `<span style="font-size:12px;color:var(--mut)">Costo ${money(p.costo)} · <b class="money-ok">Utilidad ${money(utilP(p))}</b></span>` : ''}${K === 'general' && catDe(p) === 'stock' ? '<span style="font-size:12px;font-weight:700;color:var(--link)">Viene del stock</span>' : ''}${p.obs ? `<span style="font-size:12px;color:var(--mut);font-style:italic">Obs.: ${esc(p.obs.length > 60 ? p.obs.slice(0, 60) + '…' : p.obs)}</span>` : ''}
      <span class="foot"><span class="x" style="font-size:17px">${money(p.precio)}</span><span style="font-size:12px;font-weight:700;color:${!p.visible ? 'var(--mut)' : K === 'general' || p.stock ? 'var(--ok)' : 'var(--debt)'}">${!p.visible ? 'Oculto' : K === 'general' ? 'Publicado' : p.stock ? p.stock + ' en stock' : 'Agotado'}</span></span></button>`; }).join('')}</div>
    ${list.length ? '' : `<p class="sec">${de.length ? 'No hay productos con ese filtro.' : K === 'stock' ? 'Aún no hay productos en stock. Toca Agregar producto.' : 'El catálogo general está vacío. Agrega lo que puedan conseguir por encargo.'}</p>`}</div>`, 'catalogo');
}

/* ---------- Pedidos del catálogo ---------- */
const estadoPedido = (p) => `<span class="pill" style="background:${p.estado === 'Pendiente' ? '#E0B000' : p.estado === 'Aprobado' ? '#0A7D50' : '#4A5D73'};color:${p.estado === 'Pendiente' ? '#3A2A00' : '#fff'}">${p.estado}</span>`;
function mPedido(id) {
  const p = db.pedidos.find((x) => x.id === id); if (!p) return;
  const c = db.clientes.find((x) => x.telefono && x.telefono === p.telefono);
  modal(`Pedido ${p.numero}`, `<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap"><span style="color:var(--mut)">${fdateL(p.fecha)}, ${new Date(p.fecha).toTimeString().slice(0, 5)}</span>${estadoPedido(p)}</div>
    <section class="sec" style="margin-top:16px"><h3 style="margin:0 0 6px;font-size:16px">Cliente</h3><p style="margin:0;line-height:1.7"><b>${esc(p.nombre)}</b><br>Celular ${esc(p.telefono)}${p.ciudad ? `<br>${esc(p.ciudad)}` : ''}<br>${c ? `Ya es cliente: <a href="#cliente-${c.id}" data-act="close">${esc(c.nombre)}</a>, debe ${money(cuenta(c.id).saldo)}` : 'Todavía no está en tus clientes.'}</p>
      <a class="btn sm" style="margin-top:10px" target="_blank" rel="noopener" href="https://wa.me/57${esc(p.telefono)}?text=${encodeURIComponent(`Hola ${p.nombre}, te escribimos de ${db.ajustes.nombre} por tu pedido ${p.numero}.`)}">Escribirle por WhatsApp</a></section>
    <section class="sec"><h3 style="margin:0 0 6px;font-size:16px">Productos</h3><div class="scroll"><table><thead><tr><th>Producto</th><th>Talla</th><th class="r">Precio</th></tr></thead><tbody>${p.items.map((i) => { const pr = db.productos.find((x) => x.id === i.pid); return `<tr><td><b>${esc(i.tipo)} ${esc(i.ref)}</b>${pr ? `<br><small style="color:var(--mut)">${esc(pr.marca)}. ${pr.stock ? pr.stock + ' en stock' : 'Agotado ahora'}</small>` : ''}</td><td>${esc(i.talla || 'Sin elegir')}</td><td class="r num">${money(i.precio)}</td></tr>`; }).join('')}
      <tr><td colspan="2"><b>Total</b></td><td class="r num x">${money(p.items.reduce((s, i) => s + i.precio, 0))}</td></tr></tbody></table></div></section>
    <p style="font-size:13px;color:var(--mut)">Los precios salen del catálogo guardado al momento del pedido, no de lo que el cliente escriba en WhatsApp.</p>
    ${p.estado === 'Pendiente' ? `<div class="btns sec"><button class="btn solid" data-act="aprobar" data-id="${p.id}">Aprobar y crear venta</button><button class="btn" data-act="rechazar" data-id="${p.id}">Rechazar</button></div>` : ''}`);
}
function vPedidos() {
  const list = [...db.pedidos].sort((a, b) => b.fecha.localeCompare(a.fecha));
  return shell(`${band(`<h1 class="x">Pedidos del catálogo</h1><div style="font-size:17px;font-weight:600;margin-top:6px">Lo que piden los clientes desde el catálogo público. Un pedido se vuelve venta solo cuando lo apruebas.</div>`)}
  <div class="wrap"><div class="panel sec">${list.map((p) => `<button class="row" style="border-left:0;border-right:0;border-bottom:0;background:none;cursor:pointer" data-act="verPedido" data-id="${p.id}"><div class="grow"><div class="t"><span class="x">${esc(p.numero)}</span> ${esc(p.nombre)}</div>
    <div class="s">${fdate(p.fecha)}, ${new Date(p.fecha).toTimeString().slice(0, 5)}. ${p.items.length} ${p.items.length === 1 ? 'producto' : 'productos'}</div></div>
    <div style="text-align:right"><div class="x num">${money(p.items.reduce((s, i) => s + i.precio, 0))}</div>${estadoPedido(p)}</div></button>`).join('') || '<div class="row">Aún no hay pedidos. Comparte el catálogo público para recibirlos.</div>'}</div>
    <p style="font-size:13px;color:var(--mut)">Los precios del pedido salen del catálogo guardado, no de lo que el cliente escriba en WhatsApp.</p></div>`, 'pedidos');
}

/* ---------- Gastos ---------- */
function vGastos() {
  const now = new Date(), anioDe = (g) => String(new Date(g.fecha).getFullYear());
  const todo = [...db.gastos].sort((a, b) => b.fecha.localeCompare(a.fecha));
  const anios = [...new Set([String(now.getFullYear()), ...todo.map(anioDe)])].sort().reverse();
  const cGast = [...new Set([...GCATS, ...todo.map((g) => g.categoria).filter(Boolean)])].filter((c) => todo.some((g) => g.categoria === c));
  const list = todo.filter((g) => ui.ganio === 'Todos' || anioDe(g) === ui.ganio).filter((g) => ui.gcat === 'Todas' || (g.categoria || 'Sin categoría') === ui.gcat);
  const sum = (arr) => vivas(arr).reduce((s, g) => s + g.monto, 0);
  const E = cuentaEmpaques();
  const mes = vivas(todo).filter((g) => inRange(g.fecha, 'mes')).reduce((s, g) => s + g.monto, 0);
  const porCat = [...new Set(vivas(list).map((g) => g.categoria || 'Sin categoría'))].map((c) => [c, sum(list.filter((g) => (g.categoria || 'Sin categoría') === c))]).sort((a, b) => b[1] - a[1]);
  rvn = 0;
  return shell(`${band(ui.ganio === 'Todos' ? `<div class="lbl">Gastos de ${MES[now.getMonth()]}</div><div class="x big" data-count="${mes}">$0</div><div style="font-size:19px;font-weight:700;margin-top:8px">En ${now.getFullYear()}: <span class="x">${money(sum(todo.filter((g) => anioDe(g) === String(now.getFullYear()))))}</span></div>`
    : `<div class="lbl">Gastos de ${ui.ganio}</div><div class="x big" data-count="${sum(list)}">$0</div><div style="font-size:19px;font-weight:700;margin-top:8px">${vivas(list).length} gasto${vivas(list).length === 1 ? '' : 's'}</div>`)}
  <div class="wrap">${empaqueBox(E, 'Cuenta de empaques', 'Va aparte de los demás gastos: cada producto vendido aparta su empaque y los gastos de la categoría Empaques se descuentan de aquí.')}
    ${tabs('ganio', [['Todos', 'Todos'], ...anios.map((a) => [a, `${a} (${money(sum(todo.filter((g) => anioDe(g) === a)))})`])], ui.ganio)}
    ${cGast.length > 1 ? chipRow('Categoría', 'gcat', [['Todas', 'Todas'], ...cGast.map((c) => [c, c])], ui.gcat) : ''}
    ${ui.ganio !== 'Todos' && porCat.length ? `<div class="stats sec">${porCat.map(([c, v]) => `<div><small>${esc(c)}</small><b class="x">${money(v)}</b></div>`).join('')}</div>` : ''}
    <button class="btn solid sec" data-act="gasto">Registrar gasto</button>
    <div class="panel g2" style="margin-top:16px">${list.map((g) => `<div class="row ${rv()}"><div class="grow"><div class="t ${g.anulado ? 'void' : ''}">${esc(g.concepto)}</div><div class="s">${fdateL(g.fecha)}. ${esc(g.categoria || 'Sin categoría')}, ${esc(g.medio)}${g.obs ? '. ' + esc(g.obs) : ''}</div>${g.anulado ? `<div class="warn">Anulado: ${esc(g.anulado.motivo)}</div>` : ''}</div><span class="x num money-debt ${g.anulado ? 'void' : ''}">−${money(g.monto)}</span>${g.anulado ? '' : `<button class="btn sm" data-act="editGasto" data-id="${g.id}">Editar</button><button class="btn sm" data-act="anular" data-t="gastos" data-id="${g.id}">Anular</button>`}</div>`).join('') || '<div class="row">Aún no hay gastos.</div>'}</div></div>`, 'gastos');
}

/* ---------- Reportes ---------- */
function rango() {
  const R = ui.r, n = new Date();
  if (R.per === 'semana') return [new Date(n - 6 * DIA), n];
  if (R.per === 'mes') return [new Date(n.getFullYear(), n.getMonth(), 1), n];
  if (R.per === 'año') return [new Date(n.getFullYear(), 0, 1), n];
  if (R.per === 'añoant') return [new Date(n.getFullYear() - 1, 0, 1), new Date(n.getFullYear() - 1, 11, 31)];
  if (/^y\d{4}$/.test(R.per)) { const y = +R.per.slice(1); return [new Date(y, 0, 1), new Date(y, 11, 31)]; }
  if (R.per === 'todos') { const fs = [...db.ventas, ...db.pagos, ...db.gastos].map((x) => x.fecha).filter(Boolean).sort(); return [fs.length ? new Date(fs[0]) : new Date(n.getFullYear(), 0, 1), n]; }
  return [new Date(R.desde + 'T00:00:00'), new Date(R.hasta + 'T23:59:59')];
}
function reporte() {
  const [a, b] = rango(); a.setHours(0, 0, 0, 0); b.setHours(23, 59, 59, 999);
  const inR = (iso) => { const d = new Date(iso); return d >= a && d <= b; };
  const mk = ui.r.marca;
  const ventas = vivas(db.ventas).filter((v) => inR(v.fecha));
  const lineas = ventas.flatMap((v) => v.items.filter((i) => mk === 'Todas' || i.marca === mk).map((i) => ({ v, i, c: costoItem(i) })));
  const pagos = vivas(db.pagos).filter((p) => inR(p.fecha)), gastos = gastosNegocio(db.gastos).filter((g) => inR(g.fecha));
  const dias = (b - a) / DIA, byYear = ui.r.per === 'todos' && b.getFullYear() > a.getFullYear(), byMonth = !byYear && dias > 62;
  const key = (iso) => { const d = new Date(iso); return byYear ? String(d.getFullYear()) : byMonth ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}` : isoDay(d); };
  const label = (k) => byYear ? k : byMonth ? `${MES[+k.slice(5) - 1].slice(0, 3)} ${k.slice(0, 4)}` : `${+k.slice(8)} ${MES[+k.slice(5, 7) - 1].slice(0, 3)}`;
  const keys = []; for (let d = new Date(a); d <= b; d = byYear ? new Date(d.getFullYear() + 1, 0, 1) : byMonth ? new Date(d.getFullYear(), d.getMonth() + 1, 1) : new Date(d.getTime() + DIA)) { const k = key(d.toISOString()); if (!keys.includes(k)) keys.push(k); }
  const per = keys.map((k) => { const L = lineas.filter((x) => key(x.v.fecha) === k), V = L.reduce((s, x) => s + x.i.precio, 0), C = L.reduce((s, x) => s + x.c, 0); return { k, label: label(k), ventas: V, costo: C, util: V - C, cobrado: pagos.filter((p) => key(p.fecha) === k).reduce((s, p) => s + abono(p), 0), gastos: gastos.filter((g) => key(g.fecha) === k).reduce((s, g) => s + g.monto, 0), n: L.length }; });
  const group = (f) => { const m = new Map(); lineas.forEach((x) => { const g = f(x) || 'Sin dato'; const o = m.get(g) || { g, n: 0, ventas: 0, costo: 0 }; o.n++; o.ventas += x.i.precio; o.costo += x.c; m.set(g, o); }); return [...m.values()].map((o) => ({ ...o, util: o.ventas - o.costo })).sort((p, q) => q.util - p.util); };
  const V = lineas.reduce((s, x) => s + x.i.precio, 0), C = lineas.reduce((s, x) => s + x.c, 0);
  const porMarca = group((x) => x.i.marca), porTipo = group((x) => x.i.tipo), porCliente = group((x) => cli(x.v.clienteId)?.nombre);
  const porProducto = group((x) => `${x.i.tipo} ${x.i.ref}`.trim() + ` (${x.i.marca})`).sort((p, q) => q.n - p.n || q.util - p.util);
  const medios = (() => { const m = new Map(); pagos.forEach((p) => { const k = `${p.medio}${p.entidad && p.entidad !== p.medio ? ' · ' + p.entidad : ''}`; m.set(k, (m.get(k) || 0) + abono(p)); }); return [...m.entries()].map(([g, v]) => ({ g, v })).sort((p, q) => q.v - p.v); })();
  const nuevos = db.clientes.filter((c) => inR(c.creado));
  const origen = ORIGENES.map((o) => ({ g: o, n: nuevos.filter((c) => c.origen === o).length }));
  const cartera = db.clientes.map((c) => { const cu = cuenta(c.id); return { c, cu, m: mora(c.id, cu) }; }).filter((x) => x.cu.saldo > 0).sort((p, q) => q.m.dias - p.m.dias);
  const rank = [...per].filter((p) => p.ventas).sort((p, q) => q.util - p.util).map((p, i) => ({ ...p, pos: i + 1 }));
  return { a, b, per, porMarca, porTipo, porCliente, porProducto, medios, origen, cartera, lineas, pagos, gastos, V, C, U: V - C, G: gastos.reduce((s, g) => s + g.monto, 0), cobrado: pagos.reduce((s, p) => s + abono(p), 0), rank, byMonth, byYear, E: cuentaEmpaques(inR), IMP: lineas.reduce((a, l) => a + (+l.i.impuesto || 0), 0), IVA: lineas.reduce((a, l) => a + (+l.i.iva || 0), 0), ENV: lineas.reduce((a, l) => a + (+l.i.envio || 0), 0) };
}
function anual() {
  const vs = vivas(db.ventas), gs = gastosNegocio(db.gastos);
  const years = [...new Set([...vs.map((v) => new Date(v.fecha).getFullYear()), ...gs.map((g) => new Date(g.fecha).getFullYear())])].sort();
  const mk = ui.r.marca, lin = vs.flatMap((v) => v.items.filter((i) => mk === 'Todas' || i.marca === mk).map((i) => ({ y: new Date(v.fecha).getFullYear(), m: new Date(v.fecha).getMonth(), i, c: costoItem(i) })));
  const rows = years.map((y) => { const L = lin.filter((x) => x.y === y), V = L.reduce((s, x) => s + x.i.precio, 0), C = L.reduce((s, x) => s + x.c, 0), G = gs.filter((g) => new Date(g.fecha).getFullYear() === y).reduce((s, g) => s + g.monto, 0); return { y, V, C, U: V - C, G, N: V - C - G, n: L.length, E: cuentaEmpaques((f) => new Date(f).getFullYear() === y) }; });
  rows.forEach((r, k) => { r.cambio = k && rows[k - 1].U ? (r.U - rows[k - 1].U) / Math.abs(rows[k - 1].U) : null; });
  const mes = MES.map((nm, m) => ({ nm, val: years.map((y) => lin.filter((x) => x.y === y && x.m === m).reduce((s, x) => s + x.i.precio - x.c, 0)) }));
  const marcas = [...new Set(lin.map((x) => x.i.marca))].map((g) => ({ g, val: years.map((y) => lin.filter((x) => x.y === y && x.i.marca === g).reduce((s, x) => s + x.i.precio - x.c, 0)) }));
  return { years, rows, mes, marcas };
}
const YCOL = ['#9FB3C8', '#4A5D73', '#062A4F', '#0086FF'];
const ycol = (k, n) => YCOL[YCOL.length - n + k] || YCOL[0];
function vReportes() {
  const R = ui.r, vista = R.vista || 'periodo';
  const tbl = (head, rows, empty = 'Sin datos en este periodo.') => `<div class="scroll"><table><thead><tr>${head.map((h, i) => `<th class="${i ? 'r' : ''}">${h}</th>`).join('')}</tr></thead><tbody>${rows.join('') || `<tr><td colspan="${head.length}">${empty}</td></tr>`}</tbody></table></div>`;
  const box = (t, help, inner) => `<section class="sec panel pad"><h2 class="x" style="font-size:18px">${t}</h2>${help ? `<p style="margin:4px 0 10px;color:var(--mut);font-size:14px">${help}</p>` : ''}${inner}</section>`;
  const head = `<div class="tabs">${[['periodo', 'Por periodo'], ['anios', 'Comparar años']].map(([k, l]) => `<button class="${vista === k ? 'on' : ''}" data-act="set" data-k="r.vista" data-v="${k}">${l}</button>`).join('')}</div>
    <div class="field">Marca<div class="chips">${['Todas', ...MARCAS].map((m) => `<button class="${R.marca === m ? 'on' : ''}" data-act="set" data-k="r.marca" data-v="${m}">${m}</button>`).join('')}</div></div>`;
  if (vista === 'anios') {
    const A = anual(), n = A.years.length, mx = Math.max(1, ...A.mes.flatMap((m) => m.val));
    const tot = (arr) => A.years.map((_, k) => arr.reduce((s, x) => s + x.val[k], 0));
    return shell(`${band(`<div class="lbl">Comparativo por años</div><h1 class="x" style="margin-top:4px">${A.years.join(', ') || 'Sin datos'}</h1>`)}
    <div class="wrap">${head}
      <div class="btns sec"><button class="btn solid" data-act="xlsx">Descargar Excel con gráficas</button><button class="btn" data-act="pdf">Descargar PDF</button></div>
      ${(() => { const T = A.rows.reduce((t, r) => ({ V: t.V + r.V, C: t.C + r.C, U: t.U + r.U, G: t.G + r.G, N: t.N + r.N, n: t.n + r.n }), { V: 0, C: 0, U: 0, G: 0, N: 0, n: 0 }); return A.rows.length ? box(`Todos los años juntos (${A.years[0]}–${A.years.at(-1)})`, 'La suma de toda la historia del negocio.', `<div class="stats"><div><small>Vendido</small><b class="x">${money(T.V)}</b></div><div><small>Costo</small><b class="x">${money(T.C)}</b></div><div><small>Ganancia</small><b class="x">${money(T.U)}</b></div><div><small>% ganancia</small><b class="x">${pct(T.V ? T.U / T.V : 0)}</b></div><div><small>Gastos del negocio</small><b class="x money-debt">${money(T.G)}</b></div><div class="destacado"><small>Ganancia final</small><b class="x ${T.N < 0 ? 'money-debt' : 'money-ok'}">${money(T.N)}</b></div><div><small>Productos vendidos</small><b class="x">${T.n}</b></div></div>`) : ''; })()}
      ${box('Ganancia por año', 'Ganancia = vendido menos costo de los productos (el costo ya incluye el empaque). Ganancia final = ganancia menos los gastos del negocio, sin contar los gastos de empaques, que van en su propia cuenta.', tbl(['Año', 'Vendido', 'Costo', 'Ganancia', '% ganancia', 'Gastos', 'Ganancia final', 'Frente al año anterior'], A.rows.map((r) => `<tr><td><b>${r.y}</b></td><td class="r num">${money(r.V)}</td><td class="r num">${money(r.C)}</td><td class="r num">${money(r.U)}</td><td class="r num">${pct(r.V ? r.U / r.V : 0)}</td><td class="r num">${money(r.G)}</td><td class="r num x ${r.N < 0 ? 'money-debt' : 'money-ok'}" style="font-size:1.08em">${money(r.N)}</td><td class="r num ${r.cambio === null ? '' : r.cambio >= 0 ? 'money-ok' : 'money-debt'}">${r.cambio === null ? 'Primer año' : (r.cambio >= 0 ? '+' : '') + pct(r.cambio)}</td></tr>`), 'Aún no hay ventas registradas.'))}
      ${box('Ganancia de cada mes, año contra año', 'Cada grupo de barras es un mes; cada color, un año.', `<div class="chart" style="height:200px;gap:10px;border-color:var(--ink)">${A.mes.map((m) => `<div style="background:none;display:flex;align-items:flex-end;gap:2px;height:100%;animation:none">${m.val.map((v, k) => `<span title="${m.nm} ${A.years[k]}: ${money(v)}" style="flex:1;height:${v > 0 ? Math.max(2, v / mx * 100) : 0}%;background:${ycol(k, n)};border-radius:2px 2px 0 0;transform-origin:bottom;animation:grow .7s cubic-bezier(.16,1,.3,1) both"></span>`).join('')}</div>`).join('')}</div>
        <div class="months">${MES.map((m) => `<span>${m.slice(0, 3)}</span>`).join('')}</div>
        <p style="display:flex;gap:16px;flex-wrap:wrap;font-size:13px;margin:10px 0 0">${A.years.map((y, k) => `<span style="display:flex;align-items:center;gap:6px"><span class="dot" style="background:${ycol(k, n)}"></span>${y}</span>`).join('')}</p>`)}
      ${box('Cuenta de empaques por año', 'Lo que se apartó en las ventas para empaques, lo que se gastó en empaques y lo que quedó. No cambia la ganancia: el empaque ya está dentro del costo de cada producto.', tbl(['Año', 'Apartado en ventas', 'Gastado en empaques', 'Diferencia del año'], [...A.rows.map((r) => `<tr><td><b>${r.y}</b></td><td class="r num">${money(r.E.entra)}</td><td class="r num">${money(r.E.sale)}</td><td class="r num ${r.E.saldo < 0 ? 'money-debt' : 'money-ok'}">${money(r.E.saldo)}</td></tr>`), (() => { const E = cuentaEmpaques(); return `<tr><td><b>Total</b></td><td class="r num x">${money(E.entra)}</td><td class="r num x">${money(E.sale)}</td><td class="r num x ${E.saldo < 0 ? 'money-debt' : 'money-ok'}">${money(E.saldo)}</td></tr>`; })()]))}
      ${box('Tabla mes por mes', '', tbl(['Mes', ...A.years.map(String)], [...A.mes.map((m) => `<tr><td>${m.nm}</td>${m.val.map((v) => `<td class="r num">${v ? money(v) : '–'}</td>`).join('')}</tr>`), `<tr><td><b>Total</b></td>${tot(A.mes).map((v) => `<td class="r num x">${money(v)}</td>`).join('')}</tr>`]))}
      ${box('Ganancia por marca y año', '', tbl(['Marca', ...A.years.map(String)], A.marcas.map((m) => `<tr><td>${esc(m.g)}</td>${m.val.map((v) => `<td class="r num">${money(v)}</td>`).join('')}</tr>`)))}
    </div>`, 'reportes');
  }
  const d = reporte(), max = Math.max(...d.per.map((p) => p.ventas), 1);
  const inv = db.productos.filter((p) => catDe(p) === 'stock').reduce((a, p) => a + (+p.costo || 0) * (+p.stock || 0), 0), conInv = ui.rinv === 'inventario';
  const finalN = d.U - d.G, finalI = finalN - inv, finalV = conInv ? finalI : finalN;
  const grp = (arr, first = '') => tbl([first, 'Prendas', 'Vendido', 'Ganancia', '% ganancia', 'Parte de la ganancia'], arr.map((o) => `<tr><td>${esc(o.g)}</td><td class="r num">${o.n}</td><td class="r num">${money(o.ventas)}</td><td class="r num">${money(o.util)}</td><td class="r num">${pct(o.ventas ? o.util / o.ventas : 0)}</td><td class="r num">${pct(d.U ? o.util / d.U : 0)}</td></tr>`));
  const perNom = /^y\d{4}$/.test(R.per) ? `de ${R.per.slice(1)}` : R.per === 'todos' ? `de todos los años (${d.a.getFullYear()}–${d.b.getFullYear()})` : 'del periodo';
  return shell(`${band(`<div class="lbl">Ganancia final ${perNom}${conInv ? ', descontando el stock' : ''}</div><div class="x big">${money(finalV)}</div><div style="font-size:17px;font-weight:700;margin-top:4px">Ganancia ${money(d.U)} menos gastos del negocio ${money(d.G)}${conInv ? ` menos inventario en stock ${money(inv)}` : ''}</div><div style="font-size:17px;font-weight:600;margin-top:6px">${fdateL(d.a.toISOString())} a ${fdateL(d.b.toISOString())}</div>`)}
  <div class="wrap">${head}
    ${tabs('r.per', [['semana', 'Últimos 7 días'], ['mes', 'Este mes'], ['año', 'Este año'], ['añoant', 'Año pasado'], ['rango', 'Elegir fechas']], R.per)}
    ${chipRow('O elige un año', 'r.per', [...ANIOS([...db.ventas, ...db.gastos, ...db.pagos].map((x) => x.fecha)).map((y) => ['y' + y, y]), ['todos', 'Todos los años']], R.per)}
    ${R.per === 'rango' ? `<div class="two"><label class="field">Desde<input type="date" data-in="r.desde" value="${R.desde}"></label><label class="field">Hasta<input type="date" data-in="r.hasta" value="${R.hasta}"></label></div>` : ''}
    ${chipRow('Ganancia final', 'rinv', [['normal', 'Normal'], ['inventario', 'Descontando el stock']], ui.rinv)}
    <div class="btns sec"><button class="btn solid" data-act="xlsx">Descargar Excel con gráficas</button><button class="btn" data-act="pdf">Descargar PDF</button></div>
    ${box('Resumen', 'Ganancia es lo vendido menos el costo de los productos (el costo ya incluye el empaque). Ganancia final descuenta los gastos del negocio; los gastos de empaques no se restan otra vez porque tienen su propia cuenta, abajo. La versión sin el stock también resta lo que hoy está invertido en productos en stock (costo × unidades).', `<div class="stats"><div><small>Vendido</small><b class="x">${money(d.V)}</b></div><div><small>Costo</small><b class="x">${money(d.C)}</b></div><div><small>Ganancia</small><b class="x">${money(d.U)}</b></div><div><small>% ganancia</small><b class="x">${pct(d.V ? d.U / d.V : 0)}</b></div><div><small>Gastos del negocio</small><b class="x money-debt">${money(d.G)}</b></div><div class="${conInv ? '' : 'destacado'}"><small>Ganancia final</small><b class="x ${finalN < 0 ? 'money-debt' : 'money-ok'}">${money(finalN)}</b></div><div><small>Inventario en stock</small><b class="x">${money(inv)}</b></div><div class="${conInv ? 'destacado' : ''}"><small>Ganancia final sin el stock</small><b class="x ${finalI < 0 ? 'money-debt' : 'money-ok'}">${money(finalI)}</b></div><div><small>Plata que entró</small><b class="x money-ok">${money(d.cobrado)}</b></div><div><small>Prendas vendidas</small><b class="x">${d.lineas.length}</b></div></div>`)}
    ${box('Lo que va dentro del costo', 'Ya está sumado en el costo de los productos vendidos en este periodo; se muestra aparte para que vean cuánto se fue en cada cosa.', `<div class="stats"><div><small>Impuesto</small><b class="x">${money(d.IMP)}</b></div><div><small>IVA</small><b class="x">${money(d.IVA)}</b></div><div><small>Envío</small><b class="x">${money(d.ENV)}</b></div><div><small>Empaques</small><b class="x">${money(d.E.entra)}</b></div></div>`)}
    ${box('Cuenta de empaques', '', empaqueBox(d.E, perNom === 'del periodo' ? 'En este periodo' : perNom.replace(/^de /, 'En ').replace('todos', 'todos'), 'Cada producto vendido aparta su empaque; los gastos de la categoría Empaques salen de aquí. No se mezcla con los demás totales.') + `<p class="hint">${(() => { const t = cuentaEmpaques().saldo; return t < 0 ? `Hoy se ha gastado ${money(-t)} más en empaques de lo que las ventas han apartado; se recupera a medida que se vende.` : `Hoy quedan ${money(t)} apartados para empaques.`; })()}</p>`)}
    ${box(`Cómo fue cada ${d.byYear ? 'año' : d.byMonth ? 'mes' : 'día'}`, 'La barra completa es lo vendido; la parte azul, lo que se ganó.', `<div class="chart" style="height:190px;gap:${d.per.length > 20 ? 2 : 6}px">${d.per.map((p, i) => `<div title="${p.label}: vendido ${money(p.ventas)}, ganancia ${money(p.util)}" style="height:${p.ventas ? Math.max(2, p.ventas / max * 100) : 1}%;background:var(--ink);position:relative;animation-delay:${i * 30}ms"><span style="position:absolute;left:0;right:0;bottom:0;height:${p.ventas ? p.util / p.ventas * 100 : 0}%;background:var(--brand)"></span></div>`).join('')}</div>
      <div class="months">${d.per.map((p, i) => `<span>${d.per.length > 16 && i % Math.ceil(d.per.length / 10) ? '' : (d.byMonth || d.byYear ? p.label.split(' ')[0] : p.label)}</span>`).join('')}</div>
      ${tbl([d.byYear ? 'Año' : d.byMonth ? 'Mes' : 'Día', 'Vendido', 'Costo', 'Ganancia', '%', 'Plata que entró', 'Gastos'], [...d.per.filter((p) => p.ventas || p.cobrado || p.gastos).map((p) => `<tr><td>${p.label}</td><td class="r num">${money(p.ventas)}</td><td class="r num">${money(p.costo)}</td><td class="r num">${money(p.util)}</td><td class="r num">${pct(p.ventas ? p.util / p.ventas : 0)}</td><td class="r num">${money(p.cobrado)}</td><td class="r num">${money(p.gastos)}</td></tr>`), (() => { const T = d.per.reduce((t, p) => ({ v: t.v + p.ventas, c: t.c + p.costo, u: t.u + p.util, e: t.e + p.cobrado, g: t.g + p.gastos }), { v: 0, c: 0, u: 0, e: 0, g: 0 }); return `<tr class="total"><td><b>Total</b></td><td class="r num"><b>${money(T.v)}</b></td><td class="r num"><b>${money(T.c)}</b></td><td class="r num"><b>${money(T.u)}</b></td><td class="r num"><b>${pct(T.v ? T.u / T.v : 0)}</b></td><td class="r num"><b>${money(T.e)}</b></td><td class="r num"><b>${money(T.g)}</b></td></tr>`; })()])}
      ${d.byMonth && d.rank.length ? `<h3 style="margin:18px 0 6px;font-size:15px">Meses ordenados de mejor a peor</h3>${tbl(['Puesto', 'Mes', 'Ganancia', 'Parte del total'], d.rank.map((p) => `<tr><td>${p.pos}</td><td class="r">${p.label}</td><td class="r num">${money(p.util)}</td><td class="r num">${pct(d.U ? p.util / d.U : 0)}</td></tr>`))}` : ''}`)}
    ${box('Productos vendidos', 'Cada modelo, ordenado por cuántas unidades se vendieron.', grp(d.porProducto.slice(0, 25), 'Producto'))}
    <div class="cols">${box('Por marca', '', grp(d.porMarca, 'Marca'))}${box('Por tipo de producto', '', grp(d.porTipo.slice(0, 12), 'Tipo'))}</div>
    <div class="cols">${box('Cómo pagaron', 'Abonos recibidos en el periodo, por medio y entidad.', tbl(['Medio', 'Recibido', 'Parte'], d.medios.map((m) => `<tr><td>${esc(m.g)}</td><td class="r num">${money(m.v)}</td><td class="r num">${pct(d.cobrado ? m.v / d.cobrado : 0)}</td></tr>`)))}
    ${box('Clientes nuevos', 'Cómo llegaron los clientes registrados en el periodo.', tbl(['Origen', 'Clientes'], d.origen.map((o) => `<tr><td>${o.g}</td><td class="r num">${o.n}</td></tr>`)))}</div>
    ${box('Mejores clientes del periodo', '', grp(d.porCliente.slice(0, 10), 'Cliente'))}
    ${box('Cartera a hoy', 'Quién debe y hace cuánto no paga.', tbl(['Cliente', 'Debe', 'Días sin pagar', 'Estado'], d.cartera.map((x) => `<tr><td>${esc(x.c.nombre)}</td><td class="r num">${money(x.cu.saldo)}</td><td class="r num">${x.m.dias}</td><td class="r">${pill(x.m)}</td></tr>`), 'Nadie debe.'))}
  </div>`, 'reportes');
}

/* ---------- Ajustes ---------- */
function vAjustes() {
  const A = db.ajustes;
  const f = (k, l, ph = '', hint = '') => `<label class="field">${l}<input data-aj="${k}" value="${esc(A[k])}" placeholder="${esc(ph)}">${hint ? `<span class="hint">${hint}</span>` : ''}</label>`;
  return shell(`${band(`<h1 class="x">Ajustes</h1>`)}
  <div class="wrap fgrid">
    <section class="sec panel pad"><h2 class="x" style="font-size:18px">Datos del negocio</h2><p style="color:var(--mut);font-size:14px;margin:6px 0 0">Aparecen en el catálogo, en los estados de cuenta y en los textos legales.</p>
      <div class="two">${f('nombre', 'Nombre comercial', 'American Style Co')}${f('ciudad', 'Ciudad', 'Bogotá')}</div>
      ${f('direccion', 'Dirección de contacto')}
      ${f('whatsapp', 'WhatsApp del negocio', '3208109722', 'A este número llegan los pedidos del catálogo, los reclamos y las consultas de datos personales.')}
      <h3 style="margin:20px 0 0;font-size:16px">Redes sociales</h3><p style="color:var(--mut);font-size:14px;margin:4px 0 0">Copia el enlace completo de cada perfil. Aparecen como iconos en el catálogo.</p>
      ${f('facebook', 'Facebook', 'https://facebook.com/…')}${f('instagram', 'Instagram', 'https://instagram.com/…')}${f('tiktok', 'TikTok', 'https://tiktok.com/@…')}
      <button class="btn solid sec" data-act="guardarAjustes">Guardar ajustes</button></section>
    <section class="sec panel pad"><h2 class="x" style="font-size:18px">Copia de seguridad</h2><p style="color:var(--mut);font-size:14px;margin:6px 0 10px">Descarga en un Excel todos los datos: clientes, ventas, productos vendidos, abonos, gastos, catálogo, pedidos e historial, incluidos los anulados. Guárdalo en el PC o en Drive.${store.get('asc_backup') ? ` Última copia en este equipo: ${fdateL(store.get('asc_backup'))}.` : ''}</p>
      <button class="btn solid" data-act="backup">Descargar copia de seguridad</button></section>
    <section class="sec panel pad"><h2 class="x" style="font-size:18px">Apariencia</h2><div class="btns" style="margin-top:10px"><button class="btn" data-act="themeSet" data-v="light">Modo claro</button><button class="btn" data-act="themeSet" data-v="dark">Modo oscuro</button><button class="btn" data-act="themeSet" data-v="">Según el dispositivo</button></div></section>
    <section class="sec panel pad"><h2 class="x" style="font-size:18px">Textos legales</h2><p style="color:var(--mut);font-size:14px;margin:6px 0 10px">Se muestran en el catálogo para los clientes.</p>
      <div class="btns"><a class="btn" href="#terminos">Términos y condiciones</a><a class="btn" href="#privacidad">Tratamiento de datos</a><a class="btn" href="#cookies">Cookies</a></div></section>
    ${MODE === 'server' ? '' : `<section class="sec panel pad"><h2 class="x" style="font-size:18px">Datos de este dispositivo</h2><p style="color:var(--mut);font-size:14px;margin:6px 0 10px">En esta copia los datos se guardan en este navegador.</p>
      <div class="btns"><button class="btn" data-act="seed">Cargar datos de ejemplo</button><button class="btn danger" data-act="empty">Empezar vacío</button></div></section>`}
  </div>`, 'ajustes');
}

/* ---------- Catálogo público ---------- */
const SOCIAL = {
  facebook: ['Facebook', '<path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v7h4v-7h3l1-4h-4V8z" fill="currentColor" stroke="none"/>'],
  instagram: ['Instagram', '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" stroke="none"/>'],
  tiktok: ['TikTok', '<path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5" /><path d="M14 3c.5 2.8 2.3 4.6 5 5"/>'],
};
const socialLinks = (cls = '') => Object.entries(SOCIAL).filter(([k]) => /^https:\/\//.test(db.ajustes[k] || '')).map(([k, [n, svg]]) => `<a class="tbtn ${cls}" href="${esc(db.ajustes[k])}" target="_blank" rel="noopener" aria-label="${n}" title="${n}"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${svg}</svg></a>`).join('');
function vTienda(K = 'stock') {
  ui.tK = K;
  const T = ui.t, A = db.ajustes, q = T.q, base = db.productos.filter((p) => p.visible && enCatalogo(p, K));
  const list = base.filter((p) => (T.cat === 'Todo' || p.categoria === T.cat) && (T.marca === 'Todas' || p.marca === T.marca) && (T.para === 'Todos' || paraDe(p) === T.para) && (T.tipo === 'Todos' || p.tipo === T.tipo)).filter((p) => !q || has(`${p.tipo} ${p.ref} ${p.colores} ${p.descripcion || ''}`, q))
    .sort((a, b) => disponible(b) - disponible(a) || b.creado.localeCompare(a.creado));
  rvn = 0;
  return `<header class="band"><div class="topbar"><img src="logo/logo-blanco.png" alt="${esc(A.nombre)}" style="height:32px"><span style="flex:1"></span>${socialLinks()}${themeBtn()}${logged() ? '<a href="#catalogo" class="tbtn" aria-label="Volver al panel" title="Volver al panel">×</a>' : ''}</div>
    <h1 class="x">${K === 'general' ? 'Catálogo general' : 'Catálogo'}</h1><div style="font-size:17px;font-weight:600;margin-top:6px">Columbia y 5.11 Tactical. Productos 100% originales, calidad y estilo que te acompañan.${K === 'general' ? ' Por encargo: pídelo y te confirmamos el tiempo de entrega.' : ''}</div>${searchBox('t.q', T.q, 'Buscar morral, gorra, botas…')}</header><div class="perf"></div>
  ${bannerHtml(K)}<div class="wrap">${tabs('t.cat', [['Todo', 'Todo'], ...cats().filter((c) => base.some((p) => p.categoria === c)).map((c) => [c, c])], T.cat)}
    <details class="filtros" ${(T.fo ?? innerWidth > 700) ? 'open' : ''}><summary>Filtrar por marca, para quién y tipo${[T.marca !== 'Todas', T.para !== 'Todos', T.tipo !== 'Todos'].filter(Boolean).length ? ` (${[T.marca !== 'Todas', T.para !== 'Todos', T.tipo !== 'Todos'].filter(Boolean).length})` : ''}</summary>
    <div class="chips" style="margin-top:12px">${['Todas', ...MARCAS.filter((m) => m !== 'Otra' && base.some((p) => p.marca === m))].map((m) => `<button class="${T.marca === m ? 'on' : ''}" data-act="set" data-k="t.marca" data-v="${m}">${m === 'Todas' ? 'Todas las marcas' : m === '5.11' ? '5.11 Tactical' : m}</button>`).join('')}</div>
    ${GENEROS.some((g) => base.some((p) => paraDe(p) === g)) ? `<div class="chips" style="margin-top:8px">${['Todos', ...GENEROS.filter((g) => base.some((p) => paraDe(p) === g))].map((g) => `<button class="${T.para === g ? 'on' : ''}" data-act="set" data-k="t.para" data-v="${g}">${g === 'Todos' ? 'Hombre, mujer y unisex' : g}</button>`).join('')}</div>` : ''}
    ${(() => { const ts = [...new Set(base.map((p) => p.tipo).filter(Boolean))].sort(); return ts.length > 1 ? `<div class="chips" style="margin-top:8px">${['Todos', ...ts].map((t) => `<button class="${T.tipo === t ? 'on' : ''}" data-act="set" data-k="t.tipo" data-v="${esc(t)}">${t === 'Todos' ? 'Todos los tipos' : esc(t)}</button>`).join('')}</div>` : ''; })()}
    ${T.marca !== 'Todas' || T.para !== 'Todos' || T.tipo !== 'Todos' ? '<button class="btn sm" style="margin-top:10px" data-act="tLimpiar">Quitar filtros</button>' : ''}</details>
    <div class="tags">${list.map((p) => `<div class="tag ${rv()} ${disponible(p) ? '' : 'out'}"><button class="tagopen" data-act="verProd" data-id="${p.id}" aria-label="Ver ${esc(p.tipo + ' ' + p.ref)}"><span class="ph">${portada(p)}${disponible(p) ? '' : '<span class="soldout">Agotado</span>'}${fotosDe(p).length > 1 ? `<span class="nfotos">${fotosDe(p).length} fotos</span>` : ''}</span>
      <span style="font-size:12px;font-weight:700;color:var(--link)">${esc(p.marca)}</span><span style="font-weight:700;line-height:1.2">${esc(p.tipo)} ${esc(p.ref)}</span><span style="font-size:13px;color:var(--mut)">${p.tallas ? 'Tallas: ' + esc(p.tallas) : ''}</span>
      <span class="foot"><span class="x" style="font-size:17px">${money(p.precio)}</span><span style="font-size:12px;font-weight:700;color:var(--link)">Ver más</span></span></button>
      ${disponible(p) ? `<button class="btn sm solid" data-act="addCart" data-id="${p.id}">Agregar al pedido</button>` : '<span style="font-size:13px;color:var(--mut)">Pregunta si llega pronto</span>'}</div>`).join('')}</div>
    ${list.length ? '' : '<p class="sec">No hay productos en esta categoría por ahora.</p>'}
  </div>
  <div class="foot-links">${socialLinks() ? `<div style="display:flex;gap:8px;width:100%;align-items:center"><span style="font-weight:700;color:var(--ink)">Síguenos</span>${socialLinks()}</div>` : ''}<span>${esc(A.nombre)}${A.ciudad ? ', ' + esc(A.ciudad) : ''}</span><a href="#terminos">Términos y condiciones</a><a href="#privacidad">Tratamiento de datos personales</a><a href="#cookies">Cookies</a></div>
  ${cart.length ? `<button class="cartfab" data-act="checkout" aria-label="Ver tu pedido: ${cart.length} producto${cart.length === 1 ? '' : 's'}, ${money(cart.reduce((s, c) => s + (db.productos.find((p) => p.id === c.id)?.precio || 0), 0))}"><svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 7h12l-1 13H7L6 7Z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg><span class="cbadge">${cart.length}</span><span class="ctot">${money(cart.reduce((s, c) => s + (db.productos.find((p) => p.id === c.id)?.precio || 0), 0))}</span></button>` : ''}
  ${store.get('asc_cookie') ? '' : `<div class="cookie" role="region" aria-label="Aviso de cookies"><span class="grow" style="font-size:14px">Usamos solo almacenamiento técnico del navegador para recordar tu pedido y el modo claro u oscuro. No usamos publicidad ni rastreo. <a href="#cookies">Más información</a></span><button class="btn sm" style="background:#fff;color:#062A4F;border-color:#fff" data-act="cookieOk">Entendido</button></div>`}`;
}

/* ---------- Textos legales (borradores) ---------- */
function vLegal(kind) {
  const A = db.ajustes, N = esc(A.nombre || 'American Style Co');
  const wa = A.whatsapp ? `el WhatsApp ${esc(A.whatsapp)}` : 'el WhatsApp del negocio';
  const docs = {
    terminos: ['Términos y condiciones', `<p>Estos términos aplican al catálogo y a los pedidos de ${N}${A.ciudad ? `, con domicilio en ${esc(A.ciudad)}` : ''}, Colombia. Al hacer un pedido aceptas estas condiciones.</p>
      <h2>Productos y precios</h2><p>Los productos son originales de las marcas que se indican. Los precios están en pesos colombianos e incluyen los impuestos que apliquen. Las fotos son de referencia; colores y tallas se confirman antes de la entrega.</p>
      <h2>Uso del catálogo</h2><p>Puedes ver el catálogo sin registrarte. La información es de referencia y puede cambiar sin aviso. No está permitido copiar el catálogo de forma masiva ni enviar pedidos falsos o automáticos.</p>
      <h2>Disponibilidad</h2><p>El catálogo de stock muestra productos en existencia. Los que aparecen como agotados no se pueden pedir, pero puedes consultar si llegarán de nuevo. El catálogo general muestra productos por encargo: al pedirlos te confirmamos disponibilidad y tiempo de entrega antes de cobrar.</p>
      <h2>Cómo funciona un pedido</h2><p>Al confirmar, el pedido queda registrado con un número y se abre WhatsApp para coordinar. El pedido se vuelve compra solo cuando ${N} lo confirma. Si hay diferencias entre el mensaje y el pedido registrado, vale el pedido registrado.</p>
      <h2>Pagos</h2><p>Puedes pagar de contado o por abonos, según lo que acuerdes al confirmar la compra. Cada abono recibe un número de referencia y puedes pedir tu estado de cuenta cuando quieras.</p>
      <h2>Entregas</h2><p>Los tiempos de entrega se informan al confirmar la compra. Los productos que vienen de Estados Unidos dependen de los tiempos de la transportadora.</p>
      <h2>Garantía, retracto y reclamos</h2><p>Aplica la garantía legal del Estatuto del Consumidor (Ley 1480 de 2011). En compras a distancia tienes derecho de retracto dentro de los cinco días hábiles siguientes a la entrega, con el producto sin usar y en su empaque, salvo las excepciones de ley, como prendas de uso personal. Para reclamos escríbenos a ${wa}.</p>`],
    privacidad: ['Política de tratamiento de datos personales', `<p>${N} es responsable del tratamiento de tus datos personales conforme a la Ley 1581 de 2012 y el Decreto 1377 de 2013.</p>
      <h2>Qué datos recogemos y por qué</h2><p>En el catálogo solo pedimos tu nombre, celular y ciudad. Los necesitamos para registrar tu pedido, escribirte por WhatsApp y coordinar el pago y la entrega. No necesitas crear una cuenta.</p><p>Si compras, podemos pedirte también dirección de entrega y número de documento para enviar el producto y llevar tu cuenta, y guardamos el historial de tus compras y abonos. No pedimos datos que no hagan falta para atenderte.</p>
      <h2>Para qué los usamos</h2><p>Solo para atender tu pedido y llevar el registro de tu compra y tus pagos. No los usamos para publicidad, no los vendemos y no los compartimos.</p>
      <h2>Tus derechos</h2><p>Puedes conocer, actualizar, rectificar y pedir que se eliminen tus datos, revocar tu autorización y presentar quejas ante la Superintendencia de Industria y Comercio. Los datos de compras y pagos pueden conservarse el tiempo que exige la ley contable.</p>
      <h2>Cómo ejercerlos</h2><p>Escríbenos a ${wa}. Respondemos consultas en máximo diez días hábiles y reclamos en máximo quince días hábiles.</p>
      <h2>Confidencialidad</h2><p>Tratamos la información de nuestros clientes con reserva:</p><ul><li>El catálogo es público, pero nunca muestra información de clientes, compras ni pedidos de otras personas.</li><li>No publicamos nombres, fotos ni datos de clientes sin su autorización.</li><li>Tu estado de cuenta solo se envía a ti, al número que registraste.</li><li>No vendemos ni compartimos tus datos. Solo los conoce la transportadora cuando hay que hacer una entrega, y solo lo necesario para entregar.</li></ul>
      <h2>Seguridad</h2><p>El sitio funciona con conexión cifrada (HTTPS). La información de clientes solo se ve dentro del panel del negocio, con usuario y contraseña, y se hacen copias de seguridad periódicas. El catálogo tiene controles contra pedidos automáticos o falsos.</p>`],
    cookies: ['Política de cookies', `<p>${N} usa únicamente almacenamiento técnico del navegador (cookies y almacenamiento local) para que el sitio funcione.</p>
      <h2>Qué guardamos</h2><ul><li>Tu sesión, si eres del equipo de ${N}.</li><li>Los productos que agregas a tu pedido.</li><li>Tu preferencia de modo claro u oscuro.</li><li>Que ya viste este aviso.</li></ul>
      <h2>Qué no hacemos</h2><p>No usamos cookies de publicidad, ni de analítica de terceros, ni rastreo entre sitios.</p>
      <h2>Cómo borrarlas</h2><p>Puedes borrarlas desde la configuración de tu navegador. Si lo haces, se vacía tu pedido y vuelve el modo predeterminado.</p>`],
  };
  const [t, body] = docs[kind];
  return `<header class="band"><div class="topbar"><a href="#${logged() ? 'ajustes' : 'tienda'}" style="font-weight:700;text-decoration:none">‹ Volver</a><span style="flex:1"></span>${themeBtn()}</div><h1 class="x">${t}</h1><div style="font-size:15px;margin-top:6px">Última actualización: ${fdateL(new Date().toISOString())}</div></header><div class="perf"></div>
  <div class="wrap legal sec">${body}</div><div class="foot-links"><a href="#tienda">Ir al catálogo</a></div>`;
}

/* ---------- Login e intro ---------- */
function vLogin(err = '') {
  return `<div class="login"><div class="l" style="position:relative"><img src="logo/logo-blanco.png" alt="American Style Co"><div style="position:absolute;top:16px;right:16px">${themeBtn()}</div></div>
    <form id="loginForm" class="rv"><h1 class="x" style="font-size:32px;margin:0">Iniciar sesión</h1><p style="color:var(--mut);margin:6px 0 4px">Ventas, abonos, cartera y catálogo.</p>
      <label class="field">Usuario<input name="u" autocomplete="username" autocapitalize="off" spellcheck="false" value="${esc(store.get('asc_usuario') || '')}"></label>
      <label class="field">Contraseña${CLAVE_OCULTA ? '<input name="p" type="text" class="clave" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" data-lpignore="true" data-1p-ignore="true">' : '<input name="p" type="password" autocomplete="new-password">'}</label>
      ${err ? `<p class="err" role="alert">${err}</p>` : ''}
      <button class="btn solid" style="width:100%;margin-top:18px;min-height:54px">Entrar</button>
      <p style="margin-top:16px"><a href="#tienda" style="font-weight:700">Ver el catálogo como cliente</a></p></form></div>`;
}
function intro(texto = 'Cargando tu negocio') {
  const k = Math.min(innerWidth / 440, innerHeight / 520, 1.3);
  return `<div class="intro" id="intro" aria-label="Cargando"><div class="stage"><div class="box" style="transform:scale(${k})">
    <div style="position:absolute;left:380px;top:170px;width:40px;height:40px;border-radius:50%;background:#0086FF;animation:cGrow .75s cubic-bezier(.65,0,.35,1) 1.7s both"></div>
    <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px">
      <div style="position:relative;width:180px;height:180px">
        <svg aria-hidden="true" width="180" height="180" viewBox="0 0 180 180" style="position:absolute;inset:0;transform:rotate(-90deg)"><circle cx="90" cy="90" r="80" fill="none" stroke="#0086FF" stroke-width="4" stroke-linecap="round" stroke-dasharray="503" style="animation:cDraw 1.1s cubic-bezier(.65,0,.35,1) .1s both"/></svg>
        <img src="logo/mono-azul.png" alt="American Style Co" style="position:absolute;left:35px;top:35px;width:110px;height:111px;animation:cSpin .9s cubic-bezier(.16,1,.3,1) .5s both">
        <img src="logo/mono-blanco.png" alt="" style="position:absolute;left:35px;top:35px;width:110px;height:111px;animation:cShow .3s ease-out 2s both">
        <div style="position:absolute;inset:8px;border-radius:50%;border:4px solid #fff;animation:cShow .3s ease-out 2s both"></div>
      </div>
      <img src="logo/palabra-blanco.png" alt="" style="width:280px;height:56px;animation:cUp .6s ease-out 2.4s both">
      <div style="display:flex;align-items:center;gap:10px;font-size:15px;font-weight:600;color:#fff;animation:cUp .5s ease-out 2.8s both">${texto}<span style="display:flex;gap:4px">${[0, 0.15, 0.3].map((d) => `<i style="width:6px;height:6px;border-radius:50%;background:#fff;animation:cDot 1s infinite ${d}s"></i>`).join('')}</span></div>
    </div></div></div></div>`;
}

/* ---------- Render ---------- */
let loadT;
function view(r) {
  if (r === 'tienda' || r === 'tienda-general') return vTienda(r === 'tienda-general' ? 'general' : 'stock');
  if (['terminos', 'privacidad', 'cookies'].includes(r)) return vLegal(r);
  if (r === 'ventas') return vVentas(); if (r === 'nueva') return vNueva(); if (r.startsWith('venta-')) return vVenta(r.slice(6));
  if (r === 'abonos') return vAbonos(); if (r === 'cartera') return vCartera(); if (r.startsWith('cliente-')) return vCliente(r.slice(8));
  if (r === 'clientes') return vClientes(); if (r === 'catalogo') return vCatalogo(); if (r === 'pedidos') return vPedidos();
  if (r === 'movimientos') return vMovimientos(); if (r === 'gastos') return vGastos(); if (r === 'reportes') return vReportes(); if (r === 'ajustes') return vAjustes();
  return vInicio();
}
/** Pasa los cambios de "nuevo" a "viejo" tocando solo lo que cambió. La casilla "foco" no se toca. */
function morph(viejo, nuevo, foco) {
  const a = [...viejo.childNodes], b = [...nuevo.childNodes];
  b.forEach((n, i) => {
    const o = a[i];
    if (!o) { viejo.appendChild(n); return; }
    if (o === foco) { if (n.nodeName !== o.nodeName) viejo.replaceChild(n, o); return; }
    if (o.nodeType !== n.nodeType || o.nodeName !== n.nodeName || (o.nodeType === 1 && (o.dataset.in || '') !== (n.dataset.in || '') && !o.contains(foco))) { viejo.replaceChild(n, o); return; }
    if (o.nodeType === 3 || o.nodeType === 8) { if (o.nodeValue !== n.nodeValue) o.nodeValue = n.nodeValue; return; }
    for (const at of [...o.attributes]) if (!n.hasAttribute(at.name)) o.removeAttribute(at.name);
    for (const at of [...n.attributes]) if (o.getAttribute(at.name) !== at.value) o.setAttribute(at.name, at.value);
    if (o.tagName === 'INPUT' || o.tagName === 'TEXTAREA') { if (o.value !== n.value) o.value = n.value; if (o.checked !== n.checked) o.checked = n.checked; }
    if (o.tagName === 'SELECT') { morph(o, n, foco); o.value = n.querySelector('option[selected]')?.value ?? o.value; return; }
    morph(o, n, foco);
  });
  for (let i = a.length - 1; i >= b.length; i--) if (a[i] !== foco || !b.length) a[i].remove();
}
function render(withLoading = false) {
  const root = $('#root'); clearTimeout(loadT);
  const r = route();
  if (!logged() && !PUBLIC.includes(r)) { root.innerHTML = vLogin(); return; }
  if (MODE === 'server' && !SESION && PUBLIC.includes(r) && !catLoaded) { cargarCatalogo().then(() => render(withLoading)).catch((e) => { root.innerHTML = `<div class="wrap sec"><p class="err">${esc(e.message)}</p></div>`; }); return; }
  if (r.startsWith('tienda') && !sget('asc_tintro') && !$('#intro')) { sset('asc_tintro', '1'); document.body.insertAdjacentHTML('beforeend', intro('Cargando catálogo')); setTimeout(() => $('#intro')?.remove(), 4850); }
  if (r !== 'nueva') draft = null; /* el borrador vive solo dentro de Nueva venta */
  if (withLoading && !PUBLIC.includes(r)) {
    root.innerHTML = shell(skeleton(), section(r));
    loadT = setTimeout(() => { root.innerHTML = view(r); counts(); scrollTo(0, 0); }, 500);
  } else if (withLoading) { root.innerHTML = view(r); scrollTo(0, 0); }
  else {
    const ae = document.activeElement, key = ae?.dataset?.in, pos = ae?.selectionStart, y = scrollY, dig = ae?.inputMode === 'numeric' ? digitosAntes(ae) : null;
    /* Mientras escriben en una casilla, se actualiza la pantalla sin reemplazar esa casilla:
       así el teclado del celular no pierde el cursor ni mete números en otro lugar. */
    if (key && root.contains(ae)) {
      const tpl = document.createElement('div'); tpl.innerHTML = view(r);
      const nueva = tpl.querySelector(`[data-in="${CSS.escape(key)}"]`);
      if (nueva) {
        morph(root, tpl, ae);
        if (ae.value !== nueva.value) { ae.value = nueva.value; if (dig !== null) cursorTras(ae, dig); }
        root.querySelectorAll('[data-count]').forEach((e) => (e.textContent = money(+e.dataset.count)));
        return;
      }
      root.innerHTML = tpl.innerHTML;
    } else root.innerHTML = view(r);
    root.querySelectorAll('.rv').forEach((e) => (e.style.animation = 'none'));
    root.querySelectorAll('[data-count]').forEach((e) => (e.textContent = money(+e.dataset.count)));
    scrollTo(0, y);
    if (key) { const el = root.querySelector(`[data-in="${CSS.escape(key)}"]`); if (el) { el.focus({ preventScroll: true }); if (dig !== null && el.inputMode === 'numeric') cursorTras(el, dig); else try { el.setSelectionRange(pos, pos); } catch {} } }
  }
  if (r.startsWith('tienda')) requestAnimationFrame(bannerAuto); else clearInterval(bnrT);
}
function counts() {
  document.querySelectorAll('[data-count]').forEach((el) => {
    const to = +el.dataset.count, t0 = performance.now();
    const step = (t) => { const x = Math.min(1, (t - t0) / 1300); el.textContent = money(to * (1 - Math.pow(1 - x, 3))); if (x < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
}

/* ---------- Ventanas ---------- */
const modal = (title, body) => { $('#modal').innerHTML = `<div class="modal" data-act="closeBg"><div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="hd"><h2 class="x">${esc(title)}</h2><button class="close" data-act="close" aria-label="Cerrar">×</button></div>${body}</div></div>`; setTimeout(() => $('#modal .sheet input:not([type=hidden]),#modal .sheet select')?.focus(), 50); };
const closeModal = () => ($('#modal').innerHTML = '');
const mErr = (t) => { const e = $('#modal .err'); if (e) e.textContent = t; };
const chipsHtml = (id, opts, cur) => `<div class="chips" id="${id}">${opts.map((o) => `<button type="button" class="${o === cur ? 'on' : ''}" data-act="chip" data-v="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
const chipVal = (id) => $(`#${id} .on`)?.dataset.v || '';

function mCliente(id) {
  const c = cli(id) || { nombre: '', telefono: '', cedula: '', ciudad: '', unidad: '', direccion: '', origen: 'Referido', ref: '', obs: '' };
  modal(id ? 'Editar cliente' : 'Cliente nuevo', `<form id="fCliente" data-id="${id || ''}"><label class="field">Nombre completo<input name="nombre" value="${esc(c.nombre)}" placeholder="Nombre y apellidos"></label>
    <div class="two"><label class="field">Teléfono<input name="tel" inputmode="numeric" value="${esc(c.telefono)}" placeholder="3100000000"></label><label class="field">Cédula<input name="cedula" inputmode="numeric" value="${esc(c.cedula)}" placeholder="Opcional"></label></div>
    <div class="two"><label class="field">Ciudad<input name="ciudad" value="${esc(c.ciudad)}" placeholder="Bogotá"></label><label class="field">Empresa o lugar de trabajo<input name="unidad" value="${esc(c.unidad)}" placeholder="Empresa o lugar de trabajo"></label></div>
    <label class="field">Cliente desde<input type="date" name="creado" value="${isoDay(c.creado || new Date().toISOString())}" max="${isoDay()}"><span class="hint">Por defecto es hoy. Cámbiala si el cliente es de antes.</span></label>
    <label class="field">Dirección<input name="direccion" value="${esc(c.direccion || '')}" placeholder="Calle 10 # 20-30, barrio, apto" autocomplete="street-address"><span class="hint">Para enviarle los pedidos.</span></label>
    <div class="field">¿Cómo llegó?${chipsHtml('origenes', ORIGENES, c.origen)}</div>
    <label class="field">¿Quién lo recomendó?<input name="ref" list="cl" value="${esc(c.ref)}" placeholder="Si llegó referido"><datalist id="cl">${db.clientes.map((x) => `<option value="${esc(x.nombre)}">`).join('')}</datalist></label>
    <label class="field">Observaciones<input name="obs" value="${esc(c.obs)}"></label>
    
    <p class="err" role="alert"></p><button class="btn solid" style="width:100%;margin-top:14px">${id ? 'Guardar cambios' : 'Guardar cliente'}</button></form>`);
}
function mPago(cid = '', vid = '', pid = '') {
  const P = db.pagos.find((x) => x.id === pid); if (P) { cid = P.clienteId; vid = P.ventaId || ''; }
  const c0 = cli(cid), hora = P ? new Date(P.fecha).toTimeString().slice(0, 5) : new Date().toTimeString().slice(0, 5);
  modal(P ? `Editar abono ${P.ref}` : 'Registrar abono', `<form id="fPago" data-id="${P ? P.id : ''}"><input type="hidden" name="c" value="${cid}"><div class="field"><span>Cliente</span>
    <div id="pcSel" ${c0 ? '' : 'hidden'}><div class="note" style="margin-top:0;display:flex;align-items:center;gap:10px"><b class="grow" id="pcName">${esc(c0?.nombre || '')}</b><button type="button" class="btn sm" data-act="pcClear">Cambiar</button></div></div>
    <div id="pcFind" ${c0 ? 'hidden' : ''}><input id="pcq" placeholder="Buscar por nombre, teléfono o empresa" autocomplete="off"><div class="panel" id="pcList" style="margin-top:6px;border:2px solid var(--line)">${cliResults('', 'pcPick')}</div></div></div>
    <div id="pagoVentas">${ventasSelect(cid, vid)}</div>
    <div class="two"><label class="field">Fecha del pago<input type="date" name="f" value="${P ? isoDay(P.fecha) : isoDay()}"></label><div class="field">Hora (24 horas)<div class="hora24"><select name="hh" aria-label="Hora">${Array.from({ length: 24 }, (_, k) => String(k).padStart(2, '0')).map((x) => `<option ${x === hora.slice(0, 2) ? 'selected' : ''}>${x}</option>`).join('')}</select><b>:</b><select name="mm" aria-label="Minutos">${Array.from({ length: 60 }, (_, k) => String(k).padStart(2, '0')).map((x) => `<option ${x === hora.slice(3, 5) ? 'selected' : ''}>${x}</option>`).join('')}</select></div></div></div>
    <div class="two"><label class="field">Valor de la transacción<input name="t" class="x" inputmode="numeric" data-fmt="1" value="${P ? fmtIn(P.total) : ''}"></label><label class="field">Otros conceptos<input name="d" class="x" inputmode="numeric" data-fmt="1" placeholder="0" value="${P && P.descuento ? fmtIn(P.descuento) : ''}"><span class="hint">Parte que no abona a la deuda, como envíos o recargas.</span></label></div>
    <p class="note" id="abonoCalc">Abona a la deuda: ${P ? money(abono(P)) : '$0'}</p>
    <div class="field">Medio de pago${chipsHtml('medios', MEDIOS, P ? P.medio : 'Bre-B')}</div>
    <div class="field">Entidad${chipsHtml('entidades', P && P.entidad && !ENTIDADES.includes(P.entidad) ? [...ENTIDADES, P.entidad] : ENTIDADES, P ? P.entidad : 'Falabella')}</div>
    <label class="field">Comprobante<input name="comp" placeholder="Número de la transacción" value="${esc(P?.comp || '')}"></label>
    <label class="field">Observación<input name="obs" placeholder="Por ejemplo: 20.000 de envío" value="${esc(P?.obs || '')}"></label>
    ${P ? '<p class="note">El cambio queda en el historial. La referencia no cambia.</p>' : `<p class="note">Quedará con referencia <b>${nextCode(db.pagos, 'ref', 'REF-', 6)}</b>.</p>`}
    <p class="err" role="alert"></p><button class="btn solid" style="width:100%;margin-top:14px">${P ? 'Guardar cambios' : 'Guardar abono'}</button></form>`);
}
function ventasSelect(cid, vid = '') {
  if (!cid) return '';
  const cu = cuenta(cid), pend = [...cu.ventas.values()].filter((x) => x.total > x.pagado || x.v.id === vid), llenas = pend.filter((x) => x.abonos.length >= 5);
  const aviso = llenas.length ? `<p class="note warn" role="alert">${llenas.map((x) => `${esc(x.v.numero)} ya tiene ${x.abonos.length} abonos.`).join(' ')} Este abono pasaría el límite de 5.</p>` : '';
  return `<div class="field"><span>Aplicar a</span><select name="v"><option value="">La deuda más antigua (automático)</option>${pend.map((x) => `<option value="${x.v.id}" ${x.v.id === vid ? 'selected' : ''}>${x.v.numero} del ${fdate(x.v.fecha)}, debe ${money(x.total - x.pagado)} (${x.abonos.length} de ${x.v.cuotas} abonos)</option>`).join('')}</select><span class="hint">Saldo total del cliente: ${money(cu.saldo)}</span></div>${aviso}`;
}
function mGasto(gid = '') {
  const G = db.gastos.find((x) => x.id === gid);
  modal(G ? 'Editar gasto' : 'Registrar gasto', `<form id="fGasto" data-id="${G ? G.id : ''}"><label class="field">¿En qué se gastó?<input name="c" placeholder="Empaques, envío, publicidad" value="${esc(G?.concepto || '')}"></label>
    <div class="two"><label class="field">Valor<input name="m" class="x" inputmode="numeric" data-fmt="1" value="${G ? fmtIn(G.monto) : ''}"></label><label class="field">Fecha<input name="f" type="date" value="${G ? isoDay(G.fecha) : isoDay()}"></label></div>
    <div class="field">Categoría${chipsHtml('gcats', G && G.categoria && !GCATS.includes(G.categoria) ? [...GCATS, G.categoria] : GCATS, G ? G.categoria : 'Empaques')}</div>
    <div class="field">Medio de pago${chipsHtml('medios', G && G.medio && !GMEDIOS.includes(G.medio) ? [...GMEDIOS, G.medio] : GMEDIOS, G ? G.medio : 'Efectivo')}</div>
    <label class="field">Observación<input name="obs" value="${esc(G?.obs || '')}"></label>
    <p class="err" role="alert"></p><button class="btn solid" style="width:100%;margin-top:14px">${G ? 'Guardar cambios' : 'Guardar gasto'}</button></form>`);
}
function mCategorias() {
  const uso = (c) => db.productos.filter((p) => p.categoria === c).length;
  const fila = (c, i) => `<div class="catrow" style="display:flex;gap:8px;align-items:center;margin-top:8px"><input data-cat="${i}" data-orig="${esc(c)}" value="${esc(c)}" maxlength="40" style="flex:1"><span style="font-size:13px;color:var(--mut);min-width:78px">${uso(c)} producto${uso(c) === 1 ? '' : 's'}</span><button type="button" class="btn sm danger" data-act="catDel" aria-label="Eliminar ${esc(c)}">Eliminar</button></div>`;
  modal('Categorías del catálogo', `<form id="fCats"><p style="margin-top:0;color:var(--mut);font-size:14px">Cambia el nombre, agrega o elimina categorías. Si eliminas una que tiene productos, esos productos quedan en "Sin categoría" hasta que les pongas otra.</p>
    <div id="catList">${cats().map(fila).join('')}</div>
    <div style="display:flex;gap:8px;margin-top:14px"><input id="catNew" placeholder="Nueva categoría, por ejemplo Chaquetas" maxlength="40" style="flex:1"><button type="button" class="btn" data-act="catAdd">Agregar</button></div>
    <p class="err" id="mErr" role="alert"></p><button class="btn solid" style="width:100%;margin-top:8px">Guardar categorías</button></form>`);
}
let fdraft = [], fsel = -1, bdraft = [];
function mBanner(K) {
  bdraft = bannersDe(K).map((b) => ({ url: b.url }));
  modal(`Banner del ${K === 'general' ? 'catálogo general' : 'catálogo de stock'}`, `<p style="margin-top:0">Imágenes anchas que salen arriba del catálogo: fotos del negocio, promociones o publicidad. Hasta 6; pasan solas cada 5 segundos.</p>
    <p class="hint">Medida recomendada: 1600 × 600 píxeles (horizontal). En celular se ve un poco más alta.</p>
    <div id="bEd">${bannerEditor()}</div><p class="err" role="alert"></p>
    <button class="btn solid" style="width:100%;margin-top:14px" data-act="bSave" data-k="${K}">Guardar banner</button>`);
}
function bannerEditor() {
  return `<div class="bstrip">${bdraft.map((b, i) => `<div class="bthumb"><img src="${esc(b.url)}" alt="Banner ${i + 1}"><div class="fops"><button type="button" data-act="bMove" data-i="${i}" data-v="-1" ${i ? '' : 'disabled'} aria-label="Subir">‹</button><span style="align-self:center;text-align:center;font-size:12px;font-weight:700">${i + 1}</span><button type="button" data-act="bMove" data-i="${i}" data-v="1" ${i < bdraft.length - 1 ? '' : 'disabled'} aria-label="Bajar">›</button><button type="button" class="del" data-act="bDel" data-i="${i}" aria-label="Quitar">✕</button></div></div>`).join('')}
    ${bdraft.length < 6 ? `<label class="fadd" style="width:100%;aspect-ratio:8/3"><input type="file" id="bannerIn" accept="image/*" multiple hidden><span style="font-size:28px;line-height:1">+</span><span>${bdraft.length ? 'Agregar otra imagen' : 'Agregar imágenes'}</span></label>` : ''}</div>`;
}
const bRefresh = () => { const el = $('#bEd'); if (el) el.innerHTML = bannerEditor(); };
function mProducto(id) {
  const p = db.productos.find((x) => x.id === id) || { marca: 'Columbia', categoria: cats()[0] || '', tipo: '', ref: '', costo: '', precio: '', tallas: '', colores: '', stock: 1, foto: '', fotos: [], visible: true, catalogo: ui.pcat, descripcion: '', pedido: '', codigo: '', genero: 'Hombre', costoU: '', impuesto: '', envio: '', guia: '', empaque: EMPAQUE };
  fdraft = fotosDe(p).map((f) => ({ url: f.url, fit: f.fit || 'cover', zoom: clampN(f.zoom, 1, 3, 1), x: clampN(f.x, 0, 100, 50), y: clampN(f.y, 0, 100, 50) })); fsel = -1;
  const K = catDe(p) === 'general' ? 'Catálogo general' : 'En stock';
  modal(id ? 'Editar producto' : 'Agregar producto', `<form id="fProd" data-id="${id || ''}">
    <div class="field" style="margin-top:0">¿En qué catálogo va?${chipsHtml('pcats', ['En stock', 'Catálogo general'], K)}<span class="hint">En stock: lo que ya tienen para entregar. General: lo que pueden traer por encargo.</span></div>
    <div class="field">Fotos<div id="fotosEd">${fotosEditor()}</div></div>
    <div class="field">Marca${chipsHtml('marcas', MARCAS, p.marca)}</div>
    <div class="field">Categoría${chipsHtml('cats', cats(), p.categoria)}</div>
    <div class="soloStock" ${K === 'En stock' ? '' : 'hidden'}><label class="field">N.º de orden de compra (obligatorio)<input name="pedido" value="${esc(p.pedido || '')}" placeholder="111-1541253-7489013"><span class="hint">El número del pedido al proveedor. Sin él no se guarda en stock.</span></label></div>
    <div class="two"><label class="field">Tipo de producto<input name="tipo" list="tipos2" value="${esc(p.tipo)}" placeholder="Morral"><datalist id="tipos2">${TIPOS.map((t) => `<option value="${t}">`).join('')}</datalist></label><label class="field">Modelo o referencia<input name="ref" value="${esc(p.ref)}" placeholder="RUSH 24 2.0"></label></div>
    <div class="soloStock" ${K === 'En stock' ? '' : 'hidden'}><label class="field">Código de producto<input name="codigo" value="${esc(p.codigo || '')}" placeholder="BM0712-010"></label></div>
    <div class="field">Para${chipsHtml('pgen', GENEROS, paraDe(p) || 'Hombre')}</div>
    <div class="two"><label class="field">Tallas Colombia<input name="tallas" value="${esc(p.tallas)}" placeholder="39, 40 o S, M, L"><span class="hint">Separa con coma y espacio.</span></label><label class="field">Tallas US<input name="tallasUS" value="${esc(p.tallasUS || '')}" placeholder="8, 8.5"><span class="hint">En calzado se llena sola con la otra.</span></label></div>
    <div class="two"><label class="field" style="grid-column:1/-1">Color<input name="colores" list="colores2" value="${esc(p.colores)}" placeholder="Negro"><datalist id="colores2">${COLORES.map((t) => `<option value="${t}">`).join('')}</datalist></label></div>
    <div class="soloStock" ${K === 'En stock' ? '' : 'hidden'}><h3 style="margin:16px 0 0;font-size:15px">Costos</h3>
      <div class="two"><label class="field">Precio de compra<input name="costoU" class="x" inputmode="numeric" data-fmt="1" value="${fmtIn(p.costoU)}"></label><label class="field">Impuesto<input name="impuesto" class="x" inputmode="numeric" data-fmt="1" value="${fmtIn(p.impuesto)}"></label></div>
      <div class="two"><label class="field">IVA<input name="iva" class="x" inputmode="numeric" data-fmt="1" value="${fmtIn(p.iva)}"><span class="hint">El IVA que cobra la tienda o página, si lo cobra.</span></label><span></span></div>
      <div class="two"><label class="field">Envío<input name="envio" class="x" inputmode="numeric" data-fmt="1" value="${fmtIn(p.envio)}"></label><label class="field">Número de guía<input name="guia" value="${esc(p.guia || '')}" placeholder="7500123456"></label></div>
      <label class="field">Transportadora<input name="transportadora" value="${esc(p.transportadora || '')}" placeholder="Escribe o elige una"></label><div class="chips" style="margin-top:6px">${TRANSP.map((t) => `<button type="button" data-act="pTransp" data-v="${t}" class="${norm(p.transportadora || '') === norm(t) ? 'on' : ''}">${t}</button>`).join('')}<span class="hint" style="align-self:center;margin:0">Sugeridas</span></div>
      <label class="field">Empaque<input name="empaque" class="x" inputmode="numeric" data-fmt="1" value="${fmtIn(p.empaque ?? EMPAQUE)}"></label></div>
    <div class="two"><label class="field soloGeneral" ${K === 'En stock' ? 'hidden' : ''}>Costo total<input name="costo" class="x" inputmode="numeric" data-fmt="1" value="${fmtIn(p.costo)}"></label><label class="field">Precio de venta<input name="precio" class="x" inputmode="numeric" data-fmt="1" value="${fmtIn(p.precio)}"></label></div>
    <div class="note" id="margen"></div>
    <label class="field soloStock" ${K === 'En stock' ? '' : 'hidden'}>Unidades en stock<input name="stock" inputmode="numeric" value="${p.stock}"><span class="hint">El cliente no ve este número.</span></label>
    <label class="field">Descripción<textarea name="descripcion" maxlength="800" placeholder="Material, para qué sirve, detalles que le sirvan al cliente">${esc(p.descripcion || '')}</textarea><span class="hint">La ve el cliente en el catálogo.</span></label>
    <label class="field">Observaciones internas<textarea name="obs" maxlength="500" placeholder="Notas solo para ustedes: proveedor, defectos, a quién se le apartó…">${esc(p.obs || '')}</textarea><span class="hint">Solo la ven ustedes en el panel. Nunca sale en el catálogo.</span></label>
    <label class="field">Fecha de ingreso<input type="date" name="creado" value="${isoDay(p.creado || new Date().toISOString())}" max="${isoDay()}"><span class="hint">Por defecto es hoy. Cámbiala si el producto entró antes.</span></label>
    <label class="soloStock" ${K === 'En stock' ? '' : 'hidden'} style="display:flex;gap:10px;align-items:flex-start;margin-top:14px;font-weight:700"><input type="checkbox" name="enGeneral" ${p.enGeneral ? 'checked' : ''} style="width:22px;height:22px;flex:none"> <span>Mostrar también en el catálogo general<br><span class="hint" style="font-weight:400">Es el mismo producto: si lo editas, cambia en los dos. Cuando se agote en stock, en el general sigue como "por encargo".</span></span></label>
    <label style="display:flex;gap:10px;align-items:center;margin-top:14px;font-weight:700"><input type="checkbox" name="visible" ${p.visible ? 'checked' : ''} style="width:22px;height:22px"> Publicar en el catálogo para clientes</label>
    <p class="err" role="alert"></p><button class="btn solid" style="width:100%;margin-top:14px">${id ? 'Guardar cambios' : 'Agregar al catálogo'}</button></form>`);
  margen();
}
/** Fotos del producto: agregar varias, cambiar el orden, encuadrar y quitar. La primera es la portada. */
function fotosEditor() {
  const f = fdraft[fsel];
  return `<div class="fstrip">${fdraft.map((x, i) => `<div class="fthumb ${i === fsel ? 'sel' : ''}"><button type="button" class="fimg" data-act="fSel" data-i="${i}" aria-label="Encuadrar foto ${i + 1}">${fotoImg(x, 'Foto ' + (i + 1))}${i === 0 ? '<span class="fbadge">Portada</span>' : ''}</button>
      <div class="fops"><button type="button" data-act="fMove" data-i="${i}" data-v="-1" ${i ? '' : 'disabled'} aria-label="Mover a la izquierda">‹</button><button type="button" data-act="fSel" data-i="${i}">Ajustar</button><button type="button" data-act="fMove" data-i="${i}" data-v="1" ${i < fdraft.length - 1 ? '' : 'disabled'} aria-label="Mover a la derecha">›</button><button type="button" class="del" data-act="fDel" data-i="${i}" aria-label="Quitar foto ${i + 1}">✕</button></div></div>`).join('')}
    ${fdraft.length < 12 ? `<label class="fadd"><input type="file" id="fotoIn" accept="image/*" multiple hidden><span style="font-size:28px;line-height:1">+</span><span>${fdraft.length ? 'Agregar más' : 'Agregar fotos'}</span></label>` : ''}</div>
    <p class="hint" style="margin:6px 0 0">${fdraft.length ? `${fdraft.length} de 12. Usa ‹ › para ordenar y toca Ajustar si una foto queda muy grande o cortada.` : 'Puedes subir hasta 12 fotos. La primera es la portada.'}</p>
    ${f ? `<div class="fedit"><b>Encuadre de la foto ${fsel + 1}</b><span class="hint" style="display:block">Arrastra la foto para moverla y usa el zoom. Así se verá en la tarjeta del catálogo.</span>
      <div class="fframe" id="fFrame">${fotoImg(f, 'Vista previa')}</div>
      <label class="field">Zoom<input type="range" id="fZoom" min="1" max="3" step="0.05" value="${f.zoom}" ${f.fit === 'contain' ? 'disabled' : ''}></label>
      <label style="display:flex;gap:10px;align-items:center;margin-top:10px;font-weight:600"><input type="checkbox" id="fFit" ${f.fit === 'contain' ? 'checked' : ''} style="width:22px;height:22px"> Mostrar la foto completa, sin recortar</label>
      <div class="btns" style="margin-top:10px"><button type="button" class="btn sm" data-act="fReset">Volver al original</button><button type="button" class="btn sm solid" data-act="fDone">Listo</button></div></div>` : ''}`;
}
const fRefresh = () => { const el = $('#fotosEd'); if (el) el.innerHTML = fotosEditor(); };
function margen() {
  const f = $('#fProd'); if (!f) return;
  const enStock = chipVal('pcats') === 'En stock';
  const c = enStock ? ['costoU', 'impuesto', 'iva', 'envio', 'empaque'].reduce((a, k) => a + num(f[k]?.value), 0) : num(f.costo.value), pr = num(f.precio.value), el = $('#margen');
  if (!c) { el.textContent = 'Escribe el costo para ver el precio con 25 % de margen.'; return; }
  el.innerHTML = `${enStock ? `Costo total: <b>${money(c)}</b>. ` : ''}Con 25 % de margen: <b>${money(minPrice(c))}</b>. <button type="button" class="btn sm" data-act="useMin">Usar este precio</button>${pr ? `<br>Con tu precio ganas ${money(pr - c)} (${pct((pr - c) / pr)}).` : ''}`;
}
function mTallas(g = 'Hombre') {
  const tabla = (gg) => `<div><h3 style="margin:14px 0 6px;font-size:16px">${gg}</h3><table><thead><tr><th>Colombia</th><th class="r">US</th></tr></thead><tbody>${TALLAS[gg].map(([u, c]) => `<tr><td class="num">${String(c).replace('.', ',')}</td><td class="r num">${String(u).replace('.', ',')}</td></tr>`).join('')}</tbody></table></div>`;
  modal('Tabla de tallas de calzado', `<p style="margin-top:0;color:var(--mut);font-size:14px">Sale de cómo han registrado las tallas en sus ventas. Ropa (S, M, L) se mantiene igual en ambos países.</p>
    <div class="two" style="align-items:start">${tabla(g)}${tabla(g === 'Hombre' ? 'Mujer' : 'Hombre')}</div>`);
}
function mPickStock() {
  modal('Tomar del stock', `<label class="field" style="margin-top:0">Buscar<input id="pickQ" placeholder="Morral, gorra…"></label><div id="pickList" style="margin-top:8px"></div>`);
  pickList('');
}
function pickList(q) {
  const l = db.productos.filter((p) => catDe(p) === 'stock' && p.stock > 0).filter((p) => !q || has(`${p.tipo} ${p.ref} ${p.marca}`, q));
  $('#pickList').innerHTML = l.map((p) => `<button class="pick" data-act="pick" data-id="${p.id}">${p.foto ? `<img src="${p.foto}" alt="">` : '<img src="logo/mono-azul.png" alt="" style="object-fit:contain;opacity:.35">'}<span class="grow"><b>${esc(p.tipo)} ${esc(p.ref)}</b><br><small style="color:var(--mut)">${esc(p.marca)}, ${p.stock} en stock</small></span><span class="x num">${money(p.precio)}</span></button>`).join('') || '<p>No hay productos en stock con ese nombre.</p>';
}
function mAnular(t, id) {
  const label = { ventas: 'esta venta', pagos: 'este abono', gastos: 'este gasto' }[t];
  modal('Anular registro', `<form id="fAnular" data-t="${t}" data-id="${id}"><p style="margin-top:0">Vas a anular ${label}. No se borra: queda en el historial tachado y deja de sumar.</p><label class="field">Motivo<input name="m" placeholder="Por ejemplo: se registró dos veces"></label><p class="err" role="alert"></p><div class="btns" style="margin-top:14px"><button type="button" class="btn" data-act="close">Cancelar</button><button class="btn solid" style="background:#C24A00;border-color:#C24A00">Anular</button></div></form>`);
}
const bannersDe = (K) => (db.ajustes.banners?.[K] || []).filter((b) => b && b.url);
function bannerHtml(K) {
  const bs = bannersDe(K); if (!bs.length) return '';
  return `<div class="bnr-wrap"><div class="bnr" id="bnr">${bs.map((b, i) => `<img src="${esc(b.url)}" alt="${esc(db.ajustes.nombre)}, imagen ${i + 1}" ${i ? 'loading="lazy"' : ''} draggable="false">`).join('')}</div>${bs.length > 1 ? `<div class="bnr-dots">${bs.map((_, i) => `<button class="${i ? '' : 'on'}" data-act="bnrGo" data-v="${i}" aria-label="Imagen ${i + 1}"></button>`).join('')}</div>` : ''}</div>`;
}
let bnrT = null;
function bannerAuto() {
  clearInterval(bnrT); const el = $('#bnr'); if (!el || el.children.length < 2) return;
  const sync = () => { const i = Math.round(el.scrollLeft / el.clientWidth); $$('.bnr-dots button').forEach((b, k) => b.classList.toggle('on', k === i)); };
  el.addEventListener('scroll', () => requestAnimationFrame(sync), { passive: true });
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  bnrT = setInterval(() => { if (!document.body.contains(el)) return clearInterval(bnrT); const i = Math.round(el.scrollLeft / el.clientWidth), n = el.children.length; el.scrollTo({ left: ((i + 1) % n) * el.clientWidth, behavior: 'smooth' }); }, 5000);
}
function mVerProd(id) {
  const p = db.productos.find((x) => x.id === id); if (!p) return;
  const fs = fotosDe(p), tallas = (p.tallas || '').split(',').map((x) => x.trim()).filter(Boolean); ui.gal = 0;
  modal(`${p.tipo} ${p.ref}`, `<div class="gal" id="gal">
      <div class="galMain" id="galMain">${fs.length ? fs.map((f, i) => `<img src="${esc(f.url)}" alt="${esc(`${p.tipo} ${p.ref}, foto ${i + 1}`)}" ${i ? 'hidden' : ''} draggable="false">`).join('') : '<img class="mono" src="logo/mono-azul.png" alt="">'}
        ${fs.length > 1 ? '<button class="galBtn l" data-act="galPrev" aria-label="Foto anterior">‹</button><button class="galBtn r" data-act="galNext" aria-label="Foto siguiente">›</button>' : ''}${disponible(p) ? '' : '<span class="soldout">Agotado</span>'}</div>
      ${fs.length > 1 ? `<div class="galThumbs">${fs.map((f, i) => `<button class="${i ? '' : 'on'}" data-act="galGo" data-v="${i}" aria-label="Ver foto ${i + 1}">${fotoImg(f, '')}</button>`).join('')}</div>` : ''}</div>
    <div style="font-size:13px;font-weight:700;color:var(--link);margin-top:14px">${esc(p.marca)}${p.categoria ? ', ' + esc(p.categoria) : ''}${paraDe(p) ? ', ' + esc(paraDe(p)) : ''}${catDe(p) === 'general' || (ui.tK === 'general' && p.stock <= 0) ? ', por encargo' : ''}</div>
    <div class="x" style="font-size:28px;margin-top:4px">${money(p.precio)}</div>
    ${p.descripcion ? `<p style="line-height:1.55;margin:10px 0 0">${esc(p.descripcion)}</p>` : ''}
    ${p.colores ? `<p style="margin:10px 0 0"><b>Colores:</b> ${esc(p.colores)}</p>` : ''}
    ${p.tallasUS ? `<p style="margin:6px 0 0"><b>Tallas US:</b> ${esc(p.tallasUS)}</p>` : ''}
    ${tallas.length ? `<div class="field">Talla<div class="chips" id="tallasPick">${tallas.map((x) => `<button type="button" data-act="pickTalla" data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div><span class="hint">Si no estás seguro, elígela después en tu pedido.</span></div>` : ''}
    ${disponible(p) ? `<button class="btn solid" id="addFromDetail" style="width:100%;margin-top:16px" data-act="addCart" data-id="${p.id}" data-talla="">Agregar al pedido</button>` : '<p class="note">Este producto está agotado. Escríbenos y te contamos si llega pronto.</p>'}
    <p style="font-size:13px;color:var(--mut)">${catDe(p) === 'general' ? 'Por encargo: te confirmamos el tiempo de entrega por WhatsApp.' : 'Te confirmamos la entrega por WhatsApp.'}</p>`);
  const g = $('#galMain'); let x0 = null;
  g?.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  g?.addEventListener('touchend', (e) => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) galGo(ui.gal + (dx < 0 ? 1 : -1)); x0 = null; });
}
function galGo(i) {
  const imgs = $$('#galMain img'); if (imgs.length < 2) return;
  ui.gal = (i + imgs.length) % imgs.length;
  imgs.forEach((im, k) => { im.hidden = k !== ui.gal; });
  $$('.galThumbs button').forEach((b, k) => b.classList.toggle('on', k === ui.gal));
}
/** Burbuja que viaja desde el producto hasta el carrito. */
function volarAlCarrito(from, img) {
  const fab = $('.cartfab'); if (!fab) return;
  const to = fab.getBoundingClientRect();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { fab.classList.add('bump'); setTimeout(() => fab.classList.remove('bump'), 400); return; }
  const b = document.createElement('div'); b.className = 'fly'; if (img) b.style.backgroundImage = `url("${img.replace(/"/g, '%22')}")`;
  const sx = from.left + from.width / 2 - 32, sy = from.top + from.height / 2 - 32, ex = to.left + to.width / 2 - 32, ey = to.top + to.height / 2 - 32;
  b.style.left = sx + 'px'; b.style.top = sy + 'px'; document.body.appendChild(b);
  const dx = ex - sx, dy = ey - sy, alto = Math.min(-80, dy * 0.25 - 120);
  b.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${dx * 0.5}px,${alto}px) scale(.85)`, opacity: 1, offset: 0.45 }, { transform: `translate(${dx}px,${dy}px) scale(.3)`, opacity: 0.6 }], { duration: 780, easing: 'cubic-bezier(.45,.05,.35,1)' })
    .finished.then(() => { b.remove(); fab.classList.add('bump'); setTimeout(() => fab.classList.remove('bump'), 450); }).catch(() => b.remove());
}
function mCheckout() {
  const items = cart.map((c) => ({ ...c, p: db.productos.find((p) => p.id === c.id) })).filter((x) => x.p);
  modal('Tu pedido', `${items.map((x, i) => `<div class="row" style="padding:12px 0"><div class="grow"><div class="t">${esc(x.p.tipo)} ${esc(x.p.ref)}</div><div class="s">${esc(x.p.marca)}</div>
      ${x.p.tallas ? `<select data-ct="${i}" aria-label="Talla" style="margin-top:6px;min-height:40px;border-radius:6px;border:2px solid var(--line);background:var(--card);padding:0 8px">${['<option value="">Elige talla</option>', ...x.p.tallas.split(',').map((t) => t.trim()).map((t) => `<option ${x.talla === t ? 'selected' : ''}>${esc(t)}</option>`)].join('')}</select>` : ''}</div>
      <span class="x num">${money(x.p.precio)}</span><button class="btn sm danger" data-act="rmCart" data-i="${i}">Quitar</button></div>`).join('')}
    <p class="x" style="font-size:20px;text-align:right">Total ${money(items.reduce((s, x) => s + x.p.precio, 0))}</p>
    <form id="fPedido"><p style="font-size:14px;color:var(--mut);margin:0 0 4px">Solo pedimos estos datos para registrar tu pedido y escribirte por WhatsApp para coordinar el pago y la entrega.</p><label class="field">Tu nombre<input name="n" autocomplete="name"></label><div class="two"><label class="field">Celular<input name="t" inputmode="numeric" autocomplete="tel"></label><label class="field">Ciudad<input name="c"></label></div>
      <input name="web" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px" aria-hidden="true">
      <label style="display:flex;gap:10px;align-items:flex-start;margin-top:14px;font-size:14px"><input type="checkbox" name="ok" style="width:22px;height:22px;flex:none"> <span>Autorizo el tratamiento de mis datos según la <a href="#privacidad">política de datos</a> y acepto los <a href="#terminos">términos</a>.</span></label>
      <p class="err" role="alert"></p><button class="btn solid" style="width:100%;margin-top:14px">Confirmar pedido por WhatsApp</button>
      <p style="font-size:13px;color:var(--mut)">Te confirmamos disponibilidad y entrega por WhatsApp.</p></form>`);
}

/* ---------- Exportar: Excel con gráfica nativa ---------- */
const loadLib = (src, test) => test() ? Promise.resolve() : new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('lib')); document.head.appendChild(s); });
const LIBS = { zip: 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js', pdf: 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js', at: 'https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js' };
let dl = null; (async () => { try { dl = await window.claude?.use?.('downloads'); } catch { dl = null; } })();
async function saveFile(filename, data) {
  try { if (!dl) dl = await window.claude?.use?.('downloads'); } catch {}
  if (dl) { try { await dl.save({ filename, data }); return true; } catch (e) { if (e?.code === 'declined') return false; toast(e?.code === 'host_unavailable' ? 'Esta app no puede guardar archivos. Ábrela en un navegador o computador.' : 'No se pudo guardar el archivo.'); return false; } }
  const url = URL.createObjectURL(data instanceof Blob ? data : new Blob([data])); const a = document.createElement('a'); a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000); return true;
}
const xe = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const colL = (n) => { let s = ''; n++; while (n) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; };
/** Hoja: rows = arrays; cada celda {v, s} o valor. s: 1 encabezado, 2 moneda, 3 porcentaje, 4 título */
function sheetXml(rows, widths, drawing) {
  const cells = rows.map((r, ri) => `<row r="${ri + 1}">${r.map((c, ci) => { if (c === null || c === undefined || c === '') return ''; const o = typeof c === 'object' ? c : { v: c }; const ref = colL(ci) + (ri + 1); const s = o.s ? ` s="${o.s}"` : ''; return typeof o.v === 'number' ? `<c r="${ref}"${s}><v>${o.v}</v></c>` : `<c r="${ref}"${s} t="inlineStr"><is><t xml:space="preserve">${xe(o.v)}</t></is></c>`; }).join('')}</row>`).join('');
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheetViews><sheetView workbookViewId="0"/></sheetViews><cols>${widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${cells}</sheetData>${drawing ? '<drawing r:id="rId1"/>' : ''}</worksheet>`;
}
function chartXml(sheet, catRef, series, title, type = 'bar') {
  const ser = series.map((s, i) => `<c:ser><c:idx val="${i}"/><c:order val="${i}"/><c:tx><c:strRef><c:f>${s.name}</c:f></c:strRef></c:tx><c:spPr><a:solidFill><a:srgbClr val="${s.color}"/></a:solidFill></c:spPr>${type === 'bar' ? '<c:invertIfNegative val="0"/>' : ''}<c:cat><c:strRef><c:f>${catRef}</c:f></c:strRef></c:cat><c:val><c:numRef><c:f>${s.ref}</c:f></c:numRef></c:val></c:ser>`).join('');
  const plot = type === 'bar' ? `<c:barChart><c:barDir val="col"/><c:grouping val="clustered"/><c:varyColors val="0"/>${ser}<c:gapWidth val="60"/><c:axId val="1"/><c:axId val="2"/></c:barChart><c:catAx><c:axId val="1"/><c:scaling><c:orientation val="minMax"/></c:scaling><c:delete val="0"/><c:axPos val="b"/><c:numFmt formatCode="General" sourceLinked="1"/><c:tickLblPos val="nextTo"/><c:crossAx val="2"/><c:crosses val="autoZero"/><c:auto val="1"/><c:lblAlgn val="ctr"/><c:lblOffset val="100"/></c:catAx><c:valAx><c:axId val="2"/><c:scaling><c:orientation val="minMax"/></c:scaling><c:delete val="0"/><c:axPos val="l"/><c:majorGridlines/><c:numFmt formatCode="&quot;$&quot;#,##0" sourceLinked="0"/><c:tickLblPos val="nextTo"/><c:crossAx val="1"/><c:crosses val="autoZero"/><c:crossBetween val="between"/></c:valAx>`
    : `<c:pieChart><c:varyColors val="1"/>${ser}<c:firstSliceAng val="0"/></c:pieChart>`;
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><c:chartSpace xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><c:roundedCorners val="0"/><c:chart><c:title><c:tx><c:rich><a:bodyPr/><a:p><a:r><a:t>${xe(title)}</a:t></a:r></a:p></c:rich></c:tx><c:overlay val="0"/></c:title><c:autoTitleDeleted val="0"/><c:plotArea><c:layout/>${plot}</c:plotArea><c:legend><c:legendPos val="b"/><c:overlay val="0"/></c:legend><c:plotVisOnly val="1"/></c:chart></c:chartSpace>`;
}
const drawingXml = (anchors) => `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart">${anchors.map((a, i) => `<xdr:twoCellAnchor><xdr:from><xdr:col>${a.c1}</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>${a.r1}</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:from><xdr:to><xdr:col>${a.c2}</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>${a.r2}</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:to><xdr:graphicFrame macro=""><xdr:nvGraphicFramePr><xdr:cNvPr id="${i + 2}" name="Gráfica ${i + 1}"/><xdr:cNvGraphicFramePr/></xdr:nvGraphicFramePr><xdr:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/></xdr:xfrm><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/chart"><c:chart r:id="rId${i + 1}"/></a:graphicData></a:graphic></xdr:graphicFrame><xdr:clientData/></xdr:twoCellAnchor>`).join('')}</xdr:wsDr>`;
function anualSheet() {
  const A = anual(), H = (a) => a.map((v) => ({ v, s: 1 })), M = (v) => ({ v: Math.round(v), s: 2 }), P = (v) => ({ v: isFinite(v) ? v : 0, s: 3 });
  const L = (k) => colL(k);
  const rows = [[{ v: `Comparativo por años${ui.r.marca !== 'Todas' ? ', marca ' + ui.r.marca : ''}`, s: 4 }], H(['Año', 'Vendido', 'Costo', 'Ganancia', '% ganancia', 'Gastos', 'Ganancia final', 'Frente al año anterior']),
    ...A.rows.map((r) => [String(r.y), M(r.V), M(r.C), M(r.U), P(r.V ? r.U / r.V : 0), M(r.G), M(r.N), r.cambio === null ? 'Primer año' : P(r.cambio)]), [], H(['Mes', ...A.years.map(String)])];
  const ms = rows.length + 1;
  A.mes.forEach((m) => rows.push([m.nm, ...m.val.map((v) => M(v))]));
  const me = rows.length;
  rows.push(['Total', ...A.years.map((_, k) => M(A.mes.reduce((s, m) => s + m.val[k], 0)))], [], H(['Marca', ...A.years.map(String)]), ...A.marcas.map((m) => [m.g, ...m.val.map((v) => M(v))]));
  const cols = ['9FB3C8', '4A5D73', '062A4F', '0086FF'].slice(-Math.max(1, A.years.length));
  return { name: 'Comparativo años', rows, w: [16, 16, 16, 16, 14, 16, 16, 22],
    charts: A.years.length ? [{ cat: `'Comparativo años'!$A$${ms}:$A$${me}`, series: A.years.map((y, k) => ({ name: `'Comparativo años'!$${L(k + 1)}$${ms - 1}`, ref: `'Comparativo años'!$${L(k + 1)}$${ms}:$${L(k + 1)}$${me}`, color: cols[k] || '0086FF' })), title: 'Ganancia por mes, año contra año', at: { c1: 9, r1: 1, c2: 20, r2: 24 } }] : [] };
}
async function exportXlsx() {
  await loadLib(LIBS.zip, () => window.JSZip);
  const d = reporte(), H = (a) => a.map((v) => ({ v, s: 1 })), M = (v) => ({ v: Math.round(v), s: 2 }), P = (v) => ({ v: isFinite(v) ? v : 0, s: 3 });
  const title = `Reporte ${db.ajustes.nombre}: ${fdateS(d.a.toISOString())} a ${fdateS(d.b.toISOString())}${ui.r.marca !== 'Todas' ? `, marca ${ui.r.marca}` : ''}`;
  const per = d.per;
  const r1 = [[{ v: title, s: 4 }], [], H(['Indicador', 'Valor']), ['Vendido', M(d.V)], ['Costo', M(d.C)], ['Ganancia', M(d.U)], ['% ganancia', P(d.V ? d.U / d.V : 0)], ['Gastos del negocio (sin empaques)', M(d.G)], ['Empaques apartados en ventas', M(d.E.entra)], ['Gastado en empaques', M(d.E.sale)], ['Diferencia de empaques', M(d.E.saldo)], ['Ganancia menos gastos', M(d.U - d.G)], ['Cobrado', M(d.cobrado)], ['Prendas vendidas', d.lineas.length], [],
    H([d.byMonth ? 'Mes' : 'Día', 'Vendido', 'Costo', 'Ganancia', '% ganancia', 'Cobrado', 'Gastos'])];
  const start = r1.length + 1;
  per.forEach((p) => r1.push([p.label, M(p.ventas), M(p.costo), M(p.util), P(p.ventas ? p.util / p.ventas : 0), M(p.cobrado), M(p.gastos)]));
  const end = r1.length;
  const grp = (arr) => [H(['', 'Prendas', 'Vendido', 'Costo', 'Ganancia', '% ganancia', '% del total']), ...arr.map((o) => [o.g, o.n, M(o.ventas), M(o.costo), M(o.util), P(o.ventas ? o.util / o.ventas : 0), P(d.U ? o.util / d.U : 0)])];
  const mRows = [[{ v: 'Por marca', s: 4 }], ...grp(d.porMarca)], mEnd = mRows.length;
  const sheets = [
    { name: 'Resumen', rows: r1, w: [26, 16, 16, 16, 14, 16, 16], charts: [{ cat: `Resumen!$A$${start}:$A$${end}`, series: [{ name: 'Resumen!$B$13', ref: `Resumen!$B$${start}:$B$${end}`, color: '062A4F' }, { name: 'Resumen!$D$13', ref: `Resumen!$D$${start}:$D$${end}`, color: '0086FF' }], title: 'Vendido y ganancia', at: { c1: 8, r1: 1, c2: 18, r2: 22 } }] },
    { name: 'Por marca', rows: [...mRows, [], [{ v: 'Por tipo de producto', s: 4 }], ...grp(d.porTipo)], w: [26, 10, 16, 16, 16, 14, 14], charts: d.porMarca.length ? [{ cat: `'Por marca'!$A$3:$A$${mEnd}`, series: [{ name: `'Por marca'!$E$2`, ref: `'Por marca'!$E$3:$E$${mEnd}`, color: '0086FF' }], title: 'Ganancia por marca', type: 'pie', at: { c1: 8, r1: 1, c2: 15, r2: 18 } }] : [] },
    { name: 'Productos', rows: [[{ v: 'Productos vendidos en el periodo', s: 4 }], H(['Producto', 'Prendas', 'Vendido', 'Costo', 'Ganancia', '% ganancia', 'Parte de la ganancia']), ...d.porProducto.map((o) => [o.g, o.n, M(o.ventas), M(o.costo), M(o.util), P(o.ventas ? o.util / o.ventas : 0), P(d.U ? o.util / d.U : 0)])], w: [44, 10, 16, 16, 16, 14, 18],
      charts: d.porProducto.length ? [{ cat: `Productos!$A$3:$A$${Math.min(d.porProducto.length, 15) + 2}`, series: [{ name: 'Productos!$B$2', ref: `Productos!$B$3:$B$${Math.min(d.porProducto.length, 15) + 2}`, color: '0086FF' }], title: 'Unidades vendidas por producto', at: { c1: 8, r1: 1, c2: 18, r2: 24 } }] : [] },
    anualSheet(),
    { name: 'Ventas', rows: [H(['Fecha', 'Venta', 'Cliente', 'Marca', 'Tipo', 'Referencia', 'Código', 'Género', 'Talla COL', 'Talla US', 'Color', 'Costo unitario', 'Impuesto', 'IVA', 'Envío', 'Empaque', 'Costo total', 'Precio con 25 %', 'Precio de venta', 'Ganancia', '% ganancia', 'Pedido proveedor', 'Guía', 'Transportadora', 'Entrega']),
      ...d.lineas.map(({ v, i, c }) => [fdateS(v.fecha), v.numero, cli(v.clienteId)?.nombre || '', i.marca, i.tipo, i.ref, i.codigo || '', i.genero || '', i.talla, i.tallaUS || '', i.color, M(i.costoU), M(i.impuesto), M(+i.iva || 0), M(i.envio), M(i.empaque), M(c), M(minPrice(c)), M(i.precio), M(i.precio - c), P(i.precio ? (i.precio - c) / i.precio : 0), i.pedido, i.guia, transpDe(i), v.entrega])], w: [12, 10, 26, 10, 18, 26, 10, 10, 10, 12, 14, 12, 12, 12, 14, 14, 14, 14, 12, 22, 18, 12, 12] },
    { name: 'Abonos', rows: [H(['Fecha', 'Referencia', 'Código cliente', 'Cliente', 'Valor transacción', 'Otros conceptos', 'Abono', 'Medio', 'Entidad', 'Comprobante', 'Observación']), ...d.pagos.map((p) => [fdateS(p.fecha), p.ref, cli(p.clienteId)?.codigo || '', cli(p.clienteId)?.nombre || '', M(p.total), M(p.descuento), M(abono(p)), p.medio, p.entidad, p.comp, p.obs])], w: [12, 14, 12, 26, 16, 16, 14, 14, 12, 16, 30] },
    { name: 'Gastos', rows: [H(['Fecha', 'Concepto', 'Categoría', 'Valor', 'Medio', 'Observación']), ...d.gastos.map((g) => [fdateS(g.fecha), g.concepto, g.categoria, M(g.monto), g.medio, g.obs])], w: [12, 30, 14, 14, 14, 30] },
    { name: 'Cartera', rows: [H(['Código', 'Cliente', 'Teléfono', 'Empresa', 'Ciudad', 'Comprado', 'Abonado', 'Debe', 'Último pago', 'Días sin pagar', 'Estado']), ...d.cartera.map((x) => [x.c.codigo, x.c.nombre, x.c.telefono, x.c.unidad, x.c.ciudad, M(x.cu.comprado), M(x.cu.pagado), M(x.cu.saldo), x.cu.ultimoPago ? fdateS(x.cu.ultimoPago) : 'Nunca', x.m.dias, x.m.label])], w: [12, 26, 14, 14, 16, 14, 14, 14, 12, 14, 18] },
    { name: 'Clientes', rows: [H(['Código', 'Nombre', 'Teléfono', 'Cédula', 'Ciudad', 'Empresa', 'Origen', 'Referido por', 'Cliente desde', 'Observaciones']), ...db.clientes.map((c) => [c.codigo, c.nombre, c.telefono, c.cedula, c.ciudad, c.unidad, c.origen, c.ref, fdateS(c.creado), c.obs])], w: [12, 26, 14, 14, 16, 14, 16, 22, 12, 30] },
  ];
  const blob = await armarXlsx(sheets);
  return saveFile(`Reporte ASC ${isoDay(d.a)} a ${isoDay(d.b)}.xlsx`, blob);
}
/** Arma un .xlsx (hojas, estilos y gráficas nativas) a partir de la lista de hojas. */
async function armarXlsx(sheets) {
  const z = new JSZip();
  let chartN = 0, drawN = 0;
  const ct = [], wbRels = [];
  sheets.forEach((s, i) => {
    const hasD = s.charts && s.charts.length;
    z.file(`xl/worksheets/sheet${i + 1}.xml`, sheetXml(s.rows, s.w, hasD));
    ct.push(`<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`);
    wbRels.push(`<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`);
    if (hasD) {
      drawN++;
      z.file(`xl/worksheets/_rels/sheet${i + 1}.xml.rels`, `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing" Target="../drawings/drawing${drawN}.xml"/></Relationships>`);
      const rels = s.charts.map((c, k) => { chartN++; z.file(`xl/charts/chart${chartN}.xml`, chartXml(s.name, c.cat, c.series, c.title, c.type)); ct.push(`<Override PartName="/xl/charts/chart${chartN}.xml" ContentType="application/vnd.openxmlformats-officedocument.drawingml.chart+xml"/>`); return `<Relationship Id="rId${k + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/chart" Target="../charts/chart${chartN}.xml"/>`; });
      z.file(`xl/drawings/drawing${drawN}.xml`, drawingXml(s.charts.map((c) => c.at)));
      z.file(`xl/drawings/_rels/drawing${drawN}.xml.rels`, `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${rels.join('')}</Relationships>`);
      ct.push(`<Override PartName="/xl/drawings/drawing${drawN}.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/>`);
    }
  });
  z.file('[Content_Types].xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${ct.join('')}</Types>`);
  z.file('_rels/.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`);
  z.file('xl/workbook.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${sheets.map((s, i) => `<sheet name="${xe(s.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`);
  z.file('xl/_rels/workbook.xml.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${wbRels.join('')}<Relationship Id="rId${sheets.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`);
  z.file('xl/styles.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="&quot;$&quot;#,##0"/></numFmts><fonts count="3"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font><font><b/><sz val="14"/><color rgb="FF062A4F"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF0086FF"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="5"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="10" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`);
  return z.generateAsync({ type: 'blob' });
}


/** Excel de cartera: el grupo que se está viendo (o los cobrados) con código, nombre, celular y saldo. */
async function exportCartera(F) {
  await loadLib(LIBS.zip, () => window.JSZip);
  const nombres = { todos: 'Todos con saldo', verde: 'Al día', amarillo: '1 mes', naranja: '2 meses', rojo: '3 meses o más', paz: 'Paz y salvo', cobrados: 'Cobrados' };
  const xs = db.clientes.map((c) => { const cu = cuenta(c.id); return { c, cu, m: mora(c.id, cu) }; })
    .filter((x) => (F === 'cobrados' ? !!x.c.cobrado : F === 'todos' ? x.cu.saldo > 0 : F === 'paz' ? x.m.nivel === 'paz' : x.m.nivel === F))
    .sort((a, b) => b.cu.saldo - a.cu.saldo);
  const H = (a) => a.map((v) => ({ v, s: 1 })), M = (v) => ({ v: Math.round(+v || 0), s: 2 });
  const total = xs.reduce((a, x) => a + x.cu.saldo, 0);
  const rows = [[{ v: `Cartera: ${nombres[F] || F}`, s: 4 }], [`${xs.length} clientes · corte ${fdateL(new Date().toISOString())}`], [], H(['Código', 'Nombre', 'Celular', 'Saldo que debe']), ...xs.map((x) => [x.c.codigo, x.c.nombre, x.c.telefono, M(x.cu.saldo)]), [], [{ v: 'Total', s: 1 }, '', '', { v: total, s: 3 }]];
  const blob = await armarXlsx([{ name: (nombres[F] || 'Cartera').slice(0, 30), rows, w: [12, 32, 16, 18] }]);
  return saveFile(`Cartera ${nombres[F] || F} ${isoDay()}.xlsx`, blob);
}
/** Copia de seguridad: todos los datos, incluidos anulados e historial, en un solo Excel. */
async function exportBackup() {
  await loadLib(LIBS.zip, () => window.JSZip);
  const H = (a) => a.map((v) => ({ v, s: 1 })), M = (v) => ({ v: Math.round(+v || 0), s: 2 }), F = (x) => (x ? fdateS(x) : '');
  const an = (x) => (x.anulado ? `Anulado: ${x.anulado.motivo}` : '');
  const ahora = new Date();
  const sheets = [
    { name: 'Info', rows: [[{ v: `Copia de seguridad de ${db.ajustes.nombre}`, s: 4 }], [], H(['Dato', 'Valor']), ['Fecha de la copia', `${fdateL(ahora.toISOString())} ${ahora.toTimeString().slice(0, 5)}`], ['Clientes', db.clientes.length], ['Ventas', db.ventas.length], ['Abonos', db.pagos.length], ['Gastos', db.gastos.length], ['Productos', db.productos.length], ['Pedidos del catálogo', db.pedidos.length]], w: [26, 40] },
    { name: 'Clientes', rows: [H(['Código', 'Nombre', 'Teléfono', 'Cédula', 'Ciudad', 'Dirección', 'Empresa', 'Origen', 'Referido por', 'Cliente desde', 'Observaciones']), ...db.clientes.map((c) => [c.codigo, c.nombre, c.telefono, c.cedula, c.ciudad, c.direccion || '', c.unidad, c.origen, c.ref, F(c.creado), c.obs])], w: [10, 26, 13, 13, 14, 26, 18, 14, 18, 12, 30] },
    { name: 'Ventas', rows: [H(['Fecha', 'Venta', 'Código cliente', 'Cliente', 'Productos', 'Total', 'Costo', 'Ganancia', 'Abonos acordados', 'Entrega', 'Nota', 'Estado']), ...db.ventas.map((v) => [F(v.fecha), v.numero, cli(v.clienteId)?.codigo || '', cli(v.clienteId)?.nombre || '', v.items.length, M(tot(v)), M(cost(v)), M(tot(v) - cost(v)), v.cuotas, v.entrega, v.nota, an(v)])], w: [11, 9, 12, 24, 10, 13, 13, 13, 10, 11, 26, 26] },
    { name: 'Productos vendidos', rows: [H(['Fecha', 'Venta', 'Cliente', 'Marca', 'Orden de compra', 'Tipo', 'Referencia', 'Código', 'Para', 'Talla COL', 'Talla US', 'Color', 'Precio compra', 'Impuesto', 'IVA', 'Envío', 'Guía', 'Transportadora', 'Empaque', 'Costo total', 'Precio venta']), ...db.ventas.flatMap((v) => v.items.map((i) => [F(v.fecha), v.numero, cli(v.clienteId)?.nombre || '', i.marca, i.pedido, i.tipo, i.ref, i.codigo || '', i.genero || '', i.talla, i.tallaUS || '', i.color, M(i.costoU), M(i.impuesto), M(+i.iva || 0), M(i.envio), i.guia, transpDe(i), M(i.empaque), M(costoItem(i)), M(i.precio)]))], w: [11, 9, 22, 10, 18, 14, 20, 12, 8, 8, 8, 10, 12, 11, 11, 16, 10, 12, 12] },
    { name: 'Abonos', rows: [H(['Fecha', 'Referencia', 'Código cliente', 'Cliente', 'Venta', 'Valor transacción', 'Otros conceptos', 'Abono', 'Medio', 'Entidad', 'Comprobante', 'Observación', 'Estado']), ...db.pagos.map((p) => [F(p.fecha), p.ref, cli(p.clienteId)?.codigo || '', cli(p.clienteId)?.nombre || '', db.ventas.find((v) => v.id === p.ventaId)?.numero || '', M(p.total), M(p.descuento), M(abono(p)), p.medio, p.entidad, p.comp, p.obs, an(p)])], w: [11, 12, 12, 24, 9, 14, 12, 13, 12, 12, 16, 24, 24] },
    { name: 'Gastos', rows: [H(['Fecha', 'Concepto', 'Categoría', 'Valor', 'Medio', 'Observación', 'Estado']), ...db.gastos.map((g) => [F(g.fecha), g.concepto, g.categoria, M(g.monto), g.medio, g.obs, an(g)])], w: [11, 28, 14, 13, 16, 26, 24] },
    { name: 'Productos', rows: [H(['Catálogo', 'Ingreso', 'Marca', 'Categoría', 'Para', 'Tipo', 'Referencia', 'Código', 'Orden de compra', 'Tallas', 'Colores', 'Unidades', 'Costo', 'Impuesto', 'IVA', 'Envío', 'Precio venta', 'Publicado', 'Observaciones']), ...db.productos.map((p) => [catDe(p) === 'general' ? 'General' : 'Stock', F(p.creado), p.marca, p.categoria, paraDe(p), p.tipo, p.ref, p.codigo || '', p.pedido || '', p.tallas, p.colores, catDe(p) === 'stock' ? p.stock : '', M(p.costo), M(p.impuesto), M(p.iva), M(p.envio), M(p.precio), p.visible ? 'Sí' : 'No', p.obs || ''])], w: [9, 11, 10, 12, 8, 14, 20, 12, 16, 14, 14, 9, 12, 11, 11, 12, 9, 28] },
    { name: 'Pedidos catálogo', rows: [H(['Fecha', 'Pedido', 'Nombre', 'Celular', 'Ciudad', 'Productos', 'Total', 'Estado']), ...db.pedidos.map((x) => [F(x.fecha), x.numero, x.nombre, x.telefono, x.ciudad, x.items.map((i) => `${i.tipo} ${i.ref}${i.talla ? ' talla ' + i.talla : ''}`).join(' + '), M(x.items.reduce((a, i) => a + (+i.precio || 0), 0)), x.estado])], w: [11, 9, 22, 13, 14, 44, 13, 11] },
    { name: 'Historial', rows: [H(['Fecha', 'Acción', 'Detalle', 'Usuario']), ...db.historial.map((h) => [F(h.fecha), h.accion, h.detalle, h.usuario || ''])], w: [11, 22, 60, 12] },
  ];
  const blob = await armarXlsx(sheets);
  const ok = await saveFile(`Copia de seguridad ${db.ajustes.nombre} ${isoDay()}.xlsx`, blob);
  if (ok !== false) { try { store.set('asc_backup', new Date().toISOString()); } catch {} log('Copia de seguridad', 'Descargada en Excel'); }
  return ok;
}

/* ---------- Exportar: PDF ---------- */
async function pdfDoc() { await loadLib(LIBS.pdf, () => window.jspdf); await loadLib(LIBS.at, () => window.jspdf?.jsPDF?.API?.autoTable); return new window.jspdf.jsPDF({ unit: 'pt', format: 'a4' }); }
const logoData = () => new Promise((res) => { const img = new Image(); img.onload = () => { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; c.getContext('2d').drawImage(img, 0, 0); res({ url: c.toDataURL('image/png'), w: img.width, h: img.height }); }; img.onerror = () => res(null); img.src = 'logo/logo-blanco.png'; });
async function pdfHeader(doc, t, sub) {
  const W = doc.internal.pageSize.getWidth(); doc.setFillColor(0, 134, 255); doc.rect(0, 0, W, 96, 'F');
  const L = await logoData(); if (L) doc.addImage(L.url, 'PNG', 36, 22, 150, 150 * L.h / L.w);
  doc.setTextColor(255); doc.setFont('helvetica', 'bold'); doc.setFontSize(18); doc.text(t, 36, 74); doc.setFontSize(10); doc.setFont('helvetica', 'normal'); doc.text(sub, W - 36, 74, { align: 'right' });
  doc.setTextColor(6, 42, 79);
}
const atStyle = { headStyles: { fillColor: [6, 42, 79], textColor: 255, fontStyle: 'bold' }, styles: { fontSize: 9, cellPadding: 5 }, alternateRowStyles: { fillColor: [240, 244, 248] }, margin: { left: 36, right: 36 } };
async function exportPdf() {
  const d = reporte(), doc = await pdfDoc(), W = doc.internal.pageSize.getWidth();
  await pdfHeader(doc, 'Reporte de ventas', `${fdateS(d.a.toISOString())} a ${fdateS(d.b.toISOString())}${ui.r.marca !== 'Todas' ? ', ' + ui.r.marca : ''}`);
  const k = [['Vendido', money(d.V)], ['Ganancia', money(d.U)], ['% ganancia', pct(d.V ? d.U / d.V : 0)], ['Gastos del negocio', money(d.G)], ['Empaques: apartado / gastado', `${money(d.E.entra)} / ${money(d.E.sale)}`], ['Cobrado', money(d.cobrado)], ['Prendas', String(d.lineas.length)]];
  k.forEach(([l, v], i) => { const x = 36 + (i % 3) * ((W - 72) / 3), y = 126 + Math.floor(i / 3) * 44; doc.setFontSize(9); doc.setTextColor(74, 93, 115); doc.text(l, x, y); doc.setFontSize(15); doc.setFont('helvetica', 'bold'); doc.setTextColor(6, 42, 79); doc.text(v, x, y + 18); doc.setFont('helvetica', 'normal'); });
  // gráfica de barras
  const cx = 36, cy = 230, cw = W - 72, ch = 150, per = d.per, mx = Math.max(...per.map((p) => p.ventas), 1), bw = cw / Math.max(per.length, 1);
  doc.setFontSize(11); doc.setFont('helvetica', 'bold'); doc.text(`Vendido y ganancia por ${d.byMonth ? 'mes' : 'día'}`, cx, cy - 10); doc.setFont('helvetica', 'normal');
  per.forEach((p, i) => { const h = p.ventas / mx * ch, hu = Math.max(0, p.util) / mx * ch, x = cx + i * bw + bw * 0.15; doc.setFillColor(6, 42, 79); doc.rect(x, cy + ch - h, bw * 0.7, h, 'F'); doc.setFillColor(0, 134, 255); doc.rect(x, cy + ch - hu, bw * 0.7, hu, 'F');
    if (per.length <= 16 || i % Math.ceil(per.length / 12) === 0) { doc.setFontSize(7); doc.setTextColor(74, 93, 115); doc.text(p.label, x + bw * 0.35, cy + ch + 11, { align: 'center' }); } });
  doc.setDrawColor(6, 42, 79); doc.line(cx, cy + ch, cx + cw, cy + ch); doc.setTextColor(6, 42, 79);
  doc.autoTable({ ...atStyle, startY: cy + ch + 28, head: [[d.byMonth ? 'Mes' : 'Día', 'Vendido', 'Costo', 'Ganancia', '%', 'Cobrado', 'Gastos']], body: per.filter((p) => p.ventas || p.cobrado || p.gastos).map((p) => [p.label, money(p.ventas), money(p.costo), money(p.util), pct(p.ventas ? p.util / p.ventas : 0), money(p.cobrado), money(p.gastos)]), columnStyles: { 1: { halign: 'right' }, 2: { halign: 'right' }, 3: { halign: 'right' }, 4: { halign: 'right' }, 5: { halign: 'right' }, 6: { halign: 'right' } } });
  const g = (t, arr) => doc.autoTable({ ...atStyle, startY: doc.lastAutoTable.finalY + 24, head: [[t, 'Prendas', 'Vendido', 'Ganancia', '%']], body: arr.map((o) => [o.g, o.n, money(o.ventas), money(o.util), pct(o.ventas ? o.util / o.ventas : 0)]) });
  g('Producto', d.porProducto.slice(0, 25)); g('Marca', d.porMarca); g('Tipo de producto', d.porTipo.slice(0, 15));
  const A = anual();
  if (A.years.length) {
    doc.addPage(); doc.setFontSize(14); doc.setFont('helvetica', 'bold'); doc.text('Comparativo por años', 36, 50); doc.setFont('helvetica', 'normal');
    doc.autoTable({ ...atStyle, startY: 64, head: [['Año', 'Vendido', 'Costo', 'Ganancia', '% ganancia', 'Gastos', 'Ganancia final', 'Vs. año anterior']], body: A.rows.map((r) => [String(r.y), money(r.V), money(r.C), money(r.U), pct(r.V ? r.U / r.V : 0), money(r.G), money(r.N), r.cambio === null ? 'Primer año' : pct(r.cambio)]) });
    doc.autoTable({ ...atStyle, startY: doc.lastAutoTable.finalY + 20, head: [['Mes', ...A.years.map(String)]], body: [...A.mes.map((m) => [m.nm, ...m.val.map((v) => v ? money(v) : '–')]), ['Total', ...A.years.map((_, k) => money(A.mes.reduce((s, m) => s + m.val[k], 0)))]] });
  }
  doc.autoTable({ ...atStyle, startY: doc.lastAutoTable.finalY + 24, head: [['Cliente', 'Debe', 'Días sin pagar', 'Estado']], body: d.cartera.map((x) => [x.c.nombre, money(x.cu.saldo), x.m.dias, x.m.label]) });
  return saveFile(`Reporte ASC ${isoDay(d.a)} a ${isoDay(d.b)}.pdf`, doc.output('blob'));
}
async function exportPdfCliente(id) {
  const c = cli(id), { cu, ev } = extracto(id), doc = await pdfDoc(), W = doc.internal.pageSize.getWidth();
  await pdfHeader(doc, 'Estado de cuenta', `Corte ${fdateS(new Date().toISOString())}`);
  doc.setFontSize(16); doc.setFont('helvetica', 'bold'); doc.text(`Cliente ${c.codigo}`, 36, 132); doc.setFont('helvetica', 'normal');
  [['Total comprado', money(cu.comprado)], ['Total abonado', money(cu.pagado)], ['Saldo a la fecha', money(cu.saldo)]].forEach(([l, v], i) => { const x = 36 + i * ((W - 72) / 3); doc.setFontSize(9); doc.setTextColor(74, 93, 115); doc.text(l, x, 182); doc.setFontSize(16); doc.setFont('helvetica', 'bold'); doc.setTextColor(i === 2 ? 194 : 6, i === 2 ? 74 : 42, i === 2 ? 0 : 79); doc.text(v, x, 202); doc.setFont('helvetica', 'normal'); });
  doc.setTextColor(6, 42, 79);
  doc.autoTable({ ...atStyle, startY: 226, head: [['Fecha', 'Concepto', 'Compra', 'Abono', 'Saldo']], body: ev.map((e) => [fdateS(e.f), e.concepto, e.cargo ? money(e.cargo) : '', e.abono ? money(e.abono) : '', money(e.saldo)]), columnStyles: { 0: { cellWidth: 62 }, 2: { halign: 'right', cellWidth: 70 }, 3: { halign: 'right', cellWidth: 70 }, 4: { halign: 'right', cellWidth: 74, fontStyle: 'bold' } } });
  doc.setFontSize(9); doc.setTextColor(74, 93, 115); doc.text(`${db.ajustes.nombre}${db.ajustes.whatsapp ? '  ·  WhatsApp ' + db.ajustes.whatsapp : ''}`, 36, doc.internal.pageSize.getHeight() - 28);
  return saveFile(`Estado de cuenta ${c.codigo}.pdf`, doc.output('blob'));
}

/* ---------- Imagen del estado de cuenta (para WhatsApp) ---------- */
async function exportPng(id) { const { blob, nombre } = await pngCuenta(id); return saveFile(nombre, blob); }
/** Muestra la imagen en pantalla, sin guardarla, para tomarle captura o compartirla. */
async function verPng(id) {
  const { blob, nombre } = await pngCuenta(id), url = URL.createObjectURL(blob);
  const file = new File([blob], nombre, { type: 'image/png' }), puede = !!(navigator.canShare && navigator.canShare({ files: [file] }));
  modal('Estado de cuenta', `<img src="${url}" alt="Estado de cuenta" style="width:100%;border-radius:8px;display:block">
    <p class="hint" style="margin-top:10px">${puede ? 'Toca Compartir para enviarla directo por WhatsApp, o tómale captura de pantalla.' : 'Tómale captura de pantalla o haz clic derecho, Copiar imagen, y pégala en WhatsApp.'} No se guarda en el equipo.</p>
    <div class="btns">${puede ? '<button class="btn solid" data-act="sharePng">Compartir imagen</button>' : ''}<button class="btn" data-act="close">Cerrar</button></div>`);
  pngShare = file; setTimeout(() => URL.revokeObjectURL(url), 120000);
}
let pngShare = null;
async function pngCuenta(id) {
  const { c, cu, pend, ultimo } = cuentaParaCliente(id), W = 1080;
  await document.fonts?.ready;
  const F = (w, sz) => `${w} ${sz}px Archivo, Arial, sans-serif`;
  const mg = document.createElement('canvas').getContext('2d'); mg.font = F(500, 23);
  const wrap = (txt, max = 640, maxL = 2) => { const out = []; let line = ''; for (const w of String(txt || '').split(' ')) { const t = line ? line + ' ' + w : w; if (mg.measureText(t).width > max && line) { out.push(line); line = w; } else line = t; } if (line) out.push(line); if (out.length > maxL) { out.length = maxL; out[maxL - 1] += '…'; } return out; };
  pend.forEach((x) => { x.rows = x.v.items.map((i) => ({ lines: wrap(lineaItem(i)), precio: i.precio })); x.h = 70 + x.rows.reduce((a, r) => a + r.lines.length * 30 + 14, 0) + 64; });
  const hPend = pend.length ? 70 + pend.reduce((a, x) => a + x.h + 18, 0) : 120, hUlt = ultimo ? 150 : 0;
  const H = 400 + hPend + hUlt + 150;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  g.fillStyle = '#E8EDF2'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#0086FF'; g.fillRect(0, 0, W, 360);
  for (let x = 0; x < W; x += 28) { g.fillStyle = '#E8EDF2'; g.beginPath(); g.arc(x + 14, 360, 12, 0, Math.PI); g.fill(); }
  const L = await new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = 'logo/logo-blanco.png'; });
  if (L) g.drawImage(L, 60, 50, 340, 340 * L.height / L.width);
  g.fillStyle = '#fff'; g.font = F(700, 30); g.textAlign = 'right'; g.fillText('Estado de cuenta', W - 60, 86); g.font = F(500, 26); g.fillText(`Corte ${fdateS(new Date().toISOString())}`, W - 60, 124);
  g.textAlign = 'left'; g.font = F(700, 38); g.fillText(`Cliente ${c.codigo}`, 60, 200); g.font = F(500, 28); g.fillText('Saldo a la fecha', 60, 250); g.font = F(800, 72); g.fillText(money(cu.saldo), 60, 324);
  let y = 400;
  g.fillStyle = '#062A4F'; g.font = F(800, 30); g.fillText(pend.length ? 'Pendiente por pagar' : 'Estás a paz y salvo', 60, y + 10); y += 40;
  if (!pend.length) { g.font = F(500, 24); g.fillStyle = '#4A5D73'; g.fillText('No tienes productos pendientes por pagar. ¡Gracias!', 60, y + 30); y += 80; }
  pend.forEach((x) => {
    g.fillStyle = '#fff'; g.fillRect(40, y, W - 80, x.h);
    g.fillStyle = '#062A4F'; g.font = F(800, 26); g.textAlign = 'left'; g.fillText(x.v.numero, 70, y + 46); g.font = F(500, 22); g.fillStyle = '#4A5D73'; g.textAlign = 'right'; g.fillText(fdateS(x.v.fecha), W - 70, y + 46);
    let yy = y + 70;
    x.rows.forEach((r) => { g.textAlign = 'left'; g.fillStyle = '#062A4F'; g.font = F(500, 23); r.lines.forEach((l, k) => g.fillText((k ? '   ' : '• ') + l, 70, yy + 26 + k * 30)); g.textAlign = 'right'; g.font = F(700, 23); g.fillText(money(r.precio), W - 70, yy + 26); yy += r.lines.length * 30 + 14; });
    g.strokeStyle = '#CFD8E2'; g.setLineDash([8, 6]); g.beginPath(); g.moveTo(70, yy + 8); g.lineTo(W - 70, yy + 8); g.stroke(); g.setLineDash([]);
    g.textAlign = 'left'; g.fillStyle = '#4A5D73'; g.font = F(500, 22); g.fillText(`Total ${money(x.total)}   ·   Abonado ${money(x.pagado)}`, 70, yy + 44);
    g.textAlign = 'right'; g.fillStyle = '#C24A00'; g.font = F(800, 26); g.fillText(`Debe ${money(x.debe)}`, W - 70, yy + 44);
    y += x.h + 18;
  });
  if (ultimo) {
    y += 10; g.fillStyle = '#fff'; g.fillRect(40, y, W - 80, 120);
    g.textAlign = 'left'; g.fillStyle = '#062A4F'; g.font = F(800, 26); g.fillText('Último abono', 70, y + 46);
    g.font = F(500, 23); g.fillStyle = '#4A5D73'; g.fillText(`${fdateS(ultimo.f)}  ·  ${ultimo.ref}${ultimo.medio ? '  ·  ' + ultimo.medio : ''}`, 70, y + 88);
    g.textAlign = 'right'; g.fillStyle = '#0A7D50'; g.font = F(800, 30); g.fillText(money(ultimo.monto), W - 70, y + 66);
    y += 140;
  }
  g.textAlign = 'left'; g.fillStyle = '#4A5D73'; g.font = F(500, 22); g.fillText(`${db.ajustes.nombre}${db.ajustes.whatsapp ? '  ·  WhatsApp ' + db.ajustes.whatsapp : ''}`, 60, y + 50);
  const blob = await new Promise((r) => cv.toBlob(r, 'image/png'));
  return { blob, nombre: `Estado de cuenta ${c.codigo}.png` };
}

/* ---------- Eventos ---------- */
const setPath = (path, v) => { const ks = path.split('.'); let o = ui; while (ks.length > 1) o = o[ks.shift()]; o[ks[0]] = v; };
document.addEventListener('click', async (e) => {
  const t = e.target.closest('[data-act]'); if (!t) return;
  const a = t.dataset.act, v = t.dataset.v, id = t.dataset.id;
  if (a === 'closeBg' && e.target !== t) return;
  if (t.tagName === 'BUTTON' && t.type !== 'submit') e.preventDefault();
  const D = draft;
  switch (a) {
    case 'close': case 'closeBg': closeModal(); break;
    case 'theme': { const nx = isDark() ? 'light' : 'dark'; document.documentElement.dataset.theme = nx; store.set('asc_theme', nx); render(); break; }
    case 'themeSet': if (v) { document.documentElement.dataset.theme = v; store.set('asc_theme', v); } else { delete document.documentElement.dataset.theme; store.del('asc_theme'); } render(); break;
    case 'logout': if (MODE === 'server') { try { await api('auth.php?accion=logout', {}); } catch {} SESION = false; db = vacio(); catLoaded = false; } else store.del('asc_s'); closeModal(); location.hash = ''; render(); break;
    case 'menu': modal('Menú', `<div class="menu">${NAV.map(([h, l]) => `<a href="#${h}" data-act="close">${l}</a>`).join('')}<a href="#tienda" data-act="close">Ver catálogo público</a>${MODE === 'server' ? '<button data-act="logout">Cerrar sesión</button>' : ''}</div>`); break;
    case 'set': setPath(t.dataset.k, v); if (t.tagName === 'A') break; render(t.dataset.k === 'periodo'); break;
    case 'more': ui[t.dataset.k] += 60; render(); break;
    case 'seed': db = seed(); save(); render(true); break;
    case 'empty': db = vacio(); save(); render(true); break;
    case 'chip': t.parentElement.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b === t)); if (t.parentElement.id === 'pcats') { $$('#fProd .soloStock').forEach((x) => { x.hidden = v !== 'En stock'; }); $$('#fProd .soloGeneral').forEach((x) => { x.hidden = v === 'En stock'; }); margen(); } break;
    case 'cliente': mCliente(); break;
    case 'editCliente': mCliente(id); break;
    case 'pago': mPago(t.dataset.c || '', t.dataset.v || ''); break;
    case 'gasto': mGasto(); break;
    case 'editGasto': mGasto(id); break;
    case 'editPago': mPago('', '', id); break;
    case 'producto': mProducto(id); break;
    case 'fSel': fsel = +t.dataset.i === fsel && t.classList.contains('fimg') ? -1 : +t.dataset.i; fRefresh(); break;
    case 'fMove': { const i = +t.dataset.i, j = i + +v; if (j < 0 || j >= fdraft.length) break; [fdraft[i], fdraft[j]] = [fdraft[j], fdraft[i]]; if (fsel === i) fsel = j; else if (fsel === j) fsel = i; fRefresh(); break; }
    case 'fDel': { const i = +t.dataset.i; fdraft.splice(i, 1); fsel = fsel === i ? -1 : fsel > i ? fsel - 1 : fsel; fRefresh(); break; }
    case 'fReset': if (fdraft[fsel]) Object.assign(fdraft[fsel], { fit: 'cover', zoom: 1, x: 50, y: 50 }); fRefresh(); break;
    case 'fDone': fsel = -1; fRefresh(); break;
    case 'categorias': mCategorias(); break;
    case 'catDel': t.closest('.catrow').remove(); break;
    case 'catAdd': { const i = $('#catNew'), v = i.value.trim().replace(/\s+/g, ' '); if (!v) { i.focus(); break; } $('#catList').insertAdjacentHTML('beforeend', `<div class="catrow" style="display:flex;gap:8px;align-items:center;margin-top:8px"><input data-cat="n" data-orig="" value="${esc(v)}" maxlength="40" style="flex:1"><span style="font-size:13px;color:var(--mut);min-width:78px">Nueva</span><button type="button" class="btn sm danger" data-act="catDel">Eliminar</button></div>`); i.value = ''; i.focus(); break; }
    case 'useMin': { const f = $('#fProd'), enStock = chipVal('pcats') === 'En stock'; const c = enStock ? ['costoU', 'impuesto', 'iva', 'envio', 'empaque'].reduce((a, k) => a + num(f[k]?.value), 0) : num(f.costo.value); f.precio.value = fmtIn(minPrice(c)); margen(); break; }
    case 'anular': mAnular(t.dataset.t, id); break;
    case 'ventaPara': draft = newDraft(); draft.clienteId = t.dataset.c; break;
    case 'editVenta': { const v = db.ventas.find((x) => x.id === id); if (!v || v.anulado) break; draft = { ...newDraft(), editId: v.id, clienteId: v.clienteId, fecha: isoDay(v.fecha), vendedor: v.vendedor || '', items: v.items.map((i) => item({ ...i })), cuotas: v.cuotas, entrega: v.entrega === 'Pedido' ? 'En camino' : v.entrega, nota: v.nota || '' }; go('nueva'); break; }
    case 'itMarca': D.items[+t.dataset.i].marca = v; render(); break;
    case 'pTransp': { const f = $('#fProd'); f.transportadora.value = norm(f.transportadora.value) === norm(v) ? '' : v; t.parentElement.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b === t && !!f.transportadora.value)); break; }
    case 'itTransp': { const it = D.items[+t.dataset.i]; it.transportadora = norm(it.transportadora) === norm(v) ? '' : v; render(); break; }
    case 'itGen': { const it = D.items[+t.dataset.i]; it.genero = v; if (pnum(it.talla) !== null) it.tallaUS = toUs(v, it.talla) || it.tallaUS; render(); break; }
    case 'tallas': mTallas(v); break;
    case 'clearCli': D.clienteId = ''; D.cq = ''; render(); setTimeout(() => $('[data-in="d.cq"]')?.focus(), 30); break;
    case 'pickCli': D.clienteId = id; D.cq = ''; D.err = ''; render(); break;
    case 'pcPick': { const f = $('#fPago'); f.c.value = id; $('#pcName').textContent = cli(id).nombre; $('#pcSel').hidden = false; $('#pcFind').hidden = true; $('#pagoVentas').innerHTML = ventasSelect(id); break; }
    case 'pcClear': { const f = $('#fPago'); f.c.value = ''; $('#pcSel').hidden = true; $('#pcFind').hidden = false; $('#pagoVentas').innerHTML = ''; $('#pcq').value = ''; $('#pcList').innerHTML = cliResults('', 'pcPick'); $('#pcq').focus(); break; }
    case 'verPedido': mPedido(id); break;
    case 'addItem': D.items.push(item({})); render(); break;
    case 'delItem': D.items.splice(+t.dataset.i, 1); render(); break;
    case 'usar25': { const it = D.items[+t.dataset.i]; it.precio = minPrice(costoItem(it)); render(); break; }
    case 'fromStock': mPickStock(); break;
    case 'pick': { const p = db.productos.find((x) => x.id === id); const blank = D.items.length === 1 && !D.items[0].tipo && !D.items[0].precio; const it = item({ pid: p.id, marca: p.marca, tipo: p.tipo, ref: p.ref, color: p.colores.split(',')[0]?.trim() || '', precio: p.precio, ...(p.costoU || p.pedido ? { pedido: p.pedido || '', codigo: p.codigo || '', genero: p.genero || 'Hombre', costoU: +p.costoU || 0, impuesto: +p.impuesto || 0, iva: +p.iva || 0, envio: +p.envio || 0, guia: p.guia || '', transportadora: p.transportadora || '', empaque: +p.empaque || 0 } : { costoU: p.costo, empaque: 0 }), ...(splitT(p.tallas).length === 1 ? { talla: splitT(p.tallas)[0], tallaUS: splitT(p.tallasUS)[0] || '' } : {}) }); if (blank) D.items[0] = it; else D.items.push(it); closeModal(); render(); break; }
    case 'cuotas': D.cuotas = +v; render(); break;
    case 'dset': D[t.dataset.k] = v; render(); break;
    case 'guardarVenta': {
      const T = D.items.reduce((s, i) => s + (i.precio || 0), 0), ini = num(D.inicial);
      D.err = !D.clienteId ? 'Elige el cliente.' : D.items.some((i) => !i.tipo && !i.ref) ? 'Escribe el tipo o la referencia de cada producto.' : D.items.some((i) => !String(i.pedido || '').trim()) ? `Falta el N.º de orden de compra${D.items.length > 1 ? ` en el producto ${D.items.findIndex((i) => !String(i.pedido || '').trim()) + 1}` : ''}. Es obligatorio para guardar.` : D.items.some((i) => !(i.precio > 0)) ? 'Cada producto necesita precio de venta.' : ini > T ? 'El abono de hoy no puede ser mayor que el total.' : '';
      if (D.err) { render(); $('.err')?.scrollIntoView({ block: 'center' }); break; }
      if (D.editId) {
        const v0 = db.ventas.find((x) => x.id === D.editId); if (!v0) { draft = null; go('ventas'); break; }
        const antes = JSON.stringify(v0), hora = new Date(v0.fecha).toTimeString().slice(0, 5);
        Object.assign(v0, { clienteId: D.clienteId, fecha: fromDay(D.fecha, hora), vendedor: v0.vendedor || '', items: D.items.map((i) => ({ ...i })), cuotas: D.cuotas, entrega: D.entrega, fechaEntrega: D.entrega === 'Entregado' ? v0.fechaEntrega || new Date().toISOString() : '', nota: D.nota.trim() });
        t.disabled = true; t.textContent = 'Guardando…';
        try { await put('ventas', v0); log('Venta editada', `${v0.numero}, ${cli(v0.clienteId)?.nombre || ''}`); save(); const vid = v0.id; draft = null; toast('Venta actualizada'); go('venta-' + vid); }
        catch { Object.assign(v0, JSON.parse(antes)); t.disabled = false; t.textContent = 'Guardar cambios'; }
        break;
      }
      const vid = uid(), f = fromDay(D.fecha, new Date().toTimeString().slice(0, 5));
      t.disabled = true; t.textContent = 'Guardando…';
      const venta = { id: vid, numero: nextCode(db.ventas, 'numero', 'V-'), clienteId: D.clienteId, fecha: f, vendedor: '', items: D.items.map((i) => ({ ...i })), cuotas: D.cuotas, entrega: D.entrega, fechaEntrega: D.entrega === 'Entregado' ? f : '', nota: D.nota.trim() };
      try {
        db.ventas.push(venta); await put('ventas', venta);
        if (ini) { const pg = { id: uid(), ref: nextCode(db.pagos, 'ref', 'REF-', 6), clienteId: D.clienteId, fecha: f, total: ini, descuento: 0, medio: D.medio, entidad: D.entidad, comp: D.comp.trim(), obs: 'Abono inicial', ventaId: vid, creado: new Date().toISOString() }; db.pagos.push(pg); await put('pagos', pg); }
        for (const i of D.items) { const p = db.productos.find((x) => x.id === i.pid); if (p) { p.stock = Math.max(0, p.stock - 1); await put('productos', p); } }
        if (D.pedidoId) { const p = db.pedidos.find((x) => x.id === D.pedidoId); if (p) { p.estado = 'Aprobado'; await put('pedidos', p); log('Pedido aprobado', `${p.numero} pasó a venta ${venta.numero}`); } }
        save(); draft = null; go('venta-' + vid);
      } catch { t.disabled = false; t.textContent = 'Guardar venta'; }
      break;
    }
    case 'entrega': { const x = db.ventas.find((y) => y.id === id); if (x.entrega === v) break; x.entrega = v; x.fechaEntrega = v === 'Entregado' ? new Date().toISOString() : ''; log('Entrega actualizada', `${x.numero}: ${v}`); render(); await put('ventas', x).catch(() => {}); break; }
    case 'guardarAjustes': { const bad = [...document.querySelectorAll('[data-aj=facebook],[data-aj=instagram],[data-aj=tiktok]')].find((i) => i.value.trim() && !/^https:\/\//.test(i.value.trim())); if (bad) { toast('Los enlaces de redes deben empezar por https://'); bad.focus(); break; } document.querySelectorAll('[data-aj]').forEach((i) => { db.ajustes[i.dataset.aj] = i.dataset.aj === 'vendedores' ? i.value.split(',').map((s) => s.trim()).filter(Boolean) : i.value.trim(); }); db.ajustes.whatsapp = db.ajustes.whatsapp.replace(/\D/g, ''); try { await put('ajustes', db.ajustes); log('Ajustes guardados', 'Datos del negocio'); toast('Ajustes guardados'); } catch {} break; }
    case 'aprobar': { const p = db.pedidos.find((x) => x.id === id); draft = newDraft(); draft.pedidoId = p.id; const c = db.clientes.find((x) => x.telefono && x.telefono === p.telefono); if (c) draft.clienteId = c.id; else draft.err = `Crea el cliente ${p.nombre} (${p.telefono}) y selecciónalo.`; draft.items = p.items.map((i) => { const pr = db.productos.find((x) => x.id === i.pid); return item({ pid: i.pid, marca: pr?.marca || 'Otra', tipo: i.tipo, ref: i.ref, talla: i.talla, costoU: pr?.costo || 0, empaque: 0, precio: i.precio }); }); go('nueva'); break; }
    case 'rechazar': { const p = db.pedidos.find((x) => x.id === id); p.estado = 'Rechazado'; closeModal(); render(); try { await put('pedidos', p); log('Pedido rechazado', p.numero); } catch {} break; }
    case 'compartir': { const K = v === 'general' ? 'general' : 'stock', url = location.origin + location.pathname + (K === 'general' ? '#tienda-general' : '#tienda'), nom = K === 'general' ? 'catálogo general' : 'catálogo de productos en stock';
      modal('Compartir ' + nom, `<p style="margin-top:0">Este es el enlace del ${nom}. Los clientes ven fotos, precios y tallas, nunca las cantidades ni los costos.</p><p class="note" style="word-break:break-all"><b>${esc(url)}</b></p>
        <div class="btns"><button class="btn solid" data-act="copiar" data-v="${esc(url)}">Copiar enlace</button><a class="btn" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(`Mira nuestro ${nom}: ${url}`)}">Enviar por WhatsApp</a><a class="btn" href="#${K === 'general' ? 'tienda-general' : 'tienda'}" data-act="close">Abrir</a></div>
        <p style="font-size:14px;color:var(--mut)">Solo aparecen los productos marcados como publicados. ${db.productos.filter((p) => catDe(p) === K && p.visible).length} publicados ahora.</p>`); break; }
    case 'copiar': try { await navigator.clipboard.writeText(v); toast('Enlace copiado'); } catch { toast('No se pudo copiar. Mantén presionado el enlace para copiarlo.'); } break;
    case 'addCart': { const p = db.productos.find((x) => x.id === id); if (!p || !disponible(p)) break;
      const talla = t.dataset.talla || ''; const src = (t.closest('.tag')?.querySelector('.ph') || $('#galMain') || t).getBoundingClientRect(); const img = fotosDe(p)[0]?.url || '';
      cart.push({ id, talla }); store.set('asc_cart', JSON.stringify(cart));
      if ($('#galMain')) closeModal();
      render(); volarAlCarrito(src, img); break; }
    case 'verProd': mVerProd(id); break;
    case 'tLimpiar': Object.assign(ui.t, { marca: 'Todas', para: 'Todos', tipo: 'Todos' }); render(); break;
    case 'bnrGo': { const el = $('#bnr'); if (el) el.scrollTo({ left: +v * el.clientWidth, behavior: 'smooth' }); break; }
    case 'banner': mBanner(v); break;
    case 'bDel': bdraft.splice(+t.dataset.i, 1); bRefresh(); break;
    case 'bMove': { const i = +t.dataset.i, j = i + +v; if (j >= 0 && j < bdraft.length) { [bdraft[i], bdraft[j]] = [bdraft[j], bdraft[i]]; bRefresh(); } break; }
    case 'bSave': { const K = t.dataset.k; const antes = db.ajustes.banners[K]; db.ajustes.banners = { ...db.ajustes.banners, [K]: bdraft.map((b) => ({ url: b.url })) }; t.disabled = true; try { await put('ajustes', db.ajustes); log('Banner actualizado', K === 'general' ? 'Catálogo general' : 'Catálogo de stock'); closeModal(); toast('Banner guardado'); render(); } catch { db.ajustes.banners[K] = antes; t.disabled = false; } break; }
    case 'galGo': galGo(+v); break;
    case 'galPrev': galGo(ui.gal - 1); break;
    case 'galNext': galGo(ui.gal + 1); break;
    case 'pickTalla': $$('#tallasPick button').forEach((b) => b.classList.toggle('on', b === t)); $('#addFromDetail').dataset.talla = v; break;
    case 'rmCart': cart.splice(+t.dataset.i, 1); store.set('asc_cart', JSON.stringify(cart)); cart.length ? mCheckout() : closeModal(); render(); break;
    case 'checkout': mCheckout(); break;
    case 'cookieOk': store.set('asc_cookie', '1'); render(); break;
    case 'xlsx': case 'pdf': { t.disabled = true; const old = t.textContent; t.textContent = 'Preparando…'; try { await (a === 'xlsx' ? exportXlsx() : exportPdf()); } catch { toast('No se pudo preparar el archivo. Revisa la conexión e intenta de nuevo.'); } t.disabled = false; t.textContent = old; break; }
    case 'png': case 'pdfCliente': { t.disabled = true; try { await (a === 'png' ? exportPng(id) : exportPdfCliente(id)); } catch { toast('No se pudo preparar el archivo.'); } t.disabled = false; break; }
    case 'backup': t.disabled = true; t.textContent = 'Preparando…'; try { await exportBackup(); toast('Copia de seguridad descargada'); } catch { toast('No se pudo preparar la copia.'); } render(); break;
    case 'cobro': { const c = cli(id); if (!c) break; const antes = c.cobrado; c.cobrado = c.cobrado ? '' : new Date().toISOString(); render(); try { await put('clientes', c); } catch { c.cobrado = antes; render(); } break; }
    case 'cobroReset': modal('Reiniciar cobros', `<p style="margin-top:0">Se quitará la marca "Cobrado" a ${db.clientes.filter((c) => c.cobrado).length} clientes para empezar otra ronda. No cambia saldos ni abonos.</p><div class="btns"><button class="btn solid" data-act="cobroReset2">Reiniciar</button><button class="btn" data-act="close">Cancelar</button></div>`); break;
    case 'cobroReset2': { t.disabled = true; const cs = db.clientes.filter((c) => c.cobrado); try { if (MODE === 'server') await api('guardar.php', { tabla: 'cobros_reset', reg: {} }); cs.forEach((c) => { c.cobrado = ''; }); save(); log('Cobros reiniciados', `${cs.length} clientes`); closeModal(); toast('Cobros reiniciados'); render(); } catch (er) { toast(er.message); t.disabled = false; } break; }
    case 'xlsCartera': t.disabled = true; try { await exportCartera(v); } catch { toast('No se pudo preparar el Excel.'); } t.disabled = false; break;
    case 'notaDel': { const n = (db.notas || []).find((x) => x.id === id); if (!n) break; db.notas = db.notas.filter((x) => x !== n); render(); try { if (MODE === 'server') await api('guardar.php', { tabla: 'notas', reg: { id, borrar: true } }); else save(); } catch { db.notas.unshift(n); render(); } break; }
    case 'verPng': t.disabled = true; try { await verPng(id); } catch { toast('No se pudo preparar la imagen.'); } t.disabled = false; break;
    case 'sharePng': if (pngShare) { try { await navigator.share({ files: [pngShare], title: 'Estado de cuenta' }); } catch {} } break;
    case 'copyCliente': try { await navigator.clipboard.writeText(resumenCliente(id)); toast('Resumen copiado. Pégalo en WhatsApp.'); } catch { modal('Resumen', `<pre style="white-space:pre-wrap;font:14px/1.5 Archivo,sans-serif;background:var(--bg);padding:12px;border-radius:6px">${esc(resumenCliente(id))}</pre>`); } break;
  }
});
document.addEventListener('input', (e) => {
  const el = e.target, k = el.dataset.in;
  if (el.id === 'pickQ') return pickList(el.value);
  if (el.id === 'pcq') { $('#pcList').innerHTML = cliResults(el.value, 'pcPick'); return; }
  if (e.isComposing) return; /* teclados que arman la palabra antes de soltarla: se formatea al terminar */
  if (el.dataset.fmt) { const d = digitosAntes(el), n = num(el.value), nv = n ? n.toLocaleString('es-CO') : ''; if (nv !== el.value) { el.value = nv; if (document.activeElement === el) cursorTras(el, d); } }
  if (el.closest('#fProd') && (el.name === 'tallas' || el.name === 'tallasUS')) { const f = el.form, g = chipVal('pgen'), otro = el.name === 'tallas' ? f.tallasUS : f.tallas; if (!otro.value.trim() || otro.dataset.auto === '1') { const r = el.name === 'tallas' ? convLista(g, el.value, toUs) : convLista(g, el.value, toCol); otro.value = r; otro.dataset.auto = r ? '1' : ''; } el.dataset.auto = ''; return; }
  if (el.closest('#fProd') && ['costo', 'precio', 'costoU', 'impuesto', 'iva', 'envio', 'empaque'].includes(el.name)) return margen();
  if (el.closest('#fPago') && ['t', 'd'].includes(el.name)) { const f = el.form; $('#abonoCalc').textContent = `Abona a la deuda: ${money(Math.max(0, num(f.t.value) - num(f.d.value)))}`; return; }
  if (el.dataset.aj) return;
  if (!k) return;
  if (['vq', 'cq', 'pq', 'kq', 'mq', 'aq', 't.q'].includes(k)) { setPath(k, el.value); render(); return; }
  if (k === 'd.cq') { draft.cq = el.value; render(); return; }
  if (k === 'r.desde' || k === 'r.hasta' || k === 'vdesde' || k === 'vhasta') { setPath(k, el.value); render(); return; }
  if (k.startsWith('it.')) { const [, i, f] = k.split('.'); const it = draft.items[+i]; const nf = ['costoU', 'impuesto', 'iva', 'envio', 'empaque', 'precio'].includes(f); it[f] = nf ? num(el.value) : el.value;
    if (f === 'talla') { const u = toUs(it.genero, el.value); it.tallaUS = u || (pnum(el.value) === null ? el.value : it.tallaUS); }
    if (f === 'tallaUS') { const c = toCol(it.genero, el.value); it.talla = c || (pnum(el.value) === null ? el.value : it.talla); }
    if (nf || f === 'talla' || f === 'tallaUS') render(); return; }
  if (k === 'd.inicial') { draft.inicial = String(num(el.value) || ''); render(); return; }
  if (k.startsWith('d.')) { draft[k.slice(2)] = el.value; if (k === 'd.fecha') render(); }
});
document.addEventListener('change', async (e) => {
  const el = e.target;
  if (el.dataset.ct !== undefined) { cart[+el.dataset.ct].talla = el.value; store.set('asc_cart', JSON.stringify(cart)); }
  if (el.id === 'fotoIn' && el.files.length) {
    const files = [...el.files].slice(0, 12 - fdraft.length);
    let malas = 0;
    for (const [k, file] of files.entries()) {
      mErr(`Subiendo foto ${k + 1} de ${files.length}…`);
      try { let url;
        if (MODE === 'server') { const fd = new FormData(); fd.append('foto', file); const res = await fetch('api/foto.php', { method: 'POST', body: fd, credentials: 'same-origin', headers: { 'X-CSRF': CSRF } }); const j = await res.json(); if (!res.ok || j.error) throw new Error(j.error); url = j.url; }
        else url = await resize(file, 1000, true);
        fdraft.push({ url, fit: 'contain', zoom: 1, x: 50, y: 50 });
      } catch { malas++; }
      fRefresh();
    }
    mErr(malas ? `${malas} foto${malas > 1 ? 's' : ''} no se pudo leer. Prueba con otra.` : '');
    if (el.files.length > files.length) toast('Solo se permiten 12 fotos por producto.');
  }
  if (el.id === 'bannerIn' && el.files.length) {
    const files = [...el.files].slice(0, 6 - bdraft.length); let malas = 0;
    for (const [k, file] of files.entries()) {
      mErr(`Subiendo imagen ${k + 1} de ${files.length}…`);
      try { let url;
        if (MODE === 'server') { const fd = new FormData(); fd.append('foto', file); fd.append('uso', 'banner'); const res = await fetch('api/foto.php', { method: 'POST', body: fd, credentials: 'same-origin', headers: { 'X-CSRF': CSRF } }); const j = await res.json(); if (!res.ok || j.error) throw new Error(j.error); url = j.url; }
        else url = await resize(file, 1600);
        bdraft.push({ url });
      } catch { malas++; }
      bRefresh();
    }
    mErr(malas ? `${malas} imagen${malas > 1 ? 'es' : ''} no se pudo leer.` : '');
  }
  if (el.id === 'fFit' && fdraft[fsel]) { fdraft[fsel].fit = el.checked ? 'contain' : 'cover'; if (el.checked) fdraft[fsel].zoom = 1; fRefresh(); }
});
document.addEventListener('toggle', (e) => { if (e.target.classList?.contains('filtros')) ui.t.fo = e.target.open; }, true);
document.addEventListener('input', (e) => {
  if (e.target.id === 'fZoom' && fdraft[fsel]) { fdraft[fsel].zoom = +e.target.value; fPaint(); }
});
const fPaint = () => { const f = fdraft[fsel]; if (!f) return; const st = fotoStyle(f); $('#fFrame img')?.setAttribute('style', st); $$('.fthumb')[fsel]?.querySelector('img')?.setAttribute('style', st); };
/* Arrastrar dentro del marco mueve el punto de enfoque de la foto. */
let fDrag = null;
document.addEventListener('pointerdown', (e) => { const fr = e.target.closest?.('#fFrame'); if (!fr || !fdraft[fsel]) return; e.preventDefault(); fr.setPointerCapture?.(e.pointerId); fDrag = { x: e.clientX, y: e.clientY, fx: fdraft[fsel].x, fy: fdraft[fsel].y, w: fr.clientWidth, h: fr.clientHeight }; });
document.addEventListener('pointermove', (e) => { if (!fDrag) return; const f = fdraft[fsel], k = 100 / Math.max(1, f.zoom); f.x = clampN(fDrag.fx - ((e.clientX - fDrag.x) / fDrag.w) * k, 0, 100, 50); f.y = clampN(fDrag.fy - ((e.clientY - fDrag.y) / fDrag.h) * k, 0, 100, 50); fPaint(); });
document.addEventListener('pointerup', () => { fDrag = null; });
/** Achica la imagen. Con cuadro = true la deja cuadrada, centrada y con fondo blanco, para que todas las fotos midan igual. */
function resize(file, maxPx = 900, cuadro = false) {
  return new Promise((res, rej) => { const r = new FileReader(); r.onerror = rej; r.onload = () => { const img = new Image(); img.onerror = rej; img.onload = () => {
    const c = document.createElement('canvas'), g = c.getContext('2d');
    if (cuadro) { const L = maxPx, m = Math.round(L * 0.04), k = Math.min((L - 2 * m) / img.width, (L - 2 * m) / img.height), w = Math.round(img.width * k), h = Math.round(img.height * k); c.width = c.height = L; g.fillStyle = '#fff'; g.fillRect(0, 0, L, L); g.imageSmoothingQuality = 'high'; g.drawImage(img, Math.round((L - w) / 2), Math.round((L - h) / 2), w, h); }
    else { const k = Math.min(1, maxPx / Math.max(img.width, img.height)); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height); }
    res(c.toDataURL('image/jpeg', 0.85)); }; img.src = r.result; }; r.readAsDataURL(file); });
}
document.addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.target, btn = f.querySelector('button:not([type=button])');
  const busy = (on) => { if (btn) { btn.disabled = on; if (on) { btn.dataset.t = btn.textContent; btn.textContent = 'Guardando…'; } else if (btn.dataset.t) btn.textContent = btn.dataset.t; } };
  if (f.id === 'loginForm') {
    if (MODE === 'server') {
      busy(true);
      try { const j = await api('auth.php?accion=login', { usuario: f.u.value, clave: f.p.value }); f.p.value = ''; CSRF = j.csrf; SESION = true; store.set('asc_usuario', f.u.value.trim()); sset('asc_vivo', '1'); await cargarDatos(); }
      catch (er) { $('#root').innerHTML = vLogin(esc(er.message)); return; }
    } else {
      if (!(f.u.value.trim().toLowerCase() === 'admin' && f.p.value === 'asc2026')) { $('#root').innerHTML = vLogin('Usuario o contraseña incorrectos.'); return; }
      store.set('asc_s', '1');
    }
    if (location.hash !== '#inicio') history.replaceState(null, '', '#inicio');
    document.body.insertAdjacentHTML('beforeend', intro());
    render(false);
    setTimeout(() => render(true), 3900);
    setTimeout(() => $('#intro')?.remove(), 4850);
    return;
  }
  if (f.id === 'fCliente') {
    const nombre = f.nombre.value.trim(), tel = f.tel.value.replace(/\D/g, ''), origen = chipVal('origenes'), eid = f.dataset.id;
    if (!nombre) return mErr('Escribe el nombre del cliente.');
    if (tel && (tel.length < 7 || tel.length > 12)) return mErr('El teléfono debe tener entre 7 y 12 números.');
    if (tel && db.clientes.some((c) => c.telefono === tel && c.id !== eid)) return mErr(`Ya hay un cliente con ese teléfono: ${db.clientes.find((c) => c.telefono === tel && c.id !== eid).nombre}.`);
    const ced = f.cedula.value.replace(/\D/g, ''), dupC = ced && db.clientes.find((c) => c.cedula === ced && c.id !== eid);
    if (dupC) return mErr(`Ya hay un cliente con esa cédula: ${dupC.nombre} (${dupC.codigo}).`);
    const nn = norm(nombre.replace(/\s+/g, ' ')), dupN = db.clientes.find((c) => norm(c.nombre.trim().replace(/\s+/g, ' ')) === nn && c.id !== eid);
    if (dupN) return mErr(`Ya existe un cliente con ese mismo nombre (${dupN.codigo}). Revisa si es la misma persona.`);
    const data = { nombre, telefono: tel, cedula: f.cedula.value.replace(/\D/g, ''), ciudad: f.ciudad.value.trim(), unidad: f.unidad.value.trim(), direccion: f.direccion.value.trim(), creado: fromDay(f.creado.value || isoDay(), '12:00'), origen, ref: f.ref.value.trim(), obs: f.obs.value.trim() };
    busy(true);
    try {
      if (eid) { const c = cli(eid); Object.assign(c, data); await put('clientes', c); log('Cliente editado', nombre); }
      else { const c = { id: uid(), codigo: nextCode(db.clientes, 'codigo', 'CLI-'), ...data }; db.clientes.push(c); await put('clientes', c); if (draft) draft.clienteId = c.id; }
      closeModal(); render();
    } catch (er) { busy(false); mErr(er.message); }
    return;
  }
  if (f.id === 'fPago') {
    const cid = f.c.value, total = num(f.t.value), desc = num(f.d.value), ab = total - desc;
    if (!cid) return mErr('Elige el cliente.');
    if (!total) return mErr('Escribe el valor de la transacción.');
    if (ab <= 0) return mErr('Los otros conceptos no pueden ser iguales o mayores que la transacción.');
    const vid = f.v?.value || '';
    if (f.dataset.id) {
      const P = db.pagos.find((x) => x.id === f.dataset.id), antes = { ...P };
      Object.assign(P, { clienteId: cid, fecha: fromDay(f.f.value || isoDay(), `${f.hh.value}:${f.mm.value}`), total, descuento: desc, medio: chipVal('medios'), entidad: chipVal('entidades'), comp: f.comp.value.trim(), obs: f.obs.value.trim(), ventaId: vid });
      busy(true);
      try { await put('pagos', P); } catch (er) { Object.assign(P, antes); busy(false); return mErr(er.message); }
      log('Abono editado', `${P.ref}: ${money(abono(antes))} → ${money(abono(P))}, ${cli(cid)?.nombre || ''}`); save(); closeModal(); toast(`Abono ${P.ref} actualizado`); render(); return;
    }
    const pg = { id: uid(), ref: nextCode(db.pagos, 'ref', 'REF-', 6), clienteId: cid, fecha: fromDay(f.f.value || isoDay(), `${f.hh.value}:${f.mm.value}`), total, descuento: desc, medio: chipVal('medios'), entidad: chipVal('entidades'), comp: f.comp.value.trim(), obs: f.obs.value.trim(), ventaId: vid, creado: new Date().toISOString() };
    busy(true);
    try { db.pagos.push(pg); await put('pagos', pg); } catch (er) { busy(false); return mErr(er.message); }
    closeModal();
    const cu = cuenta(cid);
    const pasadas = [...cu.ventas.values()].filter((x) => x.abonos.length > 5 && x.abonos.some((a) => a.p.id === pg.id));
    render();
    if (pasadas.length) modal('Atención: más de 5 abonos', `<div class="note warn" style="margin-top:0" role="alert"><b>${pasadas.map((x) => `La venta ${esc(x.v.numero)} ya lleva ${x.abonos.length} abonos`).join('<br>')}</b></div>
      <p>El límite acordado es de 5 abonos por venta. El abono ${esc(pg.ref)} quedó guardado igual; revisa con ${esc(cli(cid)?.nombre || 'el cliente')} cómo va a terminar de pagar.</p>
      <p style="font-weight:700">Saldo pendiente: ${money(cu.saldo)}</p><button class="btn solid" style="width:100%" data-act="close">Entendido</button>`);
    else toast(cu.favor ? `Abono ${pg.ref} guardado. Queda saldo a favor de ${money(cu.favor)}.` : `Abono ${pg.ref} guardado. Saldo: ${money(cu.saldo)}`);
    return;
  }
  if (f.id === 'fGasto') {
    const c = f.c.value.trim(), m = num(f.m.value);
    if (!c) return mErr('Escribe en qué se gastó.'); if (!m) return mErr('Escribe el valor.');
    if (f.dataset.id) {
      const G = db.gastos.find((x) => x.id === f.dataset.id), antes = { ...G };
      Object.assign(G, { concepto: c, categoria: chipVal('gcats'), monto: m, medio: chipVal('medios'), obs: f.obs.value.trim(), fecha: fromDay(f.f.value || isoDay(), new Date(G.fecha).toTimeString().slice(0, 5)) });
      busy(true);
      try { await put('gastos', G); } catch (er) { Object.assign(G, antes); busy(false); return mErr(er.message); }
      log('Gasto editado', `${G.concepto}: ${money(antes.monto)} → ${money(G.monto)}`); save(); closeModal(); render(); return;
    }
    const g = { id: uid(), concepto: c, categoria: chipVal('gcats'), monto: m, medio: chipVal('medios'), obs: f.obs.value.trim(), fecha: fromDay(f.f.value || isoDay()) };
    busy(true);
    try { db.gastos.push(g); await put('gastos', g); closeModal(); render(); } catch (er) { busy(false); mErr(er.message); }
    return;
  }
  if (f.id === 'fProd') {
    const general = chipVal('pcats') === 'Catálogo general';
    const compra = general ? { pedido: '', codigo: '', genero: chipVal('pgen'), costoU: 0, impuesto: 0, iva: 0, envio: 0, guia: '', empaque: 0 } : { pedido: f.pedido.value.trim(), codigo: f.codigo.value.trim(), transportadora: f.transportadora.value.trim(), genero: chipVal('pgen'), costoU: num(f.costoU.value), impuesto: num(f.impuesto.value), iva: num(f.iva.value), envio: num(f.envio.value), guia: f.guia.value.trim(), empaque: num(f.empaque.value) };
    const data = { catalogo: general ? 'general' : 'stock', ...compra, tallasUS: f.tallasUS.value.trim(), enGeneral: !general && f.enGeneral.checked, obs: f.obs.value.trim(), creado: fromDay(f.creado.value || isoDay(), '12:00'), marca: chipVal('marcas'), categoria: chipVal('cats'), tipo: f.tipo.value.trim(), ref: f.ref.value.trim(), descripcion: f.descripcion.value.trim(), costo: general ? num(f.costo.value) : compra.costoU + compra.impuesto + compra.iva + compra.envio + compra.empaque, precio: num(f.precio.value), tallas: f.tallas.value.trim(), colores: f.colores.value.trim(), stock: general ? 0 : num(f.stock.value), visible: f.visible.checked, fotos: fdraft.map((x) => ({ ...x })), foto: fdraft[0]?.url || '' };
    if (!data.tipo || !data.ref) return mErr('Escribe el tipo y la referencia.');
    if (!general && !data.pedido) { f.pedido.focus(); return mErr('Falta el N.º de orden de compra. Es obligatorio para guardar en stock.'); }
    if (!data.precio) return mErr('Escribe el precio de venta.');
    busy(true);
    try {
      if (f.dataset.id) { const p = db.productos.find((x) => x.id === f.dataset.id); const antes = { ...p }; Object.assign(p, data); try { await put('productos', p); } catch (er) { Object.assign(p, antes); throw er; } log('Producto editado', `${data.tipo} ${data.ref}`); }
      else { const p = { id: uid(), ...data }; db.productos.push(p); try { await put('productos', p); } catch (er) { db.productos.splice(db.productos.indexOf(p), 1); throw er; } }
      ui.pcat = data.catalogo; closeModal(); render();
    } catch (er) { busy(false); mErr(er.message); }
    return;
  }
  if (f.id === 'fNota') {
    const tx = f.t.value.trim().replace(/\s+/g, ' '); if (!tx) return f.t.focus();
    const n = { id: uid(), texto: tx.slice(0, 200), creado: new Date().toISOString() };
    db.notas = [n, ...(db.notas || [])]; f.t.value = ''; render();
    try { if (MODE === 'server') { const r = await api('guardar.php', { tabla: 'notas', reg: n }); if (r.reg) Object.assign(n, r.reg); } else save(); } catch (er) { db.notas = db.notas.filter((x) => x !== n); render(); toast(er.message); }
    setTimeout(() => $('#fNota input')?.focus(), 30); return;
  }
  if (f.id === 'fCats') {
    const filas = [...f.querySelectorAll('[data-cat]')].map((i) => ({ orig: i.dataset.orig, nuevo: i.value.trim().replace(/\s+/g, ' ') }));
    if (filas.some((x) => !x.nuevo)) return mErr('Hay una categoría sin nombre.');
    const nombres = filas.map((x) => x.nuevo);
    if (new Set(nombres.map(norm)).size !== nombres.length) return mErr('Hay dos categorías con el mismo nombre.');
    if (!nombres.length) return mErr('Deja al menos una categoría.');
    const antes = cats(), ren = new Map(filas.filter((x) => x.orig && x.orig !== x.nuevo).map((x) => [x.orig, x.nuevo]));
    const borradas = antes.filter((c) => !filas.some((x) => x.orig === c));
    busy(true);
    try {
      db.ajustes.categorias = nombres; await put('ajustes', db.ajustes);
      for (const pr of db.productos) { if (ren.has(pr.categoria)) { pr.categoria = ren.get(pr.categoria); await put('productos', pr); } }
      log('Categorías actualizadas', [ren.size ? `${ren.size} renombrada(s)` : '', borradas.length ? `eliminadas: ${borradas.join(', ')}` : ''].filter(Boolean).join('; ') || nombres.join(', '));
      ui.pfiltro = 'Todo'; closeModal(); toast('Categorías guardadas'); render();
    } catch (er) { busy(false); mErr(er.message); }
    return;
  }
  if (f.id === 'fAnular') {
    const m = f.m.value.trim(); if (!m) return mErr('Escribe el motivo.');
    const x = db[f.dataset.t].find((y) => y.id === f.dataset.id);
    busy(true);
    try { x.anulado = { fecha: new Date().toISOString(), motivo: m }; await put(f.dataset.t, x); } catch (er) { x.anulado = null; busy(false); return mErr(er.message); }
    if (MODE !== 'server') log(`${{ ventas: 'Venta', pagos: 'Abono', gastos: 'Gasto' }[f.dataset.t]} anulado`, `${x.numero || x.ref || x.concepto}: ${m}`);
    closeModal(); render(); return;
  }
  if (f.id === 'fPedido') {
    if (f.web.value) return; // trampa para robots
    const n = f.n.value.trim(), tel = f.t.value.replace(/\D/g, '');
    if (!n) return mErr('Escribe tu nombre.'); if (tel.length < 7) return mErr('Escribe un celular válido.'); if (!f.ok.checked) return mErr('Debes autorizar el tratamiento de datos para enviar el pedido.');
    let numero, items, waNum;
    busy(true);
    if (MODE === 'server') {
      try { const r = await api('pedido.php', { nombre: n, telefono: tel, ciudad: f.c.value.trim(), acepta: true, web: f.web.value, items: cart.map((c) => ({ pid: c.id, talla: c.talla })) }); numero = r.numero; items = r.items; waNum = r.whatsapp ? '57' + r.whatsapp : ''; }
      catch (er) { busy(false); return mErr(er.message); }
    } else {
      const last = +store.get('asc_lastOrder') || 0; if (Date.now() - last < 60000) { busy(false); return mErr('Espera un minuto antes de enviar otro pedido.'); }
      items = cart.map((c) => { const p = db.productos.find((x) => x.id === c.id); return p && disponible(p) ? { pid: p.id, tipo: p.tipo, ref: p.ref, talla: c.talla, precio: p.precio } : null; }).filter(Boolean);
      if (!items.length) { busy(false); return mErr('Tu pedido está vacío o los productos se agotaron.'); }
      const ped = { id: uid(), numero: nextCode(db.pedidos, 'numero', 'P-'), fecha: new Date().toISOString(), nombre: n, telefono: tel, ciudad: f.c.value.trim(), items, estado: 'Pendiente' };
      db.pedidos.push(ped); save(); store.set('asc_lastOrder', String(Date.now()));
      numero = ped.numero; waNum = db.ajustes.whatsapp ? '57' + db.ajustes.whatsapp : '';
    }
    cart = []; store.set('asc_cart', '[]');
    const msg = `Hola, soy ${n}. Quiero confirmar mi pedido *${numero}* en ${db.ajustes.nombre}:\n${items.map((i) => `• ${i.tipo} ${i.ref}${i.talla ? ` talla ${i.talla}` : ''}: ${money(i.precio)}`).join('\n')}\nTotal: ${money(items.reduce((s, i) => s + i.precio, 0))}`;
    modal('Pedido registrado', `<p style="margin-top:0">Tu pedido <b>${esc(numero)}</b> quedó registrado. Toca el botón para enviarlo por WhatsApp y coordinar el pago y la entrega.</p><a class="btn solid" style="width:100%" target="_blank" rel="noopener" href="https://wa.me/${waNum}?text=${encodeURIComponent(msg)}">Abrir WhatsApp</a>${waNum ? '' : '<p class="note warn">Falta configurar el WhatsApp del negocio en Ajustes.</p>'}`);
    render();
  }
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
document.addEventListener('compositionend', (e) => { if (e.target.inputMode === 'numeric') e.target.dispatchEvent(new Event('input', { bubbles: true })); });
/* Latido: mientras la app está abierta avisa al servidor; al cerrarla deja de avisar y la sesión se termina. */
async function latido() {
  if (MODE !== 'server' || !SESION) return;
  try { const r = await fetch('api/auth.php?accion=latido', { credentials: 'same-origin' }); const j = await r.json(); if (!j.logueado && SESION) { SESION = false; db = vacio(); toast('Por seguridad vuelve a escribir tu contraseña.'); render(); } } catch {}
}
setInterval(latido, 60000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') latido(); });
try { cart = JSON.parse(store.get('asc_cart')) || []; } catch { cart = []; }
(async () => {
  try {
    const ctl = new AbortController(); setTimeout(() => ctl.abort(), 5000);
    const res = await fetch('api/auth.php?accion=estado', { credentials: 'same-origin', signal: ctl.signal });
    const ct = res.headers.get('content-type') || '';
    if (ct.includes('application/json')) {
      const j = await res.json();
      if (j.error) { $('#root').innerHTML = `<div class="wrap sec legal"><h1 class="x">No se pudo iniciar</h1><p class="err">${esc(j.error)}</p><p>Revisa el archivo api/config.php y que la base de datos esté importada.</p></div>`; return; }
      if (j.modo === 'servidor') {
        MODE = 'server'; CSRF = j.csrf; SESION = !!j.logueado; db = vacio();
        if (!j.instalado) { $('#root').innerHTML = `<div class="wrap sec legal"><h1 class="x">Falta crear el administrador</h1><p>Abre <a href="api/instalar.php">api/instalar.php</a> para crear el usuario del panel.</p></div>`; return; }
        /* Si la app se cerró y se volvió a abrir (pestaña o ventana nueva), se pide la contraseña otra vez. */
        if (SESION && !sget('asc_vivo')) { try { await api('auth.php?accion=logout', {}); } catch {} SESION = false; }
        if (SESION) await cargarDatos();
      }
    }
  } catch { /* sin servidor */ }
  /* La versión de prueba (datos en el navegador) solo existe en GitHub Pages, en tu PC o abriendo el archivo.
     En el dominio real, si el servidor no responde, no se entra a nada. */
  const PRUEBA = location.protocol === 'file:' || /(^|\.)github\.io$|^localhost$|^127\.|claudeusercontent\.com$|claude\.ai$/.test(location.hostname);
  if (MODE !== 'server' && !PRUEBA) { db = vacio(); $('#root').innerHTML = '<div class="wrap sec legal"><h1 class="x">Estamos en mantenimiento</h1><p>No pudimos conectar con el servidor. Intenta de nuevo en unos minutos.</p></div>'; return; }
  render(logged() && !PUBLIC.includes(route()));
})();
}
