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
    const vista = bloque.querySelector('.featured-viewport');
    const pista = bloque.querySelector('#propiedades-destacadas');
    const anterior = bloque.querySelector('[data-destacadas="anterior"]');
    const siguiente = bloque.querySelector('[data-destacadas="siguiente"]');
    const movimiento = matchMedia('(prefers-reduced-motion: reduce)');
    const tarjetas = [...pista.querySelectorAll('.property')];
    if (!tarjetas.length) return;

    let columnas = 0;
    let paso = 0;
    let bucle = false;
    let preparada = false;
    let visible = false;
    let puntero;
    let evitarClic = false;

    let pausado = false;
    let fin;
    let esperaManual = 0;

    function posicionar(posicion) {
        pista.style.transform = 'translate3d(' + -posicion * paso + 'px,0,0)';
    }

    function actualizarAcceso() {
        const desde = bucle ? 1 : 0;
        [...pista.children].forEach((tarjeta, i) => {
            const oculta = i < desde || i >= desde + columnas;
            if (oculta && tarjeta.contains(document.activeElement)) pista.focus({ preventScroll: true });
            tarjeta.inert = oculta;
        });
    }

    function mover(direccion, manual = false) {
        if (!bucle || fin) return;
        if (manual) esperaManual = Date.now() + 11000;
        const terminar = () => {
            clearTimeout(fin);
            fin = undefined;
            pista.style.transition = 'none';
            if (direccion === 1) pista.append(pista.firstElementChild);
            else pista.prepend(pista.lastElementChild);
            posicionar(1);
            actualizarAcceso();
        };
        if (movimiento.matches || tarjetas.length === 2) {
            terminar();
            return;
        }
        // Los mismos nodos se reciclan fuera del área visible: no hay copias ni salto al empezar otra vuelta.
        pista.style.transition = 'transform 400ms cubic-bezier(.23,.65,.34,1)';
        posicionar(1 + direccion);
        fin = setTimeout(terminar, 430);
    }

    function ajustar() {
        if (!vista.clientWidth) return;
        const preferidas = Number(getComputedStyle(pista).getPropertyValue('--featured-columns')) || 1;
        const visibles = tarjetas.length > preferidas ? Math.min(preferidas, Math.max(1, tarjetas.length - 2)) : preferidas;
        pista.style.setProperty('--featured-shown', visibles);
        if (fin) { requestAnimationFrame(ajustar); return; }
        columnas = visibles;
        paso = tarjetas.length > 1 ? tarjetas[1].getBoundingClientRect().width + parseFloat(getComputedStyle(pista).columnGap) : 0;
        bucle = tarjetas.length > columnas;
        if (bucle && !preparada) {
            pista.prepend(pista.lastElementChild);
            preparada = true;
        } else if (!bucle && preparada) {
            pista.append(...tarjetas);
            preparada = false;
        }
        pista.style.transition = 'none';
        posicionar(bucle ? 1 : 0);
        anterior.hidden = siguiente.hidden = !bucle;
        actualizarAcceso();
    }

    anterior.addEventListener('click', () => mover(-1, true));
    siguiente.addEventListener('click', () => mover(1, true));
    pista.addEventListener('keydown', evento => {
        if (evento.target !== pista) return;
        if (evento.code === 'Space' && bucle) {
            evento.preventDefault();
            pausado = !pausado;
            return;
        }
        if (!['ArrowLeft', 'ArrowRight'].includes(evento.key)) return;
        evento.preventDefault();
        mover(evento.key === 'ArrowRight' ? 1 : -1, true);
    });
    vista.addEventListener('pointerdown', evento => {
        if (!evento.isPrimary || evento.button !== 0) return;
        puntero = { x: evento.clientX, y: evento.clientY, id: evento.pointerId };
        esperaManual = Date.now() + 11000;
        evitarClic = false;
    });
    vista.addEventListener('pointerup', evento => {
        if (puntero?.id !== evento.pointerId) return;
        const x = evento.clientX - puntero.x;
        const y = evento.clientY - puntero.y;
        if (bucle && Math.abs(x) > 32 && Math.abs(x) > Math.abs(y) * 1.2) {
            evitarClic = true;
            mover(x < 0 ? 1 : -1, true);
        }
        puntero = undefined;
    });
    vista.addEventListener('pointercancel', () => { puntero = undefined; });
    vista.addEventListener('dragstart', evento => evento.preventDefault());
    vista.addEventListener('click', evento => {
        if (evitarClic && evento.detail) {
            evento.preventDefault();
            evento.stopImmediatePropagation();
        }
        evitarClic = false;
    }, true);
    new IntersectionObserver(([entrada]) => { visible = entrada.isIntersecting; }, { threshold: .25 }).observe(vista);
    new ResizeObserver(ajustar).observe(vista);
    setInterval(() => {
        if (visible && !document.hidden && !movimiento.matches && !pausado && !bloque.matches(':hover, :focus-within')
            && Date.now() >= esperaManual) mover(1);
    }, 5500);
    ajustar();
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
