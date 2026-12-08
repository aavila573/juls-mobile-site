#!/usr/bin/env python3
"""Regenera las fichas de producto de Juls Mobile desde Supabase.
Corre en el VPS. Actualiza solo lo que cambia (precios, capacidades, nombres).
"""
import html
import json
import os
import re
import urllib.parse
import urllib.request

BASE = os.path.dirname(os.path.abspath(__file__))
DOMINIO = "https://julsmobile.com"

# Credenciales
SUPA_URL = os.environ.get("SUPABASE_URL", "https://ogxiluhzzwifuymxatjt.supabase.co")
SUPA_KEY = os.environ.get("SUPABASE_KEY", "")

if not SUPA_KEY:
    for p in ("/root/supabase_axelia.env", "/root/.supabase_env"):
        if os.path.exists(p):
            for ln in open(p, encoding="utf-8"):
                if ln.startswith("SUPABASE_SERVICE_ROLE="):
                    SUPA_KEY = ln.split("=", 1)[1].strip()
                elif ln.startswith("SUPABASE_URL="):
                    SUPA_URL = ln.split("=", 1)[1].strip()
            break

if not SUPA_KEY:
    raise SystemExit("Falta SUPABASE_KEY")


def sb(tabla, qs=""):
    r = urllib.request.Request(
        f"{SUPA_URL}/rest/v1/{tabla}{qs}",
        headers={"apikey": SUPA_KEY, "Authorization": "Bearer " + SUPA_KEY})
    return json.loads(urllib.request.urlopen(r, timeout=40).read())


def slug(t):
    t = (t or "").lower()
    for a, b in [("á", "a"), ("é", "e"), ("í", "i"), ("ó", "o"), ("ú", "u"), ("ñ", "n"),
                 ("ü", "u")]:
        t = t.replace(a, b)
    t = re.sub(r"[^a-z0-9]+", "-", t).strip("-")
    return t


def pid_de(p):
    modelo = (p.get("modelo") or "").replace("iPhone ", "")
    cap = (p.get("capacidad") or "").lower()
    base = slug(modelo)
    if not any(base.startswith(x) for x in ("macbook", "ipad", "watch", "airpods", "cubo")):
        base = "iphone-" + base
    pid = (base + ("-" + slug(cap) if cap else "")).strip("-")
    # Distinguir nuevo vs semi nuevo cuando comparten modelo+capacidad
    estado = (p.get("estado") or "").lower()
    if "nuevo" in estado:
        pid += "-nuevo"
    return pid


def asignar_ids(productos):
    """Asigna IDs unicos: si hay colision (mismo modelo+capacidad+condicion),
    agrega sufijo -b, -c, etc. para no perder ningun producto."""
    vistos = {}
    for p in productos:
        base = pid_de(p)
        if base not in vistos:
            vistos[base] = 1
            p["_pid"] = base
        else:
            vistos[base] += 1
            p["_pid"] = base + "-" + chr(96 + vistos[base])  # -b, -c, ...
    return productos


def fmt(v):
    try:
        return "$" + format(int(v), ",d").replace(",", ".")
    except Exception:
        return "$" + str(v)


def es_nuevo(p):
    return "nuevo" in (p.get("estado") or "").lower()


def ficha(p, pid):
    modelo = p.get("modelo") or ""
    cap = p.get("capacidad") or ""
    precio = p.get("precio")
    nuevo = es_nuevo(p)
    cond = "nuevo" if nuevo else "semi nuevo"
    titulo = f"{modelo} {cap} {cond} en Barranquilla · {fmt(precio)} | Juls Mobile"
    desc = (f"{modelo} {cap} {cond} en Juls Mobile, Barranquilla. "
            f"Precio {fmt(precio)}, garantía por escrito y envío a todo Colombia.")
    url = f"{DOMINIO}/producto/{pid}/"
    estado = html.escape(p.get("estado") or "")

    # Contenido unico por modelo (para que Google indexe cada ficha)
    try:
        from contenido_productos import obtener_texto
        bloque_unico = obtener_texto(modelo, cap, fmt(precio), cond)
    except Exception:
        bloque_unico = ""
    schema = {
        "@context": "https://schema.org", "@type": "Product",
        "name": f"{modelo} {cap}".strip(),
        "description": desc,
        "sku": pid,
        "brand": {"@type": "Brand", "name": "Apple" if "iPhone" in modelo or "Mac" in modelo
                  or "iPad" in modelo or "Watch" in modelo or "AirPods" in modelo else "Juls Mobile"},
        "offers": {
            "@type": "Offer", "price": str(precio), "priceCurrency": "COP",
            "availability": "https://schema.org/InStock",
            "url": url, "validFrom": "2026-01-01",
            "seller": {"@type": "Organization", "name": "Juls Mobile"},
        },
    }
    return f"""<!DOCTYPE html>
<html lang="es-CO">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{html.escape(titulo)}</title>
<meta name="description" content="{html.escape(desc)}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="product">
<meta property="og:title" content="{html.escape(titulo)}">
<meta property="og:description" content="{html.escape(desc)}">
<meta property="og:url" content="{url}">
<meta name="robots" content="index,follow,max-image-preview:large">
<link rel="icon" href="/assets/marca/logo-juls-32.png">
<script type="application/ld+json">{json.dumps(schema, ensure_ascii=False)}</script>
<style>
body{{font-family:'Inter',-apple-system,'Segoe UI',sans-serif;margin:0;color:#0f1416}}
.wrap{{max-width:680px;margin:0 auto;padding:32px 20px}}
h1{{font-size:30px;margin:0 0 8px}}
.precio{{font-size:34px;font-weight:800;color:#00534E;margin:16px 0}}
.badge{{display:inline-block;padding:6px 14px;border-radius:999px;font-size:13px;font-weight:700;
background:{'#e8f5e9' if nuevo else '#eef2f1'};color:{'#2e7d32' if nuevo else '#00534E'}}}
.cta{{display:inline-block;background:#00534E;color:#fff;padding:14px 30px;border-radius:999px;
text-decoration:none;font-weight:700;margin-top:20px}}
a{{color:#00534E}}
.bloque-info{{margin-top:48px;padding-top:32px;border-top:1px solid #e3e8e7}}
.bloque-info h2{{font-size:24px;margin:0 0 14px;letter-spacing:-.01em}}
.bloque-info h3{{font-size:17px;margin:26px 0 8px;color:#00534E}}
.bloque-info p{{font-size:16px;line-height:1.65;color:#2b3635;margin:0 0 12px}}
.bloque-info ul{{margin:12px 0 0 20px;padding:0}}
.bloque-info li{{font-size:15.5px;line-height:1.7;color:#2b3635;margin:6px 0}}
.bloque-info strong{{color:#00534E}}
</style>
</head>
<body>
<div class="wrap">
<p><a href="/">← Juls Mobile</a></p>
<h1>{html.escape(modelo)} {html.escape(cap)}</h1>
<span class="badge">{html.escape(estado)}</span>
<p class="precio">{fmt(precio)}</p>
<p>{html.escape(desc)}</p>
<a class="cta" href="https://wa.me/573045848439?text=Hola,%20me%20interesa%20el%20{urllib.parse.quote(modelo + ' ' + cap)}">Preguntar por WhatsApp</a>
{bloque_unico}
<p style="margin-top:32px;font-size:14px;color:#5c6b6a">
Calle 93 #49C-274, El Poblado, Barranquilla · Envíos a todo Colombia</p>
</div>
</body>
</html>"""


