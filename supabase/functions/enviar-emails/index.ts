// Envía los emails en cola a través del script de Google Apps Script de la cuenta de Gmail de la escuela.
import { cors, json, servicio, esAdmin, config } from '../_shared/comun.ts';
import { emTexto } from '../_shared/emails.js';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (!(await esAdmin(req))) return json({ error: 'Solo el administrador puede enviar emails' }, 401);

  const url = await config('APPS_SCRIPT_URL');
  const secreto = await config('APPS_SCRIPT_SECRETO');
  if (!url || !secreto) return json({ error: 'Falta configurar la URL o el secreto del script de Gmail' }, 500);

  const sb = servicio();
  const { data: aj } = await sb.from('ajustes').select('escuela, remitente').eq('id', 1).single();
  const { data: cola, error } = await sb.from('emails').select('*').eq('estado', 'en_cola').order('creado').limit(40);
  if (error) return json({ error: error.message }, 500);
  if (!cola?.length) return json({ enviados: 0, errores: 0 });

  const escuela = aj?.escuela ?? 'Escuela de Pádel';
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      secreto,
      emails: cola.map((m) => ({ id: m.id, to: m.destinatario, subject: m.asunto, body: m.cuerpo, html: m.html || emTexto(m.asunto, m.cuerpo, escuela), fromName: escuela, replyTo: aj?.remitente }))
    }),
    redirect: 'follow'
  });
  let r: { ok: boolean; error?: string; resultados?: { id: string; ok: boolean; error?: string }[]; cuotaRestante?: number };
  try { r = await res.json(); } catch { return json({ error: 'El script de Gmail no respondió con JSON. Revisa la implementación.' }, 502); }
  if (!r.ok) return json({ error: r.error ?? 'Error en el script de Gmail' }, 502);

  let enviados = 0, errores = 0;
  for (const x of r.resultados ?? []) {
    if (x.ok) { enviados++; await sb.from('emails').update({ estado: 'enviado', enviado: new Date().toISOString(), error: null }).eq('id', x.id); }
    else { errores++; await sb.from('emails').update({ estado: 'error', error: x.error }).eq('id', x.id); }
  }
  return json({ enviados, errores, cuotaRestante: r.cuotaRestante });
});
