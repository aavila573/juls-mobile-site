#!/usr/bin/env python3
"""GENERADOR UNICO DE JULS MOBILE
================================
Un solo archivo regenera TODO el sitio desde Supabase:
  - 53 fichas de producto (diseño completo + contenido unico + enlaces internos)
  - /catalogo/ responsive
  - /nosotros/
  - /faq/
  - sitemap.xml

Corre igual en local (Windows) y en el VPS (Linux).
NO depende de index.html ni de Node. Es la unica fuente de verdad.

Uso:
    python generar_unico.py                 # genera en ./producto, ./catalogo, etc
    python generar_unico.py --dest /ruta    # genera en otra carpeta
"""
import argparse
import datetime
import html
import json
import os
import re
import shutil
import urllib.parse
import urllib.request

# ------------------------------------------------------------------
# CONFIG
# ------------------------------------------------------------------
DOMINIO = "https://julsmobile.com"
WA = "573045848439"
BASE = os.path.dirname(os.path.abspath(__file__))

SUPA_URL = os.environ.get("SUPABASE_URL", "https://ogxiluhzzwifuymxatjt.supabase.co")
SUPA_KEY = os.environ.get("SUPABASE_SERVICE_ROLE") or os.environ.get("SUPABASE_KEY", "")

if not SUPA_KEY:
    for p in ("/root/supabase_axelia.env", os.path.expanduser("~/supabase_axelia.env")):
        if os.path.exists(p):
            for ln in open(p, encoding="utf-8"):
                if ln.startswith("SUPABASE_SERVICE_ROLE="):
                    SUPA_KEY = ln.split("=", 1)[1].strip()
                elif ln.startswith("SUPABASE_KEY="):
                    SUPA_KEY = ln.split("=", 1)[1].strip()
                elif ln.startswith("SUPABASE_URL="):
                    SUPA_URL = ln.split("=", 1)[1].strip()
            break

if not SUPA_KEY:
    raise SystemExit("ERROR: falta SUPABASE_SERVICE_ROLE (revisa ~/supabase_axelia.env)")

GA_ID = "G-E6MMPZBLC6"


# ------------------------------------------------------------------
# UTILIDADES
# ------------------------------------------------------------------
def sb(tabla, qs=""):
    r = urllib.request.Request(
        f"{SUPA_URL}/rest/v1/{tabla}{qs}",
        headers={"apikey": SUPA_KEY, "Authorization": "Bearer " + SUPA_KEY})
    return json.loads(urllib.request.urlopen(r, timeout=40).read())


def esc(s):
    return html.escape(str(s or ""), quote=True)


def slug(t):
    t = (t or "").lower()
    for a, b in [("á", "a"), ("é", "e"), ("í", "i"), ("ó", "o"), ("ú", "u"),
                 ("ñ", "n"), ("ü", "u")]:
        t = t.replace(a, b)
    return re.sub(r"[^a-z0-9]+", "-", t).strip("-")


def fmt(n):
    try:
        return "$" + format(int(n), ",d").replace(",", ".")
    except Exception:
        return "$" + str(n)


def es_nuevo(p):
    return "nuevo" in (p.get("estado") or "").lower()


# ------------------------------------------------------------------
# IDS — UNA SOLA FUENTE DE VERDAD
# ------------------------------------------------------------------
PREFIJOS_NO_IPHONE = ("macbook", "ipad", "watch", "airpods", "cubo", "samsung")


def id_producto(p):
    """Genera el ID unico. Los productos nuevos llevan sufijo -nuevo."""
    modelo = (p.get("modelo") or "").replace("iPhone ", "")
    base = slug(modelo)
    if not any(base.startswith(x) for x in PREFIJOS_NO_IPHONE):
        base = "iphone-" + base
    cap = slug(p.get("capacidad") or "")
    pid = (base + ("-" + cap if cap else "")).strip("-")
    if es_nuevo(p):
        pid += "-nuevo"
    return pid


def asignar_ids(productos):
    """Asigna _pid unico. Si hay colision agrega -2, -3..."""
    vistos = {}
    for p in productos:
        base = id_producto(p)
        if base not in vistos:
            vistos[base] = 1
            p["_pid"] = base
        else:
            vistos[base] += 1
            p["_pid"] = base + "-" + str(vistos[base])
    return productos


