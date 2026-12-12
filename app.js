import { $, validateEmail } from './utils.js';
import { cardTemplate, detalleTemplate, renderPropiedadesDestacadas } from './propiedades.js';
import { buscarPropiedades } from './catalogo.js';
import { renderPrefabricadas } from './prefabricadas.js';

const LEAFLET_CSS_URL = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
const LEAFLET_SCRIPT_URL = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet-src.esm.js';

let leafletModulePromise = null;
let leafletCssLoaded = false;

const loadLeafletCSS = () => {
    if (leafletCssLoaded || typeof document === 'undefined') return Promise.resolve();

    const existing = document.querySelector('link[data-leaflet-css]');
    if (existing) {
        leafletCssLoaded = true;
        return Promise.resolve();
    }

    return new Promise((resolve) => {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = LEAFLET_CSS_URL;
        link.dataset.leafletCss = 'true';
        link.setAttribute('data-leaflet-css', 'true');

        link.addEventListener('load', () => {
            leafletCssLoaded = true;
            resolve();
        });

        link.addEventListener('error', () => {
            console.error('No se pudo cargar la hoja de estilos de Leaflet.');
            resolve();
        });

        document.head.appendChild(link);
    });
};

async function loadLeafletModule() {
    if (leafletModulePromise || typeof window === 'undefined') {
        return leafletModulePromise;
    }

    leafletModulePromise = (async () => {
        await loadLeafletCSS();
        const module = await import(LEAFLET_SCRIPT_URL);
        return module?.default ?? module;
    })().catch((error) => {
        leafletModulePromise = null;
        console.error('No se pudo cargar Leaflet:', error);
        throw error;
    });

    return leafletModulePromise;
}

const isElementVisible = (el) => {
    if (!el) return false;
    const rects = el.getClientRects?.();
    return !!(rects && rects.length && (el.offsetWidth || el.offsetHeight));
};

const waitForVisibility = (el, attempts = 10) => new Promise((resolve) => {
    const check = (remaining) => {
        if (!el) {
            resolve(false);
            return;
        }

        if (isElementVisible(el)) {
            resolve(true);
            return;
        }

        if (remaining <= 0) {
            resolve(false);
            return;
        }

        setTimeout(() => check(remaining - 1), 100);
    };

    check(attempts);
});

const initializeDetailMap = (propiedad, scope) => {
    if (!propiedad?.coords) return;

    const container = scope?.querySelector?.('.property-map')
        || document.querySelector('.property-map')
        || scope?.querySelector?.('#detalle-mapa')
        || document.getElementById('detalle-mapa');

    if (!container || container._leaflet_id) return;

    waitForVisibility(container).then((visible) => {
        if (!visible || container._leaflet_id) return;

        loadLeafletModule()
            ?.then((Leaflet) => {
                if (!container.isConnected || container._leaflet_id) return;
                if (!Leaflet) { container.textContent = "Mapa no disponible. Consulta la comuna indicada en la ficha."; return; }

                const map = Leaflet.map(container, {
                    scrollWheelZoom: false,
                    doubleClickZoom: false,
                    boxZoom: false,
                    keyboard: false
                }).setView(propiedad.coords, 16);

                Leaflet.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap contributors' }).addTo(map);
                Leaflet.marker(propiedad.coords).addTo(map);
            })
            .catch((error) => {
                console.error('Error al inicializar el mapa de la propiedad:', error);
            });
    });
};
// ============================
// UTILIDADES
// ============================


const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
};

const showSection = (sectionId) => {
    const target = document.getElementById(sectionId);
    if (!target) return null;

    document.querySelectorAll('main > section').forEach(sec => sec.classList.remove('active'));
    target.classList.add('active');
    document.querySelectorAll('.nav__menu a').forEach(link => {
        if (link.hash === '#' + sectionId) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
    });
    return target;
};

const ensureRelatedCarouselInit = () => {
    if (typeof initRelatedCarousel === 'function') {
        initRelatedCarousel();
    }
};

// ============================
// DETALLES DE PROPIEDADES + MAPA
// ============================
// ============================
// MANEJO DE PROPIEDADES RELACIONADAS Y NAVEGACIÓN A DETALLES
// ============================

