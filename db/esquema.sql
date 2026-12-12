CREATE TABLE IF NOT EXISTS propiedades (
    codigo TEXT PRIMARY KEY,
    titulo TEXT NOT NULL,
    comuna TEXT NOT NULL,
    operacion TEXT NOT NULL CHECK (operacion IN ('Venta', 'Arriendo')),
    tipo TEXT NOT NULL CHECK (tipo IN ('Departamento', 'Casa', 'Oficina', 'Terreno')),
    precio BIGINT NOT NULL CHECK (precio > 0),
    superficie_util INTEGER NOT NULL CHECK (superficie_util > 0),
    terraza INTEGER NOT NULL DEFAULT 0 CHECK (terraza >= 0),
    dormitorios INTEGER NOT NULL DEFAULT 0 CHECK (dormitorios >= 0),
    banos INTEGER NOT NULL DEFAULT 0 CHECK (banos >= 0),
    estacionamientos INTEGER NOT NULL DEFAULT 0 CHECK (estacionamientos >= 0),
    bodegas INTEGER NOT NULL DEFAULT 0 CHECK (bodegas >= 0),
    descripcion TEXT NOT NULL,
    detalles TEXT[] NOT NULL DEFAULT '{}',
    destacada BOOLEAN NOT NULL DEFAULT FALSE,
    latitud DOUBLE PRECISION CHECK (latitud BETWEEN -90 AND 90),
    longitud DOUBLE PRECISION CHECK (longitud BETWEEN -180 AND 180),
    CHECK ((latitud IS NULL) = (longitud IS NULL))
);

CREATE TABLE IF NOT EXISTS fotos_propiedad (
    codigo TEXT NOT NULL REFERENCES propiedades(codigo) ON DELETE CASCADE,
    posicion INTEGER NOT NULL CHECK (posicion >= 1),
    ruta TEXT NOT NULL,
    PRIMARY KEY (codigo, posicion)
);