# ------------------------------------------------------------------
# CSS COMPARTIDO
# ------------------------------------------------------------------
CSS = """
:root{--accent:#00534E;--accent2:#006B64;--ink:#0f1416;--muted:#5c6b6a;
--line:#e3e8e7;--soft:#f4f7f6;--bg:#fff}
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-text-size-adjust:100%;scroll-behavior:smooth}
body{font-family:'Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;
color:var(--ink);background:var(--bg);line-height:1.55}
img{max-width:100%;display:block}
a{color:var(--accent);text-decoration:none}
/* HEADER */
.hd{background:#111a19;color:#fff;position:sticky;top:0;z-index:50}
.hd-in{max-width:1180px;margin:0 auto;padding:12px 16px;display:flex;align-items:center;gap:14px}
.hd-logo{display:flex;align-items:center;gap:9px;color:#fff;font-weight:800;font-size:17px;white-space:nowrap}
.hd-logo img{width:32px;height:32px;border-radius:50%;flex-shrink:0}
.hd-logo b{color:#3FD1C4}
.hd-nav{display:flex;gap:18px;margin-left:auto;font-size:14.5px}
.hd-nav a{color:#c9d3d2;font-weight:600}
.hd-nav a:hover,.hd-nav a.on{color:#fff}
.hd-cta{background:var(--accent);color:#fff;padding:9px 16px;border-radius:999px;
font-weight:700;font-size:14px;white-space:nowrap}
@media(max-width:820px){.hd-nav{display:none}}
@media(max-width:480px){.hd-cta{font-size:12.5px;padding:8px 12px}.hd-logo{font-size:15px}}
/* HERO */
.hero{background:linear-gradient(135deg,#00534E,#006B64);color:#fff;padding:34px 16px 38px}
.hero-in{max-width:1180px;margin:0 auto}
.hero h1{font-size:clamp(24px,5vw,38px);font-weight:800;letter-spacing:-.02em;margin-bottom:8px}
.hero p{font-size:clamp(14px,2.2vw,17px);opacity:.92}
/* WRAP */
.wrap{max-width:1180px;margin:0 auto;padding:26px 16px 60px}
.wrap-n{max-width:760px;margin:0 auto;padding:26px 16px 60px}
/* CATALOGO */
.filtros{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:22px}
.filtros button{border:1.5px solid var(--line);background:#fff;color:var(--ink);
padding:9px 16px;border-radius:999px;font-size:14px;font-weight:700;cursor:pointer;
font-family:inherit;transition:all .15s}
.filtros button:hover{border-color:var(--accent)}
.filtros button.on{background:var(--accent);border-color:var(--accent);color:#fff}
.pgrid{display:grid;gap:14px;grid-template-columns:repeat(auto-fill,minmax(240px,1fr))}
@media(max-width:760px){.pgrid{grid-template-columns:repeat(2,1fr);gap:10px}}
@media(max-width:360px){.pgrid{grid-template-columns:1fr}}
.pc{border:1px solid var(--line);border-radius:16px;overflow:hidden;background:#fff;
display:flex;flex-direction:column;transition:box-shadow .2s,border-color .2s}
.pc:hover{border-color:var(--accent);box-shadow:0 4px 18px rgba(0,83,78,.09)}
.pc>a{color:inherit;display:flex;flex-direction:column;height:100%}
.pc-img{background:var(--soft);aspect-ratio:1/1;display:flex;align-items:center;
justify-content:center;padding:14px;overflow:hidden}
.pc-img img{width:100%;height:100%;object-fit:contain}
.pc-body{padding:12px 13px 15px;display:flex;flex-direction:column;gap:5px;flex:1}
.pc-name{font-size:15px;font-weight:800;line-height:1.25}
.pc-meta{font-size:12.5px;color:var(--muted);font-weight:600}
.pc-price{font-size:17px;font-weight:800;color:var(--accent);margin-top:auto;padding-top:6px}
.pc-badge{display:inline-block;font-size:11px;font-weight:800;padding:3px 9px;
border-radius:999px;text-transform:uppercase;letter-spacing:.03em;align-self:flex-start}
.bn{background:#e8f5e9;color:#2e7d32}
.bs{background:#eef2f1;color:#00534E}
@media(max-width:760px){
.pc-body{padding:10px 10px 12px;gap:4px}
.pc-name{font-size:13.5px}.pc-meta{font-size:11.5px}
.pc-price{font-size:15px}.pc-badge{font-size:10px;padding:2px 7px}
.pc-img{padding:10px}}
/* FICHA DE PRODUCTO */
.pdp{display:grid;grid-template-columns:1fr 1fr;gap:40px;align-items:start}
@media(max-width:820px){.pdp{grid-template-columns:1fr;gap:22px}}
.pdp-img{background:var(--soft);border-radius:20px;padding:26px;display:flex;
align-items:center;justify-content:center;min-height:340px}
.pdp-img img{width:100%;max-width:340px;height:auto;object-fit:contain}
.pdp-brand{font-size:12px;font-weight:800;letter-spacing:.06em;color:var(--accent);
text-transform:uppercase;margin-bottom:10px}
.pdp h1{font-size:clamp(24px,4.5vw,36px);font-weight:800;letter-spacing:-.02em;
margin-bottom:10px;line-height:1.15}
.pdp-price{font-size:clamp(28px,5vw,38px);font-weight:800;color:var(--accent);
margin:14px 0 6px;letter-spacing:-.02em}
.pdp-stock{font-size:14.5px;color:var(--muted);margin-bottom:22px;font-weight:600}
.pdp h2{font-size:19px;font-weight:800;margin:26px 0 10px;letter-spacing:-.01em}
.pdp h3{font-size:16px;font-weight:700;margin:20px 0 8px;color:var(--accent)}
.pdp p{font-size:16px;margin-bottom:11px;line-height:1.65}
.pdp ul{margin:10px 0 10px 20px}
.pdp li{font-size:15.5px;line-height:1.7;margin:5px 0}
.pdp strong{color:var(--accent);font-weight:700}
.btn{display:inline-block;background:var(--accent);color:#fff;padding:14px 30px;
border-radius:999px;font-weight:700;font-size:15.5px;margin-top:8px}
.btn:hover{background:var(--accent2)}
.btn-wa{background:#25D366}.btn-wa:hover{background:#1eb85a}
/* BLOQUE INFO */
.bloque-info{margin-top:44px;padding-top:30px;border-top:1px solid var(--line)}
/* ENLACES INTERNOS */
.rel{margin-top:44px;padding-top:30px;border-top:1px solid var(--line)}
.rel h3{font-size:15px;margin:24px 0 12px;color:var(--muted);text-transform:uppercase;
letter-spacing:.04em;font-weight:700}
.rel-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px}
.rel-item{display:block;padding:13px 15px;border:1px solid var(--line);border-radius:12px;
transition:border .2s,box-shadow .2s}
.rel-item:hover{border-color:var(--accent);box-shadow:0 2px 12px rgba(0,83,78,.08)}
.rel-nombre{display:block;font-weight:700;color:var(--ink);font-size:14.5px;margin-bottom:3px}
.rel-meta{display:block;color:var(--muted);font-size:13px}
@media(max-width:600px){.rel-grid{grid-template-columns:1fr}}
/* CTA */
.ctabox{background:var(--soft);border:1px solid var(--line);border-radius:18px;
padding:28px 22px;margin-top:36px;text-align:center}
.ctabox h2{font-size:21px;margin-bottom:8px}
.ctabox p{color:var(--muted);font-size:15px;margin-bottom:18px}
/* FAQ */
.fq{border:1px solid var(--line);border-radius:14px;margin-bottom:10px;background:#fff;overflow:hidden}
.fq summary{padding:16px 18px;font-weight:700;font-size:16px;cursor:pointer;list-style:none;
display:flex;justify-content:space-between;align-items:center;gap:12px}
.fq summary::-webkit-details-marker{display:none}
.fq summary::after{content:'+';font-size:22px;color:var(--accent);flex-shrink:0}
.fq[open] summary::after{content:'−'}
.fq[open] summary{border-bottom:1px solid var(--line)}
.fq-a{padding:15px 18px 18px;font-size:15.5px;color:#2b3635;line-height:1.65}
/* FOOTER */
.ft{background:#111a19;color:#9aa8a7;padding:34px 16px;font-size:14px;margin-top:50px}
.ft-in{max-width:1180px;margin:0 auto}
.ft strong{color:#fff}
.ft a{color:#3FD1C4}
.ft p{margin-bottom:7px}
"""


