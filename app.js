/* Juls Mobile - motor del sitio */

'use strict';
/* ============================================================
   JULS MOBILE · Lógica (vanilla JS, sin deps)
   Precios reales en pesos colombianos ("Precio").
   ============================================================ */
/* ============================================================
   CONFIGURACIÓN (editables por Juls Mobile)
   ============================================================ */
const API_PEDIDOS = 'https://api-juls.julsmobile.com/pedido';
const CONFIG = {
  STORE_NAME: 'Juls Mobile',
  TAGLINE: 'Tecnología que quieres. Atención que necesitas.',
  // TODO Juls: número real de WhatsApp (formato internacional, sin '+')
  WHATSAPP: '573045848439', // WhatsApp real de Juls Mobile (formato wa.me internacional)
  EMAIL: 'contacto@julsmobile.com',
  CITY: 'Barranquilla',
  HOURS: 'Lunes a sábado 9:00 am a 8:00 pm · Domingos y festivos 10:00 am a 3:00 pm',
  STORY: 'Tienda de tecnología en Barranquilla especializada en iPhone nuevos y usados. Cada equipo se revisa y se entrega con garantía por escrito, con atención personalizada por WhatsApp.',
 
  FREE_SHIPPING_OVER: 1000000,
  SHIPPING_COST: 25000,
  DEMO: false
};

/* ============================================================
   HELPERS
   ============================================================ */
const fmtCOP = n => '$' + Number(n).toLocaleString('es-CO');
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid = () => 'u' + Math.random().toString(36).slice(2, 9);

/* Storage seguro (funciona también en Node para tests) */
const __memStore = {};
function sGet(k, d){ try{ if (typeof localStorage !== 'undefined') { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } } catch(e){} return (k in __memStore) ? __memStore[k] : d; }
function sSet(k, v){ try{ if (typeof localStorage !== 'undefined') { localStorage.setItem(k, JSON.stringify(v)); return; } } catch(e){} __memStore[k] = v; }

/* Analytics global (objeto público) */
document.addEventListener('click', function(e){
  var b = e.target.closest ? e.target.closest('.badge-info') : null;
  if (b){ e.preventDefault(); e.stopPropagation(); mostrarTip(b); }
  else { ocultarTodos(); }
}, true);
function mostrarTip(badge){
  if (!badge) return;
  ocultarTodos();
  var tip = badge.querySelector('.badge-tip');
  if (!tip) return;
  if (!badge.dataset.bid) badge.dataset.bid = 'b' + (window.__tipSeq = (window.__tipSeq || 0) + 1);
  if (tip.parentNode !== document.body) document.body.appendChild(tip);
  tip.dataset.owner = badge.dataset.bid;
  tip.classList.add('tip-visible');
  var vw = document.documentElement.clientWidth || window.innerWidth;
  var vh = document.documentElement.clientHeight || window.innerHeight;
  var w = Math.min(250, vw - 32);
  tip.style.width = w + 'px';
  var r = badge.getBoundingClientRect();
  var h = tip.offsetHeight || 140;
  var m = 12;
  var x = r.left;
  if (x + w > vw - m) x = vw - w - m;
  if (x < m) x = m;
  var y = r.bottom + 8;
  if (y + h > vh - m) y = r.top - h - 8;
  if (y < m) y = m;
  tip.style.left = Math.round(x) + 'px';
  tip.style.top = Math.round(y) + 'px';
}
function ocultarTodos(){
  var tips = document.querySelectorAll('body > .badge-tip.tip-visible');
  for (var i = 0; i < tips.length; i++){
    var t = tips[i];
    t.classList.remove('tip-visible');
    t.removeAttribute('style');
    var owner = t.dataset.owner ? document.querySelector('.badge-info[data-bid="' + t.dataset.owner + '"]') : null;
    if (owner) owner.appendChild(t);
  }
}
document.addEventListener('mouseover', function(e){
  var b = e.target.closest ? e.target.closest('.badge-info') : null;
  if (b) mostrarTip(b);
}, true);
document.addEventListener('mouseout', function(e){
  var b = e.target.closest ? e.target.closest('.badge-info') : null;
  if (b && !b.contains(e.relatedTarget)) ocultarTodos();
}, true);
window.addEventListener('scroll', function(){ ocultarTodos(); }, {passive:true});
const track = (name, data) => { if (typeof window !== 'undefined' && window.JulsAnalytics) { window.JulsAnalytics.track(name, data); } };

/* ============================================================
   PALETA DE COLORES PARA RENDERS SVG
   ============================================================ */
const PAL = {
  'Azul claro':     {hex:['#a8c8e8','#7aa8d0'], wall:['#2a3a4d','#131c26']},
  'Naranja':        {hex:['#f08a3c','#c96a1e'], wall:['#4d2f16','#26160a']},
  'Titanio negro':  {hex:['#2e2e34','#0b0b0f'], wall:['#23232b','#060609']},
  'Titanio natural':{hex:['#e3d9c6','#a89c86'], wall:['#4a4436','#17130d']},
  'Titanio blanco': {hex:['#f4f4f6','#c2c2c9'], wall:['#2f2f36','#131318']},
  'Titanio azul':   {hex:['#45556a','#1c2430'], wall:['#16202e','#0a0e15']},
  'Azul':           {hex:['#6fa3e8','#2f5fae'], wall:['#1d3f77','#0b1c3a']},
  'Azul oscuro':    {hex:['#4a5f8a','#202c46'], wall:['#1b2742','#0a1220']},
  'Rosa':           {hex:['#f9cddd','#e594b4'], wall:['#5e2f45','#2a1420']},
  'Verde':          {hex:['#c4e0cf','#86b99c'], wall:['#2e5c46','#12301f']},
  'Verde menta':    {hex:['#b9e3c8','#5fa87e'], wall:['#23553d','#0e2a1e']},
  'Medianoche':     {hex:['#34394a','#10131c'], wall:['#1a1e2c','#06070c']},
  'Blanco':         {hex:['#f6f6f8','#d6d6dc'], wall:['#2e2e34','#131318']},
  'Negro':          {hex:['#33333a','#0d0d12'], wall:['#1f1f26','#060608']},
  'Gris titanio':   {hex:['#9aa0a6','#4d5258'], wall:['#2c3136','#101418']},
  'Morado':         {hex:['#a88ae0','#6d4bb5'], wall:['#3b2a6d','#17103a']},
  'Grafito':        {hex:['#3c3f4a','#14161c'], wall:['#20232c','#0a0b10']},
  'Plata':          {hex:['#e8e8ec','#b9b9c1'], wall:['#2b2b31','#121218']}
};

/* ============================================================
   CATÁLOGO (datos reales — Supabase)
   ============================================================ */
