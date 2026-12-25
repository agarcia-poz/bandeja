// Plantilla común de los emails y redacción del aviso de pago (la usan `automatico` y `enviar-emails`).
// El bloque entre las marcas >>> y <<< está copiado tal cual en index.html, para que el aviso que envía
// el servidor y el que se envía a mano desde la app sean iguales. Si cambias uno, copia el otro.

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtEur = (n) => n.toLocaleString('es-ES', { style: 'currency', currency: 'EUR', minimumFractionDigits: n % 1 ? 2 : 0 });

/* >>> PLANTILLA DE EMAILS (copia idéntica en supabase/functions/_shared/emails.js) */
const WEB_URL = 'https://agarcia-poz.github.io/bandeja/';
const EC = { court: '#1A4EBA', ball: '#D6EA28', bg: '#ECF2FA', ink: '#0C1B38', muted: '#52637F', line: '#D0DBEC', ok: '#16915C', bad: '#D2303C',
  z: ['#94A3BE', '#3B82F6', '#16A36A', '#EE960A', '#E23C48'], zt: ['#D5DCE8', '#BFDBFE', '#BBF7D0', '#FED7AA', '#FECACA'], zd: ['#1E293B', '#1E3A8A', '#14532D', '#7C2D12', '#7F1D1D'] };
