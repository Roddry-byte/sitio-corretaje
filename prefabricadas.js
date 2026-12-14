import { formatearUF } from './utils.js';

// Coordinates are conceptual, in modules. These are not construction documents.
const modelos = [
    {
        codigo: 'PF-36', nombre: 'Coigüe 36', medidas: [6, 6], dormitorios: 1, banos: 1,
        precio: 24900000, plazo: '6 a 8 semanas',
        descripcion: 'Una planta compacta con cocina abierta y dormitorio independiente.',
        ambientes: [
            ['Estar / comedor', 'estar', 0, 0, 3, 4], ['Cocina', 'cocina', 0, 4, 3, 2],
            ['Dormitorio', 'doble', 3, 0, 3, 3], ['Distribución', 'pasillo', 3, 3, 1, 3],
            ['Baño', 'bano', 4, 3, 2, 3],
        ],
        muros: [[3,0,3,3.35],[3,4.15,3,6],[3,3,3.1,3],[3.9,3,6,3],[4,3,4,4.15],[4,4.95,4,6]],
        puertas: [[3.1,3,'R',-.8],[4,4.15,'D',.8],[.4,6,'R',-.85]],
        acceso: [.4, 1.25],
        ventanas: [[.45,0,2.45,0],[3.5,0,5.5,0],[6,.7,6,2.15],[0,1,0,2.8],[6,4.7,6,5.4],[1.6,6,2.7,6]],
    },
    {
        codigo: 'PF-54', nombre: 'Roble 54', medidas: [9, 6], dormitorios: 2, banos: 1,
        precio: 35900000, plazo: '8 a 10 semanas',
        descripcion: 'Dos dormitorios y un ambiente común amplio que integra comedor y estar.',
        ambientes: [
            ['Dormitorio 1', 'doble', 0, 0, 3, 3], ['Dormitorio 2', 'individual', 3, 0, 3, 3],
            ['Baño', 'bano', 6, 0, 3, 3], ['Estar / comedor', 'estar', 0, 3, 6, 3],
            ['Cocina', 'cocina', 6, 3, 3, 3],
        ],
        muros: [[3,0,3,3],[6,0,6,3],[0,3,1.95,3],[2.8,3,4.95,3],[5.8,3,6.45,3],[7.25,3,9,3]],
        puertas: [[1.95,3,'R',-.85],[4.95,3,'R',-.85],[6.45,3,'R',-.8],[3.85,6,'R',-.85]],
        acceso: [3.85, 4.7],
        ventanas: [[.45,0,2.3,0],[3.4,0,5.4,0],[7.1,0,8.1,0],[0,3.55,0,5.45],[.55,6,2.65,6],[7.25,6,8.6,6]],
    },
    {
        codigo: 'PF-72', nombre: 'Arrayán 72', medidas: [9, 8], dormitorios: 3, banos: 2,
        precio: 47900000, plazo: '10 a 12 semanas',
        descripcion: 'Tres dormitorios y dos baños organizados en torno a un pasillo central.',
        ambientes: [
            ['Dormitorio 1', 'doble', 0, 0, 3, 3], ['Dormitorio 2', 'individual', 3, 0, 3, 3],
            ['Dormitorio 3', 'individual', 6, 0, 3, 3], ['Pasillo', 'pasillo', 0, 3, 9, 1],
            ['Estar / comedor', 'estar', 0, 4, 4, 4], ['Cocina', 'cocina', 4, 4, 3, 4],
            ['Baño 1', 'bano', 7, 4, 2, 2], ['Baño 2', 'bano', 7, 6, 2, 2],
        ],
        muros: [[3,0,3,3],[6,0,6,3],[0,3,1.95,3],[2.8,3,4.95,3],[5.8,3,7.95,3],[8.8,3,9,3],[7,4,7.4,4],[8.2,4,9,4],[7,4,7,6.55],[7,7.35,7,8],[7,6,9,6]],
        puertas: [[1.95,3,'R',-.85],[4.95,3,'R',-.85],[7.95,3,'R',-.85],[7.4,4,'R',.8],[7,6.55,'D',.8],[3,8,'R',-.85]],
        acceso: [3, 3.85],
        ventanas: [[.45,0,2.3,0],[3.45,0,5.3,0],[6.45,0,8.3,0],[0,4.6,0,7],[.65,8,2.55,8],[4.7,8,6.65,8],[9,4.5,9,5.3],[9,6.5,9,7.3]],
    },
];