def head(title, desc, url, extra=""):
    return f"""<!DOCTYPE html>
<html lang="es-CO">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="website">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(desc)}">
<meta property="og:url" content="{url}">
<meta name="robots" content="index,follow,max-image-preview:large">
<link rel="icon" href="/assets/marca/logo-juls-32.png">
<link rel="apple-touch-icon" href="/assets/marca/logo-juls-192.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap" rel="stylesheet">
<script async src="https://www.googletagmanager.com/gtag/js?id={GA_ID}"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){{dataLayer.push(arguments);}}
gtag('js',new Date());gtag('config','{GA_ID}',{{anonymize_ip:true}});</script>
{extra}
<style>{CSS}</style>
</head>"""


def header(activo=""):
    def on(k):
        return ' class="on"' if activo == k else ""
    return f"""<header class="hd"><div class="hd-in">
  <a class="hd-logo" href="/"><img src="/assets/marca/logo-juls-192.png" alt="Juls Mobile">
  <span>Juls<b>Mobile</b></span></a>
  <nav class="hd-nav">
    <a href="/"{on('inicio')}>Inicio</a>
    <a href="/catalogo/"{on('catalogo')}>Catálogo</a>
    <a href="/blog/"{on('blog')}>Blog</a>
    <a href="/nosotros/"{on('nosotros')}>Nosotros</a>
    <a href="/faq/"{on('faq')}>FAQ</a>
  </nav>
  <a class="hd-cta" href="https://wa.me/{WA}">WhatsApp</a>
</div></header>"""


