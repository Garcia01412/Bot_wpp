import { supabase } from '../config/supabase.js';

export async function registrarMovimiento({ monto, descripcion, tipo, categoriaNombre }) {
  let categoria_id = null;

  if (categoriaNombre) {
    const { data: cat } = await supabase
      .from('categorias')
      .select('id')
      .ilike('nombre', categoriaNombre)
      .maybeSingle();

    if (cat) categoria_id = cat.id;
  }

  if (!categoria_id) {
    const nombreDefault = tipo === 'INGRESO' ? 'Otros Ingresos' : 'Otros';
    const { data: catDef } = await supabase
      .from('categorias')
      .select('id')
      .ilike('nombre', nombreDefault)
      .maybeSingle();

    if (catDef) categoria_id = catDef.id;
  }

  const { data, error } = await supabase
    .from('transacciones')
    .insert([{ monto, descripcion, tipo, categoria_id }])
    .select();

  if (error) throw error;
  return data[0];
}

export async function obtenerResumenMes() {
  const inicioMes = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString();

  const { data, error } = await supabase
    .from('transacciones')
    .select('monto, tipo')
    .gte('fecha', inicioMes);

  if (error) throw error;

  let gastos = 0;
  let ingresos = 0;

  (data || []).forEach((t) => {
    if (t.tipo === 'GASTO') gastos += Number(t.monto);
    if (t.tipo === 'INGRESO') ingresos += Number(t.monto);
  });

  return { gastos, ingresos, balance: ingresos - gastos };
}