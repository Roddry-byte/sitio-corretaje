import { CLP } from './utils.js';

function textoSeguro(valor) {
    return String(valor ?? '').replace(/[&<>"']/g, signo => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[signo]);
}

function propiedadParaHtml(propiedad) {
    const p = { ...propiedad };
    for (const campo of ['id', 'titulo', 'operacion', 'tipo', 'comuna', 'descripcion']) p[campo] = textoSeguro(p[campo]);
    p.detalles = (p.detalles ?? []).map(textoSeguro);
    p.imagenes = (p.imagenes ?? []).filter(ruta => /^\.\/imagenes\/[\p{L}\d _.-]+\.(?:jpe?g|png|webp)$/iu.test(ruta)).map(textoSeguro);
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
            <p class="related-card__price">$${CLP(p.precio)} CLP</p>
            <p class="related-card__specs">${p.dormitorios}D • ${p.banos}B • ${p.superficieUtil}m²</p>
            <button class="related-card__btn">Ver detalles</button>
        </div>
    </div>`;
}

/**
 * Plantilla principal para tarjetas de propiedades en el listado
 */
export function cardTemplate(propiedad) {
    const p = propiedadParaHtml(propiedad);
    const imgs = p.imagenes
        .map((src) => `<img src="${src}" alt="${p.titulo}" loading="lazy" />`)
        .join("");

    return `
    <article class="card property" data-id="${p.id}">
        
        <div class="property__media slider" data-count="${p.imagenes.length}">
            <div class="slides">
                ${imgs}
            </div>
            ${p.imagenes.length > 1 ? '<button class="prev" type="button" aria-label="Foto anterior">‹</button><button class="next" type="button" aria-label="Foto siguiente">›</button>' : ''}
            <span class="badge">${p.operacion}</span>
        </div>

        <div class="property__body">
            <h3 class="property__title">${p.titulo}</h3>
            <p class="property__meta">${p.tipo} · ${p.comuna} · Código ${p.id}</p>
            <p><strong>$${CLP(p.precio)} CLP</strong> · ${p.dormitorios}D / ${p.banos}B · ${p.superficieUtil} m² útiles</p>
            
            <div class="property__specs">
                <div class="spec-item">
                    <span class="spec-value">${p.dormitorios}</span>
                    <span class="spec-label">Dorm.</span>
                </div>
                <div class="spec-item">
                    <span class="spec-value">${p.banos}</span>
                    <span class="spec-label">Baños</span>
                </div>
                <div class="spec-item">
                    <span class="spec-value">${p.superficieUtil}</span>
                    <span class="spec-label">m² útil</span>
                </div>
                <div class="spec-item">
                    <span class="spec-value">${p.estacionamientos || 0}</span>
                    <span class="spec-label">Est.</span>
                </div>
            </div>

            <div class="property__cta">
                <button class="btn btn--outline btn-mas-detalles" type="button">Más detalles</button>
                <a class="btn btn--primary" href="#contacto" data-propiedad="${p.id}" data-operacion="${p.operacion}">Simular visita</a>
            </div>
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

    return `
    <div class="property-detail">
        <!-- Header de la propiedad -->
        <div class="detail-header">
            <div class="detail-header__content">
                <div class="detail-breadcrumb">
                    <span>${p.tipo}</span> → <span>${p.comuna}</span> → <span class="current">${p.titulo}</span>
                </div>
                <h1 class="detail-title">${p.titulo}</h1>
                <div class="detail-meta">
                    <div class="meta-item">
                        <span class="meta-label">Código</span>
                        <span class="meta-value">${p.id}</span>
                    </div>
                    <div class="meta-item">
                        <span class="meta-label">Tipo</span>
                        <span class="meta-value">${p.tipo}</span>
                    </div>
                    <div class="meta-item">
                        <span class="meta-label">Ubicación</span>
                        <span class="meta-value">${p.comuna}</span>
                    </div>
                    <div class="meta-item">
                        <span class="meta-label">Operación</span>
                        <span class="meta-value operational">${p.operacion}</span>
                    </div>
                </div>
            </div>
            <div class="detail-header__price">
                <div class="price-main">${CLP(p.precio)} CLP</div>
                <div class="price-sub">${p.operacion === 'Arriendo' ? 'por mes' : 'precio total'}</div>
                <div class="price-actions">
                    <button type="button" class="btn btn--outline" data-favorito="${p.id}" aria-pressed="false">Guardar favorito</button>
                    <button type="button" class="btn btn--outline" data-compartir>Copiar enlace</button>
                    <p class="detail-feedback" role="status"></p>
                </div>
            </div>
        </div>

        <!-- Galería principal -->
        <div class="detail-gallery" data-galeria role="region" aria-label="Fotos de la propiedad">
            <div class="gallery-main">
                <div class="detail-slider slider">
                    <div class="slides">
                        ${p.imagenes.map((src, i) => `<img src="${src}" alt="${p.titulo} · Foto ${i + 1}"${i ? ' loading="lazy"' : ''} />`).join("")}
                    </div>
                    ${p.imagenes.length > 1 ? '<button class="prev" type="button" aria-label="Foto anterior">‹</button><button class="next" type="button" aria-label="Foto siguiente">›</button>' : ''}
                    <button class="gallery-zoom" type="button" data-ampliar-foto>Ampliar foto</button>
                    <div class="gallery-counter" role="status" aria-atomic="true">
                        <span class="current">1</span> / <span class="total">${p.imagenes.length}</span>
                    </div>
                </div>
            </div>
            ${p.imagenes.length > 1 ? `<div class="gallery-thumbnails" role="group" aria-label="Elegir foto">
                ${p.imagenes.map((src, index) => `
                    <button type="button" class="thumbnail" aria-label="Ver foto ${index + 1}" aria-pressed="${index === 0}">
                        <img src="${src}" alt="" loading="lazy" />
                    </button>
                `).join("")}
            </div>` : ''}
        </div>

        <!-- Información principal -->
        <div class="detail-content">
            <div class="detail-main">
                <!-- Especificaciones rápidas -->
                <div class="quick-specs">
                    <div class="spec-card">
                        <div class="spec-icon">🏠</div>
                        <div class="spec-info">
                            <span class="spec-number">${p.superficieUtil}</span>
                            <span class="spec-label">m² útiles</span>
                        </div>
                    </div>
                    <div class="spec-card">
                        <div class="spec-icon">🛏️</div>
                        <div class="spec-info">
                            <span class="spec-number">${p.dormitorios}</span>
                            <span class="spec-label">Dormitorios</span>
                        </div>
                    </div>
                    <div class="spec-card">
                        <div class="spec-icon">🚿</div>
                        <div class="spec-info">
                            <span class="spec-number">${p.banos}</span>
                            <span class="spec-label">Baños</span>
                        </div>
                    </div>
                    <div class="spec-card">
                        <div class="spec-icon">🚗</div>
                        <div class="spec-info">
                            <span class="spec-number">${p.estacionamientos || 0}</span>
                            <span class="spec-label">Estacion.</span>
                        </div>
                    </div>
                    ${p.terraza ? `
                    <div class="spec-card">
                        <div class="spec-icon">🌿</div>
                        <div class="spec-info">
                            <span class="spec-number">${p.terraza}</span>
                            <span class="spec-label">m² terraza</span>
                        </div>
                    </div>
                    ` : ''}
                </div>

                <!-- Descripción -->
                <div class="detail-section">
                    <h2 class="section-title">Descripción de la propiedad</h2>
                    <div class="section-content">
                        <p class="property-description">${p.descripcion}</p>
                    </div>
                </div>

                <!-- Características -->
                <div class="detail-section">
                    <h2 class="section-title">Características destacadas</h2>
                    <div class="section-content">
                        <div class="features-grid">
                            ${p.detalles.map(detalle => `
                                <div class="feature-item">
                                    <span class="feature-check">✓</span>
                                    <span class="feature-text">${detalle}</span>
                                </div>
                            `).join("")}
                        </div>
                    </div>
                </div>

                <!-- Especificaciones completas -->
                <div class="detail-section">
                    <h2 class="section-title">Especificaciones técnicas</h2>
                    <div class="section-content">
                        <div class="specs-table">
                            <div class="specs-row">
                                <span class="spec-key">Superficie útil:</span>
                                <span class="spec-val">${p.superficieUtil} m²</span>
                            </div>
                            <div class="specs-row">
                                <span class="spec-key">Superficie terraza:</span>
                                <span class="spec-val">${p.terraza || 0} m²</span>
                            </div>
                            <div class="specs-row">
                                <span class="spec-key">Dormitorios:</span>
                                <span class="spec-val">${p.dormitorios}</span>
                            </div>
                            <div class="specs-row">
                                <span class="spec-key">Baños:</span>
                                <span class="spec-val">${p.banos}</span>
                            </div>
                            <div class="specs-row">
                                <span class="spec-key">Estacionamientos:</span>
                                <span class="spec-val">${p.estacionamientos || 0}</span>
                            </div>
                            <div class="specs-row">
                                <span class="spec-key">Bodegas:</span>
                                <span class="spec-val">${p.bodegas || 0}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Sidebar de contacto -->
            <div class="detail-sidebar">
                <div class="contact-card">
                    <h3>¿Te interesa esta propiedad?</h3>
                    <p>Completa una consulta de demostración con el código de esta propiedad.</p>
                    
                    <div class="contact-actions">
                        <a href="#contacto" class="btn btn--primary" data-propiedad="${p.id}" data-operacion="${p.operacion}">Simular visita</a>
                    </div>
                </div>

                <!-- Mapa -->
                <div class="location-card">
                    <h3>Ubicación</h3>
                    <div id="detalle-mapa" class="detail-map"${p.coords ? '' : ' hidden'}></div>
                    <div class="location-info">
                        <p><strong>Comuna:</strong> ${p.comuna}</p>
                        <p>Ubicación aproximada para la demo.</p>
                    </div>
                </div>
            </div>
        </div>

        ${relacionadasHtml}
    </div>`;
}

/* ============================
RENDERIZADO DE PROPIEDADES
   ============================ */

/**
 * Renderizar propiedades destacadas en la sección de inicio
 */
export function renderPropiedadesDestacadas(catalogo, initSlider) {
    const container = document.getElementById("propiedades-destacadas");
    if (!container) return;

    const destacadas = catalogo.filter(propiedad => propiedad.destacada).slice(0, 3);

    if (!destacadas.length) {
        container.innerHTML = `<p style="text-align:center;color:#6b7280">No hay propiedades destacadas disponibles.</p>`;
        return;
    }

    container.innerHTML = destacadas.map(cardTemplate).join("");

    // Inicializar sliders de las tarjetas
    container.querySelectorAll(".slider").forEach(initSlider);
}