const CATALOG = [
  {
    id: 'iphone-duo-512gb', name: 'iPhone Duo', brand: 'Apple', category: 'iphone',
    art: 'phone', img: 'assets/catalogo/iphone-duo.webp',
    price: 8990000, compareAtPrice: null,
    storage: '512GB', storageOptions: ['512GB'],
    badge: 'Nuevo', stock: 1, featured: true,
    rating: null, reviews: 0, sold: 0,
    colors: ['Blanco', 'Negro'],
    estado: 'Nuevo, 1 año de garantía',
    condicion: 'nuevo',
    tags: ['nuevo','apple'],
    short: 'iPhone Duo 512GB — nuevo, garantía 1 año',
    description: 'iPhone Duo de 512GB, nuevo, sellado de fábrica. Garantía de 1 año y accesorios incluidos. Disponible en Juls Mobile, Barranquilla.',
    specs: ['Formato: plegable tipo libro', 'Pantalla interior: flexible, sin pliegue visible', 'Cámara: dual trasera', 'Colores: blanco y negro'],
    includes: ['Equipo nuevo sellado', 'Accesorios', 'Garantía de 1 año'],
    keyFacts: {chip:'plegable tipo libro',pantalla:'flexible, sin pliegue visible',camara:'dual trasera'},
    faq: [{q:'¿Es nuevo?', a:'Sí, es un equipo nuevo y sellado de fábrica, con 1 año de garantía.'},{q:'¿Qué incluye?', a:'Incluye accesorios y 1 año de garantía respaldada por Juls Mobile.'}]
  },
  {
    id: 'iphone-duo-256gb', name: 'iPhone Duo', brand: 'Apple', category: 'iphone',
    art: 'phone', img: 'assets/catalogo/iphone-duo.webp',
    price: 8350000, compareAtPrice: null,
    storage: '256GB', storageOptions: ['256GB'],
    badge: 'Nuevo', stock: 1, featured: true,
    rating: null, reviews: 0, sold: 0,
    colors: ['Blanco', 'Negro'],
    estado: 'Nuevo, 1 año de garantía',
    condicion: 'nuevo',
    tags: ['nuevo','apple'],
    short: 'iPhone Duo 256GB — nuevo, garantía 1 año',
    description: 'iPhone Duo de 256GB, nuevo, sellado de fábrica. Garantía de 1 año y accesorios incluidos. Disponible en Juls Mobile, Barranquilla.',
    specs: ['Formato: plegable tipo libro', 'Pantalla interior: flexible, sin pliegue visible', 'Cámara: dual trasera', 'Colores: blanco y negro'],
    includes: ['Equipo nuevo sellado', 'Accesorios', 'Garantía de 1 año'],
    keyFacts: {chip:'plegable tipo libro',pantalla:'flexible, sin pliegue visible',camara:'dual trasera'},
    faq: [{q:'¿Es nuevo?', a:'Sí, es un equipo nuevo y sellado de fábrica, con 1 año de garantía.'},{q:'¿Qué incluye?', a:'Incluye accesorios y 1 año de garantía respaldada por Juls Mobile.'}]
  },
  {
    id: 'iphone-18-pro-max-1tb', name: 'iPhone 18 Pro Max', brand: 'Apple', category: 'iphone',
    art: 'phone', img: 'assets/catalogo/iphone-18-pro-max.webp',
    price: 7200000, compareAtPrice: null,
    storage: '1TB', storageOptions: ['1TB'],
    badge: 'Nuevo', stock: 1, featured: true,
    rating: null, reviews: 0, sold: 0,
    colors: ['Negro', 'Morado'],
    estado: 'Nuevo, 1 año de garantía',
    condicion: 'nuevo',
    tags: ['nuevo','apple'],
    short: 'iPhone 18 Pro Max 1TB — nuevo, garantía 1 año',
    description: 'iPhone 18 Pro Max de 1TB, nuevo, sellado de fábrica. Garantía de 1 año y accesorios incluidos. Disponible en Juls Mobile, Barranquilla.',
    specs: [],
    includes: ['Equipo nuevo sellado', 'Accesorios', 'Garantía de 1 año'],
    keyFacts: {},
    faq: [{q:'¿Es nuevo?', a:'Sí, es un equipo nuevo y sellado de fábrica, con 1 año de garantía.'},{q:'¿Qué incluye?', a:'Incluye accesorios y 1 año de garantía respaldada por Juls Mobile.'}]
  },
  {
    id: 'iphone-18-pro-max-512gb', name: 'iPhone 18 Pro Max', brand: 'Apple', category: 'iphone',
    art: 'phone', img: 'assets/catalogo/iphone-18-pro-max.webp',
    price: 5800000, compareAtPrice: null,
    storage: '512GB', storageOptions: ['512GB'],
    badge: 'Nuevo', stock: 1, featured: true,
    rating: null, reviews: 0, sold: 0,
    colors: ['Morado', 'Negro', 'Azul claro'],
    estado: 'Nuevo, 1 año de garantía',
    condicion: 'nuevo',
    tags: ['nuevo','apple'],
    short: 'iPhone 18 Pro Max 512GB — nuevo, garantía 1 año',
    description: 'iPhone 18 Pro Max de 512GB, nuevo, sellado de fábrica. Garantía de 1 año y accesorios incluidos. Disponible en Juls Mobile, Barranquilla.',
    specs: [],
    includes: ['Equipo nuevo sellado', 'Accesorios', 'Garantía de 1 año'],
    keyFacts: {},
    faq: [{q:'¿Es nuevo?', a:'Sí, es un equipo nuevo y sellado de fábrica, con 1 año de garantía.'},{q:'¿Qué incluye?', a:'Incluye accesorios y 1 año de garantía respaldada por Juls Mobile.'}]
  },
  {
    id: 'iphone-18-pro-512gb', name: 'iPhone 18 Pro', brand: 'Apple', category: 'iphone',
    art: 'phone', img: 'assets/catalogo/iphone-18-pro.webp',
    price: 5050000, compareAtPrice: null,
    storage: '512GB', storageOptions: ['512GB'],
    badge: 'Nuevo', stock: 1, featured: true,
    rating: null, reviews: 0, sold: 0,
    colors: ['Morado', 'Blanco'],
    estado: 'Nuevo, 1 año de garantía',
    condicion: 'nuevo',
    tags: ['nuevo','apple'],
    short: 'iPhone 18 Pro 512GB — nuevo, garantía 1 año',
    description: 'iPhone 18 Pro de 512GB, nuevo, sellado de fábrica. Garantía de 1 año y accesorios incluidos. Disponible en Juls Mobile, Barranquilla.',
    specs: [],
    includes: ['Equipo nuevo sellado', 'Accesorios', 'Garantía de 1 año'],
    keyFacts: {},
    faq: [{q:'¿Es nuevo?', a:'Sí, es un equipo nuevo y sellado de fábrica, con 1 año de garantía.'},{q:'¿Qué incluye?', a:'Incluye accesorios y 1 año de garantía respaldada por Juls Mobile.'}]
  },
  {
    id: 'iphone-18-pro-max-256gb', name: 'iPhone 18 Pro Max', brand: 'Apple', category: 'iphone',
    art: 'phone', img: 'assets/catalogo/iphone-18-pro-max.webp',
    price: 4950000, compareAtPrice: null,
    storage: '256GB', storageOptions: ['256GB'],
    badge: 'Nuevo', stock: 1, featured: true,
    rating: null, reviews: 0, sold: 0,
    colors: ['Morado', 'Azul claro', 'Blanco'],
    estado: 'Nuevo, 1 año de garantía',
    condicion: 'nuevo',
    tags: ['nuevo','apple'],
    short: 'iPhone 18 Pro Max 256GB — nuevo, garantía 1 año',
    description: 'iPhone 18 Pro Max de 256GB, nuevo, sellado de fábrica. Garantía de 1 año y accesorios incluidos. Disponible en Juls Mobile, Barranquilla.',
    specs: [],
    includes: ['Equipo nuevo sellado', 'Accesorios', 'Garantía de 1 año'],
    keyFacts: {},
    faq: [{q:'¿Es nuevo?', a:'Sí, es un equipo nuevo y sellado de fábrica, con 1 año de garantía.'},{q:'¿Qué incluye?', a:'Incluye accesorios y 1 año de garantía respaldada por Juls Mobile.'}]
  },
  {
    id: 'iphone-18-pro-256gb', name: 'iPhone 18 Pro', brand: 'Apple', category: 'iphone',
    art: 'phone', img: 'assets/catalogo/iphone-18-pro.webp',
    price: 4600000, compareAtPrice: null,
    storage: '256GB', storageOptions: ['256GB'],
    badge: 'Nuevo', stock: 1, featured: true,
    rating: null, reviews: 0, sold: 0,
    colors: ['Azul claro', 'Blanco', 'Negro', 'Morado'],
    estado: 'Nuevo, 1 año de garantía',
    condicion: 'nuevo',
    tags: ['nuevo','apple'],
    short: 'iPhone 18 Pro 256GB — nuevo, garantía 1 año',
    description: 'iPhone 18 Pro de 256GB, nuevo, sellado de fábrica. Garantía de 1 año y accesorios incluidos. Disponible en Juls Mobile, Barranquilla.',
    specs: [],
    includes: ['Equipo nuevo sellado', 'Accesorios', 'Garantía de 1 año'],
    keyFacts: {},
    faq: [{q:'¿Es nuevo?', a:'Sí, es un equipo nuevo y sellado de fábrica, con 1 año de garantía.'},{q:'¿Qué incluye?', a:'Incluye accesorios y 1 año de garantía respaldada por Juls Mobile.'}]
  },
  {
    id: 'macbook-air-m5-13-512gb', name: 'MacBook Air M5 13"', brand: 'Apple', category: 'apple',
    art: 'phone', img: 'assets/catalogo/macbook-air-m5.webp',
    price: 4550000, compareAtPrice: null,
    storage: '512GB', storageOptions: ['512GB'],
    badge: 'Nuevo', stock: 1, featured: true,
    rating: null, reviews: 0, sold: 0,
    colors: [],
    estado: 'Nuevo, 1 año de garantía',
    condicion: 'nuevo',
    tags: ['nuevo','apple'],
    short: 'MacBook Air M5 13" 512GB — nuevo, garantía 1 año',
    description: 'MacBook Air M5 13" de 512GB, nuevo, sellado de fábrica. Garantía de 1 año y accesorios incluidos. Disponible en Juls Mobile, Barranquilla.',
    specs: [],
    includes: ['Equipo nuevo sellado', 'Accesorios', 'Garantía de 1 año'],
    keyFacts: {},
    faq: [{q:'¿Es nuevo?', a:'Sí, es un equipo nuevo y sellado de fábrica, con 1 año de garantía.'},{q:'¿Qué incluye?', a:'Incluye accesorios y 1 año de garantía respaldada por Juls Mobile.'}]
  },
  {
    id: 'iphone-17-pro-max-256gb', name: 'iPhone 17 Pro Max', brand: 'Apple', category: 'iphone',
    art: 'phone', img: 'assets/catalogo/iphone-17-pro-max-render.webp',
    price: 4400000, compareAtPrice: null,
    storage: '256GB', storageOptions: ['256GB'],
    badge: 'Nuevo', stock: 1, featured: true,
    rating: null, reviews: 0, sold: 0,
    colors: ['Blanco'],
    estado: 'Nuevo, 1 año de garantía',
    condicion: 'nuevo',
    tags: ['nuevo','apple'],
    short: 'iPhone 17 Pro Max 256GB — nuevo, garantía 1 año',
    description: 'iPhone 17 Pro Max de 256GB, nuevo, sellado de fábrica. Garantía de 1 año y accesorios incluidos. Disponible en Juls Mobile, Barranquilla.',
    specs: ['Chip: A19 Pro', 'Pantalla: 6,9" Super Retina XDR ProMotion', 'Cámara: Triple 48 MP'],
    includes: ['Equipo nuevo sellado', 'Accesorios', 'Garantía de 1 año'],
    keyFacts: {chip:'A19 Pro',pantalla:'6,9" Super Retina XDR ProMotion',camara:'Triple 48 MP'},
    faq: [{q:'¿Es nuevo?', a:'Sí, es un equipo nuevo y sellado de fábrica, con 1 año de garantía.'},{q:'¿Qué incluye?', a:'Incluye accesorios y 1 año de garantía respaldada por Juls Mobile.'}]
  },
  {
    id: 'iphone-17-pro-max-256gb-2', name: 'iPhone 17 Pro Max', brand: 'Apple', category: 'iphone',
    art: 'phone', img: 'assets/catalogo/iphone-17-pro-max-render.webp',
    price: 4250000, compareAtPrice: null,
    storage: '256GB', storageOptions: ['256GB'],
    badge: 'Nuevo', stock: 1, featured: true,
    rating: null, reviews: 0, sold: 0,
    colors: ['Naranja', 'Azul'],
    estado: 'Nuevo, 1 año de garantía',
    condicion: 'nuevo',
    tags: ['nuevo','apple'],
    short: 'iPhone 17 Pro Max 256GB — nuevo, garantía 1 año',
    description: 'iPhone 17 Pro Max de 256GB, nuevo, sellado de fábrica. Garantía de 1 año y accesorios incluidos. Disponible en Juls Mobile, Barranquilla.',
    specs: ['Chip: A19 Pro', 'Pantalla: 6,9" Super Retina XDR ProMotion', 'Cámara: Triple 48 MP'],
    includes: ['Equipo nuevo sellado', 'Accesorios', 'Garantía de 1 año'],
    keyFacts: {chip:'A19 Pro',pantalla:'6,9" Super Retina XDR ProMotion',camara:'Triple 48 MP'},
    faq: [{q:'¿Es nuevo?', a:'Sí, es un equipo nuevo y sellado de fábrica, con 1 año de garantía.'},{q:'¿Qué incluye?', a:'Incluye accesorios y 1 año de garantía respaldada por Juls Mobile.'}]
  },
  {
    id: 'iphone-17-pro-max-256gb-3', name: 'iPhone 17 Pro Max', brand: 'Apple', category: 'iphone',
    art: 'phone', img: 'assets/catalogo/iphone-17-pro-max-render.webp',
    price: 3850000, compareAtPrice: null,
    storage: '256GB', storageOptions: ['256GB'],
    badge: 'Semi nuevo', stock: 1, featured: true,
    rating: null, reviews: 0, sold: 0,
    colors: [],
    estado: 'Semi nuevo, batería +90%',
    condicion: 'usado',
    tags: ['usado','semi-nuevo'],
    short: 'iPhone 17 Pro Max 256GB — semi nuevo, batería +90%, garantía de 4 meses',
    description: 'iPhone 17 Pro Max de 256GB, semi nuevo en excelente estado. Batería por encima del 90%. Garantía de 4 meses por defectos de fábrica y garantía de por vida por legalidad del IMEI. Disponible en Juls Mobile, Barranquilla.',
    specs: ['Chip: A19 Pro', 'Pantalla: 6,9" Super Retina XDR ProMotion', 'Cámara: Triple 48 MP'],
    includes: ['Equipo semi nuevo', 'Cargador', 'Forro', 'Vidrio templado', 'Garantía de 4 meses'],
    keyFacts: {chip:'A19 Pro',pantalla:'6,9" Super Retina XDR ProMotion',camara:'Triple 48 MP',bateria:'+90% (semi nuevo)'},
    faq: [{q:'¿Es nuevo?', a:'Es un equipo semi nuevo en excelente estado, con batería por encima del 90% y garantía de 4 meses.'},{q:'¿Tiene garantía?', a:'Sí: 4 meses por defectos de fábrica y de por vida por legalidad del IMEI.'}]
  },
  {
    id: 'iphone-17-pro-256gb', name: 'iPhone 17 Pro', brand: 'Apple', category: 'iphone',
    art: 'phone', img: 'assets/catalogo/iphone-17-pro-render.webp',
    price: 3590000, compareAtPrice: null,
    storage: '256GB', storageOptions: ['256GB'],
    badge: 'Semi nuevo', stock: 1, featured: true,
    rating: null, reviews: 0, sold: 0,
    colors: [],
    estado: 'Semi nuevo, batería +90%',
    condicion: 'usado',
    tags: ['usado','semi-nuevo'],
    short: 'iPhone 17 Pro 256GB — semi nuevo, batería +90%, garantía de 4 meses',
    description: 'iPhone 17 Pro de 256GB, semi nuevo en excelente estado. Batería por encima del 90%. Garantía de 4 meses por defectos de fábrica y garantía de por vida por legalidad del IMEI. Disponible en Juls Mobile, Barranquilla.',
    specs: ['Chip: A19 Pro', 'Pantalla: 6,3" Super Retina XDR ProMotion', 'Cámara: Triple 48 MP'],
    includes: ['Equipo semi nuevo', 'Cargador', 'Forro', 'Vidrio templado', 'Garantía de 4 meses'],
    keyFacts: {chip:'A19 Pro',pantalla:'6,3" Super Retina XDR ProMotion',camara:'Triple 48 MP',bateria:'+90% (semi nuevo)'},
    faq: [{q:'¿Es nuevo?', a:'Es un equipo semi nuevo en excelente estado, con batería por encima del 90% y garantía de 4 meses.'},{q:'¿Tiene garantía?', a:'Sí: 4 meses por defectos de fábrica y de por vida por legalidad del IMEI.'}]
  },
  {
    id: 'iphone-17-256gb', name: 'iPhone 17', brand: 'Apple', category: 'iphone',
    art: 'phone', img: 'assets/catalogo/iphone-17-render.webp',
    price: 3400000, compareAtPrice: null,
    storage: '256GB', storageOptions: ['256GB'],
    badge: 'Nuevo', stock: 1, featured: true,
    rating: null, reviews: 0, sold: 0,
    colors: [],
    estado: 'Nuevo, 1 año de garantía',
    condicion: 'nuevo',
    tags: ['nuevo','apple'],
    short: 'iPhone 17 256GB — nuevo, garantía 1 año',
    description: 'iPhone 17 de 256GB, nuevo, sellado de fábrica. Garantía de 1 año y accesorios incluidos. Disponible en Juls Mobile, Barranquilla.',
    specs: ['Chip: A19', 'Pantalla: 6,3" Super Retina XDR', 'Cámara: Dual 48 MP'],
    includes: ['Equipo nuevo sellado', 'Accesorios', 'Garantía de 1 año'],
    keyFacts: {chip:'A19',pantalla:'6,3" Super Retina XDR',camara:'Dual 48 MP'},
    faq: [{q:'¿Es nuevo?', a:'Sí, es un equipo nuevo y sellado de fábrica, con 1 año de garantía.'},{q:'¿Qué incluye?', a:'Incluye accesorios y 1 año de garantía respaldada por Juls Mobile.'}]
  },
  {
    id: 'iphone-16-pro-max-512gb', name: 'iPhone 16 Pro Max', brand: 'Apple', category: 'iphone',
    art: 'phone', img: 'assets/catalogo/iphone-16-pro-max-render.webp',
    price: 3050000, compareAtPrice: null,
    storage: '512GB', storageOptions: ['512GB'],
    badge: 'Semi nuevo', stock: 1, featured: true,
    rating: null, reviews: 0, sold: 0,
    colors: [],
    estado: 'Semi nuevo, batería +90%',
    condicion: 'usado',
    tags: ['usado','semi-nuevo'],
    short: 'iPhone 16 Pro Max 512GB — semi nuevo, batería +90%, garantía de 4 meses',
    description: 'iPhone 16 Pro Max de 512GB, semi nuevo en excelente estado. Batería por encima del 90%. Garantía de 4 meses por defectos de fábrica y garantía de por vida por legalidad del IMEI. Disponible en Juls Mobile, Barranquilla.',
    specs: ['Chip: A18 Pro', 'Pantalla: 6,9" Super Retina XDR ProMotion', 'Cámara: Triple 48 MP'],
    includes: ['Equipo semi nuevo', 'Cargador', 'Forro', 'Vidrio templado', 'Garantía de 4 meses'],
    keyFacts: {chip:'A18 Pro',pantalla:'6,9" Super Retina XDR ProMotion',camara:'Triple 48 MP',bateria:'+90% (semi nuevo)'},
    faq: [{q:'¿Es nuevo?', a:'Es un equipo semi nuevo en excelente estado, con batería por encima del 90% y garantía de 4 meses.'},{q:'¿Tiene garantía?', a:'Sí: 4 meses por defectos de fábrica y de por vida por legalidad del IMEI.'}]
  },
  {
    id: 'iphone-16-pro-max-256gb', name: 'iPhone 16 Pro Max', brand: 'Apple', category: 'iphone',
    art: 'phone', img: 'assets/catalogo/iphone-16-pro-max-render.webp',
    price: 2850000, compareAtPrice: null,
    storage: '256GB', storageOptions: ['256GB'],
    badge: 'Semi nuevo', stock: 1, featured: true,
    rating: null, reviews: 0, sold: 0,
    colors: [],
    estado: 'Semi nuevo, batería +90%',
    condicion: 'usado',
    tags: ['usado','semi-nuevo'],
    short: 'iPhone 16 Pro Max 256GB — semi nuevo, batería +90%, garantía de 4 meses',
    description: 'iPhone 16 Pro Max de 256GB, semi nuevo en excelente estado. Batería por encima del 90%. Garantía de 4 meses por defectos de fábrica y garantía de por vida por legalidad del IMEI. Disponible en Juls Mobile, Barranquilla.',
    specs: ['Chip: A18 Pro', 'Pantalla: 6,9" Super Retina XDR ProMotion', 'Cámara: Triple 48 MP'],
    includes: ['Equipo semi nuevo', 'Cargador', 'Forro', 'Vidrio templado', 'Garantía de 4 meses'],
    keyFacts: {chip:'A18 Pro',pantalla:'6,9" Super Retina XDR ProMotion',camara:'Triple 48 MP',bateria:'+90% (semi nuevo)'},
    faq: [{q:'¿Es nuevo?', a:'Es un equipo semi nuevo en excelente estado, con batería por encima del 90% y garantía de 4 meses.'},{q:'¿Tiene garantía?', a:'Sí: 4 meses por defectos de fábrica y de por vida por legalidad del IMEI.'}]
  },
  {
    id: 'macbook-neo-256gb', name: 'MacBook Neo', brand: 'Apple', category: 'apple',
    art: 'phone', img: 'assets/catalogo/macbook-neo.webp',
    price: 2800000, compareAtPrice: null,
    storage: '256GB', storageOptions: ['256GB'],
    badge: 'Nuevo', stock: 1, featured: true,
    rating: null, reviews: 0, sold: 0,
    colors: [],
    estado: 'Nuevo, 1 año de garantía',
    condicion: 'nuevo',
    tags: ['nuevo','apple'],
    short: 'MacBook Neo 256GB — nuevo, garantía 1 año',
    description: 'MacBook Neo de 256GB, nuevo, sellado de fábrica. Garantía de 1 año y accesorios incluidos. Disponible en Juls Mobile, Barranquilla.',
    specs: [],
    includes: ['Equipo nuevo sellado', 'Accesorios', 'Garantía de 1 año'],
    keyFacts: {},
    faq: [{q:'¿Es nuevo?', a:'Sí, es un equipo nuevo y sellado de fábrica, con 1 año de garantía.'},{q:'¿Qué incluye?', a:'Incluye accesorios y 1 año de garantía respaldada por Juls Mobile.'}]
  },
  {
    id: 'iphone-16-128gb', name: 'iPhone 16', brand: 'Apple', category: 'iphone',
    art: 'phone', img: 'assets/catalogo/iphone-16-render.webp',
    price: 2700000, compareAtPrice: null,
    storage: '128GB', storageOptions: ['128GB'],
    badge: 'Nuevo', stock: 1, featured: true,
    rating: null, reviews: 0, sold: 0,
    colors: [],
    estado: 'Nuevo, 1 año de garantía',
    condicion: 'nuevo',
    tags: ['nuevo','apple'],
    short: 'iPhone 16 128GB — nuevo, garantía 1 año',
    description: 'iPhone 16 de 128GB, nuevo, sellado de fábrica. Garantía de 1 año y accesorios incluidos. Disponible en Juls Mobile, Barranquilla.',
    specs: ['Chip: A18', 'Pantalla: 6,1" Super Retina XDR', 'Cámara: Dual 48 MP'],
    includes: ['Equipo nuevo sellado', 'Accesorios', 'Garantía de 1 año'],
    keyFacts: {chip:'A18',pantalla:'6,1" Super Retina XDR',camara:'Dual 48 MP'},
    faq: [{q:'¿Es nuevo?', a:'Sí, es un equipo nuevo y sellado de fábrica, con 1 año de garantía.'},{q:'¿Qué incluye?', a:'Incluye accesorios y 1 año de garantía respaldada por Juls Mobile.'}]
  },
  {
    id: 'iphone-17-air-256gb', name: 'iPhone 17 Air', brand: 'Apple', category: 'iphone',
    art: 'phone', img: 'assets/catalogo/iphone-17-air-render.webp',
    price: 2690000, compareAtPrice: null,
    storage: '256GB', storageOptions: ['256GB'],
    badge: 'Semi nuevo', stock: 1, featured: true,
    rating: null, reviews: 0, sold: 0,
    colors: [],
    estado: 'Semi nuevo, batería +90%',
    condicion: 'usado',
    tags: ['usado','semi-nuevo'],
    short: 'iPhone 17 Air 256GB — semi nuevo, batería +90%, garantía de 4 meses',
    description: 'iPhone 17 Air de 256GB, semi nuevo en excelente estado. Batería por encima del 90%. Garantía de 4 meses por defectos de fábrica y garantía de por vida por legalidad del IMEI. Disponible en Juls Mobile, Barranquilla.',
    specs: ['Chip: A19', 'Pantalla: 6,6" Super Retina XDR', 'Cámara: 48 MP'],
    includes: ['Equipo semi nuevo', 'Cargador', 'Forro', 'Vidrio templado', 'Garantía de 4 meses'],
    keyFacts: {chip:'A19',pantalla:'6,6" Super Retina XDR',camara:'48 MP',bateria:'+90% (semi nuevo)'},
    faq: [{q:'¿Es nuevo?', a:'Es un equipo semi nuevo en excelente estado, con batería por encima del 90% y garantía de 4 meses.'},{q:'¿Tiene garantía?', a:'Sí: 4 meses por defectos de fábrica y de por vida por legalidad del IMEI.'}]
  },
  {
    id: 'iphone-16-pro-256gb', name: 'iPhone 16 Pro', brand: 'Apple', category: 'iphone',
    art: 'phone', img: 'assets/catalogo/iphone-16-pro-render.webp',
    price: 2650000, compareAtPrice: null,
    storage: '256GB', storageOptions: ['256GB'],
    badge: 'Semi nuevo', stock: 1, featured: true,
    rating: null, reviews: 0, sold: 0,
    colors: [],
    estado: 'Semi nuevo, batería +90%',
    condicion: 'usado',
    tags: ['usado','semi-nuevo'],
    short: 'iPhone 16 Pro 256GB — semi nuevo, batería +90%, garantía de 4 meses',
    description: 'iPhone 16 Pro de 256GB, semi nuevo en excelente estado. Batería por encima del 90%. Garantía de 4 meses por defectos de fábrica y garantía de por vida por legalidad del IMEI. Disponible en Juls Mobile, Barranquilla.',
    specs: ['Chip: A18 Pro', 'Pantalla: 6,3" Super Retina XDR ProMotion', 'Cámara: Triple 48 MP'],
    includes: ['Equipo semi nuevo', 'Cargador', 'Forro', 'Vidrio templado', 'Garantía de 4 meses'],
    keyFacts: {chip:'A18 Pro',pantalla:'6,3" Super Retina XDR ProMotion',camara:'Triple 48 MP',bateria:'+90% (semi nuevo)'},
    faq: [{q:'¿Es nuevo?', a:'Es un equipo semi nuevo en excelente estado, con batería por encima del 90% y garantía de 4 meses.'},{q:'¿Tiene garantía?', a:'Sí: 4 meses por defectos de fábrica y de por vida por legalidad del IMEI.'}]
  },
  {
    id: 'iphone-17-256gb-2', name: 'iPhone 17', brand: 'Apple', category: 'iphone',
    art: 'phone', img: 'assets/catalogo/iphone-17-render.webp',
    price: 2650000, compareAtPrice: null,
    storage: '256GB', storageOptions: ['256GB'],
    badge: 'Semi nuevo', stock: 1, featured: true,
    rating: null, reviews: 0, sold: 0,
    colors: [],
    estado: 'Semi nuevo, batería +90%',
    condicion: 'usado',
    tags: ['usado','semi-nuevo'],
    short: 'iPhone 17 256GB — semi nuevo, batería +90%, garantía de 4 meses',
    description: 'iPhone 17 de 256GB, semi nuevo en excelente estado. Batería por encima del 90%. Garantía de 4 meses por defectos de fábrica y garantía de por vida por legalidad del IMEI. Disponible en Juls Mobile, Barranquilla.',
    specs: ['Chip: A19', 'Pantalla: 6,3" Super Retina XDR', 'Cámara: Dual 48 MP'],
    includes: ['Equipo semi nuevo', 'Cargador', 'Forro', 'Vidrio templado', 'Garantía de 4 meses'],
    keyFacts: {chip:'A19',pantalla:'6,3" Super Retina XDR',camara:'Dual 48 MP',bateria:'+90% (semi nuevo)'},
    faq: [{q:'¿Es nuevo?', a:'Es un equipo semi nuevo en excelente estado, con batería por encima del 90% y garantía de 4 meses.'},{q:'¿Tiene garantía?', a:'Sí: 4 meses por defectos de fábrica y de por vida por legalidad del IMEI.'}]
  },
  {
    id: 'watch-ultra-3-49mm', name: 'Apple Watch Ultra 3', brand: 'Apple', category: 'apple',
    art: 'phone', img: 'assets/catalogo/watch-ultra-3.webp',
    price: 2590000, compareAtPrice: null,
    storage: '49mm', storageOptions: ['49mm'],
    badge: 'Nuevo', stock: 1, featured: true,
    rating: null, reviews: 0, sold: 0,
    colors: [],
    estado: 'Nuevo, 1 año de garantía',
    condicion: 'nuevo',
    tags: ['nuevo','apple'],
    short: 'Apple Watch Ultra 3 49mm — nuevo, garantía 1 año',
    description: 'Apple Watch Ultra 3 de 49mm, nuevo, sellado de fábrica. Garantía de 1 año y accesorios incluidos. Disponible en Juls Mobile, Barranquilla.',
    specs: [],
    includes: ['Equipo nuevo sellado', 'Accesorios', 'Garantía de 1 año'],
    keyFacts: {},
    faq: [{q:'¿Es nuevo?', a:'Sí, es un equipo nuevo y sellado de fábrica, con 1 año de garantía.'},{q:'¿Qué incluye?', a:'Incluye accesorios y 1 año de garantía respaldada por Juls Mobile.'}]
  },
  {
    id: 'iphone-15-pro-max-512gb', name: 'iPhone 15 Pro Max', brand: 'Apple', category: 'iphone',
    art: 'phone', img: 'assets/catalogo/iphone-15-pro-max-render.webp',
    price: 2490000, compareAtPrice: null,
    storage: '512GB', storageOptions: ['512GB'],
    badge: 'Semi nuevo', stock: 1, featured: true,
    rating: null, reviews: 0, sold: 0,
    colors: [],
    estado: 'Semi nuevo, batería +90%',
    condicion: 'usado',
    tags: ['usado','semi-nuevo'],
    short: 'iPhone 15 Pro Max 512GB — semi nuevo, batería +90%, garantía de 4 meses',
    description: 'iPhone 15 Pro Max de 512GB, semi nuevo en excelente estado. Batería por encima del 90%. Garantía de 4 meses por defectos de fábrica y garantía de por vida por legalidad del IMEI. Disponible en Juls Mobile, Barranquilla.',
    specs: ['Chip: A17 Pro', 'Pantalla: 6,7" Super Retina XDR ProMotion', 'Cámara: Triple 48 MP'],
    includes: ['Equipo semi nuevo', 'Cargador', 'Forro', 'Vidrio templado', 'Garantía de 4 meses'],
    keyFacts: {chip:'A17 Pro',pantalla:'6,7" Super Retina XDR ProMotion',camara:'Triple 48 MP',bateria:'+90% (semi nuevo)'},
    faq: [{q:'¿Es nuevo?', a:'Es un equipo semi nuevo en excelente estado, con batería por encima del 90% y garantía de 4 meses.'},{q:'¿Tiene garantía?', a:'Sí: 4 meses por defectos de fábrica y de por vida por legalidad del IMEI.'}]
  },
  {
    id: 'iphone-16-pro-128gb', name: 'iPhone 16 Pro', brand: 'Apple', category: 'iphone',
    art: 'phone', img: 'assets/catalogo/iphone-16-pro-render.webp',
    price: 2450000, compareAtPrice: null,
    storage: '128GB', storageOptions: ['128GB'],
    badge: 'Semi nuevo', stock: 1, featured: true,
    rating: null, reviews: 0, sold: 0,
    colors: [],
    estado: 'Semi nuevo, batería +90%',
    condicion: 'usado',
    tags: ['usado','semi-nuevo'],
    short: 'iPhone 16 Pro 128GB — semi nuevo, batería +90%, garantía de 4 meses',
    description: 'iPhone 16 Pro de 128GB, semi nuevo en excelente estado. Batería por encima del 90%. Garantía de 4 meses por defectos de fábrica y garantía de por vida por legalidad del IMEI. Disponible en Juls Mobile, Barranquilla.',
    specs: ['Chip: A18 Pro', 'Pantalla: 6,3" Super Retina XDR ProMotion', 'Cámara: Triple 48 MP'],
    includes: ['Equipo semi nuevo', 'Cargador', 'Forro', 'Vidrio templado', 'Garantía de 4 meses'],
    keyFacts: {chip:'A18 Pro',pantalla:'6,3" Super Retina XDR ProMotion',camara:'Triple 48 MP',bateria:'+90% (semi nuevo)'},
    faq: [{q:'¿Es nuevo?', a:'Es un equipo semi nuevo en excelente estado, con batería por encima del 90% y garantía de 4 meses.'},{q:'¿Tiene garantía?', a:'Sí: 4 meses por defectos de fábrica y de por vida por legalidad del IMEI.'}]
  },
  {
    id: 'iphone-15-pro-max-256gb', name: 'iPhone 15 Pro Max', brand: 'Apple', category: 'iphone',
    art: 'phone', img: 'assets/catalogo/iphone-15-pro-max-render.webp',
    price: 2350000, compareAtPrice: null,
    storage: '256GB', storageOptions: ['256GB'],
    badge: 'Semi nuevo', stock: 1, featured: true,
    rating: null, reviews: 0, sold: 0,
    colors: [],
    estado: 'Semi nuevo, batería +90%',
    condicion: 'usado',
    tags: ['usado','semi-nuevo'],
    short: 'iPhone 15 Pro Max 256GB — semi nuevo, batería +90%, garantía de 4 meses',
    description: 'iPhone 15 Pro Max de 256GB, semi nuevo en excelente estado. Batería por encima del 90%. Garantía de 4 meses por defectos de fábrica y garantía de por vida por legalidad del IMEI. Disponible en Juls Mobile, Barranquilla.',
    specs: ['Chip: A17 Pro', 'Pantalla: 6,7" Super Retina XDR ProMotion', 'Cámara: Triple 48 MP'],
    includes: ['Equipo semi nuevo', 'Cargador', 'Forro', 'Vidrio templado', 'Garantía de 4 meses'],
    keyFacts: {chip:'A17 Pro',pantalla:'6,7" Super Retina XDR ProMotion',camara:'Triple 48 MP',bateria:'+90% (semi nuevo)'},
    faq: [{q:'¿Es nuevo?', a:'Es un equipo semi nuevo en excelente estado, con batería por encima del 90% y garantía de 4 meses.'},{q:'¿Tiene garantía?', a:'Sí: 4 meses por defectos de fábrica y de por vida por legalidad del IMEI.'}]
  },
  {
    id: 'iphone-16-plus-128gb', name: 'iPhone 16 Plus', brand: 'Apple', category: 'iphone',
    art: 'phone', img: 'assets/catalogo/iphone-16-plus-render.webp',
    price: 2200000, compareAtPrice: null,
    storage: '128GB', storageOptions: ['128GB'],
    badge: 'Semi nuevo', stock: 1, featured: true,
    rating: null, reviews: 0, sold: 0,
    colors: [],
    estado: 'Semi nuevo, batería +90%',
    condicion: 'usado',
    tags: ['usado','semi-nuevo'],
    short: 'iPhone 16 Plus 128GB — semi nuevo, batería +90%, garantía de 4 meses',
    description: 'iPhone 16 Plus de 128GB, semi nuevo en excelente estado. Batería por encima del 90%. Garantía de 4 meses por defectos de fábrica y garantía de por vida por legalidad del IMEI. Disponible en Juls Mobile, Barranquilla.',
    specs: ['Chip: A18', 'Pantalla: 6,7" Super Retina XDR', 'Cámara: Dual 48 MP'],
    includes: ['Equipo semi nuevo', 'Cargador', 'Forro', 'Vidrio templado', 'Garantía de 4 meses'],
    keyFacts: {chip:'A18',pantalla:'6,7" Super Retina XDR',camara:'Dual 48 MP',bateria:'+90% (semi nuevo)'},
    faq: [{q:'¿Es nuevo?', a:'Es un equipo semi nuevo en excelente estado, con batería por encima del 90% y garantía de 4 meses.'},{q:'¿Tiene garantía?', a:'Sí: 4 meses por defectos de fábrica y de por vida por legalidad del IMEI.'}]
  },
  {
    id: 'iphone-15-pro-256gb', name: 'iPhone 15 Pro', brand: 'Apple', category: 'iphone',
    art: 'phone', img: 'assets/catalogo/iphone-15-pro-render.webp',
    price: 2100000, compareAtPrice: null,
    storage: '256GB', storageOptions: ['256GB'],
    badge: 'Semi nuevo', stock: 1, featured: true,
    rating: null, reviews: 0, sold: 0,
    colors: [],
    estado: 'Semi nuevo, batería +90%',
    condicion: 'usado',
    tags: ['usado','semi-nuevo'],
    short: 'iPhone 15 Pro 256GB — semi nuevo, batería +90%, garantía de 4 meses',
    description: 'iPhone 15 Pro de 256GB, semi nuevo en excelente estado. Batería por encima del 90%. Garantía de 4 meses por defectos de fábrica y garantía de por vida por legalidad del IMEI. Disponible en Juls Mobile, Barranquilla.',
    specs: ['Chip: A17 Pro', 'Pantalla: 6,1" Super Retina XDR ProMotion', 'Cámara: Triple 48 MP'],
    includes: ['Equipo semi nuevo', 'Cargador', 'Forro', 'Vidrio templado', 'Garantía de 4 meses'],
    keyFacts: {chip:'A17 Pro',pantalla:'6,1" Super Retina XDR ProMotion',camara:'Triple 48 MP',bateria:'+90% (semi nuevo)'},
    faq: [{q:'¿Es nuevo?', a:'Es un equipo semi nuevo en excelente estado, con batería por encima del 90% y garantía de 4 meses.'},{q:'¿Tiene garantía?', a:'Sí: 4 meses por defectos de fábrica y de por vida por legalidad del IMEI.'}]
  },
  {
    id: 'iphone-16-128gb-2', name: 'iPhone 16', brand: 'Apple', category: 'iphone',
    art: 'phone', img: 'assets/catalogo/iphone-16-render.webp',
    price: 2050000, compareAtPrice: null,
    storage: '128GB', storageOptions: ['128GB'],
    badge: 'Semi nuevo', stock: 1, featured: true,
    rating: null, reviews: 0, sold: 0,
    colors: [],
    estado: 'Semi nuevo, batería +90%',
    condicion: 'usado',
    tags: ['usado','semi-nuevo'],
    short: 'iPhone 16 128GB — semi nuevo, batería +90%, garantía de 4 meses',
    description: 'iPhone 16 de 128GB, semi nuevo en excelente estado. Batería por encima del 90%. Garantía de 4 meses por defectos de fábrica y garantía de por vida por legalidad del IMEI. Disponible en Juls Mobile, Barranquilla.',
    specs: ['Chip: A18', 'Pantalla: 6,1" Super Retina XDR', 'Cámara: Dual 48 MP'],
    includes: ['Equipo semi nuevo', 'Cargador', 'Forro', 'Vidrio templado', 'Garantía de 4 meses'],
    keyFacts: {chip:'A18',pantalla:'6,1" Super Retina XDR',camara:'Dual 48 MP',bateria:'+90% (semi nuevo)'},
    faq: [{q:'¿Es nuevo?', a:'Es un equipo semi nuevo en excelente estado, con batería por encima del 90% y garantía de 4 meses.'},{q:'¿Tiene garantía?', a:'Sí: 4 meses por defectos de fábrica y de por vida por legalidad del IMEI.'}]
  },
  {
    id: 'iphone-15-pro-128gb', name: 'iPhone 15 Pro', brand: 'Apple', category: 'iphone',
    art: 'phone', img: 'assets/catalogo/iphone-15-pro-render.webp',
    price: 1990000, compareAtPrice: null,
    storage: '128GB', storageOptions: ['128GB'],
    badge: 'Semi nuevo', stock: 1, featured: false,
    rating: null, reviews: 0, sold: 0,
    colors: [],
    estado: 'Semi nuevo, batería +90%',
    condicion: 'usado',
    tags: ['usado','semi-nuevo'],
    short: 'iPhone 15 Pro 128GB — semi nuevo, batería +90%, garantía de 4 meses',
    description: 'iPhone 15 Pro de 128GB, semi nuevo en excelente estado. Batería por encima del 90%. Garantía de 4 meses por defectos de fábrica y garantía de por vida por legalidad del IMEI. Disponible en Juls Mobile, Barranquilla.',
    specs: ['Chip: A17 Pro', 'Pantalla: 6,1" Super Retina XDR ProMotion', 'Cámara: Triple 48 MP'],
    includes: ['Equipo semi nuevo', 'Cargador', 'Forro', 'Vidrio templado', 'Garantía de 4 meses'],
    keyFacts: {chip:'A17 Pro',pantalla:'6,1" Super Retina XDR ProMotion',camara:'Triple 48 MP',bateria:'+90% (semi nuevo)'},
    faq: [{q:'¿Es nuevo?', a:'Es un equipo semi nuevo en excelente estado, con batería por encima del 90% y garantía de 4 meses.'},{q:'¿Tiene garantía?', a:'Sí: 4 meses por defectos de fábrica y de por vida por legalidad del IMEI.'}]
  },
  {
    id: 'iphone-14-pro-max-256gb', name: 'iPhone 14 Pro Max', brand: 'Apple', category: 'iphone',
    art: 'phone', img: 'assets/catalogo/iphone-14-pro-max-render.webp',
    price: 1990000, compareAtPrice: null,
    storage: '256GB', storageOptions: ['256GB'],
    badge: 'Semi nuevo', stock: 1, featured: false,
    rating: null, reviews: 0, sold: 0,
    colors: [],
    estado: 'Semi nuevo, batería +90%',
    condicion: 'usado',
    tags: ['usado','semi-nuevo'],
    short: 'iPhone 14 Pro Max 256GB — semi nuevo, batería +90%, garantía de 4 meses',
    description: 'iPhone 14 Pro Max de 256GB, semi nuevo en excelente estado. Batería por encima del 90%. Garantía de 4 meses por defectos de fábrica y garantía de por vida por legalidad del IMEI. Disponible en Juls Mobile, Barranquilla.',
    specs: ['Chip: A16 Bionic', 'Pantalla: 6,7" Super Retina XDR ProMotion', 'Cámara: Triple 48 MP'],
    includes: ['Equipo semi nuevo', 'Cargador', 'Forro', 'Vidrio templado', 'Garantía de 4 meses'],
    keyFacts: {chip:'A16 Bionic',pantalla:'6,7" Super Retina XDR ProMotion',camara:'Triple 48 MP',bateria:'+90% (semi nuevo)'},
    faq: [{q:'¿Es nuevo?', a:'Es un equipo semi nuevo en excelente estado, con batería por encima del 90% y garantía de 4 meses.'},{q:'¿Tiene garantía?', a:'Sí: 4 meses por defectos de fábrica y de por vida por legalidad del IMEI.'}]
  },
  {
    id: 'iphone-14-pro-max-128gb', name: 'iPhone 14 Pro Max', brand: 'Apple', category: 'iphone',
    art: 'phone', img: 'assets/catalogo/iphone-14-pro-max-render.webp',
    price: 1890000, compareAtPrice: null,
    storage: '128GB', storageOptions: ['128GB'],
    badge: 'Semi nuevo', stock: 1, featured: false,
    rating: null, reviews: 0, sold: 0,
    colors: [],
    estado: 'Semi nuevo, batería +90%',
    condicion: 'usado',
    tags: ['usado','semi-nuevo'],
    short: 'iPhone 14 Pro Max 128GB — semi nuevo, batería +90%, garantía de 4 meses',
    description: 'iPhone 14 Pro Max de 128GB, semi nuevo en excelente estado. Batería por encima del 90%. Garantía de 4 meses por defectos de fábrica y garantía de por vida por legalidad del IMEI. Disponible en Juls Mobile, Barranquilla.',
    specs: ['Chip: A16 Bionic', 'Pantalla: 6,7" Super Retina XDR ProMotion', 'Cámara: Triple 48 MP'],
    includes: ['Equipo semi nuevo', 'Cargador', 'Forro', 'Vidrio templado', 'Garantía de 4 meses'],
    keyFacts: {chip:'A16 Bionic',pantalla:'6,7" Super Retina XDR ProMotion',camara:'Triple 48 MP',bateria:'+90% (semi nuevo)'},
    faq: [{q:'¿Es nuevo?', a:'Es un equipo semi nuevo en excelente estado, con batería por encima del 90% y garantía de 4 meses.'},{q:'¿Tiene garantía?', a:'Sí: 4 meses por defectos de fábrica y de por vida por legalidad del IMEI.'}]
  },
  {
    id: 'ipad-11-a16-128gb', name: 'iPad 11" A16', brand: 'Apple', category: 'apple',
    art: 'phone', img: 'assets/catalogo/ipad-11-a16.webp',
    price: 1850000, compareAtPrice: null,
    storage: '128GB', storageOptions: ['128GB'],
    badge: 'Nuevo', stock: 1, featured: false,
    rating: null, reviews: 0, sold: 0,
    colors: [],
    estado: 'Nuevo, 1 año de garantía',
    condicion: 'nuevo',
    tags: ['nuevo','apple'],
    short: 'iPad 11" A16 128GB — nuevo, garantía 1 año',
    description: 'iPad 11" A16 de 128GB, nuevo, sellado de fábrica. Garantía de 1 año y accesorios incluidos. Disponible en Juls Mobile, Barranquilla.',
    specs: [],
    includes: ['Equipo nuevo sellado', 'Accesorios', 'Garantía de 1 año'],
    keyFacts: {},
    faq: [{q:'¿Es nuevo?', a:'Sí, es un equipo nuevo y sellado de fábrica, con 1 año de garantía.'},{q:'¿Qué incluye?', a:'Incluye accesorios y 1 año de garantía respaldada por Juls Mobile.'}]
  },
  {
    id: 'airpods-max-2', name: 'AirPods Max 2', brand: 'Apple', category: 'apple',
    art: 'phone', img: 'assets/catalogo/airpods-max-2.webp',
    price: 1850000, compareAtPrice: null,
    storage: '', storageOptions: [],
    badge: 'Nuevo', stock: 1, featured: false,
    rating: null, reviews: 0, sold: 0,
    colors: [],
    estado: 'Nuevo, 1 año de garantía',
    condicion: 'nuevo',
    tags: ['nuevo','apple'],
    short: 'AirPods Max 2  — nuevo, garantía 1 año',
    description: 'AirPods Max 2 nuevo, sellado de fábrica. Garantía de 1 año y accesorios incluidos. Disponible en Juls Mobile, Barranquilla.',
    specs: [],
    includes: ['Equipo nuevo sellado', 'Accesorios', 'Garantía de 1 año'],
    keyFacts: {},
    faq: [{q:'¿Es nuevo?', a:'Sí, es un equipo nuevo y sellado de fábrica, con 1 año de garantía.'},{q:'¿Qué incluye?', a:'Incluye accesorios y 1 año de garantía respaldada por Juls Mobile.'}]
  },
  {
    id: 'iphone-13-pro-max-256gb', name: 'iPhone 13 Pro Max', brand: 'Apple', category: 'iphone',
    art: 'phone', img: 'assets/catalogo/iphone-13-pro-max-render.webp',
    price: 1770000, compareAtPrice: null,
    storage: '256GB', storageOptions: ['256GB'],
    badge: 'Semi nuevo', stock: 1, featured: false,
    rating: null, reviews: 0, sold: 0,
    colors: [],
    estado: 'Semi nuevo, batería +90%',
    condicion: 'usado',
    tags: ['usado','semi-nuevo'],
    short: 'iPhone 13 Pro Max 256GB — semi nuevo, batería +90%, garantía de 4 meses',
    description: 'iPhone 13 Pro Max de 256GB, semi nuevo en excelente estado. Batería por encima del 90%. Garantía de 4 meses por defectos de fábrica y garantía de por vida por legalidad del IMEI. Disponible en Juls Mobile, Barranquilla.',
    specs: ['Chip: A15 Bionic', 'Pantalla: 6,7" Super Retina XDR ProMotion', 'Cámara: Triple 12 MP'],
    includes: ['Equipo semi nuevo', 'Cargador', 'Forro', 'Vidrio templado', 'Garantía de 4 meses'],
    keyFacts: {chip:'A15 Bionic',pantalla:'6,7" Super Retina XDR ProMotion',camara:'Triple 12 MP',bateria:'+90% (semi nuevo)'},
    faq: [{q:'¿Es nuevo?', a:'Es un equipo semi nuevo en excelente estado, con batería por encima del 90% y garantía de 4 meses.'},{q:'¿Tiene garantía?', a:'Sí: 4 meses por defectos de fábrica y de por vida por legalidad del IMEI.'}]
  },
  {
    id: 'iphone-14-pro-256gb', name: 'iPhone 14 Pro', brand: 'Apple', category: 'iphone',
    art: 'phone', img: 'assets/catalogo/iphone-14-pro-render.webp',
    price: 1750000, compareAtPrice: null,
    storage: '256GB', storageOptions: ['256GB'],
    badge: 'Semi nuevo', stock: 1, featured: false,
    rating: null, reviews: 0, sold: 0,
    colors: [],
    estado: 'Semi nuevo, batería +90%',
    condicion: 'usado',
    tags: ['usado','semi-nuevo'],
    short: 'iPhone 14 Pro 256GB — semi nuevo, batería +90%, garantía de 4 meses',
    description: 'iPhone 14 Pro de 256GB, semi nuevo en excelente estado. Batería por encima del 90%. Garantía de 4 meses por defectos de fábrica y garantía de por vida por legalidad del IMEI. Disponible en Juls Mobile, Barranquilla.',
    specs: ['Chip: A16 Bionic', 'Pantalla: 6,1" Super Retina XDR ProMotion', 'Cámara: Triple 48 MP'],
    includes: ['Equipo semi nuevo', 'Cargador', 'Forro', 'Vidrio templado', 'Garantía de 4 meses'],
    keyFacts: {chip:'A16 Bionic',pantalla:'6,1" Super Retina XDR ProMotion',camara:'Triple 48 MP',bateria:'+90% (semi nuevo)'},
    faq: [{q:'¿Es nuevo?', a:'Es un equipo semi nuevo en excelente estado, con batería por encima del 90% y garantía de 4 meses.'},{q:'¿Tiene garantía?', a:'Sí: 4 meses por defectos de fábrica y de por vida por legalidad del IMEI.'}]
  },
  {
    id: 'iphone-15-plus-128gb', name: 'iPhone 15 Plus', brand: 'Apple', category: 'iphone',
    art: 'phone', img: 'assets/catalogo/iphone-15-plus-render.webp',
    price: 1700000, compareAtPrice: null,
    storage: '128GB', storageOptions: ['128GB'],
    badge: 'Semi nuevo', stock: 1, featured: false,
    rating: null, reviews: 0, sold: 0,
    colors: [],
    estado: 'Semi nuevo, batería +90%',
    condicion: 'usado',
    tags: ['usado','semi-nuevo'],
    short: 'iPhone 15 Plus 128GB — semi nuevo, batería +90%, garantía de 4 meses',
    description: 'iPhone 15 Plus de 128GB, semi nuevo en excelente estado. Batería por encima del 90%. Garantía de 4 meses por defectos de fábrica y garantía de por vida por legalidad del IMEI. Disponible en Juls Mobile, Barranquilla.',
    specs: ['Chip: A16 Bionic', 'Pantalla: 6,7" Super Retina XDR', 'Cámara: Dual 48 MP'],
    includes: ['Equipo semi nuevo', 'Cargador', 'Forro', 'Vidrio templado', 'Garantía de 4 meses'],
    keyFacts: {chip:'A16 Bionic',pantalla:'6,7" Super Retina XDR',camara:'Dual 48 MP',bateria:'+90% (semi nuevo)'},
    faq: [{q:'¿Es nuevo?', a:'Es un equipo semi nuevo en excelente estado, con batería por encima del 90% y garantía de 4 meses.'},{q:'¿Tiene garantía?', a:'Sí: 4 meses por defectos de fábrica y de por vida por legalidad del IMEI.'}]
  },
  {
    id: 'iphone-13-pro-max-128gb', name: 'iPhone 13 Pro Max', brand: 'Apple', category: 'iphone',
    art: 'phone', img: 'assets/catalogo/iphone-13-pro-max-render.webp',
    price: 1670000, compareAtPrice: null,
    storage: '128GB', storageOptions: ['128GB'],
    badge: 'Semi nuevo', stock: 1, featured: false,
    rating: null, reviews: 0, sold: 0,
    colors: [],
    estado: 'Semi nuevo, batería +90%',
    condicion: 'usado',
    tags: ['usado','semi-nuevo'],
    short: 'iPhone 13 Pro Max 128GB — semi nuevo, batería +90%, garantía de 4 meses',
    description: 'iPhone 13 Pro Max de 128GB, semi nuevo en excelente estado. Batería por encima del 90%. Garantía de 4 meses por defectos de fábrica y garantía de por vida por legalidad del IMEI. Disponible en Juls Mobile, Barranquilla.',
    specs: ['Chip: A15 Bionic', 'Pantalla: 6,7" Super Retina XDR ProMotion', 'Cámara: Triple 12 MP'],
    includes: ['Equipo semi nuevo', 'Cargador', 'Forro', 'Vidrio templado', 'Garantía de 4 meses'],
    keyFacts: {chip:'A15 Bionic',pantalla:'6,7" Super Retina XDR ProMotion',camara:'Triple 12 MP',bateria:'+90% (semi nuevo)'},
    faq: [{q:'¿Es nuevo?', a:'Es un equipo semi nuevo en excelente estado, con batería por encima del 90% y garantía de 4 meses.'},{q:'¿Tiene garantía?', a:'Sí: 4 meses por defectos de fábrica y de por vida por legalidad del IMEI.'}]
  },
  {
    id: 'iphone-14-pro-128gb', name: 'iPhone 14 Pro', brand: 'Apple', category: 'iphone',
    art: 'phone', img: 'assets/catalogo/iphone-14-pro-render.webp',
    price: 1620000, compareAtPrice: null,
    storage: '128GB', storageOptions: ['128GB'],
    badge: 'Semi nuevo', stock: 1, featured: false,
    rating: null, reviews: 0, sold: 0,
    colors: [],
    estado: 'Semi nuevo, batería +90%',
    condicion: 'usado',
    tags: ['usado','semi-nuevo'],
    short: 'iPhone 14 Pro 128GB — semi nuevo, batería +90%, garantía de 4 meses',
    description: 'iPhone 14 Pro de 128GB, semi nuevo en excelente estado. Batería por encima del 90%. Garantía de 4 meses por defectos de fábrica y garantía de por vida por legalidad del IMEI. Disponible en Juls Mobile, Barranquilla.',
    specs: ['Chip: A16 Bionic', 'Pantalla: 6,1" Super Retina XDR ProMotion', 'Cámara: Triple 48 MP'],
    includes: ['Equipo semi nuevo', 'Cargador', 'Forro', 'Vidrio templado', 'Garantía de 4 meses'],
    keyFacts: {chip:'A16 Bionic',pantalla:'6,1" Super Retina XDR ProMotion',camara:'Triple 48 MP',bateria:'+90% (semi nuevo)'},
    faq: [{q:'¿Es nuevo?', a:'Es un equipo semi nuevo en excelente estado, con batería por encima del 90% y garantía de 4 meses.'},{q:'¿Tiene garantía?', a:'Sí: 4 meses por defectos de fábrica y de por vida por legalidad del IMEI.'}]
  },
  {
    id: 'iphone-15-128gb', name: 'iPhone 15', brand: 'Apple', category: 'iphone',
    art: 'phone', img: 'assets/catalogo/iphone-15-render.webp',
    price: 1620000, compareAtPrice: null,
    storage: '128GB', storageOptions: ['128GB'],
    badge: 'Semi nuevo', stock: 1, featured: false,
    rating: null, reviews: 0, sold: 0,
    colors: [],
    estado: 'Semi nuevo, batería +90%',
    condicion: 'usado',
    tags: ['usado','semi-nuevo'],
    short: 'iPhone 15 128GB — semi nuevo, batería +90%, garantía de 4 meses',
    description: 'iPhone 15 de 128GB, semi nuevo en excelente estado. Batería por encima del 90%. Garantía de 4 meses por defectos de fábrica y garantía de por vida por legalidad del IMEI. Disponible en Juls Mobile, Barranquilla.',
    specs: ['Chip: A16 Bionic', 'Pantalla: 6,1" Super Retina XDR', 'Cámara: Dual 48 MP'],
    includes: ['Equipo semi nuevo', 'Cargador', 'Forro', 'Vidrio templado', 'Garantía de 4 meses'],
    keyFacts: {chip:'A16 Bionic',pantalla:'6,1" Super Retina XDR',camara:'Dual 48 MP',bateria:'+90% (semi nuevo)'},
    faq: [{q:'¿Es nuevo?', a:'Es un equipo semi nuevo en excelente estado, con batería por encima del 90% y garantía de 4 meses.'},{q:'¿Tiene garantía?', a:'Sí: 4 meses por defectos de fábrica y de por vida por legalidad del IMEI.'}]
  },
  {
    id: 'watch-s12', name: 'Apple Watch S12', brand: 'Apple', category: 'apple',
    art: 'phone', img: 'assets/catalogo/watch-s12.webp',
    price: 1550000, compareAtPrice: null,
    storage: '', storageOptions: [],
    badge: 'Nuevo', stock: 1, featured: false,
    rating: null, reviews: 0, sold: 0,
    colors: [],
    estado: 'Nuevo, 1 año de garantía',
    condicion: 'nuevo',
    tags: ['nuevo','apple'],
    short: 'Apple Watch S12  — nuevo, garantía 1 año',
    description: 'Apple Watch S12 nuevo, sellado de fábrica. Garantía de 1 año y accesorios incluidos. Disponible en Juls Mobile, Barranquilla.',
    specs: [],
    includes: ['Equipo nuevo sellado', 'Accesorios', 'Garantía de 1 año'],
    keyFacts: {},
    faq: [{q:'¿Es nuevo?', a:'Sí, es un equipo nuevo y sellado de fábrica, con 1 año de garantía.'},{q:'¿Qué incluye?', a:'Incluye accesorios y 1 año de garantía respaldada por Juls Mobile.'}]
  },
  {
    id: 'iphone-13-pro-256gb', name: 'iPhone 13 Pro', brand: 'Apple', category: 'iphone',
    art: 'phone', img: 'assets/catalogo/iphone-13-pro-render.webp',
    price: 1550000, compareAtPrice: null,
    storage: '256GB', storageOptions: ['256GB'],
    badge: 'Semi nuevo', stock: 1, featured: false,
    rating: null, reviews: 0, sold: 0,
    colors: [],
    estado: 'Semi nuevo, batería +90%',
    condicion: 'usado',
    tags: ['usado','semi-nuevo'],
    short: 'iPhone 13 Pro 256GB — semi nuevo, batería +90%, garantía de 4 meses',
    description: 'iPhone 13 Pro de 256GB, semi nuevo en excelente estado. Batería por encima del 90%. Garantía de 4 meses por defectos de fábrica y garantía de por vida por legalidad del IMEI. Disponible en Juls Mobile, Barranquilla.',
    specs: ['Chip: A15 Bionic', 'Pantalla: 6,1" Super Retina XDR ProMotion', 'Cámara: Triple 12 MP'],
    includes: ['Equipo semi nuevo', 'Cargador', 'Forro', 'Vidrio templado', 'Garantía de 4 meses'],
    keyFacts: {chip:'A15 Bionic',pantalla:'6,1" Super Retina XDR ProMotion',camara:'Triple 12 MP',bateria:'+90% (semi nuevo)'},
    faq: [{q:'¿Es nuevo?', a:'Es un equipo semi nuevo en excelente estado, con batería por encima del 90% y garantía de 4 meses.'},{q:'¿Tiene garantía?', a:'Sí: 4 meses por defectos de fábrica y de por vida por legalidad del IMEI.'}]
  },
  {
    id: 'iphone-13-pro-128gb', name: 'iPhone 13 Pro', brand: 'Apple', category: 'iphone',
    art: 'phone', img: 'assets/catalogo/iphone-13-pro-render.webp',
    price: 1450000, compareAtPrice: null,
    storage: '128GB', storageOptions: ['128GB'],
    badge: 'Semi nuevo', stock: 1, featured: false,
    rating: null, reviews: 0, sold: 0,
    colors: [],
    estado: 'Semi nuevo, batería +90%',
    condicion: 'usado',
    tags: ['usado','semi-nuevo'],
    short: 'iPhone 13 Pro 128GB — semi nuevo, batería +90%, garantía de 4 meses',
    description: 'iPhone 13 Pro de 128GB, semi nuevo en excelente estado. Batería por encima del 90%. Garantía de 4 meses por defectos de fábrica y garantía de por vida por legalidad del IMEI. Disponible en Juls Mobile, Barranquilla.',
    specs: ['Chip: A15 Bionic', 'Pantalla: 6,1" Super Retina XDR ProMotion', 'Cámara: Triple 12 MP'],
    includes: ['Equipo semi nuevo', 'Cargador', 'Forro', 'Vidrio templado', 'Garantía de 4 meses'],
    keyFacts: {chip:'A15 Bionic',pantalla:'6,1" Super Retina XDR ProMotion',camara:'Triple 12 MP',bateria:'+90% (semi nuevo)'},
    faq: [{q:'¿Es nuevo?', a:'Es un equipo semi nuevo en excelente estado, con batería por encima del 90% y garantía de 4 meses.'},{q:'¿Tiene garantía?', a:'Sí: 4 meses por defectos de fábrica y de por vida por legalidad del IMEI.'}]
  },
  {
    id: 'iphone-14-plus-128gb', name: 'iPhone 14 Plus', brand: 'Apple', category: 'iphone',
    art: 'phone', img: 'assets/catalogo/iphone-14-plus-render.webp',
    price: 1380000, compareAtPrice: null,
    storage: '128GB', storageOptions: ['128GB'],
    badge: 'Semi nuevo', stock: 1, featured: false,
    rating: null, reviews: 0, sold: 0,
    colors: [],
    estado: 'Semi nuevo, batería +90%',
    condicion: 'usado',
    tags: ['usado','semi-nuevo'],
    short: 'iPhone 14 Plus 128GB — semi nuevo, batería +90%, garantía de 4 meses',
    description: 'iPhone 14 Plus de 128GB, semi nuevo en excelente estado. Batería por encima del 90%. Garantía de 4 meses por defectos de fábrica y garantía de por vida por legalidad del IMEI. Disponible en Juls Mobile, Barranquilla.',
    specs: ['Chip: A15 Bionic', 'Pantalla: 6,7" Super Retina XDR', 'Cámara: Dual 12 MP'],
    includes: ['Equipo semi nuevo', 'Cargador', 'Forro', 'Vidrio templado', 'Garantía de 4 meses'],
    keyFacts: {chip:'A15 Bionic',pantalla:'6,7" Super Retina XDR',camara:'Dual 12 MP',bateria:'+90% (semi nuevo)'},
    faq: [{q:'¿Es nuevo?', a:'Es un equipo semi nuevo en excelente estado, con batería por encima del 90% y garantía de 4 meses.'},{q:'¿Tiene garantía?', a:'Sí: 4 meses por defectos de fábrica y de por vida por legalidad del IMEI.'}]
  },
  {
    id: 'iphone-14-256gb', name: 'iPhone 14', brand: 'Apple', category: 'iphone',
    art: 'phone', img: 'assets/catalogo/iphone-14-render.webp',
    price: 1350000, compareAtPrice: null,
    storage: '256GB', storageOptions: ['256GB'],
    badge: 'Semi nuevo', stock: 1, featured: false,
    rating: null, reviews: 0, sold: 0,
    colors: [],
    estado: 'Semi nuevo, batería +90%',
    condicion: 'usado',
    tags: ['usado','semi-nuevo'],
    short: 'iPhone 14 256GB — semi nuevo, batería +90%, garantía de 4 meses',
    description: 'iPhone 14 de 256GB, semi nuevo en excelente estado. Batería por encima del 90%. Garantía de 4 meses por defectos de fábrica y garantía de por vida por legalidad del IMEI. Disponible en Juls Mobile, Barranquilla.',
    specs: ['Chip: A15 Bionic', 'Pantalla: 6,1" Super Retina XDR', 'Cámara: Dual 12 MP'],
    includes: ['Equipo semi nuevo', 'Cargador', 'Forro', 'Vidrio templado', 'Garantía de 4 meses'],
    keyFacts: {chip:'A15 Bionic',pantalla:'6,1" Super Retina XDR',camara:'Dual 12 MP',bateria:'+90% (semi nuevo)'},
    faq: [{q:'¿Es nuevo?', a:'Es un equipo semi nuevo en excelente estado, con batería por encima del 90% y garantía de 4 meses.'},{q:'¿Tiene garantía?', a:'Sí: 4 meses por defectos de fábrica y de por vida por legalidad del IMEI.'}]
  },
  {
    id: 'iphone-14-128gb', name: 'iPhone 14', brand: 'Apple', category: 'iphone',
    art: 'phone', img: 'assets/catalogo/iphone-14-render.webp',
    price: 1250000, compareAtPrice: null,
    storage: '128GB', storageOptions: ['128GB'],
    badge: 'Semi nuevo', stock: 1, featured: false,
    rating: null, reviews: 0, sold: 0,
    colors: [],
    estado: 'Semi nuevo, batería +90%',
    condicion: 'usado',
    tags: ['usado','semi-nuevo'],
    short: 'iPhone 14 128GB — semi nuevo, batería +90%, garantía de 4 meses',
    description: 'iPhone 14 de 128GB, semi nuevo en excelente estado. Batería por encima del 90%. Garantía de 4 meses por defectos de fábrica y garantía de por vida por legalidad del IMEI. Disponible en Juls Mobile, Barranquilla.',
    specs: ['Chip: A15 Bionic', 'Pantalla: 6,1" Super Retina XDR', 'Cámara: Dual 12 MP'],
    includes: ['Equipo semi nuevo', 'Cargador', 'Forro', 'Vidrio templado', 'Garantía de 4 meses'],
    keyFacts: {chip:'A15 Bionic',pantalla:'6,1" Super Retina XDR',camara:'Dual 12 MP',bateria:'+90% (semi nuevo)'},
    faq: [{q:'¿Es nuevo?', a:'Es un equipo semi nuevo en excelente estado, con batería por encima del 90% y garantía de 4 meses.'},{q:'¿Tiene garantía?', a:'Sí: 4 meses por defectos de fábrica y de por vida por legalidad del IMEI.'}]
  },
  {
    id: 'iphone-12-pro-max-128gb', name: 'iPhone 12 Pro Max', brand: 'Apple', category: 'iphone',
    art: 'phone', img: 'assets/catalogo/iphone-12-pro-max-render.webp',
    price: 1199000, compareAtPrice: null,
    storage: '128GB', storageOptions: ['128GB'],
    badge: 'Semi nuevo', stock: 1, featured: false,
    rating: null, reviews: 0, sold: 0,
    colors: [],
    estado: 'Semi nuevo, batería +90%',
    condicion: 'usado',
    tags: ['usado','semi-nuevo'],
    short: 'iPhone 12 Pro Max 128GB — semi nuevo, batería +90%, garantía de 4 meses',
    description: 'iPhone 12 Pro Max de 128GB, semi nuevo en excelente estado. Batería por encima del 90%. Garantía de 4 meses por defectos de fábrica y garantía de por vida por legalidad del IMEI. Disponible en Juls Mobile, Barranquilla.',
    specs: ['Chip: A14 Bionic', 'Pantalla: 6,7" Super Retina XDR', 'Cámara: Triple 12 MP'],
    includes: ['Equipo semi nuevo', 'Cargador', 'Forro', 'Vidrio templado', 'Garantía de 4 meses'],
    keyFacts: {chip:'A14 Bionic',pantalla:'6,7" Super Retina XDR',camara:'Triple 12 MP',bateria:'+90% (semi nuevo)'},
    faq: [{q:'¿Es nuevo?', a:'Es un equipo semi nuevo en excelente estado, con batería por encima del 90% y garantía de 4 meses.'},{q:'¿Tiene garantía?', a:'Sí: 4 meses por defectos de fábrica y de por vida por legalidad del IMEI.'}]
  },
  {
    id: 'iphone-13-256gb', name: 'iPhone 13', brand: 'Apple', category: 'iphone',
    art: 'phone', img: 'assets/catalogo/iphone-13-render.webp',
    price: 1190000, compareAtPrice: null,
    storage: '256GB', storageOptions: ['256GB'],
    badge: 'Semi nuevo', stock: 1, featured: false,
    rating: null, reviews: 0, sold: 0,
    colors: [],
    estado: 'Semi nuevo, batería +90%',
    condicion: 'usado',
    tags: ['usado','semi-nuevo'],
    short: 'iPhone 13 256GB — semi nuevo, batería +90%, garantía de 4 meses',
    description: 'iPhone 13 de 256GB, semi nuevo en excelente estado. Batería por encima del 90%. Garantía de 4 meses por defectos de fábrica y garantía de por vida por legalidad del IMEI. Disponible en Juls Mobile, Barranquilla.',
    specs: ['Chip: A15 Bionic', 'Pantalla: 6,1" Super Retina XDR', 'Cámara: Dual 12 MP'],
    includes: ['Equipo semi nuevo', 'Cargador', 'Forro', 'Vidrio templado', 'Garantía de 4 meses'],
    keyFacts: {chip:'A15 Bionic',pantalla:'6,1" Super Retina XDR',camara:'Dual 12 MP',bateria:'+90% (semi nuevo)'},
    faq: [{q:'¿Es nuevo?', a:'Es un equipo semi nuevo en excelente estado, con batería por encima del 90% y garantía de 4 meses.'},{q:'¿Tiene garantía?', a:'Sí: 4 meses por defectos de fábrica y de por vida por legalidad del IMEI.'}]
  },
  {
    id: 'iphone-13-128gb', name: 'iPhone 13', brand: 'Apple', category: 'iphone',
    art: 'phone', img: 'assets/catalogo/iphone-13-render.webp',
    price: 1090000, compareAtPrice: null,
    storage: '128GB', storageOptions: ['128GB'],
    badge: 'Semi nuevo', stock: 1, featured: false,
    rating: null, reviews: 0, sold: 0,
    colors: [],
    estado: 'Semi nuevo, batería +90%',
    condicion: 'usado',
    tags: ['usado','semi-nuevo'],
    short: 'iPhone 13 128GB — semi nuevo, batería +90%, garantía de 4 meses',
    description: 'iPhone 13 de 128GB, semi nuevo en excelente estado. Batería por encima del 90%. Garantía de 4 meses por defectos de fábrica y garantía de por vida por legalidad del IMEI. Disponible en Juls Mobile, Barranquilla.',
    specs: ['Chip: A15 Bionic', 'Pantalla: 6,1" Super Retina XDR', 'Cámara: Dual 12 MP'],
    includes: ['Equipo semi nuevo', 'Cargador', 'Forro', 'Vidrio templado', 'Garantía de 4 meses'],
    keyFacts: {chip:'A15 Bionic',pantalla:'6,1" Super Retina XDR',camara:'Dual 12 MP',bateria:'+90% (semi nuevo)'},
    faq: [{q:'¿Es nuevo?', a:'Es un equipo semi nuevo en excelente estado, con batería por encima del 90% y garantía de 4 meses.'},{q:'¿Tiene garantía?', a:'Sí: 4 meses por defectos de fábrica y de por vida por legalidad del IMEI.'}]
  },
  {
    id: 'iphone-12-128gb', name: 'iPhone 12', brand: 'Apple', category: 'iphone',
    art: 'phone', img: 'assets/catalogo/iphone-12-render.webp',
    price: 990000, compareAtPrice: null,
    storage: '128GB', storageOptions: ['128GB'],
    badge: 'Semi nuevo', stock: 1, featured: false,
    rating: null, reviews: 0, sold: 0,
    colors: [],
    estado: 'Semi nuevo, batería +90%',
    condicion: 'usado',
    tags: ['usado','semi-nuevo'],
    short: 'iPhone 12 128GB — semi nuevo, batería +90%, garantía de 4 meses',
    description: 'iPhone 12 de 128GB, semi nuevo en excelente estado. Batería por encima del 90%. Garantía de 4 meses por defectos de fábrica y garantía de por vida por legalidad del IMEI. Disponible en Juls Mobile, Barranquilla.',
    specs: ['Chip: A14 Bionic', 'Pantalla: 6,1" Super Retina XDR', 'Cámara: Dual 12 MP'],
    includes: ['Equipo semi nuevo', 'Cargador', 'Forro', 'Vidrio templado', 'Garantía de 4 meses'],
    keyFacts: {chip:'A14 Bionic',pantalla:'6,1" Super Retina XDR',camara:'Dual 12 MP',bateria:'+90% (semi nuevo)'},
    faq: [{q:'¿Es nuevo?', a:'Es un equipo semi nuevo en excelente estado, con batería por encima del 90% y garantía de 4 meses.'},{q:'¿Tiene garantía?', a:'Sí: 4 meses por defectos de fábrica y de por vida por legalidad del IMEI.'}]
  },
  {
    id: 'iphone-11-pro-max-256gb', name: 'iPhone 11 Pro Max', brand: 'Apple', category: 'iphone',
    art: 'phone', img: 'assets/catalogo/iphone-11-render.webp',
    price: 990000, compareAtPrice: null,
    storage: '256GB', storageOptions: ['256GB'],
    badge: 'Semi nuevo', stock: 1, featured: false,
    rating: null, reviews: 0, sold: 0,
    colors: [],
    estado: 'Semi nuevo, batería +90%',
    condicion: 'usado',
    tags: ['usado','semi-nuevo'],
    short: 'iPhone 11 Pro Max 256GB — semi nuevo, batería +90%, garantía de 4 meses',
    description: 'iPhone 11 Pro Max de 256GB, semi nuevo en excelente estado. Batería por encima del 90%. Garantía de 4 meses por defectos de fábrica y garantía de por vida por legalidad del IMEI. Disponible en Juls Mobile, Barranquilla.',
    specs: [],
    includes: ['Equipo semi nuevo', 'Cargador', 'Forro', 'Vidrio templado', 'Garantía de 4 meses'],
    keyFacts: {},
    faq: [{q:'¿Es nuevo?', a:'Es un equipo semi nuevo en excelente estado, con batería por encima del 90% y garantía de 4 meses.'},{q:'¿Tiene garantía?', a:'Sí: 4 meses por defectos de fábrica y de por vida por legalidad del IMEI.'}]
  },
  {
    id: 'iphone-11-128gb', name: 'iPhone 11', brand: 'Apple', category: 'iphone',
    art: 'phone', img: 'assets/catalogo/iphone-11-render.webp',
    price: 790000, compareAtPrice: null,
    storage: '128GB', storageOptions: ['128GB'],
    badge: 'Semi nuevo', stock: 1, featured: false,
    rating: null, reviews: 0, sold: 0,
    colors: [],
    estado: 'Semi nuevo, batería +90%',
    condicion: 'usado',
    tags: ['usado','semi-nuevo'],
    short: 'iPhone 11 128GB — semi nuevo, batería +90%, garantía de 4 meses',
    description: 'iPhone 11 de 128GB, semi nuevo en excelente estado. Batería por encima del 90%. Garantía de 4 meses por defectos de fábrica y garantía de por vida por legalidad del IMEI. Disponible en Juls Mobile, Barranquilla.',
    specs: ['Chip: A13 Bionic', 'Pantalla: 6,1" Liquid Retina HD', 'Cámara: Dual 12 MP'],
    includes: ['Equipo semi nuevo', 'Cargador', 'Forro', 'Vidrio templado', 'Garantía de 4 meses'],
    keyFacts: {chip:'A13 Bionic',pantalla:'6,1" Liquid Retina HD',camara:'Dual 12 MP',bateria:'+90% (semi nuevo)'},
    faq: [{q:'¿Es nuevo?', a:'Es un equipo semi nuevo en excelente estado, con batería por encima del 90% y garantía de 4 meses.'},{q:'¿Tiene garantía?', a:'Sí: 4 meses por defectos de fábrica y de por vida por legalidad del IMEI.'}]
  },
  {
    id: 'airpods-4-anc', name: 'AirPods 4 ANC', brand: 'Apple', category: 'apple',
    art: 'phone', img: 'assets/catalogo/airpods-4-anc.webp',
    price: 750000, compareAtPrice: null,
    storage: '', storageOptions: [],
    badge: 'Nuevo', stock: 1, featured: false,
    rating: null, reviews: 0, sold: 0,
    colors: [],
    estado: 'Nuevo, 1 año de garantía',
    condicion: 'nuevo',
    tags: ['nuevo','apple'],
    short: 'AirPods 4 ANC  — nuevo, garantía 1 año',
    description: 'AirPods 4 ANC nuevo, sellado de fábrica. Garantía de 1 año y accesorios incluidos. Disponible en Juls Mobile, Barranquilla.',
    specs: [],
    includes: ['Equipo nuevo sellado', 'Accesorios', 'Garantía de 1 año'],
    keyFacts: {},
    faq: [{q:'¿Es nuevo?', a:'Sí, es un equipo nuevo y sellado de fábrica, con 1 año de garantía.'},{q:'¿Qué incluye?', a:'Incluye accesorios y 1 año de garantía respaldada por Juls Mobile.'}]
  },
  {
    id: 'cubo-40w-original', name: 'Cubo 40W Original', brand: 'Apple', category: 'apple',
    art: 'phone', img: 'assets/catalogo/cubo-40w.webp',
    price: 220000, compareAtPrice: null,
    storage: '', storageOptions: [],
    badge: 'Nuevo', stock: 1, featured: false,
    rating: null, reviews: 0, sold: 0,
    colors: [],
    estado: 'Nuevo, 1 año de garantía',
    condicion: 'nuevo',
    tags: ['nuevo','apple'],
    short: 'Cubo 40W Original  — nuevo, garantía 1 año',
    description: 'Cubo 40W Original nuevo, sellado de fábrica. Garantía de 1 año y accesorios incluidos. Disponible en Juls Mobile, Barranquilla.',
    specs: [],
    includes: ['Equipo nuevo sellado', 'Accesorios', 'Garantía de 1 año'],
    keyFacts: {},
    faq: [{q:'¿Es nuevo?', a:'Sí, es un equipo nuevo y sellado de fábrica, con 1 año de garantía.'},{q:'¿Qué incluye?', a:'Incluye accesorios y 1 año de garantía respaldada por Juls Mobile.'}]
  },
  {
    id: 'cubo-20w-original', name: 'Cubo 20W Original', brand: 'Apple', category: 'apple',
    art: 'phone', img: 'assets/catalogo/cubo-20w.webp',
    price: 120000, compareAtPrice: null,
    storage: '', storageOptions: [],
    badge: 'Nuevo', stock: 1, featured: false,
    rating: null, reviews: 0, sold: 0,
    colors: [],
    estado: 'Nuevo, 1 año de garantía',
    condicion: 'nuevo',
    tags: ['nuevo','apple'],
    short: 'Cubo 20W Original  — nuevo, garantía 1 año',
    description: 'Cubo 20W Original nuevo, sellado de fábrica. Garantía de 1 año y accesorios incluidos. Disponible en Juls Mobile, Barranquilla.',
    specs: [],
    includes: ['Equipo nuevo sellado', 'Accesorios', 'Garantía de 1 año'],
    keyFacts: {},
    faq: [{q:'¿Es nuevo?', a:'Sí, es un equipo nuevo y sellado de fábrica, con 1 año de garantía.'},{q:'¿Qué incluye?', a:'Incluye accesorios y 1 año de garantía respaldada por Juls Mobile.'}]
  }
];
/* ============================================================
   RENDERS SVG DE PRODUCTOS (premium, sin imágenes externas)
   ============================================================ */
