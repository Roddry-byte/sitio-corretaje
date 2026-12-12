SELECT p.codigo AS id, p.titulo, p.comuna, p.operacion, p.tipo, p.precio,
       p.superficie_util AS "superficieUtil", p.terraza, p.dormitorios, p.banos,
       p.estacionamientos, p.bodegas, p.descripcion, p.detalles, p.destacada,
       CASE WHEN p.latitud IS NOT NULL THEN ARRAY[p.latitud, p.longitud] END AS coords,
       ARRAY(SELECT f.ruta FROM fotos_propiedad AS f WHERE f.codigo = p.codigo ORDER BY f.posicion) AS imagenes
FROM propiedades AS p
WHERE (%(operacion)s = '' OR p.operacion = %(operacion)s)
  AND (%(tipo)s = '' OR p.tipo = %(tipo)s)
  AND (%(codigo)s = '' OR p.codigo = %(codigo)s)
  AND (%(q)s = '' OR strpos(
      translate(lower(concat_ws(' ', p.titulo, p.comuna, p.tipo, p.codigo)), 'áéíóúüñÁÉÍÓÚÜÑ', 'aeiouunaeiouun'),
      %(q)s
  ) > 0)
ORDER BY p.codigo;
