#!/usr/bin/env node
// Plantillas de imágenes para redes de Farías Finanzas.
// Uso:  node redes-plantillas/render.js especificacion.json carpeta-de-salida
// La especificación es una lista de piezas; cada una genera un PNG (ver README.md).
'use strict';
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const DIR = __dirname;
const RAIZ = path.resolve(DIR, '..');
const FS = path.join(DIR, 'node_modules', '@fontsource');

const TAM = {
  'sabias-portada': [1080, 1350],
  'sabias-lamina': [1080, 1350],
  'sabias-estado': [1080, 1920],
  'numeros-estado': [1080, 1920],
  'numeros-x': [1080, 1350],
};

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// **texto** -> negrita (después de escapar)
const fmt = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const archivo = (p) => 'file://' + (path.isAbsolute(p) ? p : path.join(RAIZ, p));

function css() {
  const f = (fam, file, w, st = 'normal') =>
    `@font-face{font-family:'${fam}';src:url('file://${FS}/${file}');font-weight:${w};font-style:${st}}`;
  return [
    f('SS4', 'source-serif-4/files/source-serif-4-latin-600-normal.woff2', 600),
    f('SS4', 'source-serif-4/files/source-serif-4-latin-700-normal.woff2', 700),
    f('SS4', 'source-serif-4/files/source-serif-4-latin-600-italic.woff2', 600, 'italic'),
    f('Int', 'inter/files/inter-latin-400-normal.woff2', 400),
    f('Int', 'inter/files/inter-latin-500-normal.woff2', 500),
    f('Int', 'inter/files/inter-latin-600-normal.woff2', 600),
    f('Int', 'inter/files/inter-latin-700-normal.woff2', 700),
    `:root{--verde:#1F4A3A;--verde-osc:#163729;--tierra:#A8492A;--dorado:#C9962E;--algodon:#F6F1E7;--papel:#F3EDE0;--arena:#D9C9A3;--carbon:#1C2321;--gris:#4A524F;--linea:#E4DED0}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Int,sans-serif;overflow:hidden;color:var(--carbon)}
b{font-weight:700}
.serif{font-family:SS4,serif}
.lienzo{position:relative;overflow:hidden}
.papel{background:var(--papel);background-image:repeating-linear-gradient(0deg,transparent 0 47px,rgba(31,74,58,.07) 47px 48px)}
.lomo{position:absolute;left:0;top:0;bottom:0;width:18px;background:var(--dorado)}
.etq{font-size:26px;letter-spacing:.2em;font-weight:700;color:var(--tierra);text-transform:uppercase}
.sello{font-size:22px;font-weight:600;color:var(--verde);border:2.5px solid var(--verde);border-radius:999px;padding:8px 22px;white-space:nowrap}
.foto{transform:rotate(-2.2deg);background:#fff;padding:22px 22px 70px;box-shadow:0 18px 40px rgba(28,35,33,.18);position:relative}
.foto img{width:100%;display:block}
.foto .leyenda{position:absolute;left:28px;bottom:18px;font-family:SS4,serif;font-style:italic;font-size:30px;color:var(--gris)}
.foto .cinta{position:absolute;top:-18px;left:50%;width:150px;height:40px;margin-left:-75px;background:rgba(201,150,46,.55);transform:rotate(3deg)}
.pie{position:absolute;left:96px;right:72px;bottom:56px;display:flex;align-items:center;gap:16px;font-size:24px;font-weight:600;color:var(--verde)}
.pie svg{width:52px;height:52px;flex:none}
.pie .der{margin-left:auto;color:var(--gris);font-weight:500}
.aviso{font-size:21px;color:var(--gris)}`,
  ].join('\n');
}