let __svgUid = 0;
function svgColor(name){ return PAL[name] || PAL['Negro']; }

function svgHeader(uid, c, alt){
  const w = c.wall;
  return `<svg viewBox="0 0 320 660" role="img" aria-label="${esc(alt)}"><defs>
    <linearGradient id="b${uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.hex[0]}"/><stop offset="1" stop-color="${c.hex[1]}"/></linearGradient>
    <linearGradient id="w${uid}" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="${w[0]}"/><stop offset="1" stop-color="${w[1]}"/></linearGradient>
    <linearGradient id="s${uid}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="rgba(255,255,255,0)"/><stop offset=".5" stop-color="rgba(255,255,255,.14)"/><stop offset="1" stop-color="rgba(255,255,255,0)"/></linearGradient>
  </defs>`;
}
function phoneFront(p, c, uid){
  let island, notch = p.notch;
  if (p.art === 'iphone-pro') island = '<rect x="125" y="52" width="70" height="20" rx="10" fill="#05050a"/>';
  else if (notch) island = '<rect x="105" y="44" width="110" height="26" rx="13" fill="#05050a"/>';
  else island = '<rect x="125" y="52" width="70" height="19" rx="9.5" fill="#05050a"/>';
  if (p.art === 'android') island = '<circle cx="160" cy="58" r="6" fill="#05050a"/>';
  return svgHeader(uid, c, p.name + ' vista frontal') + `
    <rect x="40" y="10" width="240" height="640" rx="46" fill="url(#b${uid})" stroke="rgba(0,0,0,.35)" stroke-width="1.5"/>
    <rect x="47" y="17" width="226" height="626" rx="40" fill="none" stroke="rgba(255,255,255,.13)"/>
    <rect x="53" y="24" width="214" height="612" rx="34" fill="#060609"/>
    <rect x="53" y="24" width="214" height="612" rx="34" fill="url(#w${uid})"/>
    <circle cx="160" cy="150" r="120" fill="url(#s${uid})" opacity=".5"/>
    <circle cx="70" cy="420" r="90" fill="url(#s${uid})" opacity=".22"/>
    <circle cx="240" cy="360" r="70" fill="#fff" opacity=".05"/>
    ${island}
    <rect x="128" y="612" width="64" height="5" rx="2.5" fill="rgba(255,255,255,.5)"/>
    <rect x="46" y="180" width="3" height="50" rx="1.5" fill="rgba(255,255,255,.16)"/>
    <rect x="271" y="200" width="3" height="80" rx="1.5" fill="rgba(255,255,255,.16)"/>
    <rect x="271" y="292" width="3" height="40" rx="1.5" fill="rgba(255,255,255,.16)"/>
  </svg>`;
}
function phoneBack(p, c, uid){
  let module;
  if (p.art === 'iphone-pro') module = `<rect x="62" y="70" width="126" height="126" rx="38" fill="rgba(0,0,0,.14)"/>
    <circle cx="100" cy="108" r="21" fill="#101016" stroke="rgba(255,255,255,.12)"/><circle cx="100" cy="108" r="9" fill="#0a0a0f"/><circle cx="100" cy="108" r="4.5" fill="#1c2430"/>
    <circle cx="150" cy="108" r="21" fill="#101016" stroke="rgba(255,255,255,.12)"/><circle cx="150" cy="108" r="9" fill="#0a0a0f"/><circle cx="150" cy="108" r="4.5" fill="#1c2430"/>
    <circle cx="125" cy="158" r="21" fill="#101016" stroke="rgba(255,255,255,.12)"/><circle cx="125" cy="158" r="9" fill="#0a0a0f"/><circle cx="125" cy="158" r="4.5" fill="#1c2430"/>
    <circle cx="180" cy="82" r="5" fill="rgba(255,255,255,.25)"/>`;
  else if (p.cam === 'dual-v') module = `<rect x="88" y="66" width="58" height="116" rx="29" fill="rgba(0,0,0,.12)"/>
    <circle cx="117" cy="102" r="20" fill="#101016" stroke="rgba(255,255,255,.12)"/><circle cx="117" cy="102" r="8.5" fill="#0a0a0f"/><circle cx="117" cy="102" r="4" fill="#1c2430"/>
    <circle cx="117" cy="150" r="20" fill="#101016" stroke="rgba(255,255,255,.12)"/><circle cx="117" cy="150" r="8.5" fill="#0a0a0f"/><circle cx="117" cy="150" r="4" fill="#1c2430"/>`;
  else if (p.cam === 's25') module = `<circle cx="100" cy="96" r="19" fill="#101016" stroke="rgba(255,255,255,.14)"/><circle cx="100" cy="96" r="8" fill="#0a0a0f"/><circle cx="100" cy="96" r="4" fill="#1c2430"/>
    <circle cx="100" cy="146" r="19" fill="#101016" stroke="rgba(255,255,255,.14)"/><circle cx="100" cy="146" r="8" fill="#0a0a0f"/><circle cx="100" cy="146" r="4" fill="#1c2430"/>
    <circle cx="100" cy="196" r="19" fill="#101016" stroke="rgba(255,255,255,.14)"/><circle cx="100" cy="196" r="8" fill="#0a0a0f"/><circle cx="100" cy="196" r="4" fill="#1c2430"/>
    <circle cx="100" cy="246" r="12" fill="#101016" stroke="rgba(255,255,255,.14)"/><circle cx="100" cy="246" r="5" fill="#0a0a0f"/><circle cx="136" cy="92" r="6" fill="rgba(255,255,255,.25)"/>`;
  else if (p.cam === 's24') module = `<circle cx="112" cy="90" r="19" fill="#101016" stroke="rgba(255,255,255,.14)"/><circle cx="112" cy="90" r="8" fill="#0a0a0f"/><circle cx="112" cy="90" r="4" fill="#1c2430"/>
    <circle cx="112" cy="140" r="19" fill="#101016" stroke="rgba(255,255,255,.14)"/><circle cx="112" cy="140" r="8" fill="#0a0a0f"/><circle cx="112" cy="140" r="4" fill="#1c2430"/>
    <circle cx="112" cy="190" r="19" fill="#101016" stroke="rgba(255,255,255,.14)"/><circle cx="112" cy="190" r="8" fill="#0a0a0f"/><circle cx="112" cy="190" r="4" fill="#1c2430"/>
    <circle cx="152" cy="86" r="6" fill="rgba(255,255,255,.25)"/>`;
  else if (p.cam === 'redmi') module = `<circle cx="112" cy="112" r="52" fill="rgba(0,0,0,.12)"/>
    <circle cx="90" cy="96" r="20" fill="#101016" stroke="rgba(255,255,255,.12)"/><circle cx="90" cy="96" r="9" fill="#0a0a0f"/><circle cx="90" cy="96" r="4.5" fill="#1c2430"/>
    <circle cx="138" cy="128" r="16" fill="#101016" stroke="rgba(255,255,255,.12)"/><circle cx="138" cy="128" r="7" fill="#0a0a0f"/><circle cx="138" cy="128" r="3.5" fill="#1c2430"/>
    <circle cx="90" cy="138" r="7" fill="rgba(255,255,255,.25)"/>`;
  else if (p.cam === 'edge') module = `<rect x="76" y="80" width="96" height="96" rx="30" fill="rgba(0,0,0,.12)"/>
    <circle cx="106" cy="112" r="20" fill="#101016" stroke="rgba(255,255,255,.12)"/><circle cx="106" cy="112" r="9" fill="#0a0a0f"/><circle cx="106" cy="112" r="4.5" fill="#1c2430"/>
    <circle cx="146" cy="112" r="14" fill="#101016" stroke="rgba(255,255,255,.12)"/><circle cx="146" cy="112" r="6" fill="#0a0a0f"/><circle cx="106" cy="96" r="5" fill="rgba(255,255,255,.25)"/>`;
  else module = `<rect x="80" y="70" width="104" height="104" rx="32" fill="rgba(0,0,0,.12)"/>
    <circle cx="114" cy="104" r="19" fill="#101016" stroke="rgba(255,255,255,.12)"/><circle cx="114" cy="104" r="8.5" fill="#0a0a0f"/><circle cx="114" cy="104" r="4" fill="#1c2430"/>
    <circle cx="154" cy="144" r="19" fill="#101016" stroke="rgba(255,255,255,.12)"/><circle cx="154" cy="144" r="8.5" fill="#0a0a0f"/><circle cx="154" cy="144" r="4" fill="#1c2430"/>
    <circle cx="154" cy="94" r="6" fill="rgba(255,255,255,.25)"/>`;
  const apple = p.brand === 'Apple' && p.category === 'iphone' ? `<mask id="ap${uid}"><rect width="320" height="660" fill="#000"/><circle cx="160" cy="330" r="30" fill="#fff"/><circle cx="178" cy="313" r="23" fill="#000"/><rect x="146" y="290" width="28" height="24" rx="12" fill="#fff" transform="rotate(-18 160 302)"/></mask><circle cx="160" cy="330" r="66" fill="rgba(255,255,255,.2)" mask="url(#ap${uid})"/>` : '';
  return svgHeader(uid, c, p.name + ' vista trasera') + `
    <rect x="40" y="10" width="240" height="640" rx="46" fill="url(#b${uid})" stroke="rgba(0,0,0,.35)" stroke-width="1.5"/>
    <rect x="47" y="17" width="226" height="626" rx="40" fill="none" stroke="rgba(255,255,255,.13)"/>
    ${module}
    ${apple}
    <rect x="46" y="180" width="3" height="50" rx="1.5" fill="rgba(255,255,255,.16)"/>
    <rect x="271" y="200" width="3" height="80" rx="1.5" fill="rgba(255,255,255,.16)"/>
    <rect x="271" y="292" width="3" height="40" rx="1.5" fill="rgba(255,255,255,.16)"/>
  </svg>`;
}
/* Accesorios — renders propios */
function artAirpods(variant){
  const u = __svgUid++;
  const open = variant === 'back';
  return `<svg viewBox="0 0 320 400" role="img" aria-label="AirPods"><defs>
    <linearGradient id="g${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e2e2e8"/></linearGradient>
    <linearGradient id="d${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3a44"/><stop offset="1" stop-color="#121216"/></linearGradient>
  </defs>
  <rect x="70" y="${open?170:150}" width="180" height="190" rx="52" fill="url(#g${u})" stroke="rgba(0,0,0,.08)"/>
  <rect x="70" y="${open?170:150}" width="180" height="60" rx="30" fill="#f2f2f6" stroke="rgba(0,0,0,.06)"/>
  ${open ? '<rect x="70" y="170" width="180" height="190" rx="52" fill="none" stroke="rgba(0,0,0,.1)"/>' : ''}
  <circle cx="160" cy="${open?160:146}" r="7" fill="rgba(0,0,0,.1)"/>
  <path d="M118 150 q-8 -44 14 -62 q10 -8 4 -18 q-16 -4 -24 12 q-8 18 2 52 z" fill="url(#d${u})"/>
  <circle cx="126" cy="128" r="17" fill="#f4f4f8" stroke="rgba(0,0,0,.08)"/><circle cx="126" cy="128" r="6" fill="#26262e"/>
  <path d="M202 150 q8 -44 -14 -62 q-10 -8 -4 -18 q16 -4 24 12 q8 18 -2 52 z" fill="url(#d${u})"/>
  <circle cx="194" cy="128" r="17" fill="#f4f4f8" stroke="rgba(0,0,0,.08)"/><circle cx="194" cy="128" r="6" fill="#26262e"/>
  <ellipse cx="160" cy="${open?330:322}" rx="34" ry="8" fill="rgba(0,0,0,.12)"/>
  </svg>`;
}
function artWatch(c, variant){
  const u = __svgUid++;
  return `<svg viewBox="0 0 320 400" role="img" aria-label="Apple Watch"><defs>
    <linearGradient id="g${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6f6f8"/><stop offset="1" stop-color="#d8d8e0"/></linearGradient>
    <linearGradient id="sc${u}" x1="0" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="#141a2c"/><stop offset="1" stop-color="#05070f"/></linearGradient>
  </defs>
  <rect x="128" y="28" width="64" height="96" rx="28" fill="url(#g${u})"/>
  <rect x="128" y="276" width="64" height="96" rx="28" fill="url(#g${u})"/>
  <rect x="98" y="96" width="124" height="208" rx="44" fill="${c.hex[0]}" stroke="rgba(0,0,0,.25)"/>
  <rect x="110" y="110" width="100" height="180" rx="36" fill="url(#sc${u})"/>
  ${variant === 'front'
    ? `<circle cx="160" cy="190" r="52" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="2" stroke-dasharray="4 6"/>
       <rect x="134" y="182" width="52" height="16" rx="4" fill="rgba(255,255,255,.6)"/><rect x="140" y="200" width="40" height="8" rx="4" fill="rgba(255,255,255,.25)"/>`
    : `<circle cx="160" cy="190" r="46" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="2"/>
       <circle cx="160" cy="190" r="20" fill="rgba(255,255,255,.07)"/><path d="M160 178 l8 10 -12 6" stroke="rgba(47,209,88,.8)" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`}
  <rect x="246" y="176" width="12" height="34" rx="6" fill="${c.hex[0]}" stroke="rgba(0,0,0,.2)"/>
  </svg>`;
}
function artIpad(c, variant){
  const u = __svgUid++;
  return `<svg viewBox="0 0 320 400" role="img" aria-label="iPad"><defs>
    <linearGradient id="g${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.hex[0]}"/><stop offset="1" stop-color="${c.hex[1]}"/></linearGradient>
    <linearGradient id="w${u}" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#2a3f7a"/><stop offset="1" stop-color="#0d1833"/></linearGradient>
  </defs>
  <rect x="56" y="28" width="208" height="344" rx="26" fill="url(#g${u})" stroke="rgba(0,0,0,.3)"/>
  <rect x="65" y="37" width="190" height="326" rx="20" fill="url(#w${u})"/>
  <circle cx="160" cy="118" r="90" fill="rgba(255,255,255,.06)"/>
  ${variant === 'front' ? `<rect x="86" y="66" width="110" height="16" rx="8" fill="rgba(255,255,255,.5)"/>
    <rect x="86" y="96" width="148" height="9" rx="4.5" fill="rgba(255,255,255,.22)"/>
    <rect x="86" y="116" width="148" height="9" rx="4.5" fill="rgba(255,255,255,.22)"/>
    <rect x="86" y="136" width="120" height="9" rx="4.5" fill="rgba(255,255,255,.22)"/>
    <rect x="86" y="176" width="148" height="92" rx="12" fill="rgba(255,255,255,.1)"/>
    <rect x="86" y="290" width="70" height="40" rx="10" fill="rgba(0,83,78,.55)"/>` : `<circle cx="160" cy="160" r="42" fill="none" stroke="rgba(255,255,255,.14)" stroke-width="3"/><circle cx="160" cy="160" r="8" fill="rgba(255,255,255,.5)"/>`}
  <circle cx="160" cy="48" r="4" fill="rgba(0,0,0,.25)"/>
  </svg>`;
}
function artCharger(){
  const u = __svgUid++;
  return `<svg viewBox="0 0 320 400" role="img" aria-label="Cargador USB-C 20W"><defs><linearGradient id="g${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e4e4ea"/></linearGradient></defs>
  <rect x="100" y="86" width="120" height="120" rx="22" fill="url(#g${u})" stroke="rgba(0,0,0,.1)"/>
  <rect x="136" y="54" width="16" height="36" rx="6" fill="#d9d9df" stroke="rgba(0,0,0,.15)"/>
  <rect x="168" y="54" width="16" height="36" rx="6" fill="#d9d9df" stroke="rgba(0,0,0,.15)"/>
  <rect x="140" y="168" width="40" height="14" rx="6" fill="#2a2a32"/>
  <rect x="146" y="172" width="10" height="6" rx="2" fill="#4d4d5a"/>
  <ellipse cx="160" cy="236" rx="52" ry="9" fill="rgba(0,0,0,.1)"/>
  </svg>`;
}
function artCable(){
  const u = __svgUid++;
  return `<svg viewBox="0 0 320 400" role="img" aria-label="Cable USB-C a Lightning"><defs><linearGradient id="g${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e0e0e6"/></linearGradient></defs>
  <path d="M60 320 C 120 200, 200 200, 258 118" fill="none" stroke="#e8e8ee" stroke-width="14" stroke-linecap="round"/>
  <path d="M60 320 C 120 200, 200 200, 258 118" fill="none" stroke="#f6f6f9" stroke-width="8" stroke-linecap="round"/>
  <rect x="30" y="302" width="52" height="40" rx="12" fill="url(#g${u})" stroke="rgba(0,0,0,.12)"/>
  <rect x="40" y="312" width="22" height="20" rx="6" fill="#2a2a32"/>
  <rect x="238" y="92" width="52" height="46" rx="12" fill="url(#g${u})" stroke="rgba(0,0,0,.12)"/>
  <rect x="248" y="104" width="14" height="22" rx="4" fill="#d9d9df" stroke="rgba(0,0,0,.2)"/>
  </svg>`;
}
function artCase(colorName){
  const u = __svgUid++;
  const base = colorName === 'Negro' ? ['#2c2c33','#141419'] : ['#3a5f9e','#1e3357'];
  return `<svg viewBox="0 0 320 660" role="img" aria-label="Funda MagSafe"><defs>
    <linearGradient id="g${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${base[0]}"/><stop offset="1" stop-color="${base[1]}"/></linearGradient></defs>
  <rect x="40" y="10" width="240" height="640" rx="48" fill="url(#g${u})" stroke="rgba(0,0,0,.4)"/>
  <rect x="52" y="24" width="216" height="612" rx="38" fill="none" stroke="rgba(255,255,255,.14)"/>
  <rect x="84" y="74" width="104" height="104" rx="32" fill="rgba(0,0,0,.2)"/>
  <circle cx="118" cy="108" r="19" fill="#0d0d12"/><circle cx="152" cy="108" r="19" fill="#0d0d12"/><circle cx="135" cy="146" r="19" fill="#0d0d12"/>
  <circle cx="160" cy="330" r="74" fill="none" stroke="rgba(255,255,255,.5)" stroke-width="3" stroke-dasharray="4 8"/>
  <circle cx="160" cy="330" r="42" fill="none" stroke="rgba(255,255,255,.25)" stroke-width="2" stroke-dasharray="3 7"/>
  </svg>`;
}
function artMagsafe(){
  const u = __svgUid++;
  return `<svg viewBox="0 0 320 400" role="img" aria-label="Cargador MagSafe"><defs><linearGradient id="g${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#dedee4"/></linearGradient></defs>
  <circle cx="160" cy="150" r="86" fill="url(#g${u})" stroke="rgba(0,0,0,.1)"/>
  <circle cx="160" cy="150" r="60" fill="#f2f2f6"/>
  <circle cx="160" cy="150" r="46" fill="none" stroke="#c8c8d2" stroke-width="2.5" stroke-dasharray="3 6"/>
  <circle cx="160" cy="150" r="24" fill="url(#g${u})"/>
  <path d="M160 236 q0 60 0 92" fill="none" stroke="#e4e4ea" stroke-width="12" stroke-linecap="round"/>
  <ellipse cx="160" cy="336" rx="54" ry="9" fill="rgba(0,0,0,.1)"/>
  </svg>`;
}
function artPowerbank(){
  const u = __svgUid++;
  return `<svg viewBox="0 0 320 400" role="img" aria-label="Power Bank"><defs><linearGradient id="g${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#33333b"/><stop offset="1" stop-color="#141419"/></linearGradient></defs>
  <rect x="52" y="130" width="216" height="140" rx="26" fill="url(#g${u})" stroke="rgba(0,0,0,.4)"/>
  <rect x="72" y="150" width="176" height="34" rx="10" fill="#0b0b10"/>
  <rect x="86" y="161" width="70" height="12" rx="6" fill="rgba(0,83,78,.8)"/>
  <rect x="86" y="204" width="20" height="12" rx="4" fill="#3a3a44"/><rect x="116" y="204" width="20" height="12" rx="4" fill="#3a3a44"/>
  <circle cx="84" cy="242" r="3" fill="rgba(47,209,88,.9)"/><circle cx="100" cy="242" r="3" fill="rgba(47,209,88,.9)"/><circle cx="116" cy="242" r="3" fill="rgba(47,209,88,.9)"/><circle cx="132" cy="242" r="3" fill="rgba(47,209,88,.35)"/>
  <rect x="220" y="180" width="22" height="16" rx="5" fill="#0b0b10"/><rect x="222" y="214" width="26" height="18" rx="5" fill="#0b0b10"/>
  </svg>`;
}
function artHeadphones(){
  const u = __svgUid++;
  return `<svg viewBox="0 0 320 400" role="img" aria-label="Audífonos Bluetooth"><defs><linearGradient id="g${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a3a44"/><stop offset="1" stop-color="#16161c"/></linearGradient></defs>
  <path d="M70 190 v-40 a90 90 0 0 1 180 0 v40" fill="none" stroke="#26262e" stroke-width="26" stroke-linecap="round"/>
  <rect x="44" y="170" width="56" height="120" rx="26" fill="url(#g${u})" stroke="rgba(0,0,0,.4)"/>
  <rect x="220" y="170" width="56" height="120" rx="26" fill="url(#g${u})" stroke="rgba(0,0,0,.4)"/>
  <rect x="58" y="188" width="28" height="70" rx="14" fill="#0d0d12"/>
  <rect x="234" y="188" width="28" height="70" rx="14" fill="#0d0d12"/>
  </svg>`;
}
function artCarmount(){
  const u = __svgUid++;
  return `<svg viewBox="0 0 320 400" role="img" aria-label="Soporte para carro MagSafe"><defs><linearGradient id="g${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a3a44"/><stop offset="1" stop-color="#16161c"/></linearGradient></defs>
  <rect x="128" y="296" width="64" height="60" rx="14" fill="url(#g${u})" stroke="rgba(0,0,0,.4)"/>
  <rect x="142" y="272" width="36" height="40" rx="10" fill="#0d0d12"/>
  <path d="M160 250 q0 -70 -6 -100" fill="none" stroke="#2a2a32" stroke-width="12" stroke-linecap="round"/>
  <circle cx="154" cy="118" r="52" fill="url(#g${u})" stroke="rgba(0,0,0,.4)"/>
  <circle cx="154" cy="118" r="36" fill="none" stroke="rgba(255,255,255,.5)" stroke-width="3" stroke-dasharray="4 7"/>
  <circle cx="154" cy="118" r="18" fill="#0d0d12"/>
  <rect x="96" y="76" width="116" height="84" rx="16" fill="url(#g${u})" stroke="rgba(0,0,0,.4)" transform="rotate(-8 154 118)"/>
  <rect x="108" y="88" width="92" height="60" rx="10" fill="#0d0d12" transform="rotate(-8 154 118)"/>
  </svg>`;
}
function artGlass(){
  const u = __svgUid++;
  return `<svg viewBox="0 0 320 400" role="img" aria-label="Protector de pantalla"><defs><linearGradient id="g${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="rgba(160,200,255,.35)"/><stop offset="1" stop-color="rgba(200,220,255,.12)"/></linearGradient></defs>
  <rect x="46" y="54" width="228" height="292" rx="34" fill="url(#g${u})" stroke="rgba(90,140,220,.6)" stroke-width="2"/>
  <path d="M60 100 L260 60 M70 200 L250 250 M60 300 L240 320" stroke="rgba(255,255,255,.6)" stroke-width="2"/>
  <rect x="112" y="70" width="96" height="20" rx="10" fill="rgba(90,140,220,.35)"/>
  <circle cx="80" cy="330" r="4" fill="rgba(90,140,220,.5)"/>
  </svg>`;
}
function artRoundwatch(c){
  const u = __svgUid++;
  return `<svg viewBox="0 0 320 400" role="img" aria-label="Smartwatch deportivo"><defs>
    <linearGradient id="g${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#33333b"/><stop offset="1" stop-color="#141419"/></linearGradient>
    <linearGradient id="sc${u}" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#1d3f77"/><stop offset="1" stop-color="#0a1224"/></linearGradient></defs>
  <rect x="132" y="26" width="56" height="84" rx="22" fill="#26262e"/>
  <rect x="132" y="290" width="56" height="84" rx="22" fill="#26262e"/>
  <circle cx="160" cy="200" r="98" fill="url(#g${u})" stroke="rgba(0,0,0,.45)"/>
  <circle cx="160" cy="200" r="84" fill="url(#sc${u})"/>
  <circle cx="160" cy="200" r="84" fill="none" stroke="rgba(255,255,255,.15)"/>
  <circle cx="160" cy="200" r="56" fill="none" stroke="rgba(255,255,255,.14)" stroke-width="2" stroke-dasharray="3 5"/>
  <path d="M160 170 l10 12 -14 8" stroke="rgba(47,209,88,.85)" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <rect x="256" y="182" width="12" height="30" rx="6" fill="#26262e"/>
  </svg>`;
}
function artAndroid(p, c, uid, variant){
  const isAndroid = true;
  const island = '<circle cx="160" cy="56" r="7" fill="#05050a"/>';
  if (variant === 'back') return phoneBack(p, c, uid);
  return svgHeader(uid, c, p.name + ' vista frontal') + `
    <rect x="40" y="10" width="240" height="640" rx="46" fill="url(#b${uid})" stroke="rgba(0,0,0,.35)" stroke-width="1.5"/>
    <rect x="47" y="17" width="226" height="626" rx="40" fill="none" stroke="rgba(255,255,255,.13)"/>
    <rect x="53" y="24" width="214" height="612" rx="34" fill="#060609"/>
    <rect x="53" y="24" width="214" height="612" rx="34" fill="url(#w${uid})"/>
    <circle cx="160" cy="150" r="120" fill="url(#s${uid})" opacity=".5"/>
    <circle cx="70" cy="420" r="90" fill="url(#s${uid})" opacity=".22"/>
    ${island}
    <rect x="128" y="612" width="64" height="5" rx="2.5" fill="rgba(255,255,255,.5)"/>
    <rect x="46" y="180" width="3" height="50" rx="1.5" fill="rgba(255,255,255,.16)"/>
    <rect x="271" y="200" width="3" height="80" rx="1.5" fill="rgba(255,255,255,.16)"/>
  </svg>`;
}
/* Render principal: devuelve SVG según producto/variante/color */
function productArt(p, variant, colorName){
  /* PRODUCCION: imagen real del catalogo en lugar de render SVG */
  if (p && p.img) {
    const alt = esc((p.name || '') + ' ' + (p.storage || ''));
    var _src = p.img.charAt(0) === '/' ? p.img : '/' + p.img;
    return '<img class="art-img" src="' + _src + '" alt="' + alt + '" loading="eager" decoding="async">';
  }
  variant = variant || 'front';
  const c = svgColor(colorName || (p.colors && p.colors[0]));
  switch(p.art){
    case 'iphone-pro':
    case 'iphone': {
      const u = __svgUid++;
      return variant === 'back' ? phoneBack(p, c, u) : phoneFront(p, c, u);
    }
    case 'android': {
      const u = __svgUid++;
      return artAndroid(p, c, u, variant);
    }
    case 'airpods': return artAirpods(variant);
    case 'watch': return artWatch(c, variant);
    case 'ipad': return artIpad(c, variant);
    case 'charger': return artCharger();
    case 'cable': return artCable();
    case 'case': return artCase(colorName);
    case 'magsafe': return artMagsafe();
    case 'powerbank': return artPowerbank();
    case 'headphones': return artHeadphones();
    case 'carmount': return artCarmount();
    case 'glass': return artGlass();
    case 'roundwatch': return artRoundwatch(c);
    default: return phoneFront(p, c, __svgUid++);
  }
}
/* ============================================================
   CARRITO + PEDIDOS (lógica pura — testeable en Node)
   ============================================================ */
