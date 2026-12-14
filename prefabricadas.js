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

const escala = 49;
const line = (x1, y1, x2, y2, cls) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${cls}"/>`;
const wall = ([x1, y1, x2, y2]) => line(x1 * escala, y1 * escala, x2 * escala, y2 * escala, 'pf-muro');

function symbol(tipo) {
    const mueble = {
        doble: `<rect x="9" y="8" width="47" height="54" rx="3" fill="#92a9b4"/><rect x="12" y="12" width="41" height="47" rx="2" fill="#f5fafb"/>
            <rect x="14" y="15" width="16" height="10" rx="3" fill="#e6f0f4"/><rect x="34" y="15" width="16" height="10" rx="3" fill="#e6f0f4"/>
            <rect x="12" y="28" width="41" height="30" rx="2" fill="#8eabb9"/><path d="M12 34h41" fill="none"/>
            <rect x="60" y="12" width="10" height="12" rx="1" fill="#92a9b4"/><rect x="60" y="31" width="13" height="25" rx="1" fill="#adc0c9"/>`,
        individual: `<rect x="10" y="8" width="31" height="54" rx="3" fill="#92a9b4"/><rect x="12" y="12" width="27" height="47" rx="2" fill="#f5fafb"/>
            <rect x="15" y="15" width="20" height="10" rx="3" fill="#e6f0f4"/><rect x="12" y="28" width="27" height="30" rx="2" fill="#b5cbd3"/>
            <rect x="52" y="10" width="18" height="40" rx="1" fill="#a4bbc4"/><path d="M61 10v40" fill="none"/>`,
        estar: `<rect x="7" y="8" width="64" height="51" rx="4" fill="#bdcfd6" stroke="none"/>
            <rect x="12" y="13" width="45" height="15" rx="3" fill="#6d91a4"/><rect x="16" y="15" width="17" height="10" rx="1.5" fill="#9bb6c2"/>
            <rect x="35" y="15" width="17" height="10" rx="1.5" fill="#9bb6c2"/><rect x="19" y="39" width="27" height="11" rx="5" fill="#dce8ed"/>
            <circle cx="64" cy="48" r="6" fill="#72969d"/><circle cx="64" cy="48" r="3" fill="#a9c5c7"/>
            <rect x="81" y="14" width="19" height="29" rx="7" fill="#97b0bd"/><path d="M76 18v7m0 8v7m29-22v7m0 8v7" fill="none" stroke-width="3.3" stroke-linecap="round"/>`,
        cocina: `<path d="M9 11h63v38H60V24H9Z" fill="#a7bdc6"/><rect x="17" y="12" width="17" height="11" rx="2" fill="#f0f6f7"/>
            <rect x="19" y="14" width="12" height="7" rx="1.5" fill="none"/><rect x="45" y="13" width="13" height="9" rx="1.4" fill="#48677a"/>
            <circle cx="49" cy="17" r="1.6" fill="#e6f0f3"/><circle cx="54" cy="17" r="1.6" fill="#e6f0f3"/>
            <rect x="60" y="38" width="12" height="14" rx="1" fill="#e2edf0"/>`,
        bano: `<rect x="7" y="8" width="29" height="27" rx="2" fill="#f7fbfc"/><path d="M7 8l29 27M36 8L7 35" stroke="#b9cbd1"/>
            <circle cx="22" cy="22" r="2.2" fill="#f7fbfc"/><ellipse cx="53" cy="24" rx="7" ry="9" fill="#f5fafb"/>
            <rect x="47" y="14" width="12" height="5" rx="1" fill="#f5fafb"/><rect x="43" y="39" width="21" height="12" rx="3" fill="#f7fbfc"/>
            <ellipse cx="53" cy="44" rx="5" ry="3" fill="none"/>`,
    }[tipo];
    return mueble || '';
}

function ambiente([nombre, tipo, x, y, w, h]) {
    const sx = x * escala, sy = y * escala, ancho = w * escala, alto = h * escala;
    const interior = tipo === 'pasillo' ? 'pasillo' : tipo;
    const factor = Math.min(
        (ancho - 13) / (tipo === 'estar' ? 111 : 82),
        (alto - 20) / 68,
        1.5,
    );
    const mueble = symbol(tipo);
    return `<g transform="translate(${sx},${sy})">
        <rect width="${ancho}" height="${alto}" class="pf-suelo pf-suelo--${interior}"/>
        ${mueble ? `<g transform="translate(${(ancho - (tipo === 'estar' ? 111 : 82) * factor) / 2},4) scale(${factor})" class="pf-muebles">${mueble}</g>` : ''}
        <text x="${ancho / 2}" y="${alto - (tipo === 'pasillo' ? alto * .42 : 12)}" text-anchor="middle" class="pf-rotulo">${nombre}</text>
    </g>`;
}