// Función para mostrar el detalle de una propiedad
function mostrarDetalle(propiedad, catalogo) {
    const detalle = document.getElementById("detalle-contenido");
    if (!detalle || typeof detalleTemplate === 'undefined') return;

    detalle.innerHTML = detalleTemplate(propiedad, catalogo);

    const detalleSection = showSection("detalle-propiedad");

    const galeria = detalle.querySelector('[data-galeria]');
    const slider = galeria?.querySelector('.slider');
    if (slider) initSlider(slider, galeria);
    initLightbox(detalle);

    setTimeout(ensureRelatedCarouselInit, 100);

    if (detalleSection) {
        initializeDetailMap(propiedad, detalleSection);
    }

    scrollToTop();
}

// ============================
// CARRUSELES
// ============================

/**
 * Carrusel principal de la página de inicio
 */
document.addEventListener("DOMContentLoaded", () => {
    const carousel = document.querySelector(".carousel");
    const track = document.querySelector(".carousel__track");
    const slides = document.querySelectorAll(".carousel__slide");
    const indicators = document.querySelectorAll(".carousel__indicators button");
    const prevBtn = document.querySelector(".carousel__btn.prev");
    const nextBtn = document.querySelector(".carousel__btn.next");

    if (!track || slides.length === 0) return;

    let currentIndex = 0;
    const slideCount = slides.length;
    let autoSlideInterval = null;

    const showSlide = (index) => {
        track.style.transform = `translateX(-${index * 100}%)`;
        indicators.forEach((dot, i) =>
            dot.classList.toggle("active", i === index)
        );
    };

    const nextSlide = () => {
        currentIndex = (currentIndex + 1) % slideCount;
        showSlide(currentIndex);
    };

    const prevSlide = () => {
        currentIndex = (currentIndex - 1 + slideCount) % slideCount;
        showSlide(currentIndex);
    };

    // Eventos de botones
    if (nextBtn) nextBtn.addEventListener("click", nextSlide);
    if (prevBtn) prevBtn.addEventListener("click", prevSlide);

    // Indicadores clickeables
    indicators.forEach((dot, i) => {
        dot.addEventListener("click", () => {
            currentIndex = i;
            showSlide(currentIndex);
        });
    });

        const stopAutoSlide = () => {
        if (autoSlideInterval !== null) {
            clearInterval(autoSlideInterval);
            autoSlideInterval = null;
        }
    };

    const startAutoSlide = () => {
        if (autoSlideInterval === null) {
            autoSlideInterval = setInterval(nextSlide, 4000);
        }
    };

    const isCarouselVisible = () => {
        if (!carousel) return false;
        const rect = carousel.getBoundingClientRect();
        const { innerHeight, innerWidth } = window;
        return (
            rect.width > 0 &&
            rect.height > 0 &&
            rect.bottom > 0 &&
            rect.right > 0 &&
            rect.top < innerHeight &&
            rect.left < innerWidth
        );
    };

    if (carousel && "IntersectionObserver" in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    startAutoSlide();
                } else {
                    stopAutoSlide();
                }
            });
        }, { threshold: 0.1 });

        observer.observe(carousel);

        if (isCarouselVisible()) {
            startAutoSlide();
        }
    } else {
        startAutoSlide();
    }

    showSlide(0);
});

/**
 * Carruseles individuales de propiedades
 */