function getCart(){ return sGet('jm_cart_v1', []); }
function saveCart(c){ sSet('jm_cart_v1', c); }
function cartCount(){ return getCart().reduce((a,l) => a + l.qty, 0); }
function cartTotals(){
  const cart = getCart();
  const sub = cart.reduce((a,l) => a + l.qty * l.price, 0);
  const freeShip = sub >= CONFIG.FREE_SHIPPING_OVER;
  const ship = sub === 0 ? 0 : (freeShip ? 0 : CONFIG.SHIPPING_COST);
  return { sub, ship, freeShip, total: sub + ship, count: cart.reduce((a,l)=>a+l.qty,0) };
}
function addToCart(pid, qty, opts){
  qty = qty == null ? 1 : qty;
  opts = opts || {};
  const p = CATALOG.find(x => x.id === pid);
  if (!p) return { ok:false, msg:'Producto no encontrado' };
  if (p.stock <= 0) return { ok:false, msg:'Producto agotado' };
  const cart = getCart();
  const color = opts.color || (p.colors && p.colors[0]) || 'Único';
  const storage = opts.storage || p.storage || '—';
  const line = cart.find(l => l.id === pid && l.color === color && l.storage === storage);
  if (line) line.qty = Math.min(line.qty + qty, Math.max(p.stock, 1));
  else cart.push({ id: pid, qty, color, storage, price: p.price, added: Date.now() });
  saveCart(cart);
  track('add_to_cart', { product: pid, qty, color, storage });
  return { ok:true, count: cartCount() };
}
function updateQty(lineIdx, qty){
  const cart = getCart();
  if (!cart[lineIdx]) return false;
  if (qty <= 0) cart.splice(lineIdx, 1);
  else cart[lineIdx].qty = Math.min(Math.max(qty,1), 99);
  saveCart(cart);
  return true;
}
function removeLine(lineIdx){
  const cart = getCart();
  if (!cart[lineIdx]) return false;
  const removed = cart.splice(lineIdx, 1)[0];
  saveCart(cart);
  track('remove_from_cart', { product: removed && removed.id });
  return true;
}
function placeOrder(form, method){
  const cart = getCart();
  if (!cart.length) return { ok:false, msg:'El carrito está vacío' };
  let seq = +(sGet('jm_order_seq', 122)) + 1;   // Primer pedido: JM-000123
  sSet('jm_order_seq', seq);
  const totals = cartTotals();
  const order = {
    id: 'JM-' + String(seq).padStart(6, '0'),
    date: new Date().toISOString(),
    items: cart.map(l => ({ ...l })),
    totals,
    customer: { ...form },
    payment: { method, label: ({ efectivo:'Efectivo (al recoger en tienda)', transferencia:'Transferencia bancaria', datafono:'Datáfono (tarjeta +5.5%)', card:'Tarjeta de crédito/débito', pse:'PSE', nequi:'Nequi' })[method] || method },
    status: 'Confirmado',
    facturado: true
  };
  const orders = sGet('jm_orders_v1', []);
  orders.unshift(order);
  sSet('jm_orders_v1', orders);
  sSet('jm_last_order', order);
  saveCart([]);
  track('payment_success', { order: order.id, total: totals.total, method });
  /* Avisar a Lucía para que le escriba al cliente por WhatsApp.
     Si falla, no rompe la compra: queda el pedido local y el botón de WhatsApp. */
  try {
    var cuerpo = {
      numero: order.id,
      cliente_nombre: (form.nombre || '') + ' ' + (form.apellido || ''),
      cliente_tel: form.tel || '',
      cliente_email: form.email || '',
      ciudad: form.ciudad || '',
      departamento: form.depto || '',
      direccion: form.direccion || '',
      recibe: form.recibe || '',
      items: order.items.map(function(l){
        var pr = CATALOG.find(function(x){ return x.id === l.id; }) || {};
        return { name: pr.name || '', storage: l.storage || '', color: l.color || '', qty: l.qty || 1, price: l.price || 0 };
      }),
      subtotal: totals.sub, envio: totals.ship, total: totals.total,
      metodo_pago: order.payment.label || method
    };
    fetch(API_PEDIDOS, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(cuerpo)
    }).catch(function(){});
  } catch(e) {}
  return { ok:true, order };
}
function lastOrder(){ return sGet('jm_last_order', null); }