const EF = { d: "'Saira Condensed','Arial Narrow',Arial,sans-serif", t: "Figtree,'Segoe UI',Helvetica,Arial,sans-serif" };   // las letras de la app; donde no se pueden cargar (Gmail), la segunda opción
const nClases = n => `${n} ${n === 1 ? 'clase' : 'clases'}`;
/* Piezas: cada una devuelve una fila de la tabla principal. Reciben HTML ya escapado. */
const emTit = (t, sub = '') => `<tr><td style="padding:22px 24px 6px"><div style="font-family:${EF.d};font-size:22px;font-weight:700;line-height:1.15;color:${EC.ink}">${t}</div>${sub ? `<div style="font-size:12.5px;line-height:1.45;color:${EC.muted};padding-top:2px">${sub}</div>` : ''}</td></tr>`;
const emTxt = xs => `<tr><td style="padding:16px 24px 0;font-size:15.5px;line-height:1.55">${xs.filter(Boolean).map((x, i, l) => `<p style="margin:0 0 ${i === l.length - 1 ? 0 : 12}px">${x}</p>`).join('')}</td></tr>`;
const emBoton = t => `<tr><td style="padding:20px 24px 24px"><a href="${WEB_URL}" style="display:inline-block;background:${EC.court};color:#ffffff;text-decoration:none;font-weight:700;font-size:15px;padding:12px 20px;border-radius:999px">${t}</a></td></tr>`;
const emDatos = filas => `<tr><td style="padding:16px 24px 0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid ${EC.line};border-radius:14px;border-collapse:separate">${filas.map(([l, v], i) => { const b = i ? `border-top:1px solid ${EC.line};` : ''; return `<tr><td style="${b}padding:11px 14px;font-size:14px;color:${EC.muted}">${l}</td><td align="right" style="${b}padding:11px 14px;font-size:15px;font-weight:700">${v}</td></tr>`; }).join('')}</table></td></tr>`;
/* Las bolas de la app: amarilla = clase disponible; hueca con borde rojo = clase pendiente de pago */
const emBolas = (n, debe) => Array.from({ length: Math.min(n, 10) }, () => `<span style="display:inline-block;width:14px;height:14px;border-radius:14px;margin:0 5px 0 0;font-size:0;line-height:0;${debe ? `border:2px dashed ${EC.bad}` : `background:${EC.ball};border:2px solid ${EC.ball}`}">&nbsp;</span>`).join('') + (n > 10 ? `<span style="font-size:13px;color:${EC.muted}">+${n - 10}</span>` : '');
const emSaldo = s => s ? `<tr><td style="padding:16px 24px 0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${EC.bg};border-radius:14px"><tr><td width="1%" style="padding:12px 0 12px 18px;font-family:${EF.d};font-size:46px;font-weight:700;line-height:1;color:${s < 0 ? EC.bad : EC.ink}">${Math.abs(s)}</td><td style="padding:12px 18px 12px 14px"><div style="font-size:15px;font-weight:700;padding-bottom:6px">${s < 0 ? (s === -1 ? 'clase pendiente de pago' : 'clases pendientes de pago') : (s === 1 ? 'clase disponible' : 'clases disponibles')}</div><div style="line-height:18px">${emBolas(Math.abs(s), s < 0)}</div></td></tr></table></td></tr>` : '';
const emOpciones = ops => `<tr><td style="padding:0 24px">${ops.map(o => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:10px;border:1px solid ${EC.line};border-radius:14px;border-collapse:separate"><tr><td style="padding:13px 8px 13px 16px"><div style="font-size:16px;font-weight:700;line-height:1.3">${o.t}</div><div style="font-size:13.5px;line-height:1.45;color:${EC.muted};padding-top:2px">${o.d}</div></td><td align="right" style="padding:13px 16px 13px 8px;font-family:${EF.d};font-size:28px;font-weight:700;line-height:1;white-space:nowrap;color:${EC.court}">${fmtEur(o.p)}</td></tr></table>`).join('')}</td></tr>`;
/* Marco de todos los emails: cabecera azul pista con el icono, línea amarilla bola, contenido y pie */
function emMarco({ escuela, titulo, sub = '', previa = '', filas, pie = '' }) {
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light">
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;600;700;800&amp;family=Saira+Condensed:wght@700;800&amp;display=swap"><style>@media (max-width:480px){.em4{display:block !important;float:left;width:50% !important;box-sizing:border-box}}</style><!--[if mso]><style>*{font-family:Arial,sans-serif !important}</style><![endif]--></head>
  <body style="margin:0;padding:0;background:${EC.bg};font-family:${EF.t};color:${EC.ink}">${previa ? `<div style="display:none;max-height:0;overflow:hidden;opacity:0">${previa}</div>` : ''}
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${EC.bg};padding:20px 10px"><tr><td align="center">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:18px;overflow:hidden;font-family:${EF.t};color:${EC.ink};text-align:left">
    <tr><td style="background:${EC.court};padding:20px 24px 22px;color:#ffffff"><table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="padding-right:10px"><img src="${WEB_URL}icon-192.png" width="34" height="34" alt="" style="display:block;border:0;border-radius:10px"></td><td style="font-size:14px;font-weight:600;color:#ffffff">${esc(escuela)}</td></tr></table>
      <div style="font-family:${EF.d};font-size:30px;font-weight:700;line-height:1.1;padding-top:14px">${titulo}</div>${sub ? `<div style="font-size:14.5px;line-height:1.4;padding-top:6px;color:#E4ECFB">${sub}</div>` : ''}</td></tr>
    <tr><td style="height:6px;background:${EC.ball};font-size:0;line-height:0">&nbsp;</td></tr>
    ${filas}
    <tr><td style="padding:14px 24px 18px;background:#F6F9FD;border-top:1px solid ${EC.line};font-size:12px;line-height:1.5;color:${EC.muted}">${pie ? `${pie}<br><br>` : ''}${esc(escuela)}. Si tienes cualquier duda, responde a este correo.</td></tr>
  </table></td></tr></table></body></html>`;
}
/* Email a partir de un texto sin formato (solo si algún mensaje llega sin su propio diseño) */
const emTexto = (asunto, cuerpo, escuela) => emMarco({ escuela, titulo: esc(asunto), filas: emTxt(esc(cuerpo).split(/\n{2,}/).map(p => p.replace(/\n/g, '<br>'))) + emBoton('Abrir la app') });
/* Aviso de pago. saldo < 0: clases pendientes. hoy: hora de la clase si es hoy y aún no ha empezado; proxima: fecha de la siguiente.
   Un bono paga primero las clases pendientes (así lo cuenta la app) y el resto queda para las siguientes. */