def footer():
    return f"""<footer class="ft"><div class="ft-in">
  <p><strong>Juls Mobile</strong> · Calle 93 #49C-274, El Poblado, Barranquilla</p>
  <p>WhatsApp: <a href="https://wa.me/{WA}">304 584 8439</a> · Instagram: <a href="https://instagram.com/julsmobile_">@julsmobile_</a></p>
  <p>Envíos a todo Colombia · Garantía por escrito</p>
</div></footer>"""


def img_de(p):
    """Deriva la ruta de la imagen a partir del modelo."""
    modelo = (p.get("modelo") or "").lower()
    base = slug(modelo.replace("iphone ", "")) if modelo.startswith("iphone") else slug(modelo)
    # Nombres especiales de archivo
    especiales = {
        "macbook-air-m5": "macbook-air-m5",
        "ipad-11-a16": "ipad-11-a16",
        "apple-watch-ultra-3-49mm": "watch-ultra-3",
        "apple-watch-s12": "watch-s12",
        "airpods-4-anc": "airpods-4-anc",
        "airpods-max-2": "airpods-max-2",
        "cubo-40w-original": "cubo-40w",
        "cubo-20w-original": "cubo-20w",
    }
    clave = slug(modelo).replace("apple-", "")
    for k, v in especiales.items():
        if k in clave:
            return f"assets/catalogo/{v}.webp"
    # iPhone: usar nombre corto
    m = re.match(r"iphone-(\d+)", clave)
    if m:
        return f"assets/catalogo/iphone-{m.group(1)}-render.webp"
    return f"assets/catalogo/{clave}.webp"


def img_abs(p):
    i = p.get("_img") or img_de(p)
    return i if i.startswith("/") else "/" + i


# ------------------------------------------------------------------
# CONTENIDO UNICO POR MODELO
# ------------------------------------------------------------------
try:
    from contenido_productos import obtener_texto
except ImportError:
    def obtener_texto(modelo, cap, precio, cond):
        return ""


def bloque_contenido_unico(modelo, cap, precio, cond, garantia):
    return f"""
<div class="bloque-info">
  <h2>Sobre el {esc(modelo)} {esc(cap)}</h2>
  {obtener_texto(modelo, cap, fmt(precio), cond) or f"<p>El {esc(modelo)} está disponible en Juls Mobile, Barranquilla, con garantía por escrito y envío a todo el país.</p>"}
  <h2>Garantía y entrega</h2>
  <ul>
    <li><strong>Precio:</strong> {fmt(precio)}</li>
    <li><strong>Condición:</strong> {esc(cond)} revisado</li>
    <li><strong>Garantía:</strong> {esc(garantia)}</li>
    <li><strong>Entrega:</strong> en tienda en Calle 93 #49C-274, El Poblado, o envío a todo Colombia</li>
    <li><strong>Pagos:</strong> efectivo, transferencia y datáfono</li>
  </ul>
</div>"""


def familia(modelo):
    m = re.match(r"(iPhone \d+)", modelo or "")
    if m:
        return m.group(1)
    for pre in ("MacBook", "iPad", "Apple Watch", "AirPods", "Cubo"):
        if (modelo or "").startswith(pre):
            return pre
    return modelo or ""


def bloque_enlaces(actual, productos):
    fam = familia(actual.get("modelo"))
    precio = int(actual.get("precio") or 0)

    mismo = [p for p in productos
             if p["_pid"] != actual["_pid"] and familia(p.get("modelo")) == fam]
    mismo.sort(key=lambda p: int(p.get("precio") or 0))

    similares = [p for p in productos
                 if p["_pid"] != actual["_pid"] and familia(p.get("modelo")) != fam
                 and precio * 0.65 <= int(p.get("precio") or 0) <= precio * 1.35]
    similares.sort(key=lambda p: abs(int(p.get("precio") or 0) - precio))

    def item(p):
        est = "nuevo" if es_nuevo(p) else "semi nuevo"
        return (f'<a class="rel-item" href="/producto/{p["_pid"]}/">'
                f'<span class="rel-nombre">{esc(p.get("modelo"))} {esc(p.get("capacidad") or "")}</span>'
                f'<span class="rel-meta">{est} · {fmt(p.get("precio"))}</span></a>')

    h = ['<div class="rel">']
    if mismo:
        h.append(f"<h3>Otros modelos de la línea {esc(fam)}</h3><div class=\"rel-grid\">")
        h.extend(item(p) for p in mismo[:6])
        h.append("</div>")
    if similares:
        h.append('<h3>En rango de precio similar</h3><div class="rel-grid">')
        h.extend(item(p) for p in similares[:4])
        h.append("</div>")
    h.append('<h3>Antes de decidir</h3><div class="rel-grid">')
    h.append('<a class="rel-item" href="/blog/que-iphone-comprar-en-2026/">'
             '<span class="rel-nombre">Qué iPhone comprar en 2026</span>'
             '<span class="rel-meta">Guía con precios reales</span></a>')
    h.append('<a class="rel-item" href="/blog/iphone-nuevo-vs-semi-nuevo/">'
             '<span class="rel-nombre">Nuevo vs semi nuevo</span>'
             '<span class="rel-meta">Cuál te conviene</span></a>')
    h.append('<a class="rel-item" href="/catalogo/">'
             '<span class="rel-nombre">Ver todo el catálogo</span>'
             '<span class="rel-meta">Equipos disponibles</span></a>')
    h.append("</div></div>")
    return "\n".join(h)