// Las vistas cenitales se generan a partir de la geometría referencial del modelo.
const escala = 80;
let laminaSecuencia = 0;
const planosRender = {
    'PF-36': 'planta-coigue-36.webp',
    'PF-54': 'planta-roble-54.webp',
    'PF-72': 'planta-arrayan-72.webp',
};

function planta(modelo) {
    const [ancho, fondo] = modelo.medidas;
    const w = ancho * escala, h = fondo * escala, margin = 28;
    const id = 'pf-lamina-' + (++laminaSecuencia);
    const habit = modelo.ambientes.map(([nombre]) => nombre).join(', ');
    const q = -40;
    const linea = (a,b,c,d) => `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}"/>`;
    const punto = (x,y) => `<circle cx="${x}" cy="${y}" r="2.65"/>`;
    const dim = (x,y,txt,rot = 0) => `<text text-anchor="middle" transform="translate(${x} ${y}) rotate(${rot})">${txt}</text>`;
    const top = linea(0,q,w,q) + linea(0,q-7,0,-24) + linea(w,q-7,w,-24) + punto(0,q) + punto(w,q);
    const left = linea(q,0,q,h) + linea(q-7,0,-24,0) + linea(q-7,h,-24,h) + punto(q,0) + punto(q,h);
    const bottom = linea(0,h-q,w,h-q) + linea(0,h+24,0,h-q+7) + linea(w,h+24,w,h-q+7) + punto(0,h-q) + punto(w,h-q);
    const right = linea(w-q,0,w-q,h) + linea(w+24,0,w-q+7,0) + linea(w+24,h,w-q+7,h)
        + punto(w-q,0) + punto(w-q,h);
    const giros = modelo.puertas.map(([x,y,eje,giro]) => {
        const radio = Math.abs(giro) * escala;
        const signo = Math.sign(giro);
        const exterior = eje === 'R' ? `${radio} 0` : `0 ${radio}`;
        const interior = eje === 'R' ? `0 ${signo*radio}` : `${signo*radio} 0`;
        const sentido = (eje === 'R' ? giro > 0 : giro < 0) ? 1 : 0;
        return `<path transform="translate(${x*escala} ${y*escala})" d="M${exterior} A${radio} ${radio} 0 0 ${sentido} ${interior}"/>`;
    }).join('');
    return `<svg class="pf-dibujo pf-render-plan" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w+132} ${h+172}" role="img" aria-labelledby="${id}-titulo ${id}-desc">
        <title id="${id}-titulo">Planta amoblada · ${modelo.nombre}</title>
        <desc id="${id}-desc">Render cenital referencial. Ambientes: ${habit}. Medidas exteriores aproximadas: ${ancho} por ${fondo} metros. No apta para construcción.</desc>
        <rect x="1" y="1" width="${w+130}" height="${h+170}" rx="6" class="pf-render-hoja"/>
        <text x="25" y="25" class="pf-render-encabezado">PLANTA AMOBLADA</text>
        <text x="${w+107}" y="25" text-anchor="end" class="pf-render-encabezado">${modelo.codigo}</text>
        <g transform="translate(67 89)">
            <image href="./imagenes/${planosRender[modelo.codigo]}" x="${-margin}" y="${-margin}" width="${w+2*margin}" height="${h+2*margin}" preserveAspectRatio="none"/>
            <g class="pf-render-giros" aria-hidden="true">${giros}</g>
            <g class="pf-render-cotas" aria-hidden="true">
                ${top}${left}${bottom}${right}
                ${dim(w/2,q-8,`${ancho} m`)}${dim(q-9,h/2,`${fondo} m`,-90)}${dim(w/2,h-q+20,`${ancho} m`)}${dim(w-q+14,h/2,`${fondo} m`,-90)}
            </g>
        </g>
    </svg>`;
}

