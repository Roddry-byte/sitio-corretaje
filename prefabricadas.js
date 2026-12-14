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

const escala = 80;
let laminaSecuencia = 0;
const line = (x1, y1, x2, y2, cls) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${cls}"/>`;
const wall = ([x1, y1, x2, y2], cls) => line(x1 * escala, y1 * escala, x2 * escala, y2 * escala, cls);
const rect = (x, y, w, h, tipo, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" class="${tipo}"/>`;
const at = (x, y, contenido, giro = 0) => `<g transform="translate(${x} ${y}) rotate(${giro})">${contenido}</g>`;
const dot = (x, y, r, estilo) => `<circle cx="${x}" cy="${y}" r="${r}" class="${estilo}"/>`;
const ellipse = (x,y,rx,ry,estilo) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" class="${estilo}"/>`;
const trazos = (d, cls) => `<path d="${d}" class="${cls}"/>`;

function cama(ancho) {
    return [
        rect(2, 3, ancho + 4, 160, 'pf-art-shadow', 4),
        rect(0, 0, ancho + 4, 160, 'pf-art-wood', 4),
        rect(3, 8, ancho - 2, 149, 'pf-art-linen', 5),
        rect(0, 0, ancho + 4, 10, 'pf-art-joinery', 2),
        ...(ancho > 90
            ? [rect(11, 16, (ancho - 28) / 2, 25, 'pf-art-pillow', 5), rect(ancho / 2 + 3, 16, (ancho - 28) / 2, 25, 'pf-art-pillow', 5)]
            : [rect(10, 16, ancho - 16, 25, 'pf-art-pillow', 5)]),
        rect(3, 45, ancho - 2, 105, 'pf-art-fabric', 5),
        rect(3, 45, ancho - 2, 15, 'pf-art-pillow', 2),
        rect(3, 128, ancho - 2, 15, 'pf-art-throw', 1),
        line(9, 66, ancho - 5, 66, 'pf-art-detail'),
    ].join('');
}

const velador = () => rect(0, 0, 29, 31, 'pf-art-wood', 2) + dot(14.5, 15.5, 8, 'pf-art-linen') + dot(14.5, 15.5, 3, 'pf-art-artifact');
const armario = h => rect(0, 0, 43, h, 'pf-art-joinery', 1) + line(22, 0, 22, h, 'pf-art-detail') + line(16, h*.47, 16, h*.55, 'pf-art-metal') + line(28, h*.47, 28, h*.55, 'pf-art-metal');
const plantaMaceta = () => dot(0, 0, 13, 'pf-art-wood') + dot(0,0,9,'pf-art-leaf') + trazos('M-7 1Q-6 -8 5 -7Q9 2 -1 8M1 -6L-1 8','pf-art-plant-detail');

function sofa(ancho) {
    const k = (ancho - 23) / 3;
    return rect(0, 0, ancho, 65, 'pf-art-fabric', 9)
        + rect(7, 4, ancho - 14, 14, 'pf-art-pillow', 5)
        + rect(4, 17, 11, 41, 'pf-art-pillow', 4)
        + rect(ancho - 15, 17, 11, 41, 'pf-art-pillow', 4)
        + [0,1,2].map(i=>rect(15 + i*k,19,k-3,36,'pf-art-pillow',5)).join('')
        + at(22, 23, rect(0, 0, 18, 16, 'pf-art-throw', 3), -14)
        + at(ancho - 41, 32, rect(0, 0, 16, 15, 'pf-art-throw', 3), 14);
}

function living(w) {
    const ancho = w < 260 ? 142 : 174;
    const tx = w < 260 ? 82 : w > 400 ? 305 : 220;
    const ty = w < 260 ? 197 : w > 400 ? 75 : 115;
    const sx = 16, sy = 19;
    return at(sx,sy,rect(15,49,ancho-14,w<260?84:100,'pf-art-rug',5)
        + line(18, 120, ancho - 5,120,'pf-art-detail')
        + sofa(ancho)
        + rect(43,82,64,34,'pf-art-wood',13)
        + rect(55,91,16,10,'pf-art-joinery',1)
        + dot(93,99,5,'pf-art-linen')
        + at(ancho+19,17,plantaMaceta())
        + rect(48,w < 260 ? 135 : 151,65,14,'pf-art-joinery',2)
        + line(57,w < 260 ? 141 : 157,104,w < 260 ? 141 : 157,'pf-art-metal'))
    + at(tx,ty,dining(w > 400 ? 4 : w < 260 ? 2 : 4));
}

function dining(cupos) {
    const ancho = cupos === 2 ? 62 : 86, alto = 61;
    return rect(-12,-12,ancho+24,alto+24,'pf-art-rug',5)
        + (cupos === 2 ? [-12, ancho-3].map(x=>rect(x,22,16,21,'pf-art-chair',5)).join('')
            : [5,52].map(x=>rect(x,-10,22,17,'pf-art-chair',4)+rect(x,54,22,17,'pf-art-chair',4)).join(''))
        + rect(0,0,ancho,alto,'pf-art-wood',10)
        + ellipse(ancho*.5,29,10,6,'pf-art-linen')
        + line(6, 47, ancho-6,47,'pf-art-detail');
}

function meson(w, h) {
    const ancho = Math.min(177, w - 31);
    const largo = Math.min(132, h - 61);
    return rect(0,0,ancho,44,'pf-art-counter',2)
        + rect(ancho-44,44,44,largo-44,'pf-art-counter',2)
        + line(47,0,47,44,'pf-art-detail') + line(ancho-44,44,ancho,44,'pf-art-detail')
        + rect(14,10,37,23,'pf-art-metal-surface',3)
        + rect(19,13,27,16,'pf-art-linen',4)
        + trazos('M29 13V7q0-4 5-4h4','pf-art-metal')
        + rect(ancho-82,8,40,27,'pf-art-dark',2)
        + [0,1,2,3].map(k=>dot(ancho-72+(k%2)*17,16+Math.floor(k/2)*11,4,'pf-art-ring')).join('')
        + rect(ancho-40,largo-42,36,36,'pf-art-linen',2)
        + line(ancho-13,largo-38,ancho-13,largo-10,'pf-art-detail');
}

function banoChico(w,h,nombre) {
    const ducha = rect(0,0,60,62,'pf-art-shower',2)
        + line(2,2,58,60,'pf-art-faint') + line(58,2,2,60,'pf-art-faint')
        + dot(30,31,6,'pf-art-metal-surface') + trazos('M2 60h29m29 0V20','pf-art-metal');
    const wc = rect(5,0,24,14,'pf-art-linen',3)
        + ellipse(17,29,15,20,'pf-art-linen') + ellipse(17,28,9,12,'pf-art-shower');
    const lavamanos = rect(0,0,35,42,'pf-art-joinery',2) + ellipse(17.5,23,12,12,'pf-art-linen') + dot(17.5,9,2,'pf-art-artifact');
    if (nombre === 'Baño 1') {
        return at(w-71,h-74,ducha) + at(17,h-62,wc) + at(w-49,17,lavamanos);
    }
    if (nombre === 'Baño 2') {
        return at(w-71,12,ducha) + at(w-61,h-63,wc) + at(16,h-53,lavamanos);
    }
    return at(13,13,ducha) + at(w-59,13,wc) + at(w-54,h-61,lavamanos);
}

function muebles(tipo, w, h, nombre) {
    const dormir = tipo === 'doble' || tipo === 'individual';
    if (dormir) {
        const doble = tipo === 'doble';
        const wCama = doble ? 117 : 75;
        return at(18,17,rect(10,18,wCama+14,142,'pf-art-rug',5)+cama(wCama))
            + at(25 + wCama,23,velador())
            + at(w - 56,14,armario(91));
    }
    if (tipo === 'estar') return living(w);
    if (tipo === 'cocina') return at(18,16,meson(w,h));
    if (tipo === 'bano') return banoChico(w,h,nombre);
    return '';
}

function ambiente([nombre, tipo, x, y, w, h], ids) {
    const sx=x*escala, sy=y*escala, ancho=w*escala, alto=h*escala;
    const tipoSuelo = /cocina|bano/.test(tipo) ? 'azulejo' : 'madera';
    const paso = tipo === 'pasillo';
    const labelY = paso ? alto / 2 + 5 : (tipo === 'bano' && nombre === 'Baño 1' ? 43 : alto - 25);
    const labelX = tipo === 'doble' || tipo === 'individual' ? ancho*.43 : ancho*.5;
    return `<g transform="translate(${sx} ${sy})">
        <rect width="${ancho}" height="${alto}" class="pf-arq-suelo pf-arq-suelo--${tipo}"/>
        <rect width="${ancho}" height="${alto}" fill="url(#${ids}-${tipoSuelo})"/>
        <g aria-hidden="true">${muebles(tipo, ancho, alto, nombre)}</g>
        <text x="${labelX}" y="${labelY}" text-anchor="middle" class="pf-arq-rotulo">${nombre}</text>
    </g>`;
}

function puerta([x,y,eje,giro]) {
    const largo = Math.abs(giro)*escala, signo=Math.sign(giro);
    const abierta = eje === 'R' ? `0 ${signo*largo}` : `${signo*largo} 0`;
    const cerrada = eje === 'R' ? `${largo} 0` : `0 ${largo}`;
    const sentido = (eje === 'R' ? giro > 0 : giro < 0) ? 1 : 0;
    return `<g transform="translate(${x*escala} ${y*escala})">
        <path d="M${cerrada}A${largo} ${largo} 0 0 ${sentido} ${abierta}" class="pf-arq-giro"/>
        <path d="M0 0L${abierta}" class="pf-arq-hoja"/>
    </g>`;
}

function planta(modelo) {
    const [ancho, fondo] = modelo.medidas, w=ancho*escala, h=fondo*escala;
    const [ini, fin] = modelo.acceso;
    const ids = 'pf-lamina-' + (++laminaSecuencia);
    const habit = modelo.ambientes.map(([nombre])=>nombre).join(', ');
    const eje = (ini+fin)/2*escala;
    const ext = [[0,fondo,0,0],[0,0,ancho,0],[ancho,0,ancho,fondo],[0,fondo,ini,fondo],[fin,fondo,ancho,fondo]];
    const ventanas = modelo.ventanas.map(([x1,y1,x2,y2])=>{
        const pp=[x1*escala,y1*escala,x2*escala,y2*escala];
        return line(...pp,'pf-arq-ventana-marco')+line(...pp,'pf-arq-ventana-cristal')+line(...pp,'pf-arq-ventana-eje');
    }).join('');
    const d = -26;
    const cotas = [
        line(0, d, w, d, 'pf-arq-cota'), line(0, d-9, 0, -8, 'pf-arq-cota'), line(w, d-9, w, -8, 'pf-arq-cota'),
        line(d,0,d,h,'pf-arq-cota'), line(d-9,0,-8,0,'pf-arq-cota'), line(d-9,h,-8,h,'pf-arq-cota'),
        ...[[0,d],[w,d],[d,0],[d,h]].map(([x,y])=>line(x-5,y+5,x+5,y-5,'pf-arq-cota-tick')),
    ].join('');
    return `<svg class="pf-dibujo pf-arq" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w+108} ${h+192}" role="img" aria-labelledby="${ids}-titulo ${ids}-desc">
        <title id="${ids}-titulo">Planta amoblada · ${modelo.nombre}</title>
        <desc id="${ids}-desc">Distribución referencial con ${habit}. Medidas exteriores aproximadas: ${ancho} por ${fondo} metros. No apta para construcción.</desc>
        <defs>
            <pattern id="${ids}-madera" x="0" y="0" width="78" height="34" patternUnits="userSpaceOnUse">
                <path d="M0 0h78M0 17h78M23 0v17M54 17v17" class="pf-arq-textura"/>
                <path d="M5 8q13 2 22 1m13-3q11 3 20 1M8 27q12 2 25 0m26 2q9-2 16-1" class="pf-arq-veta"/>
            </pattern>
            <pattern id="${ids}-azulejo" x="3" y="2" width="24" height="24" patternUnits="userSpaceOnUse">
                <path d="M0 0h24v24" class="pf-arq-baldosa"/>
            </pattern>
        </defs>
        <rect x="1" y="1" width="${w+106}" height="${h+190}" rx="5" class="pf-arq-lamina"/>
        <text x="25" y="28" class="pf-arq-titular">DIAGRAMA DE DISTRIBUCIÓN</text>
        <text x="${w+82}" y="28" text-anchor="end" class="pf-arq-titular">${modelo.codigo} / A-01</text>
        ${line(25,39,w+83,39,'pf-arq-regla')}
        <g transform="translate(66 81)">
            <rect x="3" y="5" width="${w+7}" height="${h+8}" rx="3" class="pf-arq-huella"/>
            ${modelo.ambientes.map(hab=>ambiente(hab,ids)).join('')}
            ${ext.map(seg=>wall(seg,'pf-arq-muro-ext')).join('')}
            ${modelo.muros.map(seg=>wall(seg,'pf-arq-muro-int')).join('')}
            ${ext.map(seg=>wall(seg,'pf-arq-muro-centro-ext')).join('')}
            ${modelo.muros.map(seg=>wall(seg,'pf-arq-muro-centro-int')).join('')}
            ${ventanas}
            ${modelo.puertas.map(puerta).join('')}
            ${cotas}
            <text x="${w/2}" y="-34" text-anchor="middle" class="pf-arq-medida">${ancho} m</text>
            <text transform="translate(-34 ${h/2}) rotate(-90)" text-anchor="middle" class="pf-arq-medida">${fondo} m</text>
            <path d="M${eje} ${h+12}l-5 7h10z" class="pf-arq-acceso"/>
            <text x="${eje}" y="${h+37}" text-anchor="middle" class="pf-arq-titular">ACCESO</text>
        </g>
        ${line(25,h+135,w+83,h+135,'pf-arq-regla')}
        <g transform="translate(25 ${h+153})">
            ${rect(0,0,80,7,'pf-arq-barra-a')}${rect(80,0,80,7,'pf-arq-barra-b')}
            <text x="0" y="24" class="pf-arq-pie">0</text><text x="80" y="24" text-anchor="middle" class="pf-arq-pie">1</text><text x="160" y="24" text-anchor="end" class="pf-arq-pie">2 m</text>
        </g>
        <text x="${w+82}" y="${h+164}" text-anchor="end" class="pf-arq-pie">ESCALA GRÁFICA REFERENCIAL</text>
    </svg>`;
}

// Renders conceptuales: los acabados, vanos y paisaje son solo referenciales.
const fachadas = {
    'PF-36': { archivo: 'prefab-coigue-36.webp', descripcion: 'Cabaña compacta revestida en madera con cubierta oscura a dos aguas.' },
    'PF-54': { archivo: 'prefab-roble-54.webp', descripcion: 'Casa rectangular de una planta con fachada azul pizarra y entrada enmarcada en madera.' },
    'PF-72': { archivo: 'prefab-arrayan-72.webp', descripcion: 'Casa familiar de una planta con acabado verde grisáceo, ventanal a la izquierda y acceso central.' },
};

function exterior(modelo, miniatura = false) {
    const imagen = fachadas[modelo.codigo];
    return `<img class="pf-exterior" src="./imagenes/${imagen.archivo}" alt="Exterior referencial de ${modelo.nombre}. ${imagen.descripcion}"
        width="1440" height="960" ${miniatura ? 'loading="lazy"' : ''} decoding="async" />`;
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