# ------------------------------------------------------------------
# FICHA DE PRODUCTO
# ------------------------------------------------------------------
def ficha(p, productos):
    pid = p["_pid"]
    modelo = p.get("modelo") or ""
    cap = p.get("capacidad") or ""
    precio = p.get("precio")
    nuevo = es_nuevo(p)
    cond = "nuevo" if nuevo else "semi nuevo"
    nombre = f"{modelo} {cap}".strip()
    estado = p.get("estado") or ("Nuevo. 1 año de garantía" if nuevo else "Semi nuevo. batería +90%")
    garantia = ("1 año con Apple y respaldo de Juls Mobile" if nuevo
                else "4 meses por defectos de fábrica + garantía de por vida por IMEI")

    titulo = f"{nombre} {cond} en Barranquilla · {fmt(precio)} | Juls Mobile"
    desc = (f"{nombre} {cond} en Juls Mobile, Barranquilla. Precio {fmt(precio)}, "
            f"garantía por escrito y envío a todo Colombia.")
    url = f"{DOMINIO}/producto/{pid}/"

    schema = {
        "@context": "https://schema.org", "@type": "Product",
        "name": nombre, "description": desc, "sku": pid,
        "brand": {"@type": "Brand", "name": "Apple" if "iPhone" in modelo or
                  modelo.startswith(("MacBook", "iPad", "Apple Watch", "AirPods")) else "Juls Mobile"},
        "offers": {
            "@type": "Offer", "price": str(precio), "priceCurrency": "COP",
            "availability": "https://schema.org/InStock", "url": url,
            "itemCondition": "https://schema.org/NewCondition" if nuevo else "https://schema.org/UsedCondition",
            "seller": {"@type": "Organization", "name": "Juls Mobile"},
            "shippingDetails": {
                "@type": "OfferShippingDetails",
                "shippingDestination": {"@type": "DefinedRegion", "addressCountry": "CO"},
                "shippingLabel": "Envío a todo el país — costo y tiempo se coordinan por WhatsApp",
            },
            "hasMerchantReturnPolicy": {
                "@type": "MerchantReturnPolicy",
                "returnPolicyCategory": "https://schema.org/MerchantReturnFiniteReturnWindow",
                "merchantReturnDays": 120 if not nuevo else 365,
                "returnMethod": "https://schema.org/ReturnInStore",
            },
        },
    }

    crumbs = {
        "@context": "https://schema.org", "@type": "BreadcrumbList",
        "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Inicio", "item": DOMINIO + "/"},
            {"@type": "ListItem", "position": 2, "name": "Catálogo", "item": DOMINIO + "/catalogo/"},
            {"@type": "ListItem", "position": 3, "name": nombre, "item": url},
        ],
    }

    badge = ('<span class="pc-badge bn">Nuevo</span>' if nuevo
             else '<span class="pc-badge bs">Semi nuevo</span>')

    return f"""{head(titulo, desc, url,
    '<script type="application/ld+json">' + json.dumps(schema, ensure_ascii=False) + '</script>'
    + '<script type="application/ld+json">' + json.dumps(crumbs, ensure_ascii=False) + '</script>')}
<body>
{header()}
<main class="wrap">
  <nav aria-label="Ruta" style="font-size:13px;color:#666;margin-bottom:18px">
    <a href="/">Inicio</a> / <a href="/catalogo/">Catálogo</a> / {esc(nombre)}
  </nav>
  <div class="pdp">
    <div class="pdp-img">
      <img src="{img_abs(p)}" alt="{esc(nombre)} {cond}" width="340" height="340"
        loading="eager" decoding="async">
    </div>
    <div>
      <p class="pdp-brand">APPLE · {esc(estado.upper())}</p>
      <h1>{esc(nombre)}</h1>
      {badge}
      <p class="pdp-price">{fmt(precio)}</p>
      <p class="pdp-stock">Disponible en Barranquilla · Envío a todo Colombia</p>
      <a class="btn btn-wa" href="https://wa.me/{WA}?text={urllib.parse.quote('Hola, me interesa el ' + nombre)}">Preguntar por WhatsApp</a>
      <h2>Qué incluye</h2>
      <ul>
        <li>Equipo {esc(cond)} revisado</li>
        <li>Cargador</li>
        <li>Forro</li>
        <li>Vidrio templado</li>
      </ul>
    </div>
  </div>
{bloque_contenido_unico(modelo, cap, precio, cond, garantia)}
{bloque_enlaces(p, productos)}
</main>
{footer()}
</body></html>"""