// Renders conceptuales: los acabados, vanos y paisaje son solo referenciales.
const fachadas = {
    'PF-36': { archivo: 'prefab-coigue-36-catalogo.webp', descripcion: 'Cabaña compacta de madera natural con techo a dos aguas y acceso cubierto.' },
    'PF-54': { archivo: 'prefab-roble-54-catalogo.webp', descripcion: 'Casa de una planta con revestimiento horizontal verde salvia y entrada de madera.' },
    'PF-72': { archivo: 'prefab-arrayan-72-catalogo.webp', descripcion: 'Casa familiar de una planta con fachada azul grisácea, cubierta oscura y porche de madera.' },
};

function exterior(modelo, miniatura = false) {
    const imagen = fachadas[modelo.codigo];
    return `<img class="pf-exterior" src="./imagenes/${imagen.archivo}" alt="Exterior referencial de ${modelo.nombre}. ${imagen.descripcion}"
        width="1440" height="1080" ${miniatura ? 'loading="lazy"' : ''} decoding="async" />`;
}

function resumen(modelo) {
    const [ancho, fondo] = modelo.medidas;
    return `<article class="pf-modelo-card">
        <figure class="pf-modelo-card__imagen">
            ${exterior(modelo, true)}
            <figcaption>Render referencial</figcaption>
        </figure>
        <div class="pf-modelo-card__texto">
            <h3>${modelo.nombre}</h3><p class="pf-modelo-card__datos">${ancho*fondo} m² · ${modelo.dormitorios}D · ${modelo.banos}B</p>
            <p>${modelo.descripcion}</p>
            <button type="button" class="btn btn--outline" data-ver-modelo="${modelo.codigo}">Ver detalles <span class="sr-only">de ${modelo.nombre}</span></button>
        </div>
    </article>`;
}

function panel(modelo) {
    const [ancho, fondo] = modelo.medidas;
    const formato = `${modelo.dormitorios}D · ${modelo.banos}B`;
    return `<div class="pf-presentacion">
        <figure class="pf-lamina">
            <div class="pf-lamina__encabezado"><span>VISTAS DEL MODELO</span><span>${modelo.codigo}</span></div>
            <div class="pf-vistas" role="group" aria-label="Elige cómo ver el modelo">
                <button type="button" data-vista-modelo="exterior" aria-pressed="false" aria-controls="pf-vista-actual">Exterior</button>
                <button type="button" data-vista-modelo="planta" aria-pressed="true" aria-controls="pf-vista-actual">Planta amoblada</button>
            </div>
            <div class="pf-vista-actual" id="pf-vista-actual"></div>
            <figcaption></figcaption>
            <button type="button" class="pf-ampliar btn btn--outline" data-ampliar-planta aria-haspopup="dialog">Ampliar plano</button>
        </figure>
        <div class="pf-ficha">
            <header><p class="pf-formato">Planta ${formato}</p><h2>${modelo.nombre}</h2><p>${modelo.descripcion}</p></header>
            <dl class="pf-ficha__datos">
                <div><dt>Superficie referencial</dt><dd>${ancho*fondo} m²</dd></div>
                <div><dt>Medidas exteriores</dt><dd>${ancho} × ${fondo} m</dd></div>
                <div><dt>Dormitorios</dt><dd>${modelo.dormitorios}</dd></div>
                <div><dt>Baños</dt><dd>${modelo.banos}</dd></div>
            </dl>
            <dl class="pf-ficha__alcance">
                <div><dt>Montaje estimado (demo)</dt><dd>${modelo.plazo}</dd></div>
                <div><dt>Incluye</dt><dd>Paneles estructurales, cubierta, puertas y ventanas estándar.</dd></div>
                <div><dt>Se cotiza por separado</dt><dd>Terreno, fundaciones, traslado y conexión a servicios.</dd></div>
            </dl>
            <div class="pf-ficha__cotizar">
                <div><span>Desde</span><strong>${formatearUF(modelo.precio)}</strong><span>Precio referencial</span></div>
                <a class="btn btn--primary" href="#contacto" data-modelo="${modelo.codigo}">Simular cotización</a>
            </div>
        </div>
    </div>`;
}

