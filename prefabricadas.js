import { CLP } from './utils.js';

const modelos = [
    {
        codigo: 'PF-36', nombre: 'Coigüe 36', medidas: [6, 6], dormitorios: 1, banos: 1,
        precio: 24900000, plazo: '6 a 8 semanas', descripcion: 'Una planta compacta con cocina abierta y dormitorio independiente.',
        habitaciones: [
            ['Estar / comedor', 1, 1, 3, 4], ['Cocina', 1, 5, 3, 2], ['Dormitorio', 4, 1, 3, 3],
            ['Distribución', 4, 4, 1, 3], ['Baño', 5, 4, 2, 3]
        ]
    },
    {
        codigo: 'PF-54', nombre: 'Roble 54', medidas: [9, 6], dormitorios: 2, banos: 1,
        precio: 35900000, plazo: '8 a 10 semanas', descripcion: 'Dos dormitorios y un ambiente común amplio que integra comedor y estar.',
        habitaciones: [
            ['Dormitorio 1', 1, 1, 3, 3], ['Dormitorio 2', 4, 1, 3, 3], ['Baño', 7, 1, 3, 3],
            ['Estar / comedor', 1, 4, 6, 3], ['Cocina', 7, 4, 3, 3]
        ]
    },
    {
        codigo: 'PF-72', nombre: 'Arrayán 72', medidas: [9, 8], dormitorios: 3, banos: 2,
        precio: 47900000, plazo: '10 a 12 semanas', descripcion: 'Tres dormitorios, dos baños y acceso a los dormitorios desde un pasillo central.',
        habitaciones: [
            ['Dormitorio 1', 1, 1, 3, 3], ['Dormitorio 2', 4, 1, 3, 3], ['Dormitorio 3', 7, 1, 3, 3],
            ['Pasillo', 1, 4, 9, 1], ['Estar / comedor', 1, 5, 4, 4], ['Cocina', 5, 5, 3, 4],
            ['Baño 1', 8, 5, 2, 2], ['Baño 2', 8, 7, 2, 2]
        ]
    }
];

function planta(modelo) {
    const [ancho, fondo] = modelo.medidas;
    return `<figure class="prefab-figure">
        <div class="prefab-plan" role="img" aria-label="${modelo.habitaciones.map(([nombre]) => nombre).join(', ')}"
             style="--ancho:${ancho};--fondo:${fondo}">
            ${modelo.habitaciones.map(([nombre, x, y, w, h]) => `<div class="prefab-room"
                style="grid-column:${x}/span ${w};grid-row:${y}/span ${h}">${nombre}</div>`).join('')}
        </div>
        <figcaption>Planta conceptual · ${ancho} × ${fondo} m aprox. · Esquema referencial</figcaption>
    </figure>`;
}

export function renderPrefabricadas() {
    document.getElementById('modelos-prefabricados').innerHTML = modelos.map(modelo => {
        const [ancho, fondo] = modelo.medidas;
        return `<article class="prefab-card">
            <header class="prefab-identity"><h2>${modelo.nombre}</h2><span>${modelo.codigo}</span></header>
            <p>${modelo.descripcion}</p>
            <p class="prefab-specs">${ancho * fondo} m² · ${modelo.dormitorios} dorm. · ${modelo.banos} baños</p>
            <p>Desde <strong>$${CLP(modelo.precio)} CLP</strong> <span class="prefab-note">(precio de ejemplo)</span></p>
            <details>
                <summary>Ver plano y ficha</summary>
                <div class="prefab-details">
                    ${planta(modelo)}
                    <dl>
                        <dt>Montaje estimado (demo)</dt><dd>${modelo.plazo}</dd>
                        <dt>Incluye</dt><dd>Paneles estructurales, cubierta, puertas y ventanas estándar.</dd>
                        <dt>Se cotiza por separado</dt><dd>Terreno, fundaciones, traslado y conexión de servicios.</dd>
                    </dl>
                </div>
            </details>
            <a class="btn btn--outline" href="#contacto" data-modelo="${modelo.codigo}">Simular cotización</a>
        </article>`;
    }).join('');
}