function emailAviso({ nombre, saldo, precios, escuela, hoy = null, proxima = null }) {
  const debe = Math.max(0, -saldo), { suelta, mes, tri } = precios;
  const cubre = n => { const r = n - debe, pend = debe === 1 ? 'la clase pendiente' : `las ${debe} pendientes`;
    return r < 0 ? `Cubre ${n} de las ${debe} pendientes; ${r === -1 ? 'quedaría 1' : `quedarían ${-r}`} por pagar.` : !r ? `Pagas ${pend}${hoy ? '; la de hoy quedaría por pagar.' : ' y te quedas al día.'}`
      : `Pagas ${pend} y ${r} por adelantado${!hoy ? '' : r === 1 ? ': la de hoy' : ', empezando por la de hoy'}.`; };
  const bono = n => debe ? cubre(n) : saldo ? `${n} clases más, a continuación de ${saldo === 1 ? 'la que te queda' : 'las que te quedan'}.` : hoy ? `La de hoy y ${n - 1} más.` : `Para tus próximas ${n} clases.`;
  const bonos = [{ t: 'Bono de 4 clases', d: bono(4), p: mes }, { t: 'Bono de 10 clases', d: bono(10), p: tri }];
  const ops = (debe ? [{ t: debe === 1 ? 'Pagar la clase pendiente' : `Pagar las ${debe} clases pendientes`, p: debe * suelta,
      d: `${debe > 1 ? `${nClases(debe)} × ${fmtEur(suelta)}.` : 'Te quedas al día.'}${hoy ? ` Si añades la de hoy, serían ${debe + 1}: ${fmtEur((debe + 1) * suelta)}.` : debe > 1 ? ' Te quedas al día.' : ''}` }, ...bonos]
    : [...bonos, { t: 'Clase suelta', d: saldo ? 'Una clase más.' : hoy ? 'Solo la de hoy.' : 'Solo la próxima.', p: suelta }]).filter(o => o.p > 0);
  const cita = hoy ? `Hoy a las ${hoy} nos vemos en la pista.` : proxima ? `Tu próxima clase es el ${proxima}.` : '';
  const que = debe ? ['Repasando los bonos hemos visto que tienes ', `${nClases(debe)} ${debe === 1 ? 'pendiente' : 'pendientes'} de pago`, `. Es fácil que se pase. Puedes pagar solo ${debe === 1 ? 'esa clase' : 'las pendientes'} o aprovechar y dejar también clases pagadas por adelantado: lo que mejor te venga.`]
    : !saldo ? ['Ya has usado ', 'todas las clases que tenías pagadas', `${hoy ? ', así que la de hoy está por pagar' : ''}. Elige cómo prefieres seguir.`]
    : saldo === 1 && hoy ? ['La clase de hoy es ', 'la última que tienes pagada', '. Para seguir sin cortes, puedes renovar cuando quieras.']
    : ['Te ', `${saldo === 1 ? 'queda' : 'quedan'} ${nClases(saldo)} de tu bono`, '. Para seguir sin cortes, puedes renovar cuando quieras.'];
  const subject = `${nombre}, ${debe ? `tienes ${que[1]}` : !saldo ? 'has terminado tu bono' : saldo === 1 && hoy ? 'hoy es la última clase de tu bono' : `te ${que[1]}`}`;
  const adelanto = debe && suelta > 0 ? `Las clases por adelantado se van descontando según se van dando. Si prefieres adelantar otro número de clases, son ${fmtEur(suelta)} cada una.` : '';
  const como = 'Puedes pagar por Bizum, por transferencia o en efectivo en la pista.', duda = debe ? 'Si ya lo has pagado o hay algo que no te cuadra, responde a este correo y lo miramos.' : '';
  const adios = hoy ? '¡Nos vemos en un rato!' : '¡Nos vemos en pista!', elige = debe ? 'Elige cómo prefieres pagar' : 'Opciones para renovar';
  const html = emMarco({ escuela, previa: esc(`${cita} ${que.join('')}`.trim()),
    titulo: esc(debe ? `Hola, ${nombre}: ¿nos ponemos al día?` : !saldo ? `Hola, ${nombre}: has terminado tu bono` : `Hola, ${nombre}: tu bono se acaba pronto`), sub: esc(cita),
    filas: emTxt([`${esc(que[0])}<strong>${esc(que[1])}</strong>${esc(que[2])}`]) + emSaldo(saldo) + emTit(elige) + emOpciones(ops) + emTxt([adelanto, como, duda, `<strong>${adios}</strong>`]) + emBoton('Ver mi bono en la app') });
  const body = [`Hola, ${nombre}:`, [cita, que.join('')].filter(Boolean).join(' '), `${elige}:\n${ops.map(o => `· ${o.t}: ${fmtEur(o.p)}. ${o.d}`).join('\n')}`, adelanto, [como, duda].filter(Boolean).join(' '), `Tu bono, en la app: ${WEB_URL}`, `${adios}\n${escuela}`].filter(Boolean).join('\n\n');
  return { subject, body, html };
}
/* <<< PLANTILLA DE EMAILS */

export { emTexto, emailAviso };