def main():
    productos = sb("juls_productos", "?select=modelo,capacidad,precio,estado&order=id")

    dirp = os.path.join(BASE, "producto")
    os.makedirs(dirp, exist_ok=True)

    generados = set()
    asignar_ids(productos)
    fichas_html = {}
    for p in productos:
        pid = p.get("_pid") or pid_de(p)
        if not pid or pid in generados:
            continue
        generados.add(pid)
        fichas_html[pid] = ficha(p, pid)

    # Enlazado interno: cada ficha enlaza a su familia y a rango de precio
    try:
        from enlaces_internos import bloque_enlaces, inyectar
        con_enlaces = 0
        for p in productos:
            pid = p.get("_pid")
            if pid in fichas_html:
                try:
                    b = bloque_enlaces(p, productos)
                    fichas_html[pid] = inyectar(fichas_html[pid], b)
                    con_enlaces += 1
                except Exception as e:
                    print("  enlaces fallo", pid, type(e).__name__)
        print(f"Fichas con enlaces internos: {con_enlaces}")
    except ImportError:
        print("AVISO: enlaces_internos.py no disponible")

    dirp = os.path.join(BASE, "producto")
    os.makedirs(dirp, exist_ok=True)

    for pid, html_ficha in fichas_html.items():
        d = os.path.join(dirp, pid)
        os.makedirs(d, exist_ok=True)
        try:
            with open(os.path.join(d, "index.html"), "w", encoding="utf-8") as f:
                f.write(html_ficha)
        except Exception as e:
            print("FALLO", pid, e)

    print(f"Fichas generadas: {len(generados)}")

    # Eliminar carpetas huerfanas
    borradas = 0
    for c in os.listdir(dirp):
        ruta = os.path.join(dirp, c)
        if os.path.isdir(ruta) and c not in generados:
            import shutil
            shutil.rmtree(ruta, ignore_errors=True)
            borradas += 1
            print("  eliminada huerfana:", c)
    if borradas:
        print(f"Carpetas huerfanas eliminadas: {borradas}")

    # Regenerar sitemap con las URLs reales
    import datetime
    hoy = datetime.date.today().isoformat()
    urls = [
        (f"{DOMINIO}/", "1.0", "daily"),
        (f"{DOMINIO}/catalogo/", "0.9", "daily"),
        (f"{DOMINIO}/nosotros/", "0.5", "monthly"),
        (f"{DOMINIO}/faq/", "0.6", "monthly"),
        (f"{DOMINIO}/blog/", "0.9", "weekly"),
    ]
    for pid in sorted(generados):
        urls.append((f"{DOMINIO}/producto/{pid}/", "0.8", "weekly"))
    # Articulos del blog
    blog_dir = os.path.join(BASE, "blog")
    if os.path.isdir(blog_dir):
        for d in sorted(os.listdir(blog_dir)):
            if os.path.isdir(os.path.join(blog_dir, d)):
                urls.append((f"{DOMINIO}/blog/{d}/", "0.8", "monthly"))

    xml = ['<?xml version="1.0" encoding="UTF-8"?>',
           '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for loc, pri, freq in urls:
        xml.append("  <url>")
        xml.append(f"    <loc>{loc}</loc>")
        xml.append(f"    <lastmod>{hoy}</lastmod>")
        xml.append(f"    <changefreq>{freq}</changefreq>")
        xml.append(f"    <priority>{pri}</priority>")
        xml.append("  </url>")
    xml.append("</urlset>")
    with open(os.path.join(BASE, "sitemap.xml"), "w", encoding="utf-8") as f:
        f.write(chr(10).join(xml))
    print(f"Sitemap: {len(urls)} URLs")


if __name__ == "__main__":
    import urllib.parse
    main()
