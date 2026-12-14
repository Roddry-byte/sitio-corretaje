# Umbral Propiedades

Demo de corretaje inmobiliario. Puedes buscar propiedades, abrir sus fichas y comparar modelos de casas prefabricadas con sus plantas y especificaciones. El catálogo, los precios y las consultas son ficticios.

## Navegar el catálogo

- Busca desde el inicio o filtra por tipo y operación en **Propiedades**.
- Ordena por superficie o por precio dentro de cada operación. La venta muestra el precio total y el arriendo, el mensual.
- Guarda propiedades con el corazón y vuelve a ellas con **Favoritos**. Se guardan en el navegador, sin iniciar sesión.
- Selecciona hasta tres fichas para abrir el comparador. Puedes cambiar de filtro sin perder la selección.
- Alterna entre cuadrícula y lista. En cada ficha puedes consultar el precio y simular un pie sin ingresar datos personales.
- Las referencias de crédito, subsidios y construcción enlazan a CMF, MINVU y Ley Chile. El precio base de la demo sigue en CLP y la interfaz lo convierte con la UF del 12/12/2026 para mantener los resultados reproducibles.

- La portada permite buscar por comuna o código y filtrar por operación y tipo. El carrusel destaca hasta seis fichas: prioriza variedad, favoritos y días de visita de los últimos 30 días en el navegador; cuando no hay actividad, usa la selección editorial. No recoge métricas globales.
- El botón de ayuda abre el formulario de demostración. Para activar WhatsApp, coloca el número oficial en el atributo `data-whatsapp` de `#ayuda-flotante`, en formato internacional (solo dígitos). Abrirá un borrador en WhatsApp, sin enviar nada automáticamente.

## Probar con PostgreSQL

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

## Demo estática

En un alojamiento estático como GitHub Pages, el sitio usa el catálogo JSON y aplica los mismos filtros en el navegador. Abre la página desde un servidor web para que se carguen los módulos y el JSON. Las consultas de contacto se validan de forma local y no se envían a nadie.