# ------------------------------------------------------------------
# CATALOGO
# ------------------------------------------------------------------
def tarjeta(p):
    nuevo = es_nuevo(p)
    badge = ('<span class="pc-badge bn">Nuevo</span>' if nuevo
             else '<span class="pc-badge bs">Semi nuevo</span>')
    meta = " · ".join(x for x in [p.get("capacidad"), p.get("colores")] if x)
    return f"""<article class="pc">
  <a href="/producto/{p['_pid']}/">
    <div class="pc-img"><img src="{img_abs(p)}" alt="{esc(p.get('modelo'))} {esc(p.get('capacidad') or '')}"
      width="240" height="240" loading="lazy" decoding="async"></div>
    <div class="pc-body">
      {badge}
      <h3 class="pc-name">{esc(p.get("modelo"))}</h3>
      {f'<div class="pc-meta">{esc(meta)}</div>' if meta else ''}
      <div class="pc-price">{fmt(p.get("precio"))}</div>
    </div>
  </a>
</article>"""


def pagina_catalogo(productos):
    cards = "\n".join(tarjeta(p) for p in productos)
    return f"""{head(
  'Catálogo de iPhone en Barranquilla · Nuevos y semi nuevos | Juls Mobile',
  f'Catálogo completo: {len(productos)} iPhone nuevos y semi nuevos en Barranquilla. Precios actualizados, garantía por escrito y envío a todo Colombia.',
  f'{DOMINIO}/catalogo/')}
<body>
{header('catalogo')}
<section class="hero"><div class="hero-in">
  <h1>Catálogo de iPhone</h1>
  <p>{len(productos)} equipos disponibles en Barranquilla · Precios actualizados</p>
</div></section>
<main class="wrap">
  <div class="filtros">
    <button class="on" data-f="todos">Todos ({len(productos)})</button>
    <button data-f="semi">Semi nuevos</button>
    <button data-f="nuevo">Nuevos</button>
  </div>
  <div class="pgrid" id="pgrid">
{cards}
  </div>
  <div class="ctabox">
    <h2>¿No encuentras el modelo que buscas?</h2>
    <p>Escríbenos y te decimos si lo conseguimos o te recomendamos uno parecido.</p>
    <a class="btn btn-wa" href="https://wa.me/{WA}?text=Hola,%20busco%20un%20iPhone">Preguntar por WhatsApp</a>
  </div>
</main>
{footer()}
<script>
document.querySelectorAll('.filtros button').forEach(function(b){{
  b.addEventListener('click',function(){{
    var f=b.dataset.f;
    document.querySelectorAll('.filtros button').forEach(function(x){{x.classList.remove('on')}});
    b.classList.add('on');
    document.querySelectorAll('.pc').forEach(function(c){{
      var esNuevo=c.querySelector('.bn')!==null;
      var mostrar = f==='todos' || (f==='nuevo'&&esNuevo) || (f==='semi'&&!esNuevo);
      c.style.display = mostrar?'':'none';
    }});
  }});
}});
</script>
</body></html>"""