/* ============================================================
   BUSCADOR INTELIGENTE (reglas locales)
   ============================================================ */
function smartSearch(qRaw){
  const q = norm(qRaw).trim();
  const base = { mode:'search', query: qRaw.trim(), filter:null, sort:null, msg:null };
  if (!q) return { mode:'catalog', filter:null, sort:null, msg:null, query:'' };
  if (/(fotos?|c[aá]maras?|graba|video)/.test(q))
    return { ...base,
      filter: /iphone/.test(q)
        ? (p => p.category === 'iphone' && p.tags.some(t => t === 'fotos' || t === 'camara'))
        : (p => p.tags.some(t => t === 'fotos' || t === 'camara')),
      sort:'featured', msg:'📸 Te mostramos los mejores para fotografía: "' + esc(qRaw) + '"' };
  if (/(barato|barata|econ[oó]mico|economico|menor precio|m[aá]s barato)/.test(q))
    return { ...base, filter: /iphone/.test(q) ? (p => p.category === 'iphone') : null, sort:'price-asc', msg:'💰 Ordenamos de menor a mayor precio: "' + esc(qRaw) + '"' };
  if (/(cargador|funda|case|accesorio)/.test(q) && /(iphone\s?15|15\s?pro)/.test(q))
    return { ...base, filter: p => p.category === 'apple' && p.tags.some(t => ['carga','proteccion','magsafe'].includes(t)), sort:'featured', msg:'🔌 Cargadores y fundas compatibles con el iPhone 15' };
  if (/(mam[aá]|pap[aá]|regalo|regalar|abuela|abuelo|esposa|novia|hijo|hermano)/.test(q))
    return { ...base, filter: p => p.category === 'iphone' && p.price <= 4200000, sort:'price-desc', msg:'🎁 Perfectos para regalar: fáciles de usar, buena batería y precio amable' };
  if (/(android|samsung|xiaomi|motorola|redmi|galaxy|edge)/.test(q))
    return { ...base, filter: p => p.category === 'android', sort:'featured', msg:'🤖 Opciones Android de Juls Mobile' };
  if (/(airpods|watch|ipad|apple)/.test(q) && !/iphone/.test(q))
    return { ...base, filter: p => p.category === 'apple', sort:'featured', msg:'🍎 Ecosistema Apple' };
  if (/iphone/.test(q))
    return { ...base, filter: p => p.category === 'iphone', sort:'featured', msg:'📱 Todos nuestros iPhone ' };
  const hits = CATALOG.filter(p => norm(p.name + ' ' + p.brand + ' ' + p.short + ' ' + p.description).includes(q));
  if (hits.length)
    return { ...base, filter: p => hits.some(h => h.id === p.id), sort:'featured', msg:'Resultados para "' + esc(qRaw) + '"' };
  return { ...base, filter:null, sort:'featured', msg:'No encontramos resultados exactos para "' + esc(qRaw) + '". Te mostramos lo más popular 👇' };
}
function sortList(list, sort){
  const l = [ ...list ];
  if (sort === 'price-asc') return l.sort((a,b) => a.price - b.price);
  if (sort === 'price-desc') return l.sort((a,b) => b.price - a.price);
  if (sort === 'best') return l.sort((a,b) => b.sold - a.sold);
  if (sort === 'newest') return l.sort((a,b) => (b.released||'').localeCompare(a.released||''));
  return l.sort((a,b) => (b.featured - a.featured) || (b.rating - a.rating)); // recomendados
}

/* ============================================================
   RECOMENDADOR — QUIZ (5 preguntas → 1 iPhone)
   ============================================================ */
const QUIZ = [
  { q:'¿Cuál es tu presupuesto?', opts:[ ['lt25','Menos de $2,5 millones','💰'], ['25_40','Entre $2,5 y $4 millones','💵'], ['40_55','Entre $4 y $5,5 millones','💎'], ['gt55','Más de $5,5 millones','👑'] ] },
  { q:'¿Para qué lo vas a usar más?', opts:[ ['foto','Fotos y video','📸'], ['redes','Redes y mensajería','💬'], ['juegos','Juegos y rendimiento','🎮'], ['trabajo','Trabajo y productividad','💼'] ] },
  { q:'¿Qué tan importante es la cámara?', opts:[ ['mucho','Es lo más importante','🌟'], ['algo','Buena, sin exagerar','👍'], ['poco','No me importa mucho','👌'] ] },
  { q:'¿Cuánta capacidad necesitas?', opts:[ ['128','128 GB me sobra','🗂️'], ['256','256 GB','📦'], ['mas','Más de 256 GB','🛰️'] ] },
  { q:'¿Qué tamaño prefieres?', opts:[ ['compacto','Compacto y liviano','🤏'], ['grande','Grande, para ver contenido','🖥️'], ['indif','No tengo preferencia','⚖️'] ] }
];
function recommendQuiz(answers){
  const phones = CATALOG.filter(p => p.category === 'iphone');
  const score = {};
  phones.forEach(p => { score[p.id] = 0; });
  const add = (id, pts) => { if (score[id] != null) score[id] += pts; };
  const budgetPool = {
    'lt25':  ['iphone-14','iphone-15'],
    '25_40': ['iphone-15','iphone-16','iphone-16-pro'],
    '40_55': ['iphone-16','iphone-16-pro','iphone-17','iphone-15-pro'],
    'gt55':  ['iphone-17-pro','iphone-17-pro-max','iphone-17']
  };
  const pool = budgetPool[answers.budget] || budgetPool['25_40'];
  pool.forEach((id, i) => add(id, 3 - i * 0.75));
  if (answers.use === 'foto')  { add('iphone-17-pro-max',3); add('iphone-17-pro',3); add('iphone-16-pro',2); add('iphone-15-pro',1); }
  if (answers.use === 'juegos'){ add('iphone-17-pro-max',3); add('iphone-17-pro',2); add('iphone-16-pro',2); }
  if (answers.use === 'redes') { add('iphone-17',2); add('iphone-16',2); add('iphone-15',1); }
  if (answers.use === 'trabajo'){ add('iphone-17',2); add('iphone-17-pro',2); add('iphone-16',1); }
  if (answers.cam === 'mucho'){ add('iphone-17-pro-max',2); add('iphone-17-pro',2); add('iphone-16-pro',2); add('iphone-15-pro',1); }
  if (answers.cam === 'poco') { add('iphone-14',2); add('iphone-15',1); }
  if (answers.cap === '128') { add('iphone-15',1); add('iphone-14',1); }
  if (answers.cap === '256') { add('iphone-17-pro',2); add('iphone-17',1); add('iphone-16-pro',1); }
  if (answers.cap === 'mas') { add('iphone-17-pro-max',3); add('iphone-17-pro',2); }
  if (answers.size === 'compacto'){ add('iphone-14',1.5); add('iphone-15',1.5); add('iphone-16',1.5); add('iphone-17',1); }
  if (answers.size === 'grande'){ add('iphone-17-pro-max',3); add('iphone-17-pro',1); }
  let best = null, bestScore = -Infinity;
  phones.forEach(p => { if (score[p.id] > bestScore) { bestScore = score[p.id]; best = p; } });
  const reasons = [];
  const poolName = ({'lt25':'presupuesto ajustado','25_40':'presupuesto medio','40_55':'presupuesto alto','gt55':'presupuesto sin límite'})[answers.budget];
  reasons.push('Cabe en tu ' + poolName);
  if (answers.cam === 'mucho') reasons.push('Cámara de nivel profesional para fotos y video');
  if (answers.use === 'juegos') reasons.push('Rinde duro con juegos exigentes');
  if (answers.use === 'trabajo') reasons.push('Ideal para trabajo y multitarea');
  if (answers.cap === 'mas') reasons.push('Con capacidad de sobra para tus archivos');
  if (answers.size === 'grande') reasons.push('Pantalla grande, perfecta para contenido');
  if (answers.size === 'compacto') reasons.push('Cómodo de llevar y usar con una mano');
  reasons.push('Excelente relación precio-valor dentro del catálogo');
  return { id: best ? best.id : 'iphone-15', reasons: reasons.slice(0, 4) };
}

/* ============================================================
   ASESOR IA — JULS IA (motor de reglas locales)
   ============================================================ */
const aiState = { lastProduct:null, intent:null };
const M = {
  text: t => ({ type:'text', text:t, chips:null }),
  products: (ids, intro) => ({ type:'products', ids, text: intro || '' }),
  actions: (text, actions) => ({ type:'actions', text, actions }),
  compare: (a, b) => ({ type:'compare', a, b }),
  lead: () => ({ type:'lead' })
};
function chip(m, arr){ if (arr && arr.length) m.chips = arr; return m; }
function shortName(p){ return p.name.replace(/iPhone 1[4567] /,'').replace(' Pro Max',' Pro Max'); }
function parseBudget(text){
  const t = norm(text);
  const spelled = { 'un':1,'uno':1,'dos':2,'tres':3,'cuatro':4,'cinco':5,'seis':6,'siete':7,'ocho':8,'nueve':9,'diez':10 };
  let m = t.match(/(\d+(?:[.,]\d+)?)\s*(?:millones|millon|mll|m\b|palos|palo)/);
  if (m){ let n = parseFloat(m[1].replace(',', '.')); return Math.round(n * 1e6); }
  m = t.match(/(un|uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez)\s*(?:millones|millon|palos|palo)/);
  if (m && spelled[m[1]]) return spelled[m[1]] * 1e6;
  m = t.match(/\$\s*(\d{1,3}(?:[.,]\d{3})+(?:[.,]\d+)?|\d{4,})/);
  if (m){ let s = m[1].replace(/\$/g,'');
    if (/^\d{1,3}(?:\.\d{3})+$/.test(s)) return parseInt(s.replace(/\./g,''),10);
    if (/^\d{1,3}(?:,\d{3})+$/.test(s)) return parseInt(s.replace(/,/g,''),10);
    if (/^\d{4,}$/.test(s)) return parseInt(s,10);
  }
  m = t.match(/(\d+(?:[.,]\d+)?)\s*(mil|k\b)/);
  if (m){ let n = parseFloat(m[1].replace(',', '.')); return Math.round(n * 1000); }
  return null;
}
function findByName(text){
  const t = norm(text);
  let best = null, bestScore = 0;
  CATALOG.forEach(p => {
    const n = norm(p.name);
    if (t.includes(n) && n.length > bestScore){ bestScore = n.length; best = p; }
  });
  if (best) return best;
  const tokens = ['pro max','pro','max','17','16','15','14','s25','s24','redmi','edge','airpods','watch','ipad','cargador','funda','power','audifonos','soporte','protector','smartwatch','galaxy'];
  CATALOG.forEach(p => {
    const n = norm(p.name);
    let sc = 0;
    tokens.forEach(tk => { if (t.includes(tk) && n.includes(tk)) sc += tk.length; });
    if (sc > bestScore){ bestScore = sc; best = p; }
  });
  return bestScore >= 2 ? best : null;
}
function matchProducts(text){
  const found = [];
  CATALOG.forEach(p => { if (norm(text).includes(norm(p.name))) found.push(p); });
  if (found.length >= 2) return found.slice(0, 2);
  const a = findByName(text);
  if (a) found.push(a);
  const t = norm(text);
  const alt = t.match(/iphone\s?(1[4567])\s?(pro|pro max)?/g);
  return found.slice(0, 2);
}
function botCompareMsg(a, b){
  const rows = [];
  const facts = [
    ['Precio', fmtCOP(a.price), fmtCOP(b.price)],
    ['Chip', (a.keyFacts||{}).chip || '—', (b.keyFacts||{}).chip || '—'],
    ['Pantalla', (a.keyFacts||{}).pantalla || '—', (b.keyFacts||{}).pantalla || '—'],
    ['Cámara', (a.keyFacts||{}).camara || '—', (b.keyFacts||{}).camara || '—'],
    ['Batería', (a.keyFacts||{}).bateria || '—', (b.keyFacts||{}).bateria || '—']
  ];
  facts.forEach(f => rows.push({ label: f[0], a: f[1], b: f[2], wins: f[0]==='Precio' ? (a.price <= b.price ? 'a' : 'b') : null }));
  return rows;
}
function botReply(raw, ctx){
  const t = norm(raw);
  const out = [];
  ctx = ctx || {};
  /* saludo */
  if (/^(hola|buenas|buen\s?d[ií]a|buenos\s?d[ií]as|buenas\s?tardes|buenas\s?noches|hey|quiubo|qu[eé]\s?m[aá]s|que\s?mas|saludos|holi)/.test(t)){
    const m = ctx.product
      ? M.text('Hola 👋 Veo que estás mirando el ' + ctx.product.name + ' (' + fmtCOP(ctx.product.price) + '). ¿Quieres que te cuente lo bueno, o lo comparamos con otros?')
      : M.text('Hola 👋 Soy el asesor IA de Juls Mobile. Cuéntame tu presupuesto o para qué usas el celular, y te recomiendo el ideal.');
    return { msgs:[chip(m, ctx.product ? ['¿Vale la pena?','¿En cuánto llega?','¿Qué incluye?'] : ['Quiero un iPhone','Tengo $3 millones','Quiero comparar modelos','Busco accesorios'])], track:null };
  }
  /* presupuesto */
  const b = parseBudget(raw);
  if (b !== null){
    const recs = CATALOG.filter(p => p.category === 'iphone' && p.price <= b * 1.06 && p.price >= b * 0.45).sort((a,c) => c.price - a.price).slice(0, 3);
    if (recs.length){
      aiState.lastProduct = recs[0].id;
      out.push(M.text('Con ' + fmtCOP(b) + ' te alcanza muy bien. Te recomiendo 👇'));
      out.push(M.products(recs.map(p => p.id), ''));
      out.push(chip(M.text('El ' + recs[0].name + ' es el más completo; el ' + recs[recs.length-1].name + ' te deja plata para la funda y el cargador. ¿Te cuento más de alguno?'),
        ['¿Cuál tiene mejor cámara?', 'Diferencia entre ' + recs[0].name + ' y ' + recs[recs.length-1].name, 'Quiero comprar el ' + recs[0].name]));
      return { msgs:out, track:'ai_product_recommendation' };
    }
    const cheapest = CATALOG.filter(p => p.category === 'iphone').sort((a,c) => a.price - c.price)[0];
    aiState.lastProduct = cheapest.id;
    out.push(chip(M.text('Con ' + fmtCOP(b) + ' estás cerquita 👌 El iPhone más económico del catálogo es el ' + cheapest.name + ' en ' + fmtCOP(cheapest.price) + '. Si estiras un poquito el presupuesto, te lo dejamos hoy. ¿Lo vemos?'),
      ['Ver ' + cheapest.name, '¿Tienen algo de contado?', 'Háblame de pagos']));
    return { msgs:out, track:'ai_product_recommendation' };
  }
  /* comparar */
  if (/(diferencia|compar\w*|vs|versus|cu[aá]l es mejor|que es mejor)/.test(t)){
    const ids = [];
    CATALOG.filter(p => p.category !== 'accesorios').forEach(p => { if (t.includes(norm(p.name)) && ids.length < 2 && !ids.includes(p.id)) ids.push(p.id); });
    if (ids.length >= 2){
      const a = CATALOG.find(p => p.id === ids[0]), c = CATALOG.find(p => p.id === ids[1]);
      out.push(M.compare(a, c));
      out.push(chip(M.text('¿Quieres que te lleve al checkout con alguno? 😉'), ['Comprar ' + a.name, 'Comprar ' + c.name, 'Seguir mirando']));
      return { msgs:out, track:'ai_product_recommendation' };
    }
    out.push(chip(M.text('Claro. Dime los dos modelos que quieres comparar, por ejemplo: "diferencia entre iPhone 16 Pro y 17".'),
      ['Diferencia entre iPhone 16 Pro y 17', 'Compara 17 Pro y 17 Pro Max']));
    return { msgs:out, track:null };
  }
  /* uso: cámara */
  if (/(fotos?|c[aá]maras?|video|instagram|tiktok|graba)/.test(t)){
    const recs = CATALOG.filter(p => p.category === 'iphone' && p.tags.some(x => x === 'fotos' || x === 'camara')).sort((a,c) => c.price - a.price).slice(0, 3);
    aiState.lastProduct = recs[0].id;
    out.push(M.text('Para foto y video, estos son mis favoritos 📸'));
    out.push(M.products(recs.map(p => p.id), ''));
    out.push(chip(M.text('El ' + recs[0].name + ' es el rey de la cámara; el ' + recs[recs.length-1].name + ' rinde increíble por menos plata.'),
      ['Quiero comprar el ' + recs[0].name, '¿Y para grabar video?', 'Muéstrame accesorios']));
    return { msgs:out, track:'ai_product_recommendation' };
  }
  /* uso: batería */
  if (/(bater[ií]a|duraci[oó]n|autonom[ií]a|aguanta)/.test(t)){
    const recs = CATALOG.filter(p => p.category === 'iphone' && p.tags.includes('bateria')).sort((a,c) => c.price - a.price).slice(0, 3);
    aiState.lastProduct = recs[0].id;
    out.push(M.text('Para que la batería te rinda todo el día 🔋'));
    out.push(M.products(recs.map(p => p.id), ''));
    out.push(chip(M.text('El ' + recs[0].name + ' tiene la mejor autonomía del catálogo.'), ['Quiero comprarlo', '¿Cuál me dura más?']));
    return { msgs:out, track:'ai_product_recommendation' };
  }
  /* uso: rendimiento */
  if (/(juegos?|gaming|rendimiento|procesador|pesado|r[aá]pido|potente)/.test(t)){
    const recs = CATALOG.filter(p => p.category === 'iphone' && (p.tags.includes('rendimiento') || p.tags.includes('pro'))).sort((a,c) => c.price - a.price).slice(0, 3);
    aiState.lastProduct = recs[0].id;
    out.push(M.text('Para rendimiento sin frenos 🚀'));
    out.push(M.products(recs.map(p => p.id), ''));
    out.push(chip(M.text('Estos Pro mueven juegos y apps pesadas sin sudar. El ' + recs[0].name + ' es el más potente.'),
      ['Quiero el más potente', '¿Y de Android qué hay?', 'Cuéntame de pagos']));
    return { msgs:out, track:'ai_product_recommendation' };
  }
  /* accesorios */
  if (/(funda|case|carcasa|cargador|accesorio|airpods|aud[ií]fonos|watch|protector|power\s?bank)/.test(t)){
    if (ctx.product && ctx.product.category === 'iphone'){
      out.push(M.text('Buena decisión 👌 Para tu ' + ctx.product.name + ' te sugiero:'));
      out.push(M.products(['funda-magsafe','cargador-20w'], ''));
      out.push(chip(M.text('La funda lo protege y el cargador de 20 W carga rapidísimo. Los dos son compatibles.'),
        ['Agrega la funda', 'Agrega el cargador', 'Muéstrame todos los accesorios']));
    } else {
      out.push(M.text('Tenemos fundas, cargadores, AirPods y más. Mira los más buscados 👇'));
      out.push(M.products(CATALOG.slice(0, 3).map(p => p.id), ''));
    }
    return { msgs:out, track:'ai_product_recommendation' };
  }
  /* intención de compra */
  if (/(comprar|compra|ll[eé]vame|ll[eé]valo|agr[eé]gamelo|agregar|checkout|pagar|pago|pedido|pedir)/.test(t)){
    let p = ctx.product;
    if (!p && aiState.lastProduct) p = CATALOG.find(x => x.id === aiState.lastProduct);
    if (!p) p = findByName(raw);
    if (p){
      aiState.intent = { product: p.id };
      aiState.lastProduct = p.id;
      out.push(M.actions('Perfecto 🙌 El ' + p.name + ' queda en ' + fmtCOP(p.price) + '. ¿Quieres que te lleve directamente al checkout?', [
        { label:'Sí, ir al checkout', action:'checkout_intent', payload:p.id },
        { label:'Mejor agrégalo al carrito', action:'add', payload:p.id },
        { label:'Aún no, cuéntame más', action:'send', payload:'Cuéntame más del ' + p.name }
      ]));
      return { msgs:out, track:'ai_checkout_intent' };
    }
    out.push(chip(M.text('¿Cuál te gustaría llevar? Dime el modelo o el presupuesto y te lo alisto. 😉'),
      ['Recomiéndame uno', 'Tengo $3 millones', 'Quiero un iPhone']));
    return { msgs:out, track:null };
  }
  /* atención: envíos */
  if (/(env[ií]o|envios|entrega|domicilio|demora|llega|cu[aá]ndo llega|cu[aá]nto tarda)/.test(t)){
    out.push(chip(M.text('📦 Hacemos envíos a nivel nacional . En ciudades principales estimamos 1-3 días hábiles. Compras sobre ' + fmtCOP(CONFIG.FREE_SHIPPING_OVER) + ' tienen envío gratis.'),
      ['Quiero comprar', 'Háblame de garantía', 'Contactar por WhatsApp']));
    return { msgs:out, track:null };
  }
  /* garantía */
  if (/(garant[ií]a)/.test(t)){
    out.push(chip(M.text('🛡️ Garantía de 12 meses respaldada por Juls Mobile. Cubre defectos de fábrica; no aplica por mal uso.'),
      ['¿Y cambios?', 'Quiero comprar']));
    return { msgs:out, track:null };
  }
  /* cambios */
  if (/(cambio|devoluci[oó]n|reembolso)/.test(t)){
    out.push(chip(M.text('🔄 Política de cambios: tienes un plazo corto para reportar novedades y hacemos el cambio si cumple las condiciones. Te confirmamos los términos exactos por WhatsApp.'),
      ['Contactar por WhatsApp', 'Quiero comprar']));
    return { msgs:out, track:null };
  }
  /* horario */
  if (/(horario|atienden|abren|horas)/.test(t)){
    out.push(chip(M.text('⏰ Atendemos ' + CONFIG.HOURS + ' . Escríbenos por WhatsApp cuando quieras y te respondemos.'),
      ['Contactar por WhatsApp', 'Necesito ayuda con mi compra']));
    return { msgs:out, track:null };
  }
  /* pagos */
  if (/(pago|pse|nequi|tarjeta|wompi|cuotas|contado|efectivo|m[eé]todos)/.test(t)){
    out.push(chip(M.text('💳 Aceptamos efectivo, transferencia y datáfono. El datáfono suma 5.5% de comisión por manejo. También puedes coordinar tu pago por WhatsApp.'),
      ['Quiero comprar', '¿En cuánto llega?', 'Contactar por WhatsApp']));
    return { msgs:out, track:null };
  }
  /* contacto humano */
  if (/(asesor|humano|persona|contactar|contacto|whatsapp|llamar|hablar con|me contacten|contacten)/.test(t)){
    out.push(M.actions('Claro 😊 Dos opciones: te paso con el equipo por WhatsApp ahora mismo, o me dejas tus datos y te contactamos. ¿Cuál prefieres?', [
      { label:'Ir a WhatsApp', action:'whatsapp', payload:'Hola, estoy hablando con el asesor IA de Juls Mobile y quiero atención personalizada.' },
      { label:'Quiero que me contacten', action:'lead', payload:null }
    ]));
    return { msgs:out, track:null };
  }
  /* producto específico */
  const p2 = findByName(raw);
  if (p2 && /(cu[aá]nto|precio|vale|stock|qu[eé] tal|como es|c[oó]mo es|incluye)/.test(t)){
    aiState.lastProduct = p2.id;
    out.push(M.text(p2.name + ' 👌 Está en ' + fmtCOP(p2.price) + '' + (p2.compareAtPrice ? ', antes ' + fmtCOP(p2.compareAtPrice) : '') + '. ' + p2.short));
    out.push(M.actions('¿Lo vemos?', [
      { label:'Ver producto', action:'view', payload:p2.id },
      { label:'Agregar al carrito', action:'add', payload:p2.id },
      { label:'¿En cuánto llega?', action:'send', payload:'¿En cuánto llega el ' + p2.name + '?' }
    ]));
    return { msgs:out, track:'ai_product_recommendation' };
  }
  /* stock */
  if (/(stock|disponible|disponibilidad|hay unidades|unidades)/.test(t)){
    const p = ctx.product || (aiState.lastProduct ? CATALOG.find(x => x.id === aiState.lastProduct) : null);
    if (p){
      out.push(chip(M.text(p.stock > 0 ? 'Sí, hay ' + p.stock + ' unidades del ' + p.name + ' disponibles. 🟢' : 'El ' + p.name + ' está agotado por ahora 😅'),
        ['Agrégalo al carrito', 'Quiero comprarlo']));
    } else {
      out.push(chip(M.text('Dime el modelo y te confirmo el stock .'), ['Quiero un iPhone', 'Muéstrame el catálogo']));
    }
    return { msgs:out, track:null };
  }
  /* gracias */
  if (/(gracias|vale|perfecto|listo|ok|genial)/.test(t)){
    out.push(chip(M.text('¡Con mucho gusto! 🙌 Aquí estoy si necesitas algo más. ¿Te ayudo con otra cosa?'),
      ['Quiero un iPhone', 'Necesito ayuda con mi compra']));
    return { msgs:out, track:null };
  }
  /* ayuda / recomendación genérica */
  if (/(ayuda|no s[eé]|duda|orienta|recomi[eé]ndame|que me recomiendas|cu[aá]l me compro|quiero un iphone|un iphone)/.test(t)){
    out.push(chip(M.text('Con gusto. Cuéntame una de estas y te resuelvo al toque 👇'),
      ['Recomiéndame por presupuesto', 'Para fotos', 'Con buena batería', 'Quiero comparar modelos']));
    return { msgs:out, track:null };
  }
  /* default */
  out.push(chip(M.text('Hmm, no te entendí del todo 😅 Pero no pasa nada: dime tu presupuesto, para qué usas el celular, o qué modelo te llama la atención.'),
    ['Quiero un iPhone', 'Tengo $3 millones', 'Busco accesorios', 'Necesito ayuda con mi compra']));
  return { msgs:out, track:null };
}
/* ============================================================
   UI — COMPONENTES COMPARTIDOS
   ============================================================ */
