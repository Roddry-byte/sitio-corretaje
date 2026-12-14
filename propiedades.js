import { CLP, formatearUF, UF_REFERENCIA } from './utils.js';

function textoSeguro(valor) {
    return String(valor ?? '').replace(/[&<>"']/g, signo => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[signo]);
}

const esFotoDelCatalogo = ruta => /^\.\/imagenes\/[\p{L}\d _.-]+\.(?:jpe?g|png|webp)$/iu.test(ruta);

function propiedadParaHtml(propiedad) {
    const p = { ...propiedad };
    for (const campo of ['id', 'titulo', 'operacion', 'tipo', 'comuna', 'descripcion']) p[campo] = textoSeguro(p[campo]);
    p.detalles = (p.detalles ?? []).map(textoSeguro);
    p.imagenes = (p.imagenes ?? []).filter(esFotoDelCatalogo).map(textoSeguro);
    if (!p.imagenes.length) p.imagenes = ['./imagenes/fondo1.jpeg'];
    return p;
}

function getPropiedadesRelacionadas(propiedadActual, catalogo, limite = 6) {
    return catalogo
        .filter(p => p.id !== propiedadActual.id) // Excluir la propiedad actual
        .filter(p => {
            // Priorizar misma comuna
            if (p.comuna === propiedadActual.comuna) return true;

            // Si no hay de la misma comuna, incluir tipos similares
            if (p.tipo === propiedadActual.tipo) return true;

            // Incluir propiedades con precio similar (±30%)
            const rangoMin = propiedadActual.precio * 0.7;
            const rangoMax = propiedadActual.precio * 1.3;
            return p.precio >= rangoMin && p.precio <= rangoMax;
        })
        .sort((a, b) => {
            // Ordenar por relevancia: misma comuna > mismo tipo > precio similar
            const scoreA = (a.comuna === propiedadActual.comuna ? 3 : 0) +
                (a.tipo === propiedadActual.tipo ? 2 : 0);
            const scoreB = (b.comuna === propiedadActual.comuna ? 3 : 0) +
                (b.tipo === propiedadActual.tipo ? 2 : 0);
            return scoreB - scoreA;
        })
        .slice(0, limite);
}

/**
 * Obtiene las propiedades destacadas
 */

/* ============================
PLANTILLAS HTML
   ============================ */

/**
 * Plantilla para tarjetas de propiedades relacionadas
 */
function relacionadaTemplate(propiedad) {
    const p = propiedadParaHtml(propiedad);
    return `
    <div class="related-card" data-id="${p.id}">
        <div class="related-card__image">
            <img src="${p.imagenes[0]}" alt="${p.titulo}" loading="lazy">
            <span class="related-badge">${p.operacion}</span>
        </div>
        <div class="related-card__content">
            <h4 class="related-card__title">${p.titulo}</h4>
            <p class="related-card__location">${p.comuna} • ${p.tipo}</p>
            <p class="related-card__price">${formatearUF(p.precio)}${p.operacion === 'Arriendo' ? ' / mes' : ''}</p>
            <p class="related-card__specs">${p.dormitorios}D • ${p.banos}B • ${p.superficieUtil}m²</p>
            <button class="related-card__btn">Ver detalles</button>
        </div>
    </div>`;
}

/**
 * Plantilla principal para tarjetas de propiedades en el listado
 */
export function cardTemplate(propiedad, { soloPortada = false } = {}) {
    const p = propiedadParaHtml(propiedad);
    const fotos = soloPortada ? p.imagenes.slice(0, 1) : p.imagenes;
    const imgs = fotos
        .map((src) => `<img src="${src}" alt="${p.titulo}" loading="lazy" />`)
        .join("");

    return `
    <article class="card property" data-id="${p.id}">
        
        <div class="property__media slider" data-count="${fotos.length}">
            <div class="slides">
                ${imgs}
            </div>
            ${fotos.length > 1 ? '<button class="prev" type="button" aria-label="Foto anterior">‹</button><button class="next" type="button" aria-label="Foto siguiente">›</button>' : ''}
            <span class="badge">${p.operacion}</span>
        </div>

        <div class="property__body">
            <p class="property__meta">${p.comuna} · ${p.tipo}</p>
            <h3 class="property__title"><a class="property-link" href="#propiedad=${encodeURIComponent(propiedad.id)}">${p.titulo}</a></h3>
            <p class="property__price"><strong>${formatearUF(p.precio)}</strong> <span>${p.operacion === 'Arriendo' ? '/ mes' : 'precio total'}</span></p>
            <ul class="property__facts" aria-label="Características principales">
                <li>${Number(p.superficieUtil)} m² ${p.tipo === 'Terreno' ? 'de terreno' : 'útiles'}</li>
                ${p.tipo === 'Casa' || p.tipo === 'Departamento' ? `<li>${Number(p.dormitorios)} dorm.</li>` : ''}
                ${Number(p.banos) ? `<li>${Number(p.banos)} baño${Number(p.banos) === 1 ? '' : 's'}</li>` : ''}
            </ul>
            <p class="property__excerpt">${p.descripcion}</p>
            <div class="property__cta">
                <a class="btn btn--outline property-link" href="#propiedad=${encodeURIComponent(propiedad.id)}">Ver ficha <span class="sr-only">de ${p.titulo}</span></a>
                <button class="btn btn--outline" type="button" data-comparar="${p.id}" aria-label="Comparar ${p.titulo}" aria-pressed="false">Comparar</button>
            </div>
            <button class="card-save" type="button" data-favorito="${p.id}" data-etiqueta="${p.titulo}" aria-label="Guardar ${p.titulo} en favoritos" aria-pressed="false">♡</button>
        </div>
    </article>`;
}

/**
 * Plantilla para vista detallada individual de propiedad
 */
export function detalleTemplate(propiedad, catalogo) {
    const p = propiedadParaHtml(propiedad);
    const relacionadas = getPropiedadesRelacionadas(propiedad, catalogo);
    const relacionadasHtml = relacionadas.length > 0 ? `
        <div class="related-properties">
            <h3>Propiedades que también te pueden interesar</h3>
            <div class="related-carousel">
                <div class="related-track">
                    ${relacionadas.map(relacionadaTemplate).join("")}
                </div>
                <button class="related-nav related-prev">‹</button>
                <button class="related-nav related-next">›</button>
            </div>
        </div>
    ` : "";

    const venta = p.operacion === 'Venta';
    const terreno = p.tipo === 'Terreno';
    const residencial = p.tipo === 'Casa' || p.tipo === 'Departamento';
    const detallesPublicables = p.detalles.filter(texto => texto !== 'Información y precio de ejemplo');
    const gastos = detallesPublicables.find(texto => /^Gastos comunes/i.test(texto));

    return `
    <article class="umbral-ficha">
        <header class="ficha-encabezado">
            <p class="eyebrow">${p.operacion} · ${p.tipo} · ${p.id}</p>
            <div class="ficha-identidad">
                <div><h1 class="detail-title">${p.titulo}</h1><p>${p.comuna} · Fotos y ubicación referenciales</p></div>
                <div class="price-actions">
                    <button type="button" class="btn btn--outline" data-favorito="${p.id}" aria-pressed="false">Guardar favorito</button>
                    <button type="button" class="btn btn--outline" data-compartir>Copiar enlace</button>
                    <p class="detail-feedback" role="status"></p>
                </div>
            </div>
        </header>
        <div class="ficha-grid">
            <div class="ficha-principal">
                <div class="detail-gallery" data-galeria role="region" aria-label="Fotos de la propiedad">
                    <div class="gallery-main">
                        <div class="detail-slider slider">
                            <div class="slides">${p.imagenes.map((src, i) => `<img src="${src}" alt="${p.titulo} · Foto ${i + 1}"${i ? ' loading="lazy"' : ''} />`).join('')}</div>
                            ${p.imagenes.length > 1 ? '<button class="prev" type="button" aria-label="Foto anterior">‹</button><button class="next" type="button" aria-label="Foto siguiente">›</button>' : ''}
                            <button class="gallery-zoom" type="button" data-ampliar-foto>Ampliar foto</button>
                            <div class="gallery-counter" role="status" aria-atomic="true"><span class="current">1</span> / <span class="total">${p.imagenes.length}</span></div>
                        </div>
                    </div>
                    ${p.imagenes.length > 1 ? `<div class="gallery-thumbnails" role="group" aria-label="Elegir foto">
                        ${p.imagenes.map((src, i) => `<button type="button" class="thumbnail" aria-label="Ver foto ${i + 1}" aria-pressed="${i === 0}"><img src="${src}" alt="" loading="lazy"></button>`).join('')}
                    </div>` : ''}
                </div>
                <dl class="ficha-resumen" aria-label="Datos clave">
                    <div><dt>${terreno ? 'Superficie de terreno' : 'Superficie útil'}</dt><dd>${Number(p.superficieUtil)} m²</dd></div>
                    ${residencial ? `<div><dt>Dormitorios</dt><dd>${Number(p.dormitorios)}</dd></div>` : ''}
                    ${!terreno ? `<div><dt>Baños</dt><dd>${Number(p.banos)}</dd></div><div><dt>Estacionamientos</dt><dd>${Number(p.estacionamientos || 0)}</dd></div>` : ''}
                    ${Number(p.terraza) ? `<div><dt>Terraza</dt><dd>${Number(p.terraza)} m²</dd></div>` : ''}
                    ${Number(p.bodegas) ? `<div><dt>Bodegas</dt><dd>${Number(p.bodegas)}</dd></div>` : ''}
                </dl>
                <section class="ficha-bloque">
                    <h2>Sobre la propiedad</h2>
                    <p>${p.descripcion}</p>
                    ${detallesPublicables.length ? `<ul class="ficha-lista">${detallesPublicables.map(d => `<li>${d}</li>`).join('')}</ul>` : ''}
                    <p class="fine-print">Fotos y antecedentes de ejemplo. En una operación real, verifica superficies, disponibilidad y documentación.</p>
                </section>
                <section class="ficha-bloque">
                    <h2>Ubicación</h2><p>${p.comuna} · No corresponde a una dirección comercial verificada.</p>
                    ${p.coords ? '<details class="mapa-opcional"><summary>Ver mapa referencial</summary><div id="detalle-mapa" class="detail-map"></div></details>' : ''}
                </section>
            </div>
            <aside class="quote-card" aria-labelledby="titulo-cotizar">
                <p class="eyebrow">${venta ? 'Compra' : 'Arriendo'}</p>
                <h2 id="titulo-cotizar">Cotiza esta propiedad en segundos</h2>
                <p class="quote-price">${formatearUF(p.precio)}${venta ? '' : ' <small>/ mes</small>'}</p>
                <p class="quote-clp">≈ $${CLP(p.precio)} CLP${venta ? ' en total' : ' al mes'}</p>
                ${gastos ? `<p class="quote-gastos">${gastos} (referenciales)</p>` : ''}
                ${venta ? `<div class="quote-estimate">
                    <label for="cotizar-pie">Pie de ejemplo <span id="cotizar-porcentaje">20%</span></label>
                    <input type="range" id="cotizar-pie" min="0" max="100" step="5" value="20" aria-describedby="cotizar-nota">
                    <dl aria-live="polite"><div><dt>Pie estimado</dt><dd id="cotizar-pie-uf">${formatearUF(p.precio * .2)}</dd></div>
                    <div><dt>Saldo estimado</dt><dd id="cotizar-saldo-uf">${formatearUF(p.precio * .8)}</dd></div></dl>
                    <p class="fine-print" id="cotizar-nota">Escenario de ejemplo, sin intereses ni gastos. No es una oferta de crédito.</p>
                </div>` : '<p class="fine-print">El valor mensual no incluye otros cargos salvo que se indiquen. Confirma condiciones, gastos y garantía con el propietario.</p>'}
                <a href="#contacto" class="btn btn--primary" data-propiedad="${p.id}" data-operacion="${p.operacion}">Consultar por esta propiedad</a>
                ${venta ? '<a class="text-link" href="#financiamiento">Ver crédito y subsidios →</a>' : ''}
                <p class="fine-print">UF del <a href="${UF_REFERENCIA.fuente}">${UF_REFERENCIA.fecha}</a> · Consulta simulada; no se envían datos.</p>
            </aside>
        </div>
        ${relacionadasHtml}
    </article>`;
}

/* ============================
RENDERIZADO DE PROPIEDADES
   ============================ */

/**
 * Renderizar propiedades destacadas en la sección de inicio
 */
export function renderPropiedadPortada(propiedades) {
    const bloque = document.getElementById('propiedad-portada');
    const tieneFoto = p => p.tipo === 'Casa' && p.imagenes?.some(esFotoDelCatalogo);
    const casa = propiedades.find(p => p.id === 'AB-0002' && tieneFoto(p)) ?? propiedades.find(tieneFoto);
    if (!casa || !bloque) return;
    const foto = bloque.querySelector('img');
    foto.src = casa.imagenes.find(esFotoDelCatalogo);
    bloque.querySelector('a').href = '#propiedad=' + encodeURIComponent(casa.id);
    bloque.querySelector('.hero-property__meta').textContent = casa.operacion + ' · ' + casa.comuna;
    bloque.querySelector('.hero-property__title').textContent = casa.titulo;
    bloque.querySelector('.hero-property__price').textContent = formatearUF(casa.precio) + (casa.operacion === 'Arriendo' ? ' / mes' : '');
    bloque.hidden = false;
}

export function renderPropiedadesDestacadas(destacadas, initSlider) {
    const container = document.getElementById("propiedades-destacadas");
    if (!container) return;

    if (!destacadas.length) {
        container.innerHTML = `<p style="text-align:center;color:#6b7280">No hay propiedades destacadas disponibles.</p>`;
        return;
    }

    container.innerHTML = destacadas.map(propiedad => cardTemplate(propiedad, { soloPortada: true })).join("");

    // Inicializar sliders de las tarjetas
    container.querySelectorAll(".slider").forEach(slider => initSlider(slider));
}
