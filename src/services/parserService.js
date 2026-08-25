export function procesarMensaje(texto) {
  const txt = texto.trim().toLowerCase();

  if (txt.includes('resumen') || txt.includes('saldo') || txt.includes('cuanto he gastado')) {
    return { accion: 'CONSULTAR_RESUMEN' };
  }

  const regexGasto = /(?:gaste|gasto|pague)\s+(\d+(?:\.\d+)?)\s*(?:en|de)?\s*(.*)/i;
  const regexIngreso = /(?:ingreso|ingresé|gane|recibi)\s+(\d+(?:\.\d+)?)\s*(?:en|de|por)?\s*(.*)/i;

  let match = txt.match(regexGasto);
  if (match) {
    return {
      accion: 'REGISTRAR',
      tipo: 'GASTO',
      monto: parseFloat(match[1]),
      descripcion: match[2] || 'Varios',
    };
  }

  match = txt.match(regexIngreso);
  if (match) {
    return {
      accion: 'REGISTRAR',
      tipo: 'INGRESO',
      monto: parseFloat(match[1]),
      descripcion: match[2] || 'Varios',
    };
  }

  return { accion: 'DESCONOCIDO' };
}