# ------------------------------------------------------------------
# NOSOTROS
# ------------------------------------------------------------------
def pagina_nosotros():
    return f"""{head(
  'Sobre Juls Mobile · Tienda de iPhone en Barranquilla',
  'Juls Mobile es una tienda física de iPhone en Barranquilla, El Poblado. Nuevos y semi nuevos, garantía por escrito y crédito para reportados.',
  f'{DOMINIO}/nosotros/')}
<body>
{header('nosotros')}
<section class="hero"><div class="hero-in">
  <h1>Somos Juls Mobile</h1>
  <p>Una tienda de iPhone en Barranquilla, con local físico y garantía por escrito</p>
</div></section>
<main class="wrap-n">
  <h2 style="font-size:23px;margin-bottom:12px">Quiénes somos</h2>
  <p style="margin-bottom:14px;font-size:16.5px">Juls Mobile es una tienda de celulares en Barranquilla especializada en iPhone.
  Vendemos equipos nuevos sellados y semi nuevos revisados, además de iPad, MacBook, Apple Watch y AirPods.</p>
  <p style="margin-bottom:14px;font-size:16.5px">No somos un vendedor de redes sociales: tenemos local físico en
  <strong>Calle 93 #49C-274, barrio El Poblado</strong>, donde puedes venir a ver y probar el equipo antes de comprar.</p>
  <h2 style="font-size:23px;margin:30px 0 12px">Qué nos diferencia</h2>
  <ul style="margin-left:20px;font-size:16.5px;line-height:1.8">
    <li><strong>Garantía por escrito:</strong> 4 meses en semi nuevos, 1 año en nuevos</li>
    <li><strong>Garantía de por vida por el IMEI:</strong> si el equipo aparece reportado, respondemos</li>
    <li><strong>Batería verificada:</strong> todos los semi nuevos están por encima del 90%</li>
    <li><strong>Parte de pago:</strong> recibimos tu equipo actual como abono</li>
    <li><strong>Crédito:</strong> opciones para personas reportadas</li>
    <li><strong>Envíos a todo Colombia</strong> con Servientrega y Envía, con seguro</li>
  </ul>
  <h2 style="font-size:23px;margin:30px 0 12px">Horario y ubicación</h2>
  <p style="font-size:16.5px;margin-bottom:8px"><strong>Dirección:</strong> Calle 93 #49C-274, El Poblado, Barranquilla</p>
  <p style="font-size:16.5px;margin-bottom:8px"><strong>Lunes a sábado:</strong> 9:00 am – 8:00 pm</p>
  <p style="font-size:16.5px;margin-bottom:8px"><strong>Domingos y festivos:</strong> 10:00 am – 3:00 pm</p>
  <p style="font-size:16.5px"><strong>WhatsApp:</strong> <a href="https://wa.me/{WA}">304 584 8439</a></p>
  <div class="ctabox">
    <h2>¿Buscas un iPhone?</h2>
    <p>Mira el catálogo completo o escríbenos directo.</p>
    <a class="btn" href="/catalogo/">Ver catálogo</a>
    <a class="btn btn-wa" href="https://wa.me/{WA}" style="margin-left:8px">WhatsApp</a>
  </div>
</main>
{footer()}
</body></html>"""


# ------------------------------------------------------------------
# FAQ
# ------------------------------------------------------------------
FAQS = [
    ("¿Los equipos semi nuevos tienen garantía?",
     "Sí. Todos los equipos semi nuevos tienen 4 meses de garantía por defectos de fábrica, más garantía de por vida por legalidad del IMEI."),
    ("¿Qué significa semi nuevo?",
     "Es un iPhone original que ya fue usado pero está en excelente estado: sin rayones visibles ni golpes, pantalla impecable y batería por encima del 90%. No es un equipo reparado ni restaurado."),
    ("¿Puedo dar mi celular como parte de pago?",
     "Sí. Recibimos tu equipo actual como parte de pago. Escríbenos con modelo, capacidad y estado, y te decimos cuánto te reconocemos."),
    ("¿Manejan crédito?",
     "Sí, tenemos opciones de crédito, incluso para personas reportadas. Escríbenos por WhatsApp y evaluamos tu caso."),
    ("¿Hacen envíos a otras ciudades?",
     "Sí, enviamos a todo Colombia con Servientrega y Envía, con seguro incluido."),
    ("¿Dónde están ubicados?",
     "En Calle 93 #49C-274, barrio El Poblado, Barranquilla. Lunes a sábado de 9:00 am a 8:00 pm, domingos y festivos de 10:00 am a 3:00 pm."),
    ("¿Puedo ver el equipo antes de comprar?",
     "Claro. Puedes venir al local y revisarlo con calma antes de decidir."),
    ("¿Aceptan tarjeta?",
     "Sí, manejamos efectivo, transferencia y datáfono. Con datáfono hay un recargo del 5,5% por la comisión de la pasarela."),
    ("¿Los equipos nuevos vienen sellados?",
     "Sí, los equipos nuevos vienen en su caja sellada de fábrica con todos los accesorios originales."),
    ("¿Qué pasa si el equipo falla?",
     "Cubrimos la garantía por escrito. Escríbenos y lo revisamos. Además respondemos de por vida por legalidad del IMEI."),
]