export function renderPrefabricadas() {
    const destino = document.getElementById('modelos-prefabricados');
    if (!destino) return;

    destino.innerHTML = `<section class="pf-modelos" aria-labelledby="pf-modelos-titulo">
        <h2 id="pf-modelos-titulo">Conoce los tres modelos</h2>
        <div class="pf-modelos__grid">${modelos.map(resumen).join('')}</div>
    </section>
    <div class="pf-selector" id="pf-selector">
        <label for="pf-modelo">Elige una planta para explorar</label>
        <select id="pf-modelo">
            ${modelos.map(m => `<option value="${m.codigo}">${m.nombre} · ${m.dormitorios}D / ${m.banos}B</option>`).join('')}
        </select>
    </div>
    <p class="pf-lectura" id="pf-estado" role="status"></p>
    <div id="pf-ficha-actual"></div>
    <dialog class="pf-dialog" id="pf-plano-ampliado" aria-labelledby="pf-dialog-titulo">
        <header><h2 id="pf-dialog-titulo">Planta ampliada</h2>
        <form method="dialog"><button class="btn btn--outline" type="submit">Cerrar</button></form></header>
        <div class="pf-dialog__plano"></div>
    </dialog>`;

    const select = destino.querySelector('#pf-modelo');
    const ficha = destino.querySelector('#pf-ficha-actual');
    const dialog = destino.querySelector('#pf-plano-ampliado');
    const estado = destino.querySelector('#pf-estado');

    function seleccionar(anunciar = false, vistaInicial = 'planta') {
        const modelo = modelos.find(m => m.codigo === select.value) || modelos[0];
        ficha.innerHTML = panel(modelo);
        if (anunciar) estado.textContent = `Mostrando ${modelo.nombre}, ${modelo.dormitorios} dormitorios y ${modelo.banos} baños.`;
        const figura = ficha.querySelector('.pf-lamina');
        const ampliar = figura.querySelector('[data-ampliar-planta]');
        const mostrar = vista => {
            const esExterior = vista === 'exterior';
            figura.querySelector('.pf-vista-actual').innerHTML = esExterior ? exterior(modelo) : planta(modelo);
            figura.querySelector('figcaption').textContent = esExterior
                ? 'Render referencial. Volumen, ventanas y terminaciones de ejemplo.'
                : 'Distribución referencial · No apta para construcción';
            ampliar.textContent = esExterior ? 'Ampliar exterior' : 'Ampliar plano';
            for (const boton of figura.querySelectorAll('[data-vista-modelo]')) {
                boton.setAttribute('aria-pressed', String(boton.dataset.vistaModelo === vista));
            }
            ampliar.onclick = () => {
                dialog.querySelector('h2').textContent = `${esExterior ? 'Vista exterior' : 'Planta ampliada'} · ${modelo.nombre}`;
                dialog.querySelector('.pf-dialog__plano').innerHTML = esExterior ? exterior(modelo) : planta(modelo);
                dialog.showModal();
            };
        };
        for (const boton of figura.querySelectorAll('[data-vista-modelo]')) {
            boton.addEventListener('click', () => mostrar(boton.dataset.vistaModelo));
        }
        mostrar(vistaInicial);
    }

    select.addEventListener('change', () => seleccionar(true));
    destino.querySelector('.pf-modelos').addEventListener('click', evento => {
        const boton = evento.target.closest('[data-ver-modelo]');
        if (!boton) return;
        select.value = boton.dataset.verModelo;
        seleccionar(true, 'exterior');
        select.focus({ preventScroll: true });
        destino.querySelector('#pf-selector').scrollIntoView({ block: 'start' });
    });
    seleccionar();
}
