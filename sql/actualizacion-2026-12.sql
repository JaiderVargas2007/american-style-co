-- Solo si ya habías importado esquema.sql antes de diciembre de 2026.
-- En phpMyAdmin: entra a la base, pestaña SQL, pega esto y ejecuta. Se corre una sola vez.
ALTER TABLE clientes ADD COLUMN direccion VARCHAR(150) NOT NULL DEFAULT '' AFTER unidad;
ALTER TABLE clientes ADD INDEX (cedula);
ALTER TABLE venta_items ADD COLUMN codigo VARCHAR(60) NOT NULL DEFAULT '' AFTER ref;
ALTER TABLE ventas ALTER entrega SET DEFAULT 'En camino';
UPDATE ventas SET entrega = 'En camino' WHERE entrega = 'Pedido';
ALTER TABLE productos ADD COLUMN fotos TEXT NULL AFTER foto, ADD COLUMN catalogo VARCHAR(10) NOT NULL DEFAULT 'stock' AFTER fotos, ADD COLUMN descripcion TEXT NULL AFTER catalogo, ADD INDEX (catalogo);
ALTER TABLE productos ADD COLUMN detalle TEXT NULL AFTER descripcion;
ALTER TABLE clientes ADD COLUMN cobrado DATETIME NULL AFTER direccion;
ALTER TABLE venta_items ADD COLUMN transportadora VARCHAR(60) NOT NULL DEFAULT '' AFTER guia;
ALTER TABLE productos ADD COLUMN en_general TINYINT(1) NOT NULL DEFAULT 0 AFTER detalle;
CREATE TABLE IF NOT EXISTS notas (id VARCHAR(20) PRIMARY KEY, texto VARCHAR(200) NOT NULL, creado DATETIME NOT NULL) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
ALTER TABLE venta_items ADD COLUMN iva INT NOT NULL DEFAULT 0 AFTER impuesto;