export function initSlider(slider, galeria = null) {
    const slides = slider.querySelector(".slides");
    const imgs = slides ? slides.querySelectorAll("img") : [];
    const prev = slider.querySelector(".prev");
    const next = slider.querySelector(".next");
    const miniaturas = galeria?.querySelectorAll('.thumbnail') ?? [];
    const contador = galeria?.querySelector('.gallery-counter .current');
    let idx = 0;
    let autoSlideTimer = null;

    if (imgs.length === 0) return;

    const show = (i) => {
        idx = (i + imgs.length) % imgs.length;
        slides.style.transform = `translateX(-${idx * 100}%)`;
        slider.dataset.fotoActual = String(idx);
        if (contador) contador.textContent = String(idx + 1);
        miniaturas.forEach((boton, indice) => boton.setAttribute('aria-pressed', String(indice === idx)));
    };

    const stopAutoSlide = () => {
        if (autoSlideTimer !== null) {
            clearInterval(autoSlideTimer);
            autoSlideTimer = null;
        }
    };

    const startAutoSlide = () => {
        if (galeria || imgs.length <= 1 || autoSlideTimer !== null) return;
        autoSlideTimer = setInterval(() => {
            show(idx + 1);
        }, 4000);
    };

    const restartAutoSlide = () => {
        stopAutoSlide();
        startAutoSlide();
    };

    prev?.addEventListener("click", (e) => {
        e.stopPropagation();
        show(idx - 1);
        restartAutoSlide();
    });
    next?.addEventListener("click", (e) => {
        e.stopPropagation();
        show(idx + 1);
        restartAutoSlide();
    });
    miniaturas.forEach((boton, indice) => boton.addEventListener('click', () => show(indice)));
    galeria?.addEventListener('keydown', evento => {
        if (evento.key !== 'ArrowLeft' && evento.key !== 'ArrowRight') return;
        evento.preventDefault();
        show(idx + (evento.key === 'ArrowRight' ? 1 : -1));
    });

    // Configurar el contenedor de slides sin modificar el width
    if (slides) {
        slides.style.display = 'flex';
        slides.style.transition = 'transform 0.3s ease';
        imgs.forEach(img => {
            img.style.width = '100%';
            img.style.height = '100%';
            img.style.objectFit = 'cover';
            img.style.flexShrink = '0';
        });
    }

    show(0);
    if (galeria || imgs.length < 2) return;

    const handleVisibility = (isVisible) => {
        if (isVisible) {
            startAutoSlide();
        } else {
            stopAutoSlide();
        }
    };

    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => handleVisibility(entry.isIntersecting));
        }, { threshold: 0.25 });

        observer.observe(slider);
    } else {
        startAutoSlide();
    }

    slider.addEventListener('mouseenter', stopAutoSlide);
    slider.addEventListener('mouseleave', startAutoSlide);
}

/**
 * Carrusel de propiedades relacionadas
 */
export function initRelatedCarousel() {
    const track = document.querySelector(".related-track");
    const cards = document.querySelectorAll(".related-card");
    const prevBtn = document.querySelector(".related-prev");
    const nextBtn = document.querySelector(".related-next");

    if (!track || cards.length === 0) return;

    let currentIndex = 0;
    const cardWidth = 280;
    const visibleCards = Math.floor(track.parentElement.offsetWidth / cardWidth);
    const maxIndex = Math.max(0, cards.length - visibleCards);

    const updateCarousel = () => {
        track.style.transform = `translateX(-${currentIndex * cardWidth}px)`;
        prevBtn.style.opacity = currentIndex === 0 ? '0.5' : '1';
        nextBtn.style.opacity = currentIndex >= maxIndex ? '0.5' : '1';
    };

    prevBtn?.addEventListener("click", () => {
        if (currentIndex > 0) {
            currentIndex--;
            updateCarousel();
        }
    });

    nextBtn?.addEventListener("click", () => {
        if (currentIndex < maxIndex) {
            currentIndex++;
            updateCarousel();
        }
    });

    updateCarousel();
}

// ============================
// LIGHTBOX PARA IMÁGENES
// ============================

let lightboxEl;
let lightboxImg;
let lightboxPrev;
let lightboxNext;
let lightboxCounter;
let lightboxImages = [];
let lightboxIndex = 0;

const updateLightboxImage = () => {
    if (!lightboxImages.length || !lightboxImg) return;
    const current = lightboxImages[lightboxIndex];
    lightboxImg.src = current?.src || "";
    lightboxImg.alt = current?.alt || "";
    lightboxCounter.textContent = `${lightboxIndex + 1} de ${lightboxImages.length}`;
};