function logo(fondoOscuro) {
  const c = fondoOscuro ? '#F6F1E7' : '#1F4A3A';
  return `<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="44" fill="none" stroke="${c}" stroke-width="16" stroke-dasharray="207 69" transform="rotate(-90 60 60)"/><circle cx="60" cy="60" r="44" fill="none" stroke="#C9962E" stroke-width="16" stroke-dasharray="62 214" stroke-dashoffset="-214" transform="rotate(-90 60 60)"/><path d="M60 78 C60 66 60 58 60 50 M60 62 C52 60 47 54 46 46 C54 47 59 53 60 62 M60 56 C66 53 71 48 72 40 C64 41 61 47 60 56" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

const pie = (der) => `<div class="pie">${logo(false)}<span>Farías Finanzas · @fariasfinanzas</span>${der ? `<span class="der">${esc(der)}</span>` : ''}</div>`;

const encabezado = (p) => `<div style="display:flex;justify-content:space-between;align-items:center;gap:20px">
  <p class="etq">¿Sabías que…?</p>
  <p class="sello">N.º ${esc(p.numero)} · ${esc(p.categoria)}</p></div>`;

const foto = (p, ancho) => `<div class="foto" style="width:${ancho}px">
  <img src="${archivo(p.ilustracion)}"><p class="leyenda">${esc(p.leyenda)}</p><div class="cinta"></div></div>`;

// ---------- Sabías que · portada del carrusel (1080x1350) ----------
function sabiasPortada(p) {
  return `<div class="lienzo papel" style="width:1080px;height:1350px"><div class="lomo"></div>
<div style="padding:72px 72px 0 96px">${encabezado(p)}
 <div style="margin:56px 0 0 -6px">${foto(p, 820)}</div>
 <h1 class="serif" style="font-size:${p.titulo_tam || 82}px;line-height:1.02;color:var(--verde);margin-top:64px;font-weight:700">${fmt(p.titulo).replace(/\|/g, '<br>')}</h1>
 <p class="serif" style="font-size:36px;font-style:italic;color:var(--tierra);margin-top:26px;line-height:1.3;max-width:860px">${fmt(p.dato)}</p>
</div>${pie(p.pie_derecha || 'Deslizá →')}</div>`;
}

// ---------- Sabías que · lámina interior (1080x1350) ----------
function sabiasLamina(p) {
  let cuerpo = '';
  // Línea de tiempo: la línea pasa por el centro de los puntos, entre el año y el texto (nunca encima del año).
  if (p.fechas) cuerpo += p.fechas.map(([a, t], i, arr) => `<div style="display:grid;grid-template-columns:130px 40px 1fr;column-gap:20px;margin-top:34px;align-items:start">
    <p class="serif" style="font-size:44px;font-weight:700;color:var(--dorado);line-height:1.1;text-align:right">${esc(a)}</p>
    <div style="position:relative;align-self:stretch">
      ${i < arr.length - 1 ? '<span style="position:absolute;left:18px;width:4px;top:24px;bottom:-58px;background:var(--arena)"></span>' : ''}
      <span style="position:absolute;left:7px;top:11px;width:26px;height:26px;border-radius:50%;background:var(--verde);border:5px solid var(--papel);box-shadow:0 0 0 3px var(--verde)"></span>
    </div>
    <p style="font-size:33px;line-height:1.4">${fmt(t)}</p></div>`).join('');
  if (p.parrafos) cuerpo += p.parrafos.map((t) => `<p style="font-size:34px;line-height:1.45;margin-top:30px">${fmt(t)}</p>`).join('');
  if (p.puntos) cuerpo += p.puntos.map((t) => `<div style="display:flex;gap:22px;margin-top:30px"><span style="flex:none;width:18px;height:18px;border-radius:50%;background:var(--dorado);margin-top:14px"></span><p style="font-size:34px;line-height:1.4">${fmt(t)}</p></div>`).join('');
  if (p.destacado) cuerpo += `<div style="margin-top:44px;background:#fff;border-left:10px solid var(--dorado);padding:28px 34px;box-shadow:0 10px 26px rgba(28,35,33,.08)"><p class="serif" style="font-size:36px;font-style:italic;line-height:1.35;color:var(--verde)">${fmt(p.destacado)}</p></div>`;
  if (p.cierre) cuerpo += `<div style="margin-top:56px;background:var(--verde);color:var(--algodon);border-radius:18px;padding:30px 36px">
    <p style="font-size:30px;font-weight:600;line-height:1.35">${p.cierre_texto || 'Leé la historia completa en'}<br><span style="color:var(--dorado)">${p.cierre_enlace || 'fariasfinanzas.com.ar/sabias-que'}</span></p></div>
    <p class="aviso" style="margin-top:18px">Información general, no es recomendación de inversión.</p>`;
  return `<div class="lienzo papel" style="width:1080px;height:1350px"><div class="lomo"></div>
<div style="padding:80px 80px 0 96px">
 <p class="etq">${esc(p.etiqueta)}</p>
 <h2 class="serif" style="font-size:64px;line-height:1.08;color:var(--verde);margin-top:18px;font-weight:700">${fmt(p.titulo)}</h2>
 <div style="width:96px;height:5px;background:var(--dorado);margin-top:30px"></div>
 ${cuerpo}
</div>${pie(p.pagina || '')}</div>`;
}

// ---------- Sabías que · estado de WhatsApp (1080x1920) ----------
// Zonas seguras: arriba 170 px y abajo 150 px quedan tapadas por la interfaz de WhatsApp.
function sabiasEstado(p) {
  return `<div class="lienzo papel" style="width:1080px;height:1920px"><div class="lomo"></div>
<div style="padding:180px 72px 0 96px">${encabezado(p)}
 <div style="margin:60px 0 0 -6px">${foto(p, 880)}</div>
 <h1 class="serif" style="font-size:${p.titulo_tam || 80}px;line-height:1.03;color:var(--verde);margin-top:70px;font-weight:700">${fmt(p.titulo).replace(/\|/g, '<br>')}</h1>
 <p class="serif" style="font-size:38px;font-style:italic;color:var(--tierra);margin-top:26px;line-height:1.3">${fmt(p.dato)}</p>
 ${(p.resumen || []).map((t) => `<p style="font-size:32px;line-height:1.45;margin-top:24px">${fmt(t)}</p>`).join('')}
</div>
<div class="abajo" style="position:absolute;left:96px;right:72px;bottom:170px">
 <div style="display:flex;align-items:center;gap:18px">${logo(false).replace('<svg', '<svg style="width:60px;height:60px;flex:none"')}
  <p style="font-size:30px;font-weight:600;color:var(--verde);line-height:1.3">La historia completa en<br>fariasfinanzas.com.ar/sabias-que</p></div>
 <p class="aviso" style="margin-top:16px">Información general, no es recomendación de inversión.</p>
</div></div>`;
}

// ---------- La semana en números (estado 1080x1920 o lámina 1080x1350 para X) ----------
function numeros(p, vertical) {
  // Colores: verde = mejora, rojo (tierra) = empeora. En el riesgo país subir es malo,
  // así que va al revés (sube en rojo, baja en verde). Se detecta por el nombre de la
  // tarjeta; `invertir: true/false` lo fuerza en cualquier tarjeta.
  const VERDE = '#2E7D4F', ROJO = '#A8492A';
  const invertida = (t) => (typeof t.invertir === 'boolean' ? t.invertir : /riesgo\s*pa[ií]s/i.test(t.nombre || ''));
  const flecha = (v, inv) => (/^\s*[-−▼]/.test(v) ? ['▼', inv ? VERDE : ROJO] : /^\s*[+▲]/.test(v) ? ['▲', inv ? ROJO : VERDE] : ['', 'var(--gris)']);
  const tarjeta = (t) => {
    const [f, col] = flecha(t.variacion || '', invertida(t));
    const v = String(t.variacion || '').replace(/^\s*[-−+▲▼]\s*/, '');
    return `<div style="background:#fff;border-radius:26px;padding:${vertical ? '22px 32px' : '20px 30px'};border:1px solid var(--linea)">
  <div style="display:flex;justify-content:space-between;align-items:baseline;gap:16px"><p style="font-size:27px;font-weight:600;color:var(--gris)">${esc(t.nombre)}</p>
  <p style="font-size:27px;font-weight:700;color:${col};white-space:nowrap">${f} ${esc(v)}</p></div>
  <p class="serif" style="font-size:${vertical ? 58 : 54}px;font-weight:700;color:var(--verde);line-height:1.1;margin-top:4px">${esc(t.valor)}</p>
  ${t.texto ? `<p style="font-size:25px;line-height:1.4;color:var(--gris);margin-top:8px">${fmt(t.texto)}</p>` : ''}</div>`;
  };
  const dato = p.dato_util ? `<div style="background:var(--verde-osc);color:var(--algodon);border-radius:26px;padding:24px 32px;border-left:10px solid var(--dorado)">
  <p style="font-size:25px;font-weight:700;letter-spacing:.14em;color:var(--dorado)">${esc(p.dato_util_titulo || 'DATO ÚTIL')}</p>
  <p style="font-size:31px;line-height:1.38;margin-top:10px">${fmt(p.dato_util)}</p></div>` : '';
  const [W, H] = vertical ? [1080, 1920] : [1080, 1350];
  return `<div class="lienzo" style="width:${W}px;height:${H}px;background:var(--algodon)">
<div style="background:var(--verde);color:var(--algodon);padding:${vertical ? '170px 72px 44px' : '60px 72px 40px'}">
 <div style="display:flex;align-items:center;gap:18px">${logo(true).replace('<svg', '<svg style="width:64px;height:64px"')}<p style="font-size:28px;font-weight:600">Farías Finanzas</p></div>
 <p style="font-size:26px;letter-spacing:.2em;font-weight:700;color:var(--dorado);margin-top:${vertical ? 34 : 26}px">${esc(p.etiqueta || 'PIZARRA NEA · SEMANAL')}</p>
 <h1 class="serif" style="font-size:${vertical ? 68 : 60}px;line-height:1.05;margin-top:12px">${esc(p.titulo || 'La semana en 4 números')}</h1>
 <p style="font-size:30px;color:var(--arena);margin-top:14px">${esc(p.periodo)}</p>
</div>
<div style="padding:${vertical ? '34px 60px 0' : '28px 60px 0'};display:grid;gap:16px">${p.tarjetas.map(tarjeta).join('')}${vertical ? dato : ''}</div>
<div class="abajo" style="position:absolute;left:60px;right:60px;bottom:${vertical ? 150 : 40}px;text-align:center">
 <p style="font-size:30px;font-weight:600;color:var(--verde)">Todos los datos en fariasfinanzas.com.ar/pizarra</p>
 <p class="aviso" style="margin-top:10px">Información general, no es recomendación de inversión.${p.nota ? ' ' + esc(p.nota) : ''}</p>
</div></div>`;
}

const PLANTILLAS = {
  'sabias-portada': sabiasPortada,
  'sabias-lamina': sabiasLamina,
  'sabias-estado': sabiasEstado,
  'numeros-estado': (p) => numeros(p, true),
  'numeros-x': (p) => numeros(p, false),
};

(async () => {
  const [espec, salida] = process.argv.slice(2);
  if (!espec || !salida) { console.error('Uso: node render.js especificacion.json carpeta-de-salida'); process.exit(1); }
  if (!fs.existsSync(path.join(FS, 'inter'))) { console.error('Faltan las fuentes: corré `npm ci` o `npm install` dentro de redes-plantillas/'); process.exit(1); }
  const piezas = JSON.parse(fs.readFileSync(espec, 'utf8'));
  fs.mkdirSync(salida, { recursive: true });
  const nav = await chromium.launch();
  let errores = 0;
  for (const p of piezas) {
    const gen = PLANTILLAS[p.tipo];
    if (!gen) { console.error('Tipo desconocido:', p.tipo); errores++; continue; }
    const [w, h] = TAM[p.tipo];
    const pag = await nav.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    const html = `<!doctype html><meta charset="utf-8"><style>${css()}</style><body>${gen(p)}</body>`;
    const tmp = path.join(salida, `.${p.archivo}.html`);
    fs.writeFileSync(tmp, html);
    await pag.goto('file://' + path.resolve(tmp));
    await pag.evaluate(() => document.fonts.ready);
    await pag.waitForTimeout(200);
    // Control de desborde: ningún bloque de texto puede pasar el borde ni pisar el pie.
    const desborde = await pag.evaluate(() => {
      const L = document.querySelector('.lienzo');
      const H = L.getBoundingClientRect().height;
      let max = 0;
      for (const el of L.querySelectorAll('p,h1,h2,img')) {
        if (el.closest('.pie, .abajo')) continue;
        max = Math.max(max, el.getBoundingClientRect().bottom);
      }
      const pie = L.querySelector('.pie, .abajo');
      const limite = pie ? pie.getBoundingClientRect().top - 12 : H;
      return max > limite ? Math.round(max - limite) : 0;
    });
    await pag.screenshot({ path: path.join(salida, p.archivo + '.png') });
    fs.unlinkSync(tmp);
    await pag.close();
    if (desborde) { console.error(`AVISO ${p.archivo}.png: el texto se pasa ${desborde}px; acortalo o bajá titulo_tam.`); errores++; }
    else console.log('OK', p.archivo + '.png');
  }
  await nav.close();
  process.exit(errores ? 2 : 0);
})();