function puerta([x, y, eje, giro]) {
    const largo = Math.abs(giro) * escala;
    const signo = Math.sign(giro);
    const abierta = eje === 'R' ? `0 ${signo * largo}` : `${signo * largo} 0`;
    const cerrada = eje === 'R' ? `${largo} 0` : `0 ${largo}`;
    const sentido = (eje === 'R' ? giro > 0 : giro < 0) ? 1 : 0;
    return `<g class="pf-puerta" transform="translate(${x * escala},${y * escala})">
        <path d="M${cerrada}A${largo} ${largo} 0 0 ${sentido} ${abierta}"/><path d="M0 0L${abierta}"/>
    </g>`;
}

function planta(modelo) {
    const [ancho, fondo] = modelo.medidas;
    const w = ancho * escala, h = fondo * escala;
    const [ini, fin] = modelo.acceso;
    const habitaciones = modelo.ambientes.map(([nombre]) => nombre).join(', ');
    return `<svg class="pf-dibujo" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w + 90} ${h + 94}" role="img"
        aria-label="Planta conceptual ${modelo.nombre}: ${habitaciones}. Medidas exteriores referenciales: ${ancho} por ${fondo} metros.">
        <g transform="translate(54,38)">
            <rect x="-2" y="1" width="${w + 5}" height="${h + 5}" rx="5" fill="#5f8397" opacity=".12"/>
            ${modelo.ambientes.map(ambiente).join('')}
            ${[[0,h/escala,0,0],[0,0,ancho,0],[ancho,0,ancho,fondo],[0,fondo,ini,fondo],[fin,fondo,ancho,fondo], ...modelo.muros].map(wall).join('')}
            ${modelo.ventanas.map(([x1,y1,x2,y2]) => {
                const p = [x1*escala,y1*escala,x2*escala,y2*escala];
                return line(...p, 'pf-ventana-borde') + line(...p, 'pf-ventana-vidrio');
            }).join('')}
            ${modelo.puertas.map(puerta).join('')}
            ${line(0,-19,w,-19,'pf-cota')}${line(0,-25,0,-13,'pf-cota')}${line(w,-25,w,-13,'pf-cota')}
            <text x="${w/2}" y="-24" text-anchor="middle" class="pf-cota-texto">${ancho} m</text>
            ${line(-21,0,-21,h,'pf-cota')}${line(-27,0,-15,0,'pf-cota')}${line(-27,h,-15,h,'pf-cota')}
            <text transform="translate(-27,${h/2}) rotate(-90)" text-anchor="middle" class="pf-cota-texto">${fondo} m</text>
            <path d="M${(ini+fin)/2*escala} ${h+8}l-4 7h8Z" fill="#205c73"/>
            <text x="${(ini+fin)/2*escala}" y="${h+29}" text-anchor="middle" class="pf-cota-texto">ACCESO</text>
        </g>
    </svg>`;
}

// Vistas ilustradas originales. Los volúmenes y acabados no son especificaciones.
const fachadas = {
    'PF-36': { descripcion: 'Cabaña compacta con techo a dos aguas y revestimiento azul.', frente: '#64879a', lado: '#456577', techo: '#254354', alto: 60, ancho: 280, largo: 112, altoVentana: 65 },
    'PF-54': { descripcion: 'Casa de dos dormitorios con terraza techada y fachada gris azulada.', frente: '#beced3', lado: '#839da9', techo: '#315368', alto: 50, ancho: 333, largo: 120, altoVentana: 72 },
    'PF-72': { descripcion: 'Casa familiar de fachada clara, acceso cubierto y ventanal de estar.', frente: '#dce7ea', lado: '#a8bdc6', techo: '#244759', alto: 64, ancho: 388, largo: 128, altoVentana: 92 },
};

