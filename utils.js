export const $ = (selector, context = document) =>
    (context?.querySelector ? context.querySelector(selector) : null);

export const $$ = (selector, context = document) =>
    context?.querySelectorAll ? Array.from(context.querySelectorAll(selector)) : [];

export const norm = (value = "") =>
    value
        .toString()
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");

export const CLP = (amount) =>
    Number(amount || 0).toLocaleString("es-CL");

export const validateEmail = (email) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

// Base fija para convertir el catálogo de demostración sin modificar los valores originales.
export const UF_REFERENCIA = Object.freeze({
    valor: 41525.97,
    fecha: '12/12/2026',
    fuente: 'https://www.sii.cl/valores_y_fechas/uf/uf2026.htm'
});
const formatoUF = new Intl.NumberFormat('es-CL', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const formatearUF = precioCLP => 'UF ' + formatoUF.format(Number(precioCLP) / UF_REFERENCIA.valor);
