# Umbral Propiedades

Sitio de corretaje inmobiliario para explorar propiedades en venta o arriendo y comparar modelos de casas prefabricadas. El catálogo, los precios y las ubicaciones son de ejemplo.

**[Probar la demo](https://roddry-byte.github.io/sitio-corretaje/)**

Entra a **Propiedades** para probar los filtros o a **Prefabricadas** para recorrer el catálogo de modelos y ver sus plantas. La demo de GitHub Pages usa un catálogo JSON. El formulario de contacto se valida en el navegador y funciona como demostración.

## Qué puedes hacer

- Buscar propiedades por comuna o código, filtrar por operación y tipo y abrir cada ficha.
- Guardar favoritos en el navegador y comparar hasta tres propiedades.
- Explorar casas prefabricadas con imágenes, plantas amobladas y especificaciones.
- Consultar precios en CLP o UF y simular el pie de una compra.

## Ejecutar con PostgreSQL

La interfaz está hecha con HTML, CSS y JavaScript. Python sirve la página y expone la API, y PostgreSQL aplica los filtros. Una propiedad puede tener varias fotos, guardadas en una tabla aparte y vinculadas por su código.

1. Desde la carpeta del proyecto, activa un entorno virtual e instala `python -m pip install -r requirements.txt`.
2. Crea una base vacía llamada `corretaje_demo` en pgAdmin. Si tienes `createdb` disponible, también puedes usar `createdb -h localhost -U postgres -W corretaje_demo`.
3. Configura la conexión desde PowerShell y ejecuta el servidor.

```powershell
$env:PGHOST = "localhost"
$env:PGPORT = "5432"
$env:PGUSER = "postgres"
$env:PGDATABASE = "corretaje_demo"
$env:PGPASSWORD = Read-Host "Contraseña de PostgreSQL" -MaskInput

python servidor.py --inicializar
python servidor.py
```

Abre [http://127.0.0.1:8000/](http://127.0.0.1:8000/). En **Propiedades**, junto al conteo de resultados verás **PostgreSQL**. Prueba con `Ñuñoa`, `Concepción` o el código `AB-0007`.

- [db/esquema.sql](db/esquema.sql) define las tablas y sus restricciones.
- [db/buscar.sql](db/buscar.sql) contiene el SELECT parametrizado. Filtra por texto, operación, tipo o código.
- [datos/propiedades-demo.json](datos/propiedades-demo.json) contiene los datos de ejemplo. Puedes volver a ejecutar la inicialización sin duplicar ni modificar filas ya cargadas.

## Detalles de la demo

El carrusel de portada combina una selección inicial con la actividad guardada en el navegador. La conversión de CLP a UF usa el valor del 12/12/2026 para que los resultados sean reproducibles. Las referencias sobre crédito, subsidios y construcción enlazan a CMF, MINVU y Ley Chile.

El botón de ayuda abre el formulario de demostración. Para configurar un contacto real en una instalación propia, agrega el número internacional, solo con dígitos, al atributo `data-whatsapp` de `#ayuda-flotante`. El sitio abrirá un borrador en WhatsApp.
