"""Servidor HTTP de la demo. Usa las variables PG* de PostgreSQL o DATABASE_URL."""

import argparse
import json
import os
import sys
import unicodedata
from contextlib import closing
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, unquote, urlsplit

import psycopg2
from psycopg2.extras import RealDictCursor


RAIZ = Path(__file__).resolve().parent
SQL_BUSQUEDA = (RAIZ / "db/buscar.sql").read_text(encoding="utf-8")
ESTATICOS = {
    "/", "/index.html", "/styles.css", "/experiencia.css", "/umbral.css", "/prefab-lamina.css", "/app.js", "/propiedades.js", "/catalogo.js",
    "/prefabricadas.js", "/portada.js", "/utils.js", "/datos/propiedades-demo.json",
}


def conectar():
    dsn = os.environ.get("DATABASE_URL")
    opciones = {} if dsn else {"dbname": os.environ.get("PGDATABASE", "corretaje_demo")}
    return psycopg2.connect(dsn or "", connect_timeout=4, **opciones)


def normalizar(texto):
    return "".join(c for c in unicodedata.normalize("NFD", texto.lower()) if not unicodedata.combining(c))


def inicializar():
    catalogo = json.loads((RAIZ / "datos/propiedades-demo.json").read_text(encoding="utf-8"))
    with closing(conectar()) as conexion, conexion, conexion.cursor() as cursor:
        cursor.execute((RAIZ / "db/esquema.sql").read_text(encoding="utf-8"))
        for propiedad in catalogo:
            latitud, longitud = propiedad.get("coords") or (None, None)
            datos = {**propiedad, "latitud": latitud, "longitud": longitud,
                     "destacada": propiedad.get("destacada", False)}
            cursor.execute("""
                INSERT INTO propiedades (
                    codigo, titulo, comuna, operacion, tipo, precio, superficie_util, terraza,
                    dormitorios, banos, estacionamientos, bodegas, descripcion, detalles, destacada, latitud, longitud
                ) VALUES (
                    %(id)s, %(titulo)s, %(comuna)s, %(operacion)s, %(tipo)s, %(precio)s,
                    %(superficieUtil)s, %(terraza)s, %(dormitorios)s, %(banos)s, %(estacionamientos)s,
                    %(bodegas)s, %(descripcion)s, %(detalles)s, %(destacada)s, %(latitud)s, %(longitud)s
                ) ON CONFLICT (codigo) DO NOTHING RETURNING codigo
                """, datos)
            if cursor.fetchone():
                cursor.executemany("INSERT INTO fotos_propiedad (codigo, posicion, ruta) VALUES (%s, %s, %s)",
                                   [(propiedad["id"], i, ruta) for i, ruta in enumerate(propiedad["imagenes"], 1)])
    print(f"Base preparada con {len(catalogo)} propiedades de ejemplo. Los registros existentes se conservaron.")


class ServidorCorretaje(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(RAIZ), **kwargs)

    def responder_json(self, codigo, cuerpo, *, enviar_cuerpo=True):
        contenido = json.dumps(cuerpo, ensure_ascii=False).encode("utf-8")
        self.send_response(codigo)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(contenido)))
        self.end_headers()
        if enviar_cuerpo:
            self.wfile.write(contenido)

    def atender(self, enviar_cuerpo):
        url = urlsplit(self.path)
        ruta = unquote(url.path)
        if ruta == "/api/propiedades":
            if not enviar_cuerpo:
                self.responder_json(HTTPStatus.OK, {}, enviar_cuerpo=False)
                return
            consulta = parse_qs(url.query)
            filtros = {campo: consulta.get(campo, [""])[0].strip() for campo in ("q", "operacion", "tipo", "codigo")}
            if (len(filtros["q"]) > 120 or len(filtros["codigo"]) > 40 or "\x00" in filtros["q"] + filtros["codigo"]
                    or filtros["operacion"] not in ("", "Venta", "Arriendo")
                    or filtros["tipo"] not in ("", "Departamento", "Casa", "Oficina", "Terreno")):
                self.responder_json(HTTPStatus.BAD_REQUEST, {"error": "Revisa los filtros de búsqueda."})
                return
            filtros["q"] = normalizar(filtros["q"])
            filtros["codigo"] = filtros["codigo"].upper()
            try:
                with closing(conectar()) as conexion, conexion.cursor(cursor_factory=RealDictCursor) as cursor:
                    cursor.execute(SQL_BUSQUEDA, filtros)
                    propiedades = cursor.fetchall()
            except psycopg2.Error:
                self.log_error("No fue posible consultar PostgreSQL. Revisa la conexión y ejecuta la inicialización.")
                self.responder_json(HTTPStatus.SERVICE_UNAVAILABLE, {"error": "El catálogo de PostgreSQL no está disponible."})
                return
            self.responder_json(HTTPStatus.OK, {"origen": "postgresql", "propiedades": propiedades})
            return

        if ruta in ESTATICOS or (ruta.startswith("/imagenes/") and ruta.count("/") == 2
                                and Path(ruta).suffix.lower() in {".jpg", ".jpeg", ".png", ".webp"}):
            if enviar_cuerpo:
                super().do_GET()
            else:
                super().do_HEAD()
            return
        self.send_error(HTTPStatus.NOT_FOUND)

    def do_GET(self):
        self.atender(enviar_cuerpo=True)

    def do_HEAD(self):
        self.atender(enviar_cuerpo=False)


def main():
    parser = argparse.ArgumentParser(description="Demo local de Umbral Propiedades")
    parser.add_argument("--inicializar", action="store_true", help="Crea las tablas y carga el catálogo de ejemplo")
    parser.add_argument("--puerto", type=int, default=8000)
    args = parser.parse_args()
    if args.inicializar:
        try:
            inicializar()
        except psycopg2.Error:
            sys.exit("No se pudo preparar PostgreSQL. Comprueba que exista la base configurada y que las variables PG* sean correctas.")
        return
    with ThreadingHTTPServer(("127.0.0.1", args.puerto), ServidorCorretaje) as servidor:
        print(f"Demo disponible en http://127.0.0.1:{args.puerto}/", flush=True)
        try:
            servidor.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
