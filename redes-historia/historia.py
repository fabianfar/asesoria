#!/usr/bin/env python3
"""Historia diaria "Tu mañana en 5 datos" (1080x1920) para Instagram y Facebook.

Uso: python3 redes-historia/historia.py espec.json salida.png

espec.json:
{
  "fecha": "Martes 15 de diciembre",
  "nota": "Dólares y Merval: cierre del lunes 14/12. Riesgo país: 11/12. Plazo fijo: tasa publicada el 8/12.",
  "tarjetas": [
    {"nombre": "Dólar oficial (Banco Nación)", "valor": "$ 1.655", "var": "= sin cambios", "texto": "..."},
    ... exactamente 5 ...
  ]
}
"var" empieza con ▲, ▼ o = (o vacío). Sale con código 2 si el texto no entra.
"""
import json, sys, pathlib, html as H
from playwright.sync_api import sync_playwright

AQUI = pathlib.Path(__file__).resolve().parent
LOGO = (AQUI / "isotipo.svg").read_text()

CSS = """
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1920px;background:#F4EFE4;font-family:Inter,sans-serif;color:#1C2321;overflow:hidden}
.head{background:#1F4A3A;color:#F6F1E7;padding:140px 64px 36px}
.brand{display:flex;align-items:center;gap:18px;font-size:32px;font-weight:600}
.logo{width:72px;height:72px;background:#FBFAF6;border-radius:50%;padding:5px}.logo svg{width:100%;height:100%}
.kick{margin-top:28px;color:#C9962E;font-weight:700;letter-spacing:.14em;font-size:30px;text-transform:uppercase}
h1{font-family:Gelasio,serif;font-size:74px;line-height:1.05;margin-top:12px}
.sub{font-size:34px;color:#D9C9A3;margin-top:12px}
.cards{padding:26px 56px 0;display:flex;flex-direction:column;gap:14px}
.card{background:#fff;border:2px solid #E4DED0;border-radius:24px;padding:18px 30px}
.row{display:flex;justify-content:space-between;align-items:baseline;gap:20px}
.n{font-size:34px;font-weight:600;color:#4A524F}
.v{font-size:32px;font-weight:700;color:#8A5A2B;white-space:nowrap}.eq{color:#8a918e}
.val{font-family:Gelasio,serif;font-size:60px;font-weight:700;color:#1F4A3A;line-height:1.1}
.t{font-size:28px;color:#4A524F;line-height:1.3}
.foot{margin:26px 56px 0;text-align:center}
.foot b{font-size:34px;color:#1F4A3A}.foot p{font-size:24px;color:#4A524F;margin-top:8px;line-height:1.35}
"""

def main(espec, salida):
    e = json.loads(pathlib.Path(espec).read_text())
    t = e["tarjetas"]
    if len(t) != 5:
        sys.exit("AVISO: tiene que haber exactamente 5 tarjetas")
    def card(c):
        v = c.get("var", "")
        cls = "v eq" if v.startswith("=") else "v"
        return (f'<div class="card"><div class="row"><span class="n">{H.escape(c["nombre"])}</span>'
                f'<span class="{cls}">{H.escape(v)}</span></div><div class="val">{H.escape(c["valor"])}</div>'
                f'<div class="t">{H.escape(c["texto"])}</div></div>')
    doc = (f'<!doctype html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body>'
           f'<div class="head"><div class="brand"><div class="logo">{LOGO}</div>Farías Finanzas</div>'
           f'<div class="kick">☀️ Para arrancar el día</div><h1>Tu mañana en 5 datos</h1>'
           f'<div class="sub">{H.escape(e["fecha"])}</div></div>'
           f'<div class="cards">{"".join(card(c) for c in t)}</div>'
           f'<div class="foot"><b>Más datos en fariasfinanzas.com.ar/pizarra</b>'
           f'<p>{H.escape(e["nota"])} Información general, no es recomendación de inversión.</p></div></body></html>')
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(viewport={"width": 1080, "height": 1920})
        pg.set_content(doc)
        pg.wait_for_timeout(200)
        fondo = pg.evaluate("document.querySelector('.foot').getBoundingClientRect().bottom")
        largos = pg.evaluate("[...document.querySelectorAll('.t')].filter(x=>x.getBoundingClientRect().height>80).length")
        pg.screenshot(path=salida)
        b.close()
    # Instagram tapa los últimos ~250 px con la barra de respuesta.
    if fondo > 1680 or largos:
        print(f"AVISO: el texto no entra (pie en {fondo:.0f}px, {largos} textos de más de 2 renglones). Acortalo.")
        sys.exit(2)
    print("OK", salida)

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
