#!/usr/bin/env python3
"""Agrega enlaces internos a las fichas de producto.

Cada ficha enlaza a:
  - Los otros modelos de la misma familia (iPhone 15 -> 15 Pro, 15 Pro Max, 15 Plus)
  - 3 equipos de rango de precio similar
  - El blog y el catalogo

Esto reparte autoridad entre paginas y ayuda a Google a rastrearlas.
"""
import os
import re

BASE = os.path.dirname(os.path.abspath(__file__))
DOMINIO = "https://julsmobile.com"


def familia(modelo):
    """iPhone 15 Pro Max -> iPhone 15. iPhone 17 -> iPhone 17."""
    m = re.match(r"(iPhone \d+)", modelo or "")
    if m:
        return m.group(1)
    if modelo.startswith("MacBook"):
        return "MacBook"
    if modelo.startswith("iPad"):
        return "iPad"
    if modelo.startswith("Apple Watch"):
        return "Apple Watch"
    if modelo.startswith("AirPods"):
        return "AirPods"
    if modelo.startswith("Cubo"):
        return "Cargadores"
    return modelo


def bloque_enlaces(actual, productos):
    """Genera el HTML con enlaces relacionados."""
    fam = familia(actual.get("modelo"))
    precio = int(actual.get("precio") or 0)

    # 1. Misma familia (excluyendo el actual)
    mismo = [p for p in productos
             if p["_pid"] != actual["_pid"] and familia(p.get("modelo")) == fam]
    mismo.sort(key=lambda p: int(p.get("precio") or 0))

    # 2. Rango de precio similar (±35%)
    similares = [p for p in productos
                 if p["_pid"] != actual["_pid"] and familia(p.get("modelo")) != fam
                 and precio * 0.65 <= int(p.get("precio") or 0) <= precio * 1.35]
    similares.sort(key=lambda p: abs(int(p.get("precio") or 0) - precio))

    def item(p):
        modelo = p.get("modelo") or ""
        cap = p.get("capacidad") or ""
        est = "nuevo" if "nuevo" in (p.get("estado") or "").lower() else "semi nuevo"
        pr = "$" + format(int(p.get("precio") or 0), ",d").replace(",", ".")
        return (f'<a class="rel-item" href="/producto/{p["_pid"]}/">'
                f'<span class="rel-nombre">{modelo} {cap}</span>'
                f'<span class="rel-meta">{est} · {pr}</span></a>')

    html = ['<div class="relacionados-p">']

    if mismo:
        html.append(f'<h3>Otros modelos de la linea {fam.replace("iPhone ", "iPhone ")}</h3>')
        html.append('<div class="rel-grid">')
        for p in mismo[:6]:
            html.append(item(p))
        html.append('</div>')

    if similares:
        html.append('<h3>En rango de precio similar</h3>')
        html.append('<div class="rel-grid">')
        for p in similares[:4]:
            html.append(item(p))
        html.append('</div>')

    html.append('<h3>Antes de decidir</h3>')
    html.append('<div class="rel-grid">')
    html.append('<a class="rel-item" href="/blog/que-iphone-comprar-en-2026/">'
                '<span class="rel-nombre">Que iPhone comprar en 2026</span>'
                '<span class="rel-meta">Guia con precios reales</span></a>')
    html.append('<a class="rel-item" href="/blog/iphone-nuevo-vs-semi-nuevo/">'
                '<span class="rel-nombre">Nuevo vs semi nuevo</span>'
                '<span class="rel-meta">Cual te conviene</span></a>')
    html.append('<a class="rel-item" href="/catalogo/">'
                '<span class="rel-nombre">Ver todo el catalogo</span>'
                '<span class="rel-meta">53 equipos disponibles</span></a>')
    html.append('</div>')
    html.append('</div>')

    return "\n".join(html)


CSS_REL = """
.relacionados-p{margin-top:48px;padding-top:32px;border-top:1px solid #e3e8e7}
.relacionados-p h3{font-size:16px;margin:26px 0 12px;color:#5c6b6a;
text-transform:uppercase;letter-spacing:.04em;font-weight:700}
.rel-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px}
.rel-item{display:block;padding:14px 16px;border:1px solid #e3e8e7;border-radius:12px;
text-decoration:none;transition:border .2s,box-shadow .2s}
.rel-item:hover{border-color:#00534E;box-shadow:0 2px 12px rgba(0,83,78,.08)}
.rel-nombre{display:block;font-weight:700;color:#0f1416;font-size:15px;margin-bottom:3px}
.rel-meta{display:block;color:#5c6b6a;font-size:13.5px}
@media(max-width:600px){.rel-grid{grid-template-columns:1fr}}
"""


def inyectar(html_ficha, bloque):
    """Inserta el bloque de enlaces antes del parrafo final de direccion."""
    # Insertar los estilos antes de </style>
    if ".relacionados-p" not in html_ficha:
        html_ficha = html_ficha.replace("</style>", CSS_REL + "</style>", 1)
    # Insertar el bloque antes del pie de direccion
    marca = '<p style="margin-top:32px;font-size:14px;color:#5c6b6a">'
    if marca in html_ficha:
        return html_ficha.replace(marca, bloque + "\n" + marca, 1)
    # si no existe, antes de </div></body>
    return html_ficha.replace("</body>", bloque + "\n</body>", 1)