const ensureLightbox = () => {
    if (lightboxEl) return;

    lightboxEl = document.createElement('dialog');
    lightboxEl.classList.add('lightbox');
    lightboxEl.setAttribute('aria-label', 'Fotos ampliadas de la propiedad');
    lightboxEl.innerHTML = `
        <div class="lb-content">
            <div class="lb-header">
                <span class="lb-counter" role="status" aria-atomic="true"></span>
                <button class="lb-btn lb-close" type="button" autofocus>Cerrar</button>
            </div>
            <div class="lb-stage">
                <button class="lb-btn lb-prev" type="button" aria-label="Foto anterior">‹</button>
                <img alt="">
                <button class="lb-btn lb-next" type="button" aria-label="Foto siguiente">›</button>
            </div>
        </div>`;
    lightboxImg = lightboxEl.querySelector('img');
    lightboxPrev = lightboxEl.querySelector('.lb-prev');
    lightboxNext = lightboxEl.querySelector('.lb-next');
    lightboxCounter = lightboxEl.querySelector('.lb-counter');
    document.body.appendChild(lightboxEl);

    const cycle = (step) => {
        if (!lightboxImages.length) return;
        lightboxIndex = (lightboxIndex + step + lightboxImages.length) % lightboxImages.length;
        updateLightboxImage();
    };

    lightboxPrev.addEventListener('click', () => cycle(-1));
    lightboxNext.addEventListener('click', () => cycle(1));
    lightboxEl.querySelector('.lb-close').addEventListener('click', () => lightboxEl.close());
    lightboxEl.addEventListener('click', evento => {
        if (evento.target === lightboxEl) lightboxEl.close();
    });
    lightboxEl.addEventListener('keydown', evento => {
        if (evento.key !== 'ArrowLeft' && evento.key !== 'ArrowRight') return;
        evento.preventDefault();
        cycle(evento.key === 'ArrowRight' ? 1 : -1);
    });
    lightboxEl.addEventListener('close', () => {
        lightboxImages = [];
        lightboxImg.removeAttribute('src');
    });
};

function mostrarFotoAmpliada(fotos, indice) {
    if (!fotos.length) return;
    ensureLightbox();
    lightboxImages = [...fotos];
    lightboxIndex = Math.max(0, Math.min(indice, fotos.length - 1));
    lightboxPrev.hidden = lightboxNext.hidden = fotos.length === 1;
    updateLightboxImage();
    lightboxEl.showModal();
}

export function initLightbox(container = document) {
    container.querySelectorAll('.property__media img').forEach(img => {
        if (img.dataset.lightboxBound === 'true') return;
        img.dataset.lightboxBound = 'true';
        img.style.cursor = 'zoom-in';
        img.addEventListener('click', () => {
            const fotos = [...img.closest('.slider').querySelectorAll('.slides img')];
            mostrarFotoAmpliada(fotos, fotos.indexOf(img));
        });
    });
    const ampliar = container.querySelector('[data-ampliar-foto]');
    if (ampliar) ampliar.addEventListener('click', () => {
        const slider = ampliar.closest('.slider');
        mostrarFotoAmpliada(slider.querySelectorAll('.slides img'), Number(slider.dataset.fotoActual ?? 0));
    });
}

if (typeof window !== 'undefined') {
    window.initLightbox = initLightbox;
}


// ============================
// FORMULARIOS
// ============================

/**
 * Validación del formulario de contacto
 */
document.addEventListener("DOMContentLoaded", () => {
    const form = document.querySelector("#contact-form");
    if (!form) return;

    const nombreInput = form.querySelector("#nombre");
    const emailInput = form.querySelector("#email");
    const mensajeInput = form.querySelector("#mensaje");

    form.addEventListener("submit", (e) => {
        e.preventDefault();

        const nombre = nombreInput?.value.trim() ?? "";
        const email = emailInput?.value.trim() ?? "";
        const mensaje = mensajeInput?.value.trim() ?? "";

        // Validaciones
        if (nombre.length < 3) {
            alert("El nombre debe tener al menos 3 caracteres.");
            return;
        }

        if (!validateEmail(email)) {
            alert("Por favor, ingresa un correo electrónico válido.");
            return;
        }

        if (mensaje.length < 10) {
            alert("El mensaje debe tener al menos 10 caracteres.");
            return;
        }

        document.getElementById("contacto-estado").textContent = "Consulta de demostración validada. No se envió a ningún destinatario.";
        form.reset();
    });
});

/**
 * Renderizar propiedades en el listado
 */