function starsHTML(r){ const filled = Math.round(r || 0); return '<span class="stars" aria-label="' + (r||0) + ' de 5">' + '★'.repeat(filled) + '☆'.repeat(5 - filled) + '</span>'; }
function badgeHTML(p){
  if (!p.badge) return '';
  const cls = p.badge === 'Nuevo' ? 'badge-new' : p.badge === 'Oferta' ? 'badge-offer' : 'badge-best';
  if (/semi\s*nuevo|grado\s*a/i.test(p.badge)) {
    return '<span class="badge ' + cls + ' badge-info" tabindex="0" role="button" aria-label="Semi nuevo: que significa">'
      + esc(p.badge)
      + '<span class="badge-tip" role="tooltip"><b>Semi nuevo</b>'
      + 'Equipo semi nuevo en excelente estado: sin rayones visibles ni golpes, '
      + 'pantalla impecable y batería por encima del 90%. '
      + 'Revisado y con garantía de 4 meses.'
      + '</span></span>';
  }
  return '<span class="badge ' + cls + '">' + esc(p.badge) + '</span>';
}
function demoTagHTML(dark){ return ''; }
function pcardHTML(p){
  const pct = p.compareAtPrice ? Math.round((1 - p.price / p.compareAtPrice) * 100) : 0;
  return `<article class="pcard">
    <a class="pcard-art" href="#/producto/${p.id}" aria-label="Ver ${esc(p.name)}">
      ${badgeHTML(p)}
      ${productArt(p, 'front')}
    </a>
    <div class="pcard-body">
      <div class="pcard-brand">${esc(p.brand)}</div>
      <h3 class="pcard-name"><a href="#/producto/${p.id}">${esc(p.name)}</a></h3>
      ${p.rating ? '<div class="pcard-rating">' + starsHTML(p.rating) + ' <b>' + p.rating + '</b> <span>(' + p.reviews + ')</span></div>' : ''}
      <div class="pcard-price">
        ${fmtCOP(p.price)} 
        ${p.compareAtPrice ? '<span class="was">' + fmtCOP(p.compareAtPrice) + '</span><span class="save">-' + pct + '%</span>' : ''}
      </div>
      <div class="pcard-actions">
        <a class="btn btn-outline btn-sm" href="#/producto/${p.id}">Ver producto</a>
        <button class="btn btn-dark btn-sm" data-action="add-cart" data-payload="${p.id}">Agregar</button>
      </div>
    </div>
  </article>`;
}
function toast(msg, opts){
  if (typeof document === 'undefined') return;
  opts = opts || {};
  const root = document.getElementById('toastRoot');
  if (!root) return;
  const el = document.createElement('div');
  el.className = 'toast' + (opts.type === 'err' ? ' err' : '');
  el.innerHTML = '<span class="t-ico"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">' +
    (opts.type === 'err' ? '<path d="M6 6l12 12M18 6L6 18"/>' : '<path d="M20 6L9 17l-5-5"/>') +
    '</svg></span><span>' + esc(msg) + '</span>' + (opts.link ? '<a href="' + esc(opts.link.href) + '">' + esc(opts.link.label) + '</a>' : '');
  root.appendChild(el);
  requestAnimationFrame(() => el.classList.add('show'));
  setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 350); }, opts.dur || 2600);
}
function bumpCart(){
  const b = document.getElementById('cartBadge');
  if (!b) return;
  b.textContent = cartCount();
  b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
}
function updateCartBadge(){ const b = document.getElementById('cartBadge'); if (b) b.textContent = cartCount(); }
function openModal(html){
  const root = document.getElementById('modalRoot');
  root.innerHTML = '<div class="modal-backdrop" id="modalBackdrop"><div class="modal" role="dialog" aria-modal="true">' + html + '</div></div>';
  document.getElementById('modalBackdrop').addEventListener('click', e => { if (e.target.id === 'modalBackdrop') closeModal(); });
}
function closeModal(){ const root = document.getElementById('modalRoot'); if (root) root.innerHTML = ''; }
function skeletonHTML(){
  return `<div class="sk-page"><div class="sk sk-title"></div><div class="sk-grid">
    <div class="sk sk-card"></div><div class="sk sk-card"></div><div class="sk sk-card"></div><div class="sk sk-card"></div>
  </div></div>`;
}

/* ============================================================
   ROUTER (SPA con hash)
   ============================================================ */
