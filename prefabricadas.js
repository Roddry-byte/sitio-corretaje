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
        doble: `<rect x="9" y="8" width="47" height="54" rx="3" fill="#b99378"/><rect x="12" y="12" width="41" height="47" rx="2" fill="#fff8e9"/>
            <rect x="14" y="15" width="16" height="10" rx="3" fill="#f0dfce"/><rect x="34" y="15" width="16" height="10" rx="3" fill="#f0dfce"/>
            <rect x="12" y="28" width="41" height="30" rx="2" fill="#ce9a88"/><path d="M12 34h41" fill="none"/>
            <rect x="60" y="12" width="10" height="12" rx="1" fill="#b99378"/><rect x="60" y="31" width="13" height="25" rx="1" fill="#bd9b79"/>`,
        individual: `<rect x="10" y="8" width="31" height="54" rx="3" fill="#b99378"/><rect x="12" y="12" width="27" height="47" rx="2" fill="#fff8e9"/>
            <rect x="15" y="15" width="20" height="10" rx="3" fill="#f0dfce"/><rect x="12" y="28" width="27" height="30" rx="2" fill="#c2cbb1"/>
            <rect x="52" y="10" width="18" height="40" rx="1" fill="#c1a17e"/><path d="M61 10v40" fill="none"/>`,
        estar: `<rect x="7" y="8" width="64" height="51" rx="4" fill="#dfbaaa" stroke="none"/>
            <rect x="12" y="13" width="45" height="15" rx="3" fill="#9e776b"/><rect x="16" y="15" width="17" height="10" rx="1.5" fill="#bd9a8d"/>
            <rect x="35" y="15" width="17" height="10" rx="1.5" fill="#bd9a8d"/><rect x="19" y="39" width="27" height="11" rx="5" fill="#f2dcc4"/>
            <circle cx="64" cy="48" r="6" fill="#859778"/><circle cx="64" cy="48" r="3" fill="#a9ba96"/>
            <rect x="81" y="14" width="19" height="29" rx="7" fill="#d9b693"/><path d="M76 18v7m0 8v7m29-22v7m0 8v7" fill="none" stroke-width="3.3" stroke-linecap="round"/>`,
        cocina: `<path d="M9 11h63v38H60V24H9Z" fill="#c6b8a5"/><rect x="17" y="12" width="17" height="11" rx="2" fill="#f4eee6"/>
            <rect x="19" y="14" width="12" height="7" rx="1.5" fill="none"/><rect x="45" y="13" width="13" height="9" rx="1.4" fill="#78645c"/>
            <circle cx="49" cy="17" r="1.6" fill="#eee4d2"/><circle cx="54" cy="17" r="1.6" fill="#eee4d2"/>
            <rect x="60" y="38" width="12" height="14" rx="1" fill="#e9e3d8"/>`,
        bano: `<rect x="7" y="8" width="29" height="27" rx="2" fill="#f7f6f0"/><path d="M7 8l29 27M36 8L7 35" stroke="#b8c3bd"/>
            <circle cx="22" cy="22" r="2.2" fill="#f7f6f0"/><ellipse cx="53" cy="24" rx="7" ry="9" fill="#faf9f1"/>
            <rect x="47" y="14" width="12" height="5" rx="1" fill="#faf9f1"/><rect x="43" y="39" width="21" height="12" rx="3" fill="#f7f6f0"/>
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
            <rect x="-2" y="1" width="${w + 5}" height="${h + 5}" rx="5" fill="#79745e" opacity=".12"/>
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
            <path d="M${(ini+fin)/2*escala} ${h+8}l-4 7h8Z" fill="#9a4651"/>
            <text x="${(ini+fin)/2*escala}" y="${h+29}" text-anchor="middle" class="pf-cota-texto">ACCESO</text>
        </g>
    </svg>`;
}

function panel(modelo) {
    const [ancho, fondo] = modelo.medidas;
    const formato = `${modelo.dormitorios}D · ${modelo.banos}B`;
    return `<div class="pf-presentacion">
        <figure class="pf-lamina">
            <div class="pf-lamina__encabezado"><span>PLANTA AMOBLADA</span><span>${modelo.codigo}</span></div>
            ${planta(modelo)}
            <figcaption>Distribución referencial · No apta para construcción</figcaption>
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

    destino.innerHTML = `<div class="pf-selector">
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

    function seleccionar(anunciar = false) {
        const modelo = modelos.find(m => m.codigo === select.value) || modelos[0];
        ficha.innerHTML = panel(modelo);
        if (anunciar) estado.textContent = `Mostrando ${modelo.nombre}, ${modelo.dormitorios} dormitorios y ${modelo.banos} baños.`;
        ficha.querySelector('[data-ampliar-planta]').addEventListener('click', () => {
            dialog.querySelector('h2').textContent = `Planta ampliada · ${modelo.nombre}`;
            dialog.querySelector('.pf-dialog__plano').innerHTML = planta(modelo);
            dialog.showModal();
        });
    }

    select.addEventListener('change', () => seleccionar(true));
    seleccionar();
}