export function renderPropiedades(lista) {
    const cardsCompra = document.getElementById("cards-compra");
    if (!cardsCompra) return;

    cardsCompra.setAttribute('aria-busy', 'true');
    
    if (!lista.length) {
        cardsCompra.innerHTML =
            `<p style="padding:1rem;text-align:center;color:#6b7280">
                No encontramos resultados. Ajusta los filtros y vuelve a intentar.
            </p>`;
            cardsCompra.setAttribute('data-results-count', '0');
            cardsCompra.setAttribute('aria-busy', 'false');
        return;
    }

    cardsCompra.innerHTML = lista.map(cardTemplate).join("");
    cardsCompra.querySelectorAll(".slider").forEach(initSlider);
    initLightbox(cardsCompra);
    cardsCompra.setAttribute('data-results-count', String(lista.length));
    cardsCompra.setAttribute('aria-busy', 'false');
}

const seccionesPublicas = new Set(['inicio', 'quienes-somos', 'construccion', 'compra', 'contacto']);
const catalogo = new Map();
let destacadosListos;

function cerrarMenu() {
    $('.nav__menu')?.classList.remove('active');
    $('.nav__toggle')?.setAttribute('aria-expanded', 'false');
}

function abrirSeccion(id) {
    cerrarMenu();
    showSection(id);
    if (window.location.hash !== '#' + id) window.location.hash = id;
    scrollToTop();
}

function actualizarFavorito(boton) {
    const activo = localStorage.getItem('corretaje:favorito:' + boton.dataset.favorito) === '1';
    boton.setAttribute('aria-pressed', String(activo));
    boton.textContent = activo ? 'Quitar favorito' : 'Guardar favorito';
}

async function mostrarRuta() {
    const destino = window.location.hash.slice(1);
    if (seccionesPublicas.has(destino)) {
        showSection(destino);
        return;
    }
    if (!destino.startsWith('propiedad=')) {
        if (destino !== 'contenido') showSection(window.location.search ? 'compra' : 'inicio');
        return;
    }

    const codigo = destino.slice('propiedad='.length);
    const panel = $('#detalle-contenido');
    showSection('detalle-propiedad');
    panel.textContent = 'Cargando ficha…';
    try {
        if (!/^[A-Z0-9-]{1,40}$/i.test(codigo)) {
            panel.textContent = 'No encontramos esta propiedad.';
            return;
        }
        await destacadosListos;
        const propiedad = catalogo.get(codigo.toUpperCase()) ?? (await buscarPropiedades({ codigo })).propiedades[0];
        if (window.location.hash.slice(1) !== destino) return;
        if (!propiedad) {
            panel.textContent = 'No encontramos esta propiedad.';
            return;
        }
        mostrarDetalle(propiedad, [...catalogo.values()]);
        try { actualizarFavorito($('[data-favorito]', panel)); } catch { /* Almacenamiento deshabilitado. */ }
    } catch {
        if (window.location.hash.slice(1) === destino) panel.textContent = 'No pudimos cargar la ficha. Vuelve al catálogo para reintentar.';
    }
}

function prepararConsulta(enlace) {
    const mensaje = $('#mensaje');
    if (enlace.dataset.modelo) {
        $('#motivo').value = 'Cotizar prefabricada';
        mensaje.value = `Me interesa cotizar el modelo ${enlace.dataset.modelo}.`;
    }
    if (enlace.dataset.propiedad) {
        $('#motivo').value = enlace.dataset.operacion === 'Arriendo' ? 'Quiero arrendar' : 'Quiero comprar';
        mensaje.value = `Me interesa simular una visita para la propiedad ${enlace.dataset.propiedad}.`;
    }
    $('#contacto-estado').textContent = '';
}