function currentRoute(){
  const h = location.hash || '#/inicio';
  const clean = h.replace(/^#\/?/, '');
  const parts = clean.split('?');
  const path = '/' + (parts[0] || 'inicio');
  const params = new URLSearchParams(parts[1] || '');
  return { path, params, raw: h };
}
function navigate(path){
  var limpio = '/' + path.replace(/^#?\//, '').replace(/\/$/, '');
  var destino = (limpio === '/') ? '/' : limpio + '/';
  try {
    history.pushState({ ruta: limpio }, '', destino);
    renderRouteInmediato(limpio);
  } catch (e) {
    location.hash = '#/' + limpio.replace(/^\//, '');
  }
}
let routeToken = 0;
function route(){
  const r = currentRoute();
  routeToken++;
  const tok = routeToken;
  track('page_view', { path: r.path, url: location.hash });
  updateHeaderActive(r);
  const main = document.getElementById('app');
  if (!main) return;
  main.innerHTML = skeletonHTML();
  setTimeout(() => {
    if (tok !== routeToken) return;
    renderRoute(false);
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  }, 300);
}
function renderRoute(force){
  /* Rutas hash de Juls Mobile: #/inicio · #/catalogo · #/producto/:id · #/carrito · #/checkout · #/confirmacion · #/nosotros · #/faq */
  const r = currentRoute();
  const main = document.getElementById('app');
  if (!main) return;
  const p = r.path;
  if (p === '/inicio' || p === '/') renderHome(main);
  else if (p === '/catalogo') renderCatalog(main, r.params);
  else if (p.startsWith('/producto/')) renderProduct(main, p.split('/')[2]);
  else if (p === '/carrito') renderCart(main);
  else if (p === '/checkout') renderCheckout(main);
  else if (p === '/confirmacion') renderConfirmacion(main);
  else if (p === '/nosotros') renderNosotros(main);
  else if (p === '/faq') renderFaq(main, r.params);
  else { location.replace('#/inicio'); }
}
function updateHeaderActive(r){
  document.querySelectorAll('#mainNav a').forEach(a => a.classList.remove('active'));
  let key = null;
  if (r.path === '/inicio') key = 'inicio';
  else if (r.path === '/catalogo') key = r.params.get('categoria') || (r.params.get('oferta') ? 'ofertas' : null);
  else if (r.path === '/nosotros') key = 'nosotros';
  if (key){ const el = document.querySelector('#mainNav a[data-nav="' + key + '"]'); if (el) el.classList.add('active'); }
}

/* ============================================================
   HOME
   ============================================================ */
function renderHome(main){
  JM_CTX.product = null;
  const iphones = CATALOG.filter(p => p.category === 'iphone');
  const most = [ ...CATALOG ].filter(p => p.featured).sort((a,b) => b.price - a.price).slice(0, 4);
  main.innerHTML = `
  <section class="hero">
    <div class="hero-grid">
      <div class="hero-copy">
        <span class="hero-badge"><i></i>  — precios </span>
        <h1>Tu próximo <span class="grad">iPhone</span> está aquí.</h1>
        <p class="hero-sub">En Juls Mobile te ayudamos a elegir el iPhone perfecto: asesoría personalizada, precios claros y envío a tu puerta. Sin vueltas, sin letra pequeña.</p>
        <div class="hero-cta">
          <a class="btn btn-accent btn-lg" href="#/catalogo?categoria=iphone">Ver iPhone</a>
          <button class="btn btn-ghost btn-lg" data-action="open-chat">Hablar con un asesor IA</button>
        </div>
        <p class="hero-note"><b>✓</b> Compra segura  <b>✓</b> Envíos a todo el país <b>✓</b> Asesoría real por WhatsApp</p>
      </div>
      <div class="hero-art" id="heroArt">
        <div class="hero-glow"></div>
        
        <div class="hero-phone"><img src="assets/catalogo/hero-17pm-plata.webp" alt="iPhone 17 Pro Max plata" width="502" height="650" decoding="async"></div>
        <div class="hero-chip chip-price">iPhone 17 Pro Max<b>${fmtCOP((CATALOG.find(p => p.id === 'iphone-17-pro-max-256gb') || CATALOG[0]).price)} <span class="faint" style="font-size:11px"></span></b></div>
        <div class="hero-chip chip-ai"><span class="dot"></span> Juls IA en línea — <b>¡pregúntale!</b></div>
      </div>
    </div>
  </section>
  <div class="trustbar"><div class="container trust-grid">
    <div class="trust-item"><span class="trust-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13c0 5-3.5 7.5-8 9-4.5-1.5-8-4-8-9V6l8-3 8 3z"/><path d="M9 12l2 2 4-4"/></svg></span><div><b>Productos seleccionados</b><span>Catálogo curado, sin relleno</span></div></div>
    <div class="trust-item"><span class="trust-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg></span><div><b>Atención personalizada</b><span>Asesor IA + WhatsApp real</span></div></div>
    <div class="trust-item"><span class="trust-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="10" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg></span><div><b>Compra segura</b><span>Tarjetas, PSE y Nequi </span></div></div>
    <div class="trust-item"><span class="trust-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 17H3V7h2M19 17h2v-6h-2M1 4h13v13H1zM14 8h4l4 4v5h-3"/><circle cx="7" cy="19" r="2"/><circle cx="18" cy="19" r="2"/></svg></span><div><b>Envíos</b><span>Gratis sobre ${fmtCOP(CONFIG.FREE_SHIPPING_OVER)}</span></div></div>
  </div></div>
  <div class="container section" id="iphone-section">
    <div class="sec-head">
      <div><h2>El iPhone que estás buscando</h2><p class="sub">Del más reciente al favorito de todos — precios .</p></div>
      <a class="see" href="#/catalogo?categoria=iphone">Ver todos →</a>
    </div>
    <div class="grid-4 stagger">${iphones.map(pcardHTML).join('')}</div>
  </div>
  <div class="container section">
    <div class="sec-head"><div><h2>Comprar por categoría</h2><p class="sub">Todo lo que necesitas, en un solo lugar.</p></div></div>
    <div class="grid-4 stagger">
      <a class="cat-card" href="#/catalogo?categoria=iphone">
        <div class="cat-art">${productArt(CATALOG.find(p => p.id === 'iphone-17-256gb') || CATALOG[0], 'front')}</div>
        <h3>iPhone</h3><p>Los últimos modelos, listos para ti.</p>
        <span class="cat-go">Ver iPhone <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>
      </a>
      <a class="cat-card" href="#/catalogo?categoria=apple">
        <div class="cat-art"><img class="art-img" src="assets/catalogo/cat-apple.webp" alt="iPad, Apple Pencil y funda con teclado" loading="eager" decoding="async"></div>
        <h3>Apple</h3><p>AirPods, Watch, iPad y más del ecosistema.</p>
        <span class="cat-go">Ver Apple <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>
      </a>
      <a class="cat-card nav-disabled" href="#" aria-disabled="true" tabindex="-1">
        <div class="cat-art"><img class="art-img" src="assets/catalogo/cat-accesorios.webp" alt="Audífonos inalámbricos con estuche de carga" loading="eager" decoding="async"></div>
        <h3>Accesorios</h3><p>Fundas, cargadores y complementos.</p>
        <span class="cat-go">Ver accesorios <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>
      </a>
      <a class="cat-card nav-disabled" href="#" aria-disabled="true" tabindex="-1">
        <div class="cat-art"><img class="art-img" src="assets/catalogo/cat-android.webp" alt="Teléfono Android" loading="eager" decoding="async"></div>
        <h3>Android</h3><p>Samsung, Xiaomi y Motorola.</p>
        <span class="cat-go">Ver Android <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>
      </a>
    </div>
  </div>
  <div class="container section">
    <div class="sec-head"><div><h2>Los más buscados</h2><p class="sub">Los favoritos de nuestros clientes .</p></div><a class="see" href="#/catalogo">Ver catálogo →</a></div>
    <div class="grid-4 stagger">${most.map(pcardHTML).join('')}</div>
  </div>
  <div class="container section quiz-wrap" id="quizSection">
    <div class="quiz-card">
      <div class="quiz-head">
        <span class="kicker">Recomendador</span>
        <h2>¿No sabes qué iPhone elegir?</h2>
        <p>Responde 5 preguntas y te recomendamos el tuyo en segundos.</p>
      </div>
      <div class="quiz-body" id="quizBody"></div>
    </div>
  </div>
  <section class="cta-band">
    <div class="cta-inner">
      <div><h2>¿Hablamos? Nuestro asesor IA te ayuda a elegir.</h2><p>Presupuesto, dudas, comparaciones: escríbele y te responde al toque. O pásate a WhatsApp.</p></div>
      <div class="cta-actions">
        <button class="btn btn-accent btn-lg" data-action="open-chat">Abrir asesor IA</button>
        <button class="btn btn-ghost btn-lg" data-action="wa" data-msg="Hola, vengo de la página de Juls Mobile y quiero asesoría para elegir mi iPhone.">Hablar por WhatsApp</button>
      </div>
    </div>
  </section>`;
  renderQuiz(document.getElementById('quizBody'));
}
/* ---------- quiz UI ---------- */
const quizState = { step:0, answers:{} };
function renderQuiz(box){
  const st = quizState;
  const total = QUIZ.length;
  if (st.step >= total){
    const res = recommendQuiz(st.answers);
    const p = CATALOG.find(x => x.id === res.id);
    box.innerHTML = `<div class="quiz-result">
      <span class="res-badge">✓ Listo — esta es nuestra recomendación</span>
      <h3>Te recomendamos el ${esc(p.name)}</h3>
      <div class="res-card">
        <div class="res-art">${productArt(p, 'front')}</div>
        <div>
          <b>${esc(p.name)}</b>
          <div class="res-price">${fmtCOP(p.price)} </div>
          <div class="res-reasons">${res.reasons.map(r => '<span>' + esc(r) + '</span>').join('')}</div>
        </div>
      </div>
      <div class="res-cta">
        <button class="btn btn-accent" data-action="quiz-buy" data-payload="${p.id}">Comprar este iPhone</button>
        <button class="btn btn-outline" data-action="quiz-ai" data-payload="${esc(p.name)}">Preguntarle al asesor IA</button>
        <button class="btn btn-ghost btn-sm" data-action="quiz-restart" style="color:var(--muted);border-color:var(--line);background:var(--surface2)">↺ Reiniciar</button>
      </div>
    </div>`;
    return;
  }
  const q = QUIZ[st.step];
  box.innerHTML = `
    <div class="quiz-progress">
      <div class="bar"><i style="width:${Math.round((st.step + 1) / total * 100)}%"></i></div>
      <span>Paso ${st.step + 1} de ${total}</span>
    </div>
    <h3 class="quiz-q">${q.q}</h3>
    <div class="quiz-opts">
      ${q.opts.map(o => `<button data-action="quiz-option" data-q="${st.step}" data-a="${o[0]}"><span class="opt-ico">${o[2]}</span>${esc(o[1])}</button>`).join('')}
    </div>
    ${st.step > 0 ? '<button class="quiz-back" data-action="quiz-back">← Volver a la pregunta anterior</button>' : ''}`;
}
/* ============================================================
   CATÁLOGO + FILTROS
   ============================================================ */
const uiFilters = { cond:new Set(), cats:new Set(), brands:new Set(), pricePreset:'', min:'', max:'', storage:new Set(), estado:new Set(), color:new Set(), onlyStock:false };
let uiSort = 'featured';
let lastSearch = null;
let ofertaOnly = false;

const CATS = ['iphone','apple','accesorios','android'];
const CONDICIONES = [['usado','Semi nuevo'], ['nuevo','Nuevo']];
const CAT_LABEL = { iphone:'iPhone', apple:'Apple', accesorios:'Accesorios', android:'Android' };
const BRANDS = ['Apple','Samsung','Xiaomi','Motorola','Juls'];
const PRICE_PRESETS = [ ['', 'Todos los precios'], ['lt1m', 'Menos de $1.000.000'], ['1_3', '$1.000.000 – $3.000.000'], ['3_5', '$3.000.000 – $5.000.000'], ['gt5m', 'Más de $5.000.000'] ];

function filtersFormHTML(prefix, ui){
  const allColors = [ ...new Set(CATALOG.flatMap(p => p.colors || [])) ];
  const storages = [ ...new Set(CATALOG.map(p => p.storage).filter(s => s && s !== '—')) ];
  const estados = [ ...new Set(CATALOG.map(p => p.estado)) ];
  const countBy = (key, val) => CATALOG.filter(p => p[key] === val).length;
  const opt = (name, val, label, checked, count) =>
    `<label><input type="checkbox" data-f="${name}" value="${esc(val)}" ${checked ? 'checked' : ''}><span>${esc(label)}</span><span class="fcount">${count}</span></label>`;
  return `
  <h4>Condición</h4>
  <div class="fgroup">
    ${CONDICIONES.map(c => opt('cond', c[0], c[1], ui.cond.has(c[0]), CATALOG.filter(p => p.condicion === c[0]).length)).join('')}
  </div>
  <h4>Categoría</h4>
  <div class="fgroup">
    ${CATS.map(c => opt('cat', c, CAT_LABEL[c], ui.cats.has(c), countBy('category', c))).join('')}
  </div>
  <h4>Marca</h4>
  <div class="fgroup">
    ${BRANDS.map(b => opt('brand', b, b, ui.brands.has(b), countBy('brand', b))).join('')}
  </div>
  <h4>Rango de precio</h4>
  <div class="fgroup">
    ${PRICE_PRESETS.map(pp => `<label><input type="radio" name="${prefix}price" data-f="pricePreset" value="${pp[0]}" ${ui.pricePreset === pp[0] ? 'checked' : ''}><span>${pp[1]}</span></label>`).join('')}
  </div>
  <div class="price-inputs">
    <input type="number" data-f="min" placeholder="Mín $" value="${esc(ui.min)}" aria-label="Precio mínimo">
    <span>a</span>
    <input type="number" data-f="max" placeholder="Máx $" value="${esc(ui.max)}" aria-label="Precio máximo">
  </div>
  <h4>Capacidad</h4>
  <div class="fgroup">${storages.map(s => opt('storage', s, s, ui.storage.has(s), CATALOG.filter(p => p.storage === s).length)).join('')}</div>
  <h4>Estado</h4>
  <div class="fgroup">${estados.map(e => opt('estado', e, e, ui.estado.has(e), countBy('estado', e))).join('')}</div>
  <h4>Color</h4>
  <div class="fgroup">${allColors.map(c => opt('color', c, c, ui.color.has(c), CATALOG.filter(p => (p.colors||[]).includes(c)).length)).join('')}</div>
  <h4>Disponibilidad</h4>
  <div class="fgroup"><label><input type="checkbox" data-f="stock" ${ui.onlyStock ? 'checked' : ''}><span>Solo productos disponibles</span></label></div>
  <button class="f-clear" data-action="f-clear">✕ Limpiar filtros</button>`;
}
function applyPricePreset(list, preset){
  if (preset === 'lt1m') return list.filter(p => p.price < 1000000);
  if (preset === '1_3') return list.filter(p => p.price >= 1000000 && p.price <= 3000000);
  if (preset === '3_5') return list.filter(p => p.price >= 3000000 && p.price <= 5000000);
  if (preset === 'gt5m') return list.filter(p => p.price > 5000000);
  return list;
}
function applyUiFilters(list){
  let l = list;
  if (uiFilters.cond.size) l = l.filter(p => uiFilters.cond.has(p.condicion));
  if (uiFilters.cats.size) l = l.filter(p => uiFilters.cats.has(p.category));
  if (uiFilters.brands.size) l = l.filter(p => uiFilters.brands.has(p.brand));
  l = applyPricePreset(l, uiFilters.pricePreset);
  if (uiFilters.min !== '') l = l.filter(p => p.price >= +uiFilters.min);
  if (uiFilters.max !== '') l = l.filter(p => p.price <= +uiFilters.max);
  if (uiFilters.storage.size) l = l.filter(p => uiFilters.storage.has(p.storage));
  if (uiFilters.estado.size) l = l.filter(p => uiFilters.estado.has(p.estado));
  if (uiFilters.color.size) l = l.filter(p => (p.colors||[]).some(c => uiFilters.color.has(c)));
  if (uiFilters.onlyStock) l = l.filter(p => p.stock > 0);
  return l;
}
function activeChipsHTML(){
  const chips = [];
  if (ofertaOnly) chips.push(['oferta', 'Solo ofertas']);
  uiFilters.cats.forEach(c => chips.push(['cat', CAT_LABEL[c]]));
  uiFilters.brands.forEach(b => chips.push(['brand', b]));
  if (uiFilters.pricePreset){ const pp = PRICE_PRESETS.find(x => x[0] === uiFilters.pricePreset); if (pp) chips.push(['pricePreset', pp[1]]); }
  if (uiFilters.min) chips.push(['min', 'Desde $' + fmtCOP(+uiFilters.min)]);
  if (uiFilters.max) chips.push(['max', 'Hasta $' + fmtCOP(+uiFilters.max)]);
  uiFilters.storage.forEach(s => chips.push(['storage', s]));
  uiFilters.estado.forEach(e => chips.push(['estado', e]));
  uiFilters.color.forEach(c => chips.push(['color', c]));
  if (uiFilters.onlyStock) chips.push(['stock', 'Disponibles']);
  if (!chips.length) return '';
  return '<div class="chips-row">' + chips.map(c => `<span class="chip">${esc(c[1])} <button data-action="chip-clear" data-payload="${c[0]}" aria-label="Quitar filtro">✕</button></span>`).join('') + '</div>';
}
function renderCatalog(main, params){
  JM_CTX.product = null;
  if (params.get('categoria')) uiFilters.cats = new Set([params.get('categoria')]);
  if (params.get('marca')) uiFilters.brands = new Set([params.get('marca')]);
  ofertaOnly = params.get('oferta') === '1';
  const q = params.get('q');
  if (q){ if (!lastSearch || lastSearch.query !== q){ lastSearch = smartSearch(q); track('search', { query: q, mode: lastSearch.mode }); } }
  else lastSearch = null;
  let list = [ ...CATALOG ];
  if (ofertaOnly) list = list.filter(p => p.compareAtPrice);
  if (lastSearch && lastSearch.filter) list = list.filter(lastSearch.filter);
  list = applyUiFilters(list);
  const sorted = sortList(list, lastSearch && lastSearch.sort ? lastSearch.sort : uiSort);
  const title = params.get('categoria') ? CAT_LABEL[params.get('categoria')] : ofertaOnly ? 'Ofertas' : lastSearch ? 'Resultados de búsqueda' : 'Catálogo completo';
  main.innerHTML = `<div class="container page catalog-page">
    <div class="catalog-head" style="margin-bottom:22px">
      <h1 style="font-size:clamp(26px,3.4vw,36px)">${esc(title)}</h1>
      <p class="muted" style="margin-top:6px">${sorted.length} producto${sorted.length === 1 ? '' : 's'} · precios </p>
    </div>
    ${lastSearch && lastSearch.msg ? `<div class="search-banner">${lastSearch.msg}</div>` : ''}
    <div class="catalog-layout">
      <aside class="filters" id="filtersPanel" aria-label="Filtros">${filtersFormHTML('f_', uiFilters)}</aside>
      <div class="catalog-main">
        <div class="catalog-toolbar">
          <button class="btn btn-outline btn-sm filter-btn-mobile" data-action="drawer-open">☰ Filtrar productos</button>
          <span class="count">Mostrando <b>${sorted.length}</b> de ${CATALOG.length} productos </span>
          <div class="sort-row">
            <label for="sortSel">Ordenar:</label>
            <select id="sortSel">
              <option value="featured" ${uiSort === 'featured' ? 'selected' : ''}>Recomendados</option>
              <option value="best" ${uiSort === 'best' ? 'selected' : ''}>Más vendidos</option>
              <option value="price-asc" ${uiSort === 'price-asc' ? 'selected' : ''}>Precio: menor a mayor</option>
              <option value="price-desc" ${uiSort === 'price-desc' ? 'selected' : ''}>Precio: mayor a menor</option>
              <option value="newest" ${uiSort === 'newest' ? 'selected' : ''}>Más recientes</option>
            </select>
          </div>
        </div>
        ${activeChipsHTML()}
        ${sorted.length
          ? '<div class="grid-4 stagger">' + sorted.map(pcardHTML).join('') + '</div>'
          : `<div class="empty-state">
              <div class="es-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5M8.5 11h5"/></svg></div>
              <h3>No encontramos productos con esos filtros</h3>
              <p>Prueba quitando algunos filtros o mira el catálogo completo.</p>
              <button class="btn btn-accent" data-action="f-clear">Quitar todos los filtros</button>
            </div>`}
      </div>
    </div>
  </div>`;
  const sel = document.getElementById('sortSel');
  if (sel) sel.addEventListener('change', () => { uiSort = sel.value; track('filter_used', { sort: uiSort }); renderCatalog(main, params); });
}
function openDrawer(){
  const body = document.getElementById('drawerBody');
  body.innerHTML = filtersFormHTML('d_', uiFilters);
  document.getElementById('filterDrawer').classList.add('open');
  document.getElementById('drawerBackdrop').classList.add('open');
}
function closeDrawer(){
  document.getElementById('filterDrawer').classList.remove('open');
  document.getElementById('drawerBackdrop').classList.remove('open');
}
function clearFilters(){
  uiFilters.cats = new Set(); uiFilters.brands = new Set(); uiFilters.pricePreset = '';
  uiFilters.min = ''; uiFilters.max = ''; uiFilters.storage = new Set(); uiFilters.estado = new Set();
  uiFilters.color = new Set(); uiFilters.onlyStock = false;
  ofertaOnly = false;
}

/* ============================================================
   PÁGINA DE PRODUCTO
   ============================================================ */
const pdpState = { variant:'front', color:null, storage:null, qty:1 };
function renderProduct(main, id){
  const p = CATALOG.find(x => x.id === id);
  if (!p){
    main.innerHTML = `<div class="container page"><div class="empty-state">
      <div class="es-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/></svg></div>
      <h3>Producto no encontrado</h3><p>Este producto no existe.</p>
      <a class="btn btn-accent" href="#/catalogo">Volver al catálogo</a>
    </div></div>`;
    return;
  }
  JM_CTX.product = p;
  pdpState.variant = 'front';
  pdpState.color = p.colors && p.colors[0] ? p.colors[0] : null;
  pdpState.storage = p.storage !== '—' ? p.storage : null;
  pdpState.qty = 1;
  track('product_view', { product: p.id, name: p.name, price: p.price });
  const pct = p.compareAtPrice ? Math.round((1 - p.price / p.compareAtPrice) * 100) : 0;
  const hasStorage = p.storageOptions && p.storageOptions.length;
  const hasColors = p.colors && p.colors.length > 1;
  const feats = [
    ['🚀', 'Rendimiento', p.specs && p.specs[0] ? p.specs[0].replace(/^[^:]+:\s*/, '') : '—'],
    ['📸', 'Cámara', p.specs && p.specs[2] ? p.specs[2].replace(/^[^:]+:\s*/, '') : '—'],
    ['🔋', 'Batería', p.specs && p.specs[3] ? p.specs[3].replace(/^[^:]+:\s*/, '') : '—']
  ];
  main.innerHTML = `<div class="container page">
    <nav class="breadcrumbs" style="font-size:13px;color:var(--faint);margin-bottom:18px">
      <a href="#/inicio" style="color:var(--muted)">Inicio</a> / <a href="#/catalogo?categoria=${p.category}" style="color:var(--muted)">${CAT_LABEL[p.category] || 'Catálogo'}</a> / <span style="color:var(--text);font-weight:600">${esc(p.name)}</span>
    </nav>
    <div class="pdp">
      <div class="gallery">
        <div class="gal-main" id="galMain">${badgeHTML(p)}${productArt(p, pdpState.variant, pdpState.color)}</div>
        <div class="gal-thumbs">
          <button class="active" data-action="gal" data-payload="front" aria-label="Vista frontal">${productArt(p, 'front', pdpState.color)}</button>
          <button data-action="gal" data-payload="back" aria-label="Vista trasera">${productArt(p, 'back', pdpState.color)}</button>
        </div>
      </div>
      <div class="pdp-info">
        <div class="pdp-brand">${esc(p.brand)} · ${esc(p.estado)}</div>
        <h1>${esc(p.name)}</h1>
        
        <div class="pdp-price-block">
          <span class="pdp-price">${fmtCOP(p.price)}</span> 
          ${p.compareAtPrice ? `<span class="pdp-was">${fmtCOP(p.compareAtPrice)}</span><span class="pdp-save">Ahorra ${pct}%</span>` : ''}
        </div>
        <div class="pdp-stock">
          ${p.stock > 0 ? `<span class="badge badge-stock">● Disponible — quedan ${p.stock} </span>` : '<span class="badge badge-stock-out">Agotado </span>'}
          <span class="muted" style="font-size:13px">${esc(p.storage)} · ${esc(pdpState.color || '')}</span>
        </div>
        <div class="pdp-opts">
          ${hasColors ? `<div class="opt-block"><h5>Color: <span>${esc(pdpState.color)}</span></h5>
            <div class="opt-row">${p.colors.map(c => {
              const pl = PAL[c]; const bg = pl ? 'linear-gradient(135deg,' + pl.hex[0] + ',' + pl.hex[1] + ')' : '#ccc';
              return `<button class="swatch ${c === pdpState.color ? 'active' : ''}" data-action="pcolor" data-payload="${esc(c)}" style="background:${bg}" aria-label="Color ${esc(c)}" title="${esc(c)}"></button>`;
            }).join('')}</div></div>` : ''}
          ${hasStorage ? `<div class="opt-block"><h5>Capacidad: <span>${esc(pdpState.storage)}</span></h5>
            <div class="opt-row">${p.storageOptions.map(s => `<button class="opt-pill ${s === pdpState.storage ? 'active' : ''}" data-action="pstorage" data-payload="${esc(s)}">${esc(s)}</button>`).join('')}</div></div>` : ''}
          <div class="opt-block">
            <h5>Cantidad</h5>
            <div class="qty-row">
              <div class="qty-stepper">
                <button data-action="qty" data-payload="dec" aria-label="Disminuir cantidad">−</button>
                <span id="pdpQty">1</span>
                <button data-action="qty" data-payload="inc" aria-label="Aumentar cantidad">+</button>
              </div>
              <span class="muted" style="font-size:13px">Subtotal: <b id="pdpSub" style="color:var(--ink)">${fmtCOP(p.price)}</b> </span>
            </div>
          </div>
        </div>
        <div class="pdp-cta">
          <button class="btn btn-dark btn-lg" data-action="pdp-add" data-payload="${p.id}" ${p.stock <= 0 ? 'disabled' : ''}>Agregar al carrito</button>
          <button class="btn btn-accent btn-lg" data-action="pdp-buy" data-payload="${p.id}" ${p.stock <= 0 ? 'disabled' : ''}>Comprar ahora</button>
        </div>
        <div class="pdp-ship">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 17H3V7h2M19 17h2v-6h-2M1 4h13v13H1zM14 8h4l4 4v5h-3"/><circle cx="7" cy="19" r="2"/><circle cx="18" cy="19" r="2"/></svg>
          <span>Envío gratis en compras sobre ${fmtCOP(CONFIG.FREE_SHIPPING_OVER)}  · Entrega estimada 1-3 días hábiles</span>
        </div>
        <div class="pdp-ship">
          <svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.5 14.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.5 0 1.47 1.07 2.9 1.22 3.1.15.2 2.11 3.22 5.1 4.51.71.31 1.27.49 1.7.63.72.23 1.37.2 1.88.12.57-.09 1.76-.72 2.01-1.42.25-.7.25-1.29.17-1.42-.07-.13-.27-.2-.57-.35zM12.05 21.8h-.01a9.7 9.7 0 0 1-4.94-1.35l-.35-.21-3.67.96.98-3.58-.23-.37a9.7 9.7 0 0 1-1.49-5.19c0-5.37 4.37-9.74 9.75-9.74a9.68 9.68 0 0 1 6.9 2.85 9.68 9.68 0 0 1 2.85 6.9c0 5.38-4.37 9.73-9.79 9.73z"/></svg>
          <span>¿Prefieres comprar por chat? <button class="btn btn-outline btn-sm" style="margin-left:6px" data-action="wa" data-msg="${esc('Hola, estoy interesado en el ' + p.name + ' que vi en Juls Mobile.')}">Hablar por WhatsApp</button></span>
        </div>
      </div>
    </div>
    <div class="pdp-sec">
      <h2>Detalles del producto</h2>
      <details class="acc" open><summary>Descripción</summary><div class="acc-body"><p>${esc(p.description)}</p></div></details>
      <details class="acc"><summary>Características</summary><div class="acc-body"><div class="feat-grid">${feats.map(f => `<div class="feat-item"><span class="fi-ico">${f[0]}</span><div><b>${esc(f[1])}</b>${esc(f[2])}</div></div>`).join('')}</div></div></details>
      <details class="acc"><summary>Especificaciones</summary><div class="acc-body"><table class="spec-table">${p.specs.map(s => { const i = s.indexOf(':'); const k = i > -1 ? s.slice(0, i) : ''; const v = i > -1 ? s.slice(i + 1) : s; return `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`; }).join('')}</table></div></details>
      <details class="acc"><summary>¿Qué incluye?</summary><div class="acc-body"><ul>${p.includes.map(i => `<li>${esc(i)}</li>`).join('')}</ul></div></details>
      <details class="acc"><summary>Envío</summary><div class="acc-body"><p>Envíos a nivel nacional . Envío gratis sobre ${fmtCOP(CONFIG.FREE_SHIPPING_OVER)}; de lo contrario ${fmtCOP(CONFIG.SHIPPING_COST)}. Entrega estimada 1-3 días hábiles en ciudades principales. </p></div></details>
      <details class="acc"><summary>Garantía</summary><div class="acc-body"><p>Garantía de 12 meses respaldada por Juls Mobile. No cubre daños por mal uso.</p></div></details>
      <details class="acc"><summary>Preguntas frecuentes</summary><div class="acc-body">
        ${p.faq.map(f => `<p><b>${esc(f.q)}</b><br>${esc(f.a)}</p>`).join('<br>')}
      </div></details>
    </div>
    <div class="ai-help">
      <div>
        <h3>¿Tienes dudas sobre este ${p.category === 'iphone' ? 'iPhone' : 'producto'}?</h3>
        <p>Pregúntale a nuestro asesor IA: te responde al instante con contexto de este producto, o te conecta con el equipo por WhatsApp.</p>
        <div class="quick-qs">
          <button data-action="open-chat" data-ask="¿Vale la pena el ${esc(p.name)}?">¿Vale la pena el ${esc(p.name)}?</button>
          <button data-action="open-chat" data-ask="¿En cuánto llega el ${esc(p.name)}?">¿En cuánto llega?</button>
          <button data-action="open-chat" data-ask="¿Qué incluye el ${esc(p.name)}?">¿Qué incluye?</button>
          <button data-action="open-chat" data-ask="¿Con qué lo comparas? Recomiéndame alternativas al ${esc(p.name)}.">¿Con qué lo comparas?</button>
        </div>
      </div>
      <div class="ai-orb"><svg viewBox="0 0 64 64"><circle cx="32" cy="36" r="17" fill="#fff"/><circle cx="41" cy="29" r="10" fill="#00534E"/><rect x="27" y="8" width="10" height="17" rx="5" fill="#fff" transform="rotate(18 32 16)"/></svg></div>
    </div>
  </div>`;
}
function pdpRefreshArt(){
  const gal = document.getElementById('galMain');
  const p = JM_CTX.product;
  if (!gal || !p) return;
  gal.innerHTML = badgeHTML(p) + productArt(p, pdpState.variant, pdpState.color);
  document.querySelectorAll('.gal-thumbs button').forEach(b => b.classList.toggle('active', b.dataset.payload === pdpState.variant));
  document.querySelectorAll('.gal-thumbs button').forEach(b => { b.innerHTML = productArt(p, b.dataset.payload, pdpState.color); });
}
function pdpRefreshQty(){
  const p = JM_CTX.product;
  const qEl = document.getElementById('pdpQty');
  const subEl = document.getElementById('pdpSub');
  if (qEl) qEl.textContent = pdpState.qty;
  if (subEl && p) subEl.textContent = fmtCOP(p.price * pdpState.qty);
}
/* ============================================================
   CARRITO
   ============================================================ */
function renderCart(main){
  JM_CTX.product = null;
  const cart = getCart();
  const t = cartTotals();
  if (!cart.length){
    main.innerHTML = `<div class="container page">
      <div class="empty-state">
        <div class="es-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1.6"/><circle cx="19" cy="21" r="1.6"/><path d="M2.5 3h2l2.6 12.4a2 2 0 0 0 2 1.6h9.3a2 2 0 0 0 2-1.6L22 7H6"/></svg></div>
        <h3>Tu carrito está vacío</h3>
        <p>Explora el catálogo y encuentra tu próximo iPhone. ¡O pídele ayuda al asesor IA!</p>
        <a class="btn btn-accent" href="#/catalogo">Explorar catálogo</a>
        <button class="btn btn-outline" data-action="open-chat" style="margin-left:10px">Hablar con el asesor IA</button>
      </div></div>`;
    return;
  }
  const hasIphone = cart.some(l => { const p = CATALOG.find(x => x.id === l.id); return p && p.category === 'iphone'; });
  const sugg = hasIphone
    ? ['funda-magsafe','cargador-20w'].filter(id => !cart.some(l => l.id === id)).map(id => CATALOG.find(x => x.id === id)).filter(Boolean)
    : [];
  const missing = t.freeShip ? 0 : CONFIG.FREE_SHIPPING_OVER - t.sub;
  main.innerHTML = `<div class="container page">
    <div style="margin-bottom:22px"><h1 style="font-size:clamp(26px,3.4vw,36px)">Tu carrito</h1><p class="muted" style="margin-top:6px">${t.count} producto${t.count === 1 ? '' : 's'} </p></div>
    <div class="cart-layout">
      <div>
        <div class="cart-lines">
          ${cart.map((l, i) => {
            const p = CATALOG.find(x => x.id === l.id) || { name:'Producto ', art:'iphone' };
            const pl = PAL[l.color];
            return `<div class="cline">
              <a class="cline-art" href="#/producto/${l.id}">${productArt(p, 'front', l.color)}</a>
              <div class="cline-info">
                <h4><a href="#/producto/${l.id}">${esc(p.name)}</a></h4>
                <div class="cline-var"><span class="dotc" style="background:${pl ? pl.hex[0] : '#ccc'}"></span>${esc(l.color)} · ${esc(l.storage)}</div>
                <div class="cline-price">${fmtCOP(l.price)} c/u </div>
              </div>
              <div class="cline-right">
                <div class="qty-stepper">
                  <button data-action="line-dec" data-payload="${i}" aria-label="Disminuir">−</button>
                  <span>${l.qty}</span>
                  <button data-action="line-inc" data-payload="${i}" aria-label="Aumentar">+</button>
                </div>
                <span class="cline-sub">${fmtCOP(l.price * l.qty)}</span>
                <button class="cline-remove" data-action="line-remove" data-payload="${i}">🗑 Eliminar</button>
              </div>
            </div>`;
          }).join('')}
        </div>
        <div class="cart-help">
          <h4>💡 ¿Necesitas ayuda con tu compra?</h4>
          <p>Pregúntale a nuestro asesor IA: te confirma detalles, te recomienda accesorios y te acompaña hasta el pago.</p>
          <div class="sugg">
            ${sugg.map(s => `<div class="sugg-item">
              <div class="s-art">${productArt(s, 'front')}</div>
              <div><b>${esc(s.name)}</b><span>${fmtCOP(s.price)}</span></div>
              <button class="btn btn-dark btn-sm" data-action="add-cart" data-payload="${s.id}">Agregar</button>
            </div>`).join('')}
          </div>
          <button class="btn btn-outline" style="margin-top:14px" data-action="open-chat">💬 Preguntarle a nuestro asesor IA</button>
        </div>
      </div>
      <aside class="summary">
        <h3>Resumen del pedido</h3>
        <div class="ship-meter">
          <div class="sm-label">${t.freeShip ? '🎉 ¡Tienes envío gratis !' : 'Te faltan <b>' + fmtCOP(missing) + '</b> para envío gratis'}</div>
          <div class="sm-bar"><i style="width:${Math.min(100, Math.round(t.sub / CONFIG.FREE_SHIPPING_OVER * 100))}%"></i></div>
        </div>
        <div class="sum-row"><span>Subtotal</span><b>${fmtCOP(t.sub)}</b></div>
        <div class="sum-row"><span>Envío</span>${t.freeShip ? '<span class="free">Gratis</span>' : '<b>' + fmtCOP(t.ship) + '</b>'}</div>
        <div class="sum-row total"><span>Total</span><span>${fmtCOP(t.total)}</span></div>
        
        <button class="btn btn-accent btn-lg" data-action="goto" data-payload="/checkout">Continuar compra →</button>
        <p class="sum-note">Coordinamos el pago por WhatsApp.</p>
      </aside>
    </div>
  </div>`;
}

/* ============================================================
   CHECKOUT
   ============================================================ */
function renderCheckout(main){
  const cart = getCart();
  if (!cart.length){ toast('Tu carrito está vacío. Agrega productos primero.', { type:'err' }); navigate('/carrito'); return; }
  JM_CTX.product = null;
  const t = cartTotals();
  track('begin_checkout', { count: t.count, total: t.total });
  main.innerHTML = `<div class="container page">
    <div style="margin-bottom:22px"><h1 style="font-size:clamp(26px,3.4vw,36px)">Finalizar compra</h1><p class="muted" style="margin-top:6px">Coordinamos el pago por WhatsApp.</p></div>
    <div class="checkout-layout">
      <div>
        <div class="co-card">
          <h3><span class="step-n">1</span> Tus datos</h3>
          <div class="form-grid">
            <div class="field" id="f-nombre"><label>Nombre <em>*</em></label><input id="coNombre" placeholder="Ej.: Juliana" autocomplete="given-name"><div class="f-err">Escribe tu nombre</div></div>
            <div class="field" id="f-apellido"><label>Apellido <em>*</em></label><input id="coApellido" placeholder="Ej.: Pérez" autocomplete="family-name"><div class="f-err">Escribe tu apellido</div></div>
            <div class="field full" id="f-email"><label>Email <em>*</em></label><input id="coEmail" type="email" placeholder="tucorreo@ejemplo.com" autocomplete="email"><div class="f-err">Escribe un email válido</div></div>
            <div class="field full" id="f-tel"><label>Teléfono / WhatsApp <em>*</em></label><input id="coTel" type="tel" placeholder="300 000 0000" autocomplete="tel"><div class="f-err">Escribe tu teléfono</div></div>
          </div>
        </div>
        <div class="co-card">
          <h3><span class="step-n">2</span> Entrega</h3>
          <div class="form-grid">
            <div class="field" id="f-ciudad"><label>Ciudad <em>*</em></label><input id="coCiudad" placeholder="Ej.: Bogotá" autocomplete="address-level2"><div class="f-err">Escribe tu ciudad</div></div>
            <div class="field" id="f-depto"><label>Departamento <em>*</em></label><select id="coDepto">
              <option value="">Selecciona…</option>
              <option>Amazonas</option><option>Antioquia</option><option>Arauca</option><option>Atlántico</option><option>Bogotá D.C.</option><option>Bolívar</option><option>Boyacá</option><option>Caldas</option><option>Caquetá</option><option>Casanare</option><option>Cauca</option><option>Cesar</option><option>Chocó</option><option>Córdoba</option><option>Cundinamarca</option><option>Guainía</option><option>Guaviare</option><option>Huila</option><option>La Guajira</option><option>Magdalena</option><option>Meta</option><option>Nariño</option><option>Norte de Santander</option><option>Putumayo</option><option>Quindío</option><option>Risaralda</option><option>San Andrés y Providencia</option><option>Santander</option><option>Sucre</option><option>Tolima</option><option>Valle del Cauca</option><option>Vaupés</option><option>Vichada</option>
            </select><div class="f-err">Selecciona el departamento</div></div>
            <div class="field full" id="f-dir"><label>Dirección <em>*</em></label><input id="coDir" placeholder="Calle 123 # 45-67" autocomplete="street-address"><div class="f-err">Escribe tu dirección</div></div>
            <div class="field" id="f-comp"><label>Complemento (opcional)</label><input id="coComp" placeholder="Apto, torre, indicaciones…"></div>
            <div class="field" id="f-recibe"><label>¿Quién recibe? <em>*</em></label><input id="coRecibe" placeholder="Nombre de quien recibe"><div class="f-err">Indica quién recibe</div></div>
          </div>
        </div>
        <div class="co-card">
          <h3><span class="step-n">3</span> Método de pago</h3>
          <div class="pay-methods" id="payMethods">
            <div class="pay-opt active" data-pay="efectivo"><span class="po-ico">💵</span><b>Efectivo</b><span>Al recoger en tienda</span></div>
            <div class="pay-opt" data-pay="transferencia"><span class="po-ico">🏦</span><b>Transferencia</b><span>Bancolombia / Nequi</span></div>
            <div class="pay-opt" data-pay="datafono"><span class="po-ico">💳</span><b>Datáfono</b><span>Tarjeta (+5.5% comisión)</span></div>
          </div>
          <div class="wompi-note">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="10" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            <span><b>El pago se coordina por WhatsApp.</b> Al confirmar tu pedido un asesor te contacta para acordar el medio de pago y la entrega. No se realiza ningún cobro en esta página.</span>
          </div>
          <button class="btn btn-accent btn-lg pay-btn" id="payBtn" data-action="pay">Pagar</button>
        </div>
      </div>
      <aside class="co-summary">
        <h3>Tu pedido</h3>
        ${cart.map(l => {
          const p = CATALOG.find(x => x.id === l.id) || { name:'Producto ' };
          return `<div class="co-line">
            <div class="cl-art">${productArt(p, 'front', l.color)}</div>
            <div class="cl-info"><b>${esc(p.name)}</b><span>${l.qty} × ${fmtCOP(l.price)} · ${esc(l.color)}</span></div>
            <span class="cl-sub">${fmtCOP(l.price * l.qty)}</span>
          </div>`;
        }).join('')}
        <div class="sum-row" style="margin-top:12px"><span>Subtotal</span><b>${fmtCOP(t.sub)}</b></div>
        <div class="sum-row"><span>Envío</span>${t.freeShip ? '<span class="free">Gratis</span>' : '<b>' + fmtCOP(t.ship) + '</b>'}</div>
        <div class="sum-row total"><span>Total</span><span>${fmtCOP(t.total)}</span></div>
        
      </aside>
    </div>
  </div>`;
  let payMethod = 'card';
  document.querySelectorAll('.pay-opt').forEach(el => el.addEventListener('click', () => {
    payMethod = el.dataset.pay;
    document.querySelectorAll('.pay-opt').forEach(x => x.classList.toggle('active', x === el));
  }));
  document.getElementById('payBtn').addEventListener('click', () => processPayment(payMethod));
}
function fieldVal(id){ const el = document.getElementById(id); return el ? el.value.trim() : ''; }
function processPayment(method){
  const req = [ ['coNombre','f-nombre'], ['coApellido','f-apellido'], ['coEmail','f-email'], ['coTel','f-tel'], ['coCiudad','f-ciudad'], ['coDepto','f-depto'], ['coDir','f-dir'], ['coRecibe','f-recibe'] ];
  let ok = true;
  req.forEach(([fid, wid]) => {
    const v = fieldVal(fid);
    const valid = fid === 'coEmail' ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) : v.length >= 3;
    document.getElementById(wid).classList.toggle('err', !valid);
    if (!valid) ok = false;
  });
  if (!ok){ toast('Revisa los campos marcados en rojo.', { type:'err' }); return; }
  const btn = document.getElementById('payBtn');
  btn.disabled = true;
  btn.innerHTML = '<span class="spin"></span> Procesando pago…';
  setTimeout(() => {
    const form = {
      nombre: fieldVal('coNombre'), apellido: fieldVal('coApellido'), email: fieldVal('coEmail'),
      tel: fieldVal('coTel'), ciudad: fieldVal('coCiudad'), depto: fieldVal('coDepto'),
      direccion: fieldVal('coDir'), complemento: fieldVal('coComp'), recibe: fieldVal('coRecibe')
    };
    const res = placeOrder(form, method);
    if (res.ok) navigate('/confirmacion');
    else { btn.disabled = false; btn.innerHTML = 'Pagar'; toast(res.msg, { type:'err' }); }
  }, 1600);
}

/* ============================================================
   CONFIRMACIÓN
   ============================================================ */
function renderConfirmacion(main){
  JM_CTX.product = null;
  const order = lastOrder();
  if (!order){ toast('Aún no hay ningún pedido.', { type:'err' }); navigate('/inicio'); return; }
  main.innerHTML = `<div class="container page confirm-wrap">
    <div class="confirm-check"><svg viewBox="0 0 24 24" fill="none" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5l5.5 5.5L20 6.5"/></svg></div>
    <h1>¡Compra realizada! 🎉</h1>
    <p class="c-sub">Gracias por comprar en Juls Mobile. Te enviamos los detalles a tu correo y WhatsApp. (Mensaje .)</p>
    <div class="order-num">🧾 ${esc(order.id)}</div>
    <div class="order-card">
      <h3>Detalle del pedido <span class="status"><i></i> ${esc(order.status)}</span></h3>
      ${order.items.map(l => {
        const p = CATALOG.find(x => x.id === l.id) || { name:'Producto ' };
        return `<div class="co-line">
          <div class="cl-art">${productArt(p, 'front', l.color)}</div>
          <div class="cl-info"><b>${esc(p.name)}</b><span>${l.qty} × ${fmtCOP(l.price)} · ${esc(l.color)} · ${esc(l.storage)}</span></div>
          <span class="cl-sub">${fmtCOP(l.price * l.qty)}</span>
        </div>`;
      }).join('')}
      <div class="oc-rows" style="margin-top:12px">
        <div><span>Subtotal</span><b>${fmtCOP(order.totals.sub)}</b></div>
        <div><span>Envío</span><b>${order.totals.ship === 0 ? 'Gratis' : fmtCOP(order.totals.ship)}</b></div>
        <div><span>Total pagado</span><b style="font-size:17px">${fmtCOP(order.totals.total)}</b></div>
      </div>
    </div>
    <div class="order-card">
      <h3>Información de la entrega</h3>
      <div class="oc-rows">
        <div><span>Recibe</span><b>${esc(order.customer.recibe)}</b></div>
        <div><span>Dirección</span><b style="text-align:right">${esc(order.customer.direccion + (order.customer.complemento ? ' · ' + order.customer.complemento : ''))}</b></div>
        <div><span>Ciudad</span><b>${esc(order.customer.ciudad)} · ${esc(order.customer.depto)}</b></div>
        <div><span>Método de pago</span><b>${esc(order.payment.label)} </b></div>
      </div>
    </div>
    <div class="confirm-cta">
      <button class="btn btn-outline" data-action="order-view">Ver mi pedido</button>
      <a class="btn btn-dark" href="#/catalogo">Volver al catálogo</a>
      <button class="btn btn-accent" data-action="open-chat">Hablar con Juls Mobile</button>
    </div>
    
  </div>`;
}
function orderModalHTML(order){
  return `<div class="modal-body">
    <h3>Pedido ${esc(order.id)}</h3>
    <p>Estado: <b style="color:#177a37">${esc(order.status)}</b> · ${new Date(order.date).toLocaleString('es-CO')}</p>
    <div class="m-prod"><div class="mp-art">📦</div><div><b>${order.items.length} producto${order.items.length === 1 ? '' : 's'}</b><span>Total: ${fmtCOP(order.totals.total)} </span></div></div>
    <p>Este pedido se registró correctamente. Un asesor de Juls Mobile te contactará por WhatsApp para confirmar disponibilidad y coordinar el pago.</p>
    <div class="modal-cta">
      <button class="btn btn-outline" data-action="modal-close">Cerrar</button>
      <button class="btn btn-accent" data-action="wa" data-msg="Hola, hice el pedido ${esc(order.id)} de Juls Mobile y quiero información.">Preguntar por WhatsApp</button>
    </div>
  </div>`;
}

/* ============================================================
   NOSOTROS + FAQ
   ============================================================ */
function renderNosotros(main){
  JM_CTX.product = null;
  main.innerHTML = `<div>
  <section class="about-hero"><div class="about-inner">
    <span class="kicker">Juls Mobile</span>
    <h1>Tecnología que quieres.<br>Atención que necesitas.</h1>
    <p>Somos una tienda de tecnología enfocada en iPhone, con asesoría real y compra segura. Tienda de tecnología en Barranquilla especializada en iPhone nuevos y usados, con garantía por escrito y atención personalizada.</p>
  </div></section>
  <div class="container page">
    <div class="about-grid stagger">
      <div class="about-card"><span class="a-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5"/></svg></span><h3>Quiénes somos</h3><p>Somos <span class="ph">Tienda de tecnología en Barranquilla especializada en iPhone nuevos y usados, con garantía por escrito y atención personalizada.</span>. En esta página mostramos cómo se vería la tienda online con catálogo, asesor IA y pago integrado.</p></div>
      <div class="about-card"><span class="a-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 2l2.4 6.9L21 9l-5 4.4L17.8 21 12 17l-5.8 4 1.8-7.6L3 9l6.6-.1z"/></svg></span><h3>Por qué elegirnos</h3><p>Asesoría personalizada, catálogo curado y acompañamiento antes, durante y después de la compra.</p></div>
      <div class="about-card"><span class="a-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M20 13c0 5-3.5 7.5-8 9-4.5-1.5-8-4-8-9V6l8-3 8 3z"/><path d="M9 12l2 2 4-4"/></svg></span><h3>Nuestra selección</h3><p>Trabajamos una selección de iPhone nuevos y usados, semi nuevo, revisados y con garantía por escrito.</p></div>
      <div class="about-card"><span class="a-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg></span><h3>Atención personalizada</h3><p>Te atendemos por WhatsApp y con nuestro asesor IA. Horario: <span>Lunes a sábado 9:00 am a 8:00 pm · Domingos y festivos 10:00 am a 3:00 pm</span>. Ciudad: <span>Barranquilla</span>.</p></div>
      <div class="about-card"><span class="a-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="11" width="18" height="10" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg></span><h3>Compra segura</h3><p>El pago se coordina por WhatsApp: efectivo, transferencia o datáfono.</p></div>
      <div class="about-card"><span class="a-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M5 17H3V7h2M19 17h2v-6h-2M1 4h13v13H1zM14 8h4l4 4v5h-3"/><circle cx="7" cy="19" r="2"/><circle cx="18" cy="19" r="2"/></svg></span><h3>Envíos</h3><p>Envíos a nivel nacional con entrega estimada de 1-3 días hábiles . Envío gratis sobre ${fmtCOP(CONFIG.FREE_SHIPPING_OVER)}.</p></div>
    </div>
    <div class="story-card">
      <h2>Nuestra historia</h2>
      <p><span class="ph">Tienda de tecnología en Barranquilla especializada en iPhone nuevos y usados, con garantía por escrito y atención personalizada.</span></p>
      <p>✍️ Este bloque es un placeholder: aquí va la historia real de Juls Mobile (cómo nació, qué los mueve, por qué aman la tecnología). </p>
    </div>
  </div></div>`;
}
const FAQ_ITEMS = [
  { id:'productos', q:'¿Los productos son nuevos u originales?', a:'En Juls Mobile los productos se marcan como "Nuevo" o "Seminuevo". La política real de origen y estado de cada equipo la confirma Juls Mobile — este sitio no afirma garantía de Apple ni originalidad.' },
  { id:'que-iphone', q:'¿Qué iPhone me recomiendan?', a:'Depende de tu presupuesto y uso. Usa el recomendador de la página de inicio (5 preguntas) o pregúntale al asesor IA: te recomienda al instante según tu presupuesto.' },
  { id:'modelos', q:'¿Cuáles modelos de iPhone tienen?', a:'En Juls Mobile: iPhone 14, 15, 15 Pro, 16, 16 Pro, 17, 17 Pro y 17 Pro Max, en varios colores y capacidades. También AirPods, Apple Watch, iPad y accesorios.' },
  { id:'pagos', q:'¿Qué métodos de pago aceptan?', a:'Efectivo, transferencia y datáfono (el datáfono suma 5.5% de comisión). Coordinamos el pago por WhatsApp al confirmar tu pedido.' },
  { id:'envios', q:'¿Cuánto demora el envío?', a:'En ciudades principales estimamos 1-3 días hábiles. Compras sobre $1.000.000 tienen envío gratis; de lo contrario $25.000 .' },
  { id:'garantia', q:'¿Tienen garantía?', a:'Garantía de 12 meses por defectos de fábrica, respaldada por Juls Mobile. ' },
  { id:'whatsapp', q:'¿Puedo comprar por WhatsApp?', a:'Sí: el botón "Hablar por WhatsApp" abre un chat con el equipo de Juls Mobile con un mensaje pre-escrito. El número actual es un placeholder pendiente de configurar.' },
  { id:'ia', q:'¿Cómo funciona el asesor IA?', a:'Es un asistente con reglas locales que conoce el catálogo: recomienda por presupuesto o uso, compara modelos, resuelve dudas de envíos y te lleva hasta el checkout. No comparte tus datos con nadie; funciona offline.' },
  { id:'elegir', q:'¿Cómo sé qué iPhone elegir?', a:'Tres caminos: 1) el recomendador con 5 preguntas, 2) el asesor IA (botón flotante), 3) WhatsApp con un asesor humano. Todos te dan una recomendación concreta.' },
  { id:'cambios', q:'¿Hacen cambios o devoluciones?', a:'Sí, con un plazo corto para reportar novedades y condiciones que confirma Juls Mobile. El proceso se coordina por WhatsApp.' }
];
function renderFaq(main, params){
  JM_CTX.product = null;
  const openId = params.get('t') || '';
  main.innerHTML = `<div class="container page faq-wrap">
    <div style="margin-bottom:26px"><h1 style="font-size:clamp(26px,3.4vw,36px)">Preguntas frecuentes</h1><p class="muted" style="margin-top:6px">Respuestas  — los datos reales los confirma Juls Mobile.</p></div>
    ${FAQ_ITEMS.map(f => `<details class="acc" id="faq-${f.id}" ${openId === f.id ? 'open' : ''}>
      <summary>${esc(f.q)}</summary><div class="acc-body"><p>${esc(f.a)}</p></div>
    </details>`).join('')}
    <div class="cart-help" style="margin-top:24px">
      <h4>💬 ¿No encontraste tu respuesta?</h4>
      <p>Pregúntale al asesor IA o escríbenos por WhatsApp — te respondemos rapidísimo.</p>
      <button class="btn btn-accent" style="margin-top:12px" data-action="open-chat">Abrir asesor IA</button>
      <button class="btn btn-outline" style="margin-top:12px;margin-left:10px" data-action="wa" data-msg="Hola, tengo una pregunta sobre Juls Mobile .">WhatsApp</button>
    </div>
  </div>`;
}

/* ============================================================
   CHATBOT — JULS IA (UI)
   ============================================================ */
const chatState = { open:false, msgs:[], chips:[] };
const JM_CTX = { page:'/inicio', product:null };
function botAvatar(){ return '<span class="m-ava"><svg viewBox="0 0 64 64"><circle cx="32" cy="36" r="17" fill="#fff"/><circle cx="41" cy="29" r="10" fill="#00534E"/><rect x="27" y="8" width="10" height="17" rx="5" fill="#fff" transform="rotate(18 32 16)"/></svg></span>'; }
function greetingMsg(){
  if (JM_CTX.product){
    const p = JM_CTX.product;
    return 'Hola 👋 Soy Juls, el asesor IA de Juls Mobile. Veo que estás mirando el ' + p.name + ' (' + fmtCOP(p.price) + '). ¿Te cuento lo bueno o lo comparamos con otros?';
  }
  return 'Hola 👋 Soy el asesor IA de Juls Mobile. Cuéntame tu presupuesto o para qué usas el celular, y te recomiendo el ideal. 💙';
}
function renderChatMsgs(){
  const box = document.getElementById('chatMsgs');
  if (!box) return;
  box.innerHTML = chatState.msgs.map(m => {
    if (m.role === 'user') return '<div class="msg user"><div class="bubble">' + esc(m.text) + '</div></div>';
    const m2 = m.m;
    if (m2.type === 'products'){
      const items = m2.ids.map(id => CATALOG.find(x => x.id === id)).filter(Boolean);
      return '<div class="msg">' + botAvatar() + '<div class="bubble">' + (m2.text ? esc(m2.text) + '<br>' : '') +
        '<div class="b-products">' + items.map(p =>
          '<div class="b-prod"><div class="bp-art">' + productArt(p, 'front') + '</div>' +
          '<div><b>' + esc(p.name) + '</b><span>' + fmtCOP(p.price) + ' </span></div>' +
          '<div class="bp-acts"><button data-action="bot-act" data-type="view" data-payload="' + p.id + '">Ver</button><button class="primary" data-action="bot-act" data-type="add" data-payload="' + p.id + '">Agregar</button></div></div>'
        ).join('') + '</div></div></div>';
    }
    if (m2.type === 'compare'){
      const a = m2.a, b = m2.b;
      const rows = botCompareMsg(a, b);
      return '<div class="msg">' + botAvatar() + '<div class="bubble"><b style="font-size:14px">⚖️ ' + esc(a.name) + ' vs ' + esc(b.name) + '</b>' +
        '<div class="b-compare"><div class="bc-col"><b>' + esc(a.name) + '</b>' +
        rows.map(r => '<div class="' + (r.wins === 'a' ? 'wins' : '') + '">' + esc(r.label) + ': ' + esc(r.a) + '</div>').join('') + '</div>' +
        '<div class="bc-col"><b>' + esc(b.name) + '</b>' +
        rows.map(r => '<div class="' + (r.wins === 'b' ? 'wins' : '') + '">' + esc(r.label) + ': ' + esc(r.b) + '</div>').join('') + '</div></div></div></div>';
    }
    if (m2.type === 'actions'){
      return '<div class="msg">' + botAvatar() + '<div class="bubble">' + esc(m2.text) +
        '<div class="b-actions">' + m2.actions.map(a =>
          '<button data-action="bot-act" data-type="' + a.action + '" data-payload="' + esc(a.payload == null ? '' : a.payload) + '">' + esc(a.label) + '</button>'
        ).join('') + '</div></div></div>';
    }
    if (m2.type === 'lead'){
      return '<div class="msg">' + botAvatar() + '<div class="bubble"><b style="font-size:14px">📋 Déjame tus datos y te contactamos</b>' +
        '<div class="lead-form" data-lead-form>' +
        '<input data-lead="name" placeholder="Tu nombre *" aria-label="Nombre">' +
        '<input data-lead="wa" type="tel" placeholder="WhatsApp (ej.: 300 000 0000) *" aria-label="WhatsApp">' +
        '<input data-lead="email" type="email" placeholder="Email (opcional)" aria-label="Email">' +
        '<span class="lf-err">Revisa el nombre y el WhatsApp — los necesitamos para contactarte.</span>' +
        '<button class="btn btn-accent btn-sm" data-action="lead-submit">Quiero que me contacten</button>' +
        '</div></div></div>';
    }
    return '<div class="msg">' + botAvatar() + '<div class="bubble">' + esc(m2.text || '') + '</div></div>';
  }).join('');
  const chipsBox = document.getElementById('chatChips');
  chipsBox.innerHTML = (chatState.chips || []).map(c => '<button data-action="chip" data-payload="' + esc(c) + '">' + esc(c) + '</button>').join('');
  box.scrollTop = box.scrollHeight;
}
function botTyping(cb){
  const box = document.getElementById('chatMsgs');
  const el = document.createElement('div');
  el.className = 'msg';
  el.innerHTML = botAvatar() + '<div class="bubble typing"><span></span><span></span><span></span></div>';
  box.appendChild(el);
  box.scrollTop = box.scrollHeight;
  setTimeout(() => { el.remove(); cb(); }, 420 + Math.random() * 350);
}
function botSay(msgs, trackName){
  botTyping(() => {
    msgs.forEach(m2 => {
      chatState.msgs.push({ role:'bot', m:m2 });
      if (m2.chips) chatState.chips = m2.chips;
    });
    renderChatMsgs();
    track('ai_message', { messages: msgs.length });
    if (trackName) track(trackName, {});
  });
}
function openChat(prefill){
  const win = document.getElementById('chatWin');
  if (!win) return;
  if (!chatState.open){
    chatState.open = true;
    win.classList.add('open');
    if (!chatState.msgs.length){
      chatState.chips = JM_CTX.product ? ['¿Vale la pena?', '¿En cuánto llega?', '¿Qué incluye?'] : ['Quiero un iPhone', 'Tengo $3 millones', 'Quiero comparar modelos', 'Busco accesorios', 'Necesito ayuda con mi compra'];
      botSay([{ type:'text', text: greetingMsg() }], null);
    } else {
      renderChatMsgs();
    }
    track('ai_opened', { page: JM_CTX.page, product: JM_CTX.product ? JM_CTX.product.id : null });
  }
  if (prefill) setTimeout(() => sendUser(prefill), 300);
}
function closeChat(){
  chatState.open = false;
  const win = document.getElementById('chatWin');
  if (win) win.classList.remove('open');
}
function sendUser(text){
  text = (text || '').trim();
  if (!text) return;
  chatState.msgs.push({ role:'user', text });
  chatState.chips = [];
  renderChatMsgs();
  const res = botReply(text, JM_CTX);
  botSay(res.msgs, res.track);
}
function waClick(msg){
  track('whatsapp_click', { page: JM_CTX.page, product: JM_CTX.product ? JM_CTX.product.id : null });
  window.open('https://wa.me/' + CONFIG.WHATSAPP + '?text=' + encodeURIComponent(msg || 'Hola, vengo de la página de Juls Mobile.'), '_blank', 'noopener');
}
function execBotAction(type, payload){
  if (type === 'view') navigate('/producto/' + payload);
  else if (type === 'add'){
    const r = addToCart(payload, 1);
    if (r.ok){ toast('Producto agregado al carrito ✓', { link:{ label:'Ver carrito', href:'#/carrito' } }); bumpCart();
      const p = CATALOG.find(x => x.id === payload);
      botSay([{ type:'text', text:'¡Listo! 🛒 Agregué el ' + (p ? p.name : 'producto') + ' a tu carrito. ¿Vamos al checkout o seguimos viendo?', chips:['Ir al checkout','Seguir mirando'] }], null);
    } else toast(r.msg, { type:'err' });
  }
  else if (type === 'goto') navigate(payload);
  else if (type === 'send') sendUser(payload);
  else if (type === 'whatsapp') waClick(payload);
  else if (type === 'lead'){
    chatState.msgs.push({ role:'bot', m:{ type:'lead' } });
    renderChatMsgs();
  }
  else if (type === 'checkout_intent'){
    const p = CATALOG.find(x => x.id === payload);
    if (!p) return;
    openModal(`<div class="modal-body">
      <h3>¿Quieres que te lleve al checkout?</h3>
      <div class="m-prod"><div class="mp-art">${productArt(p, 'front')}</div><div><b>${esc(p.name)}</b><span>${fmtCOP(p.price)} </span></div></div>
      <p>Agrego el ${esc(p.name)} a tu carrito y te llevo directo al pago (simulado, sin cobros reales).</p>
      <div class="modal-cta">
        <button class="btn btn-accent" data-action="checkout-go" data-payload="${p.id}">Ir al checkout</button>
        <button class="btn btn-outline" data-action="modal-close">Seguir viendo</button>
      </div>
    </div>`);
    track('ai_checkout_intent', { product: p.id });
  }
}
function submitLead(formEl){
  const name = (formEl.querySelector('[data-lead=name]') || {}).value || '';
  const wa = (formEl.querySelector('[data-lead=wa]') || {}).value || '';
  const email = (formEl.querySelector('[data-lead=email]') || {}).value || '';
  const ok = name.trim().length >= 3 && /^\d{7,15}$/.test(wa.replace(/\D/g, ''));
  formEl.classList.toggle('err', !ok);
  if (!ok) return;
  const leads = sGet('jm_leads_v1', []);
  leads.unshift({ name: name.trim(), whatsapp: wa.replace(/\D/g, ''), email: email.trim(), product: JM_CTX.product ? JM_CTX.product.name : 'Consulta general', page: JM_CTX.page, source:'chatbot_juls_ia', ts: new Date().toISOString() });
  sSet('jm_leads_v1', leads);
  track('lead_created', { product: JM_CTX.product ? JM_CTX.product.id : null });
  chatState.msgs.push({ role:'bot', m:{ type:'text', text:'¡Listo! 🎉 Guardé tus datos. Te contactaremos muy pronto . ¿Algo más mientras tanto?', chips:['Quiero un iPhone','Seguir comprando'] } });
  renderChatMsgs();
}

/* ============================================================
   DELEGACIÓN GLOBAL DE EVENTOS
   ============================================================ */
function reRenderCurrent(){
  const r = currentRoute();
  const main = document.getElementById('app');
  if (r.path === '/catalogo') renderCatalog(main, r.params);
  else if (r.path === '/carrito') renderCart(main);
  else if (r.path === '/checkout') renderCheckout(main);
  else if (r.path.startsWith('/producto/')) renderProduct(main, r.path.split('/')[2]);
}
function handleAction(action, el){
  const payload = el.dataset.payload || '';
  switch(action){
    case 'pay': { processPayment(JM_CTX.payMethod || 'efectivo'); break; }
    case 'add-cart': {
      const r = addToCart(payload, 1);
      if (r.ok){ toast('Producto agregado al carrito ✓', { link:{ label:'Ver carrito', href:'#/carrito' } }); bumpCart(); }
      else toast(r.msg, { type:'err' });
      if (currentRoute().path === '/carrito') reRenderCurrent();
      break;
    }
    case 'buy-now': { addToCart(payload, 1); bumpCart(); navigate('/checkout'); break; }
    case 'pdp-add': { const r = addToCart(payload, pdpState.qty, { color:pdpState.color, storage:pdpState.storage }); if (r.ok){ toast('Producto agregado al carrito ✓', { link:{ label:'Ver carrito', href:'#/carrito' } }); bumpCart(); } else toast(r.msg, { type:'err' }); break; }
    case 'pdp-buy': { addToCart(payload, pdpState.qty, { color:pdpState.color, storage:pdpState.storage }); bumpCart(); navigate('/checkout'); break; }
    case 'qty': {
      if (payload === 'inc') pdpState.qty = Math.min(pdpState.qty + 1, 99);
      else pdpState.qty = Math.max(pdpState.qty - 1, 1);
      pdpRefreshQty(); break;
    }
    case 'pcolor': { pdpState.color = payload; pdpRefreshArt();
      document.querySelectorAll('.opt-block .swatch').forEach(s => s.classList.toggle('active', s.dataset.payload === payload));
      const lab = document.querySelector('.opt-block h5 span'); if (lab) lab.textContent = payload;
      break; }
    case 'pstorage': { pdpState.storage = payload;
      document.querySelectorAll('.opt-pill').forEach(s => s.classList.toggle('active', s.dataset.payload === payload));
      const lab = document.querySelectorAll('.opt-block h5 span')[1]; if (lab) lab.textContent = payload;
      break; }
    case 'gal': { pdpState.variant = payload; pdpRefreshArt(); break; }
    case 'open-chat': openChat(el.dataset.ask || null); break;
    case 'wa': waClick(el.dataset.msg || null); break;
    case 'goto': navigate(payload); break;
    case 'quiz-option': {
      quizState.answers[el.dataset.q] = el.dataset.a;
      quizState.step = +el.dataset.q + 1;
      const box = document.getElementById('quizBody');
      if (box) renderQuiz(box);
      break;
    }
    case 'quiz-back': { quizState.step = Math.max(0, quizState.step - 1); const box = document.getElementById('quizBody'); if (box) renderQuiz(box); break; }
    case 'quiz-restart': { quizState.step = 0; quizState.answers = {}; const box = document.getElementById('quizBody'); if (box) renderQuiz(box); break; }
    case 'quiz-buy': navigate('/producto/' + payload); break;
    case 'quiz-ai': openChat('Me recomendaste el ' + payload + '. ¿Me cuentas más de él?'); break;
    case 'line-inc': { const cart = getCart(); if (cart[+payload]){ updateQty(+payload, cart[+payload].qty + 1); reRenderCurrent(); } break; }
    case 'line-dec': { const cart = getCart(); if (cart[+payload]){ updateQty(+payload, cart[+payload].qty - 1); reRenderCurrent(); } break; }
    case 'line-remove': { removeLine(+payload); toast('Producto eliminado del carrito'); reRenderCurrent(); break; }
    case 'drawer-open': openDrawer(); break;
    case 'drawer-close': closeDrawer(); break;
    case 'drawer-apply': closeDrawer(); reRenderCurrent(); break;
    case 'f-clear': clearFilters(); if (currentRoute().path === '/catalogo') reRenderCurrent(); else { closeDrawer(); navigate('/catalogo'); } break;
    case 'chip-clear': {
      if (payload === 'oferta') ofertaOnly = false;
      else if (payload === 'cat') uiFilters.cats = new Set();
      else if (payload === 'brand') uiFilters.brands = new Set();
      else if (payload === 'pricePreset') uiFilters.pricePreset = '';
      else if (payload === 'min') uiFilters.min = '';
      else if (payload === 'max') uiFilters.max = '';
      else if (payload === 'storage') uiFilters.storage = new Set();
      else if (payload === 'estado') uiFilters.estado = new Set();
      else if (payload === 'color') uiFilters.color = new Set();
      else if (payload === 'stock') uiFilters.onlyStock = false;
      track('filter_used', { cleared: payload });
      reRenderCurrent();
      break;
    }
    case 'bot-act': execBotAction(el.dataset.type, payload); break;
    case 'chip': sendUser(payload); break;
    case 'lead-submit': submitLead(el.closest('[data-lead-form]')); break;
    case 'checkout-go': { addToCart(payload, 1); bumpCart(); closeModal(); closeChat(); navigate('/checkout'); break; }
    case 'order-view': { const o = lastOrder(); if (o) openModal(orderModalHTML(o)); break; }
    case 'modal-close': closeModal(); break;
    case 'legal': openModal(legalHTML(payload)); break;
  }
}
function legalHTML(which){
  const t = which === 'terminos' ? 'Términos y condiciones' : 'Privacidad';
  return `<div class="modal-body"><h3>${t} </h3>
    <p>Juls Mobile debe completar aquí sus términos reales.</p>
    <p>Los precios publicados corresponden al catálogo vigente de Juls Mobile. La compra se coordina por WhatsApp con nuestro equipo.</p>
    <div class="modal-cta"><button class="btn btn-dark" data-action="modal-close">Entendido</button></div></div>`;
}
function handleFilterChange(el){
  const container = el.closest('#filtersPanel') || el.closest('#drawerBody');
  if (!container) return;
  const read = (name) => [ ...container.querySelectorAll('[data-f="' + name + '"]:checked') ].map(i => i.value);
  uiFilters.cats = new Set(read('cat'));
  uiFilters.brands = new Set(read('brand'));
  const pp = container.querySelector('[data-f="pricePreset"]:checked');
  uiFilters.pricePreset = pp ? pp.value : '';
  uiFilters.min = (container.querySelector('[data-f="min"]') || {}).value || '';
  uiFilters.max = (container.querySelector('[data-f="max"]') || {}).value || '';
  uiFilters.storage = new Set(read('storage'));
  uiFilters.estado = new Set(read('estado'));
  uiFilters.color = new Set(read('color'));
  uiFilters.onlyStock = !!(container.querySelector('[data-f="stock"]:checked'));
  track('filter_used', { cats:[...uiFilters.cats], sort:uiSort });
  if (currentRoute().path === '/catalogo') reRenderCurrent();
}

/* ============================================================
   INICIALIZACIÓN
   ============================================================ */
function initApp(){
  if (typeof window !== 'undefined' && !window.JulsAnalytics){
    window.JulsAnalytics = {
      events: [],
      track: function(name, data){
        const e = { event:name, data:data || {}, ts:Date.now() };
        this.events.push(e);
        try { console.log('[JulsAnalytics]', name, data || {}); } catch(_){}
      }
    };
  }
  /* WhatsApp display en footer */
  const w = CONFIG.WHATSAPP;
  const wd = document.getElementById('waDisplay');
  if (wd) wd.textContent = '+' + w.slice(0,2) + ' ' + w.slice(2,5) + ' ' + w.slice(5,8) + ' ' + w.slice(8) + ' ';
  /* header: hamburguesa, menú móvil, buscador */
  const ham = document.getElementById('hamburgerBtn');
  const mMenu = document.getElementById('mobileMenu');
  if (ham) ham.addEventListener('click', () => {
    mMenu.classList.toggle('open');
    document.getElementById('mobileSearch').classList.remove('open');
  });
  document.querySelectorAll('#mobileMenu a').forEach(a => a.addEventListener('click', () => mMenu.classList.remove('open')));
  const sToggle = document.getElementById('searchToggle');
  if (sToggle) sToggle.addEventListener('click', () => {
    document.getElementById('mobileSearch').classList.toggle('open');
    mMenu.classList.remove('open');
    document.getElementById('mobileSearchInput').focus();
  });
  function doSearch(q){
    if (!q || !q.trim()) return;
    const res = smartSearch(q);
    track('search', { query: q.trim(), mode: res.mode });
    mMenu.classList.remove('open');
    document.getElementById('mobileSearch').classList.remove('open');
    navigate('/catalogo?q=' + encodeURIComponent(q.trim()));
  }
  const hs = document.getElementById('headerSearch');
  if (hs) hs.addEventListener('keydown', e => { if (e.key === 'Enter') doSearch(hs.value); });
  const msi = document.getElementById('mobileSearchInput');
  if (msi) msi.addEventListener('keydown', e => { if (e.key === 'Enter') doSearch(msi.value); });
  const msb = document.getElementById('mobileSearchBtn');
  if (msb) msb.addEventListener('click', () => doSearch(msi.value));
  /* chat */
  document.getElementById('chatClose').addEventListener('click', closeChat);
  document.getElementById('chatSend').addEventListener('click', () => { sendUser(document.getElementById('chatInput').value); document.getElementById('chatInput').value = ''; });
  document.getElementById('chatInput').addEventListener('keydown', e => {
    if (e.key === 'Enter'){ sendUser(e.target.value); e.target.value = ''; }
  });
  /* drawer */
  document.getElementById('drawerClose').addEventListener('click', closeDrawer);
  document.getElementById('drawerBackdrop').addEventListener('click', closeDrawer);
  document.getElementById('drawerClear').addEventListener('click', () => { clearFilters(); openDrawer(); });
  document.getElementById('drawerApply').addEventListener('click', () => { closeDrawer(); reRenderCurrent(); });
  /* delegación de clicks */
  document.addEventListener('click', e => {
    const payOpt = e.target.closest('.pay-opt');
    if (payOpt){
      document.querySelectorAll('.pay-opt').forEach(function(o){ o.classList.remove('active'); });
      payOpt.classList.add('active');
      JM_CTX.payMethod = payOpt.getAttribute('data-pay');
      return;
    }
    const el = e.target.closest('[data-action]');
    if (!el) return;
    if (el.tagName === 'A' && el.getAttribute('href') && el.getAttribute('href').startsWith('#/')) return; // deja al router el hash
    e.preventDefault();
    handleAction(el.dataset.action, el);
  });
  /* cambios de filtros */
  document.addEventListener('change', e => {
    const el = e.target;
    if (el && el.hasAttribute && el.hasAttribute('data-f')) handleFilterChange(el);
  });
  /* router: soporta rutas REALES (/producto/x/) y hash como respaldo */
  window.addEventListener('hashchange', route);
  window.addEventListener('popstate', function(){ route(); });
  updateCartBadge();
  var rutaReal = location.pathname.replace(/\/index\.html$/, '').replace(/\/$/, '');
  var rutaPre = (document.body && document.body.dataset) ? document.body.dataset.ruta : '';
  if (rutaReal && rutaReal !== '') {
    renderRouteInmediato(rutaReal);
  } else if (rutaPre) {
    renderRouteInmediato(rutaPre);
  } else if (!location.hash) {
    renderRouteInmediato('/');
  } else {
    route();
  }
}
function renderRouteInmediato(ruta){
  var main = document.getElementById('app');
  if (!main) return;
  var partes = ruta.split('/').filter(Boolean);
  var p = '/' + (partes[0] || '');
  updateHeaderActive({ path: p });
  if (p === '/' || p === '') renderHome(main);
  else if (p === '/catalogo') renderCatalog(main, new URLSearchParams());
  else if (p === '/producto' && partes[1]) renderProduct(main, partes[1]);
  else if (p === '/nosotros') renderNosotros(main);
  else if (p === '/faq') renderFaq(main, new URLSearchParams());
  else if (p === '/carrito') renderCart(main);
  else if (p === '/checkout') renderCheckout(main);
  else if (p === '/confirmacion') renderConfirmacion(main);
  else if (p === '/cuenta') renderCuenta ? renderCuenta(main) : renderHome(main);
  else renderHome(main);
  window.scrollTo(0, 0);
}

/* ============================================================
   EXPORTS PARA TESTS (Node) — inofensivos en navegador
   ============================================================ */
const __test = {
  reset: () => { sSet('jm_cart_v1', []); sSet('jm_order_seq', 122); sSet('jm_orders_v1', []); sSet('jm_last_order', null); sSet('jm_leads_v1', []); },
  addToCart, updateQty, removeLine, getCart, cartTotals, cartCount, placeOrder, lastOrder,
  parseBudget, botReply, smartSearch, recommendQuiz, findByName, fmtCOP, norm, esc,
  CONFIG, CATALOG
};
if (typeof module !== 'undefined' && module.exports) module.exports = __test;

/* ============================================================
   ARRANQUE (solo en navegador)
   ============================================================ */
if (typeof document !== 'undefined' && document.getElementById('app')) { try { initApp(); } catch(e) { console.warn('initApp', e); } }








/* ============================================================
   EXPORT PARA PAGINAS ESTATICAS (catalogo, fichas)
   ============================================================ */
try {
  window.JM = {
    addToCart: typeof addToCart === 'function' ? addToCart : null,
    getCart: typeof getCart === 'function' ? getCart : null,
    saveCart: typeof saveCart === 'function' ? saveCart : null,
    money: typeof money === 'function' ? money : null,
    toast: typeof toast === 'function' ? toast : null,
    irCarrito: function(){ location.href = '/?cart=1'; }
  };
  console.log('JM listo:', Object.keys(window.JM).filter(function(k){ return window.JM[k]; }).join(', '));
} catch (e) { console.warn('JM export', e); }
