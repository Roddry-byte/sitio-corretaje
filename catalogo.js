import { norm } from './utils.js';

const endpoint = new URL('./api/propiedades', import.meta.url);
let modoEstatico = false;
let datosDemo;

export async function buscarPropiedades(filtros = {}, { signal } = {}) {
    if (!modoEstatico) {
        const url = new URL(endpoint);
        for (const [campo, valor] of Object.entries(filtros)) {
            if (valor) url.searchParams.set(campo, valor);
        }
        const respuesta = await fetch(url, { signal });
        if (respuesta.ok) return respuesta.json();
        if (respuesta.status !== 404) {
            throw new Error('No pudimos consultar el catálogo. Revisa la conexión y vuelve a buscar.');
        }
        modoEstatico = true;
    }

    if (!datosDemo) {
        datosDemo = fetch(new URL('./datos/propiedades-demo.json', import.meta.url))
            .then(respuesta => {
                if (!respuesta.ok) throw new Error('No pudimos cargar el catálogo de ejemplo.');
                return respuesta.json();
            }).catch(error => {
                datosDemo = undefined;
                throw error;
            });
    }
    const todas = await datosDemo;
    const q = norm(filtros.q);
    const propiedades = todas.filter(p => (!filtros.codigo || p.id === filtros.codigo.toUpperCase())
        && (!filtros.operacion || p.operacion === filtros.operacion)
        && (!filtros.tipo || p.tipo === filtros.tipo)
        && (!q || norm(`${p.titulo} ${p.comuna} ${p.tipo} ${p.id}`).includes(q)));
    return { origen: 'demo', propiedades };
}