document.addEventListener('click', async evento => {
    const navToggle = evento.target.closest('.nav__toggle');
    if (navToggle) {
        const abierto = $('.nav__menu').classList.toggle('active');
        navToggle.setAttribute('aria-expanded', String(abierto));
        return;
    }
    const enlace = evento.target.closest('a[href^="#"]');
    if (enlace && seccionesPublicas.has(enlace.hash.slice(1))) {
        evento.preventDefault();
        if (enlace.hash === '#contacto') prepararConsulta(enlace);
        abrirSeccion(enlace.hash.slice(1));
        if (enlace.hash === '#contacto' && (enlace.dataset.modelo || enlace.dataset.propiedad)) {
            $('#nombre').focus({ preventScroll: true });
        }
        return;
    }
    if (evento.target.closest('#volver-listado')) {
        abrirSeccion('compra');
        return;
    }
    const tarjeta = evento.target.closest('.related-card') ?? evento.target.closest('.btn-mas-detalles')?.closest('.property');
    if (tarjeta) {
        window.location.hash = 'propiedad=' + encodeURIComponent(tarjeta.dataset.id);
        return;
    }
    const favorito = evento.target.closest('[data-favorito]');
    const feedback = $('.detail-feedback');
    if (favorito) {
        const llave = 'corretaje:favorito:' + favorito.dataset.favorito;
        try {
            if (localStorage.getItem(llave)) localStorage.removeItem(llave);
            else localStorage.setItem(llave, '1');
            actualizarFavorito(favorito);
        } catch {
            feedback.textContent = 'Este navegador no puede guardar favoritos.';
        }
        return;
    }
    if (evento.target.closest('[data-compartir]')) {
        try {
            await navigator.clipboard.writeText(window.location.href);
            feedback.textContent = 'Enlace copiado.';
        } catch {
            feedback.textContent = 'Copia el enlace desde la barra de direcciones.';
        }
    }
});

window.addEventListener('hashchange', mostrarRuta);

document.addEventListener('DOMContentLoaded', () => {
    renderPrefabricadas();

    const form = $('#compra form.search');
    const q = $('#q', form);
    const operacion = $('[name="operacion"]', form);
    const tipo = $('[name="tipo"]', form);
    const estado = $('#estado-catalogo');
    const cards = $('#cards-compra');
    const params = new URLSearchParams(window.location.search);
    q.value = (params.get('q') ?? '').slice(0, 120);
    for (const control of [operacion, tipo]) {
        control.value = params.get(control.name) ?? '';
        if (control.selectedIndex < 0) control.value = '';
    }

    const inicial = buscarPropiedades();
    destacadosListos = inicial.then(({ propiedades }) => {
        for (const p of propiedades) catalogo.set(p.id, p);
        renderPropiedadesDestacadas(propiedades, initSlider);
        initLightbox($('#propiedades-destacadas'));
    }).catch(() => {
        $('#propiedades-destacadas').textContent = 'El catálogo no está disponible en este momento.';
    });

    let consulta;
    async function aplicarFiltros(evento, primeraCarga = false) {
        evento?.preventDefault();
        consulta?.abort();
        const actual = new AbortController();
        consulta = actual;
        const filtros = { q: q.value.trim(), operacion: operacion.value, tipo: tipo.value };
        if (!primeraCarga) {
            const url = new URL(window.location.href);
            for (const [clave, valor] of Object.entries(filtros)) {
                if (valor) url.searchParams.set(clave, valor);
                else url.searchParams.delete(clave);
            }
            history.replaceState(history.state, '', url);
        }
        estado.textContent = 'Buscando propiedades…';
        cards.replaceChildren();
        cards.setAttribute('aria-busy', 'true');
        try {
            const { origen, propiedades } = primeraCarga && !Object.values(filtros).some(Boolean)
                ? await inicial : await buscarPropiedades(filtros, { signal: actual.signal });
            if (actual.signal.aborted) return;
            for (const p of propiedades) catalogo.set(p.id, p);
            renderPropiedades(propiedades);
            const cantidad = propiedades.length === 1 ? '1 resultado' : `${propiedades.length} resultados`;
            estado.textContent = `${cantidad} · ${origen === 'postgresql' ? 'PostgreSQL' : 'Catálogo de ejemplo'}`;
        } catch (error) {
            if (!actual.signal.aborted) {
                estado.textContent = error.message || 'No pudimos cargar las propiedades.';
                cards.setAttribute('aria-busy', 'false');
            }
        }
    }

    form.addEventListener('submit', aplicarFiltros);
    [q, operacion, tipo].forEach(control => control.addEventListener('change', aplicarFiltros));
    aplicarFiltros(null, true);
    mostrarRuta();
});