def pagina_faq():
    schema = {
        "@context": "https://schema.org", "@type": "FAQPage",
        "mainEntity": [{"@type": "Question", "name": q,
                        "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in FAQS],
    }
    items = "\n".join(
        f'<details class="fq"{" open" if i == 0 else ""}><summary>{esc(q)}</summary>'
        f'<div class="fq-a">{esc(a)}</div></details>'
        for i, (q, a) in enumerate(FAQS))

    return f"""{head(
  'Preguntas frecuentes · iPhone en Barranquilla | Juls Mobile',
  'Dudas sobre comprar iPhone en Barranquilla: garantías, crédito para reportados, parte de pago, envíos y servicio técnico. Respuestas claras.',
  f'{DOMINIO}/faq/',
  '<script type="application/ld+json">' + json.dumps(schema, ensure_ascii=False) + '</script>')}
<body>
{header('faq')}
<section class="hero"><div class="hero-in">
  <h1>Preguntas frecuentes</h1>
  <p>Lo que más nos preguntan sobre comprar iPhone en Juls Mobile</p>
</div></section>
<main class="wrap-n">
{items}
  <div class="ctabox">
    <h2>¿Te quedó otra duda?</h2>
    <p>Escríbenos por WhatsApp y te respondemos al momento.</p>
    <a class="btn btn-wa" href="https://wa.me/{WA}">Preguntar por WhatsApp</a>
  </div>
</main>
{footer()}
</body></html>"""


# ------------------------------------------------------------------
# SITEMAP
# ------------------------------------------------------------------
def sitemap(productos, articulos_blog):
    hoy = datetime.date.today().isoformat()
    urls = [(f"{DOMINIO}/", "1.0", "daily"),
            (f"{DOMINIO}/catalogo/", "0.9", "daily")]
    for p in productos:
        urls.append((f"{DOMINIO}/producto/{p['_pid']}/", "0.8", "weekly"))
    urls += [(f"{DOMINIO}/nosotros/", "0.5", "monthly"),
             (f"{DOMINIO}/faq/", "0.6", "monthly"),
             (f"{DOMINIO}/blog/", "0.9", "weekly")]
    for a in articulos_blog:
        urls.append((f"{DOMINIO}/blog/{a}/", "0.8", "monthly"))

    partes = ['<?xml version="1.0" encoding="UTF-8"?>',
              '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for loc, pri, freq in urls:
        partes += ["  <url>", f"    <loc>{loc}</loc>", f"    <lastmod>{hoy}</lastmod>",
                   f"    <changefreq>{freq}</changefreq>", f"    <priority>{pri}</priority>", "  </url>"]
    partes.append("</urlset>")
    return "\n".join(partes), len(urls)


# ------------------------------------------------------------------
# MAIN
# ------------------------------------------------------------------
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dest", default=BASE, help="carpeta destino")
    ap.add_argument("--quiet", action="store_true")
    args = ap.parse_args()
    D = args.dest

    productos = sb("juls_productos", "?select=modelo,capacidad,precio,estado,colores,id&order=id")
    asignar_ids(productos)

    if not args.quiet:
        print(f"Productos en Supabase: {len(productos)}")

    # 1. Fichas de producto
    dirp = os.path.join(D, "producto")
    if os.path.isdir(dirp):
        shutil.rmtree(dirp, ignore_errors=True)
    os.makedirs(dirp, exist_ok=True)

    for p in productos:
        d = os.path.join(dirp, p["_pid"])
        os.makedirs(d, exist_ok=True)
        with open(os.path.join(d, "index.html"), "w", encoding="utf-8") as f:
            f.write(ficha(p, productos))

    if not args.quiet:
        print(f"Fichas generadas: {len(productos)}")

    # 2. Catalogo
    os.makedirs(os.path.join(D, "catalogo"), exist_ok=True)
    with open(os.path.join(D, "catalogo", "index.html"), "w", encoding="utf-8") as f:
        f.write(pagina_catalogo(productos))

    # 3. Nosotros
    os.makedirs(os.path.join(D, "nosotros"), exist_ok=True)
    with open(os.path.join(D, "nosotros", "index.html"), "w", encoding="utf-8") as f:
        f.write(pagina_nosotros())

    # 4. FAQ
    os.makedirs(os.path.join(D, "faq"), exist_ok=True)
    with open(os.path.join(D, "faq", "index.html"), "w", encoding="utf-8") as f:
        f.write(pagina_faq())

    # 5. Sitemap
    blog_dir = os.path.join(BASE, "blog")
    articulos = []
    if os.path.isdir(blog_dir):
        articulos = [d for d in sorted(os.listdir(blog_dir))
                     if os.path.isdir(os.path.join(blog_dir, d))]
    xml, n = sitemap(productos, articulos)
    with open(os.path.join(D, "sitemap.xml"), "w", encoding="utf-8") as f:
        f.write(xml)

    if not args.quiet:
        print(f"Catalogo, nosotros, faq: OK")
        print(f"Sitemap: {n} URLs")
        print(f"Destino: {D}")

    # Guardar el mapa de IDs para verificacion
    with open(os.path.join(D, "_ids.json"), "w", encoding="utf-8") as f:
        json.dump([{"id": p["_pid"], "modelo": p.get("modelo"),
                    "capacidad": p.get("capacidad"), "precio": p.get("precio"),
                    "estado": p.get("estado")} for p in productos], f,
                  ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
