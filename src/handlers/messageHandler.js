import { procesarMensaje } from '../services/parserService.js';
import { registrarMovimiento, obtenerResumenMes } from '../services/databaseService.js';

const GRUPO_FINANZAS_ID = '120363414508452144@g.us';

export async function manejarMensaje(sock, msg) {
  const texto = msg.message?.conversation || msg.message?.extendedTextMessage?.text;
  const remitente = msg.key.remoteJid;

  if (!texto || remitente !== GRUPO_FINANZAS_ID) return;

  const comando = procesarMensaje(texto);

  try {
    if (comando.accion === 'REGISTRAR') {
      await registrarMovimiento({
        monto: comando.monto,
        descripcion: comando.descripcion,
        tipo: comando.tipo,
      });

      const formatoMonto = new Intl.NumberFormat('es-CO', { 
        style: 'currency', 
        currency: 'COP', 
        maximumFractionDigits: 0 
      }).format(comando.monto);

      await sock.sendMessage(remitente, {
        text: `✅ *${comando.tipo === 'GASTO' ? 'Gasto' : 'Ingreso'} registrado*\n💵 Monto: ${formatoMonto}\n📝 Detalle: ${comando.descripcion}`,
      });
    } else if (comando.accion === 'CONSULTAR_RESUMEN') {
      const resumen = await obtenerResumenMes();
      const fmt = (val) => new Intl.NumberFormat('es-CO', { 
        style: 'currency', 
        currency: 'COP', 
        maximumFractionDigits: 0 
      }).format(val);

      const respuesta = `📊 *Resumen del Mes*\n\n🔴 Gastos: ${fmt(resumen.gastos)}\n🟢 Ingresos: ${fmt(resumen.ingresos)}\n💰 Balance: ${fmt(resumen.balance)}`;
      await sock.sendMessage(remitente, { text: respuesta });
    } else {
      await sock.sendMessage(remitente, {
        text: '❓ No entendí el mensaje.\nPrueba escribiendo:\n- *"Gasté 25000 en almuerzo"*\n- *"Ingreso 1500000 pago"*\n- *"Resumen"*',
      });
    }
  } catch (error) {
    console.error('Error procesando mensaje:', error);
    await sock.sendMessage(remitente, { text: '⚠️ Ocurrió un error al procesar tu solicitud.' });
  }
}