function exterior(modelo) {
    const f = fachadas[modelo.codigo];
    const x = 130, y = 342, ancho = f.ancho, derecha = x + ancho, cima = 211, fondo = f.largo, desfase = 49;
    const verticales = Array.from({length: Math.floor(ancho / 14)}, (_, i) => `<path d="M${x+i*14+8} ${cima}v${y-cima}" stroke="#436a80" opacity=".32"/>`).join('');
    const ventana = (vx, vy, w, h) => `<g>
        <rect x="${vx-5}" y="${vy-5}" width="${w+10}" height="${h+10}" fill="#dce8ec" stroke="#294b5c" stroke-width="2"/>
        <rect x="${vx}" y="${vy}" width="${w}" height="${h}" fill="#456d83"/>
        <path d="M${vx} ${vy}h${w}l-${w} ${h*.7}z" fill="#9cbcc9" opacity=".62"/>
        <path d="M${vx+w/2} ${vy}v${h}M${vx} ${vy+h*.52}h${w}" stroke="#e2edf1" stroke-width="2.5"/>
        <path d="M${vx-7} ${vy+h+6}h${w+14}" stroke="#809da9" stroke-width="4"/>
    </g>`;
    const gable = modelo.codigo !== 'PF-54';
    const roofTop = cima - f.alto;
    const porch = modelo.codigo !== 'PF-36';
    const doorX = derecha - (modelo.codigo === 'PF-72' ? 118 : 77);
    return `<svg class="pf-exterior" viewBox="0 0 780 440" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Ilustración exterior de ${modelo.nombre}. ${f.descripcion}">
        <rect width="780" height="440" fill="#e9f3f6"/>
        <circle cx="614" cy="86" r="55" fill="#fff" opacity=".52"/>
        <path d="M0 249 128 126 243 237 371 148 473 245 568 148 780 235V341H0Z" fill="#d4e5eb"/>
        <path d="M0 266 154 192 258 281 441 201 567 255 681 202 780 251V347H0Z" fill="#c0d5de"/>
        <path d="M0 320Q255 278 390 298T780 281V440H0Z" fill="#d8e7e9"/>
        <path d="M0 376Q220 337 430 370T780 345V440H0Z" fill="#ccdee3"/>
        <g fill="#5c8594" opacity=".63">
            <path d="M78 307v-19H64l13-17h-9l14-24h-8l13-29 13 29h-8l14 24h-9l13 17H97v19z"/>
            <path d="M708 312v-31h-20l16-21h-12l19-29h-13l23-43 22 43h-12l19 29h-12l16 21h-20v31z"/>
            <path d="M649 290v-17h-10l11-16h-7l14-24 13 24h-7l11 16h-9v17z"/>
        </g>
        <path d="M99 353 ${derecha+16} 367 ${derecha+fondo+61} 309 ${derecha+fondo+28} 299 142 334z" fill="#648da1" opacity=".23"/>
        <path d="M${doorX} 348h52l94 92h-126z" fill="#a7c0cc" opacity=".75"/>
        <path d="M${x-8} ${y+7}h${ancho+21}l${fondo} -${desfase}v-14h-${ancho+21}l-${fondo} ${desfase}z" fill="#819eaa"/>
        <path d="M${derecha} ${cima}l${fondo} -${desfase}v${y-cima}l-${fondo} ${desfase}z" fill="${f.lado}" stroke="#4a6f82" stroke-width="2"/>
        <path d="M${derecha+33} ${cima+27}l52 -22v48l-52 22z" fill="#4a7288" stroke="#e2edf1" stroke-width="5"/>
        <path d="M${derecha+59} ${cima+16}v48" stroke="#e2edf1" stroke-width="2"/>
        <path d="M${x} ${cima}h${ancho}v${y-cima}h-${ancho}z" fill="${f.frente}" stroke="#4a6f82" stroke-width="2"/>
        ${verticales}
        ${gable ? `<path d="M${x-15} ${cima} ${x+ancho*.49} ${roofTop} ${derecha+14} ${cima}z" fill="${f.frente}"/>
        <path d="M${x+ancho*.49} ${roofTop}l${fondo+4} -${desfase} ${ancho*.51+15} ${f.alto} -${fondo+3} ${desfase}z" fill="${f.techo}"/>
        <path d="M${x-15} ${cima} ${x+ancho*.49} ${roofTop} ${derecha+14} ${cima}" fill="none" stroke="#183b4b" stroke-linecap="round" stroke-width="8"/>` :
        `<path d="M${x-16} ${cima-10}h${ancho+35}l${fondo} -${desfase}h-${ancho+35}z" fill="${f.techo}"/>
        <path d="M${x-16} ${cima-10}h${ancho+35}v15h-${ancho+35}z" fill="#1b4257"/>
        <path d="M${derecha+19} ${cima+5}l${fondo} -${desfase}v-15l-${fondo} ${desfase}z" fill="#234c61"/>`}
        ${ventana(x+27, y-f.altoVentana-27, modelo.codigo==='PF-36'?104:126, f.altoVentana)}
        ${modelo.codigo === 'PF-72' ? ventana(x+176, y-91, 73, 63) : ''}
        <path d="M${doorX-5} ${y-110}h56v110h-56z" fill="#e3edf0" stroke="#436a80" stroke-width="2"/>
        <path d="M${doorX} ${y-104}h46v104h-46z" fill="#809ead"/>
        <path d="M${doorX+9} ${y-95}h28v29h-28z" fill="#507a8c"/>
        <circle cx="${doorX+37}" cy="${y-48}" r="2.4" fill="#f3fafb"/>
        ${porch ? `<path d="M${doorX-21} ${y-118}h${derecha-doorX+24}l35 -19h-${derecha-doorX+24}z" fill="#7493a3"/>
        <path d="M${doorX-21} ${y-118}h${derecha-doorX+24}v7h-${derecha-doorX+24}z" fill="#3f677b"/>
        <path d="M${derecha-5} ${y-112}v112" stroke="#7493a3" stroke-width="6"/>` : ''}
        <path d="M${doorX-11} ${y+1}h69l9 9h-89z" fill="#90a8b3"/>
        <g fill="#7597a4">
            <ellipse cx="112" cy="337" rx="18" ry="8"/><ellipse cx="102" cy="330" rx="12" ry="8"/>
            <ellipse cx="${derecha+fondo-10}" cy="322" rx="19" ry="10"/><ellipse cx="${derecha+fondo+8}" cy="320" rx="15" ry="9"/>
        </g>
    </svg>`;
}

function resumen(modelo) {
    const [ancho, fondo] = modelo.medidas;
    return `<article class="pf-modelo-card">
        ${exterior(modelo)}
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
                ? 'Ilustración referencial. Volumen y terminaciones de ejemplo.'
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
