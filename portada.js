const DIAS_RECIENTES = 30;
const CLAVE_VISITAS = 'corretaje:visitas-destacadas';
const diaActual = () => Math.floor(Date.now() / 86400000);
let visitasSesion = {};

function leerVisitas() {
    try {
        const datos = JSON.parse(localStorage.getItem(CLAVE_VISITAS) || '{}');
        if (datos && typeof datos === 'object' && !Array.isArray(datos)) return datos;
    } catch { /* Puede que el navegador no permita guardar datos. */ }
    return visitasSesion;
}

function diasRecientes(registros, hoy) {
    if (!Array.isArray(registros)) return [];
    return [...new Set(registros.filter(dia => Number.isInteger(dia) && dia > hoy - DIAS_RECIENTES && dia <= hoy))];
}

export function registrarVisitaDestacada(codigo) {
    if (!/^[A-Z0-9-]{1,40}$/i.test(codigo)) return;
    const hoy = diaActual();
    const datos = Object.create(null);
    for (const [id, registros] of Object.entries(leerVisitas())) {
        const vigentes = diasRecientes(registros, hoy);
        if (vigentes.length) datos[id] = vigentes;
    }
    datos[codigo] = [...new Set([...(datos[codigo] || []), hoy])];
    visitasSesion = datos;
    try { localStorage.setItem(CLAVE_VISITAS, JSON.stringify(datos)); } catch { /* Mantén solo la sesión. */ }
}

export function elegirDestacadas(propiedades, esFavorito, maximo = 6) {
    const datos = leerVisitas();
    const hoy = diaActual();
    const puntaje = p => (esFavorito(p.id) ? 8 : 0) + 2 * diasRecientes(datos[p.id], hoy).length + (p.destacada ? 2 : 0);
    const orden = [...propiedades].sort((a, b) =>
        puntaje(b) - puntaje(a) || Number(!!b.destacada) - Number(!!a.destacada) || a.id.localeCompare(b.id));
    const seleccion = [];
    const grupos = new Set();
    // Prioriza variedad antes de repetir tipo y operación.
    for (const p of orden) {
        const grupo = p.operacion + ':' + p.tipo;
        if (!grupos.has(grupo)) {
            grupos.add(grupo);
            seleccion.push(p);
        }
        if (seleccion.length >= maximo) return seleccion;
    }
    for (const p of orden) {
        if (!seleccion.includes(p)) seleccion.push(p);
        if (seleccion.length >= maximo) break;
    }
    return seleccion;
}

export function iniciarCarruselDestacadas() {
    const bloque = document.querySelector('#carrusel-destacadas');
    const pista = bloque.querySelector('#propiedades-destacadas');
    const controles = bloque.querySelector('#destacadas-controles');
    const pausa = bloque.querySelector('[data-destacadas="pausa"]');
    const movimiento = matchMedia('(prefers-reduced-motion: reduce)');
    let pausado = movimiento.matches;
    let visible = false;
    let sobre = false;
    let foco = false;
    let tiempo;
    let esperaManual = 0;
    const hayRecorrido = () => pista.scrollWidth - pista.clientWidth > 4;

    function mover(direccion) {
        const tarjetas = [...pista.querySelectorAll('.property')];
        if (tarjetas.length < 2 || !hayRecorrido()) return;
        const maximo = pista.scrollWidth - pista.clientWidth;
        const distancia = tarjetas[1].offsetLeft - tarjetas[0].offsetLeft;
        const actual = pista.scrollLeft;
        let destino;
        if (direccion > 0 && actual >= maximo - 4) destino = 0;
        else if (direccion < 0 && actual <= 4) destino = maximo;
        else destino = Math.min(maximo, Math.max(0, Math.round(actual / distancia + direccion) * distancia));
        pista.scrollTo({ left: destino, behavior: movimiento.matches ? 'instant' : 'smooth' });
    }

    function refrescar() {
        controles.hidden = !hayRecorrido();
        pausa.setAttribute('aria-pressed', String(pausado));
        pausa.textContent = pausado ? 'Reanudar rotación' : 'Pausar rotación';
        clearInterval(tiempo);
        if (!controles.hidden && !pausado && visible && !sobre && !foco && !document.hidden) {
            tiempo = setInterval(() => {
                if (Date.now() >= esperaManual) mover(1);
            }, 5500);
        }
    }

    bloque.querySelector('[data-destacadas="anterior"]').addEventListener('click', () => mover(-1));
    bloque.querySelector('[data-destacadas="siguiente"]').addEventListener('click', () => mover(1));
    pausa.addEventListener('click', () => { pausado = !pausado; refrescar(); });
    bloque.addEventListener('mouseenter', () => { sobre = true; refrescar(); });
    bloque.addEventListener('mouseleave', () => { sobre = false; refrescar(); });
    bloque.addEventListener('focusin', () => { foco = true; refrescar(); });
    bloque.addEventListener('focusout', evento => {
        foco = !!evento.relatedTarget && bloque.contains(evento.relatedTarget);
        refrescar();
    });
    pista.addEventListener('pointerdown', () => { esperaManual = Date.now() + 11000; });
    pista.addEventListener('keydown', evento => {
        if (evento.target !== pista || !['ArrowLeft', 'ArrowRight'].includes(evento.key)) return;
        evento.preventDefault();
        mover(evento.key === 'ArrowRight' ? 1 : -1);
    });
    movimiento.addEventListener('change', evento => { pausado = evento.matches; refrescar(); });
    document.addEventListener('visibilitychange', refrescar);
    new IntersectionObserver(([entrada]) => { visible = entrada.isIntersecting; refrescar(); }, { threshold: .25 }).observe(pista);
    new ResizeObserver(refrescar).observe(pista);
    refrescar();
}

export function iniciarAyudaFlotante() {
    const widget = document.querySelector('#ayuda-flotante');
    const panel = widget.querySelector('#panel-ayuda');
    const boton = widget.querySelector('#ayuda-abrir');
    const enlace = widget.querySelector('#contacto-flotante');
    // Sin un número oficial no se enlaza a ningún tercero.
    const numero = widget.dataset.whatsapp.trim();
    const activo = /^[1-9]\d{7,14}$/.test(numero);

    function cambiar(abierto, enfocar = false) {
        panel.hidden = !abierto;
        boton.setAttribute('aria-expanded', String(abierto));
        if (abierto && activo) {
            const id = enlace.dataset.propiedad;
            const saludo = id ? 'Hola, quisiera consultar por la propiedad ' + id + '.' : 'Hola, quisiera hacer una consulta sobre Umbral Propiedades.';
            enlace.href = 'https://wa.me/' + numero + '?text=' + encodeURIComponent(saludo);
            enlace.target = '_blank';
            enlace.rel = 'noopener noreferrer';
            enlace.textContent = 'Abrir WhatsApp';
            widget.querySelector('#ayuda-descripcion').textContent = 'Puedes revisar el mensaje en WhatsApp antes de enviarlo.';
        }
        if (enfocar) boton.focus();
    }

    boton.addEventListener('click', () => cambiar(panel.hidden));
    document.addEventListener('click', evento => {
        if (!panel.hidden && !widget.contains(evento.target)) cambiar(false);
    });
    document.addEventListener('keydown', evento => {
        if (evento.key === 'Escape' && !panel.hidden && widget.contains(document.activeElement)) {
            cambiar(false, true);
        }
    });
    return () => cambiar(false);
}
