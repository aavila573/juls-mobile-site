/* Juls Mobile - utilidades para paginas estaticas (catalogo, fichas)
   Escribe en el MISMO localStorage ('jm_cart_v1') y con la MISMA
   estructura de linea que usa el SPA principal:
     { id, qty, color, storage, price, added }
   Asi el carrito continua al pasar al home sin perder nada. */
(function () {
  var CLAVE = 'jm_cart_v1';

  function leer() {
    try { return JSON.parse(localStorage.getItem(CLAVE) || '[]'); }
    catch (e) { return []; }
  }
  function guardar(c) {
    try { localStorage.setItem(CLAVE, JSON.stringify(c)); } catch (e) {}
    pintarBadge();
  }
  function contar() {
    return leer().reduce(function (n, it) { return n + (it.qty || 1); }, 0);
  }
  function pintarBadge() {
    var n = contar();
    document.querySelectorAll('[data-cart-count]').forEach(function (el) {
      el.textContent = n;
      el.style.display = n > 0 ? '' : 'none';
    });
  }
  function agregar(item) {
    var c = leer();
    var color = item.color || 'Unico';
    var storage = item.storage || '—';
    var linea = c.find(function (x) {
      return x.id === item.id && x.color === color && x.storage === storage;
    });
    if (linea) { linea.qty = (linea.qty || 1) + 1; }
    else {
      c.push({
        id: item.id,
        qty: 1,
        color: color,
        storage: storage,
        price: Number(item.price) || 0,
        added: Date.now()
      });
    }
    guardar(c);
    mostrarToast(item.name);
  }
  function mostrarToast(nombre) {
    var t = document.createElement('div');
    t.className = 'jm-toast';
    t.textContent = 'Agregado: ' + nombre;
    document.body.appendChild(t);
    setTimeout(function () { t.classList.add('ver'); }, 20);
    setTimeout(function () {
      t.classList.remove('ver');
      setTimeout(function () { t.remove(); }, 300);
    }, 2200);
  }

  var st = document.createElement('style');
  st.textContent = '.jm-toast{position:fixed;left:50%;bottom:118px;transform:translate(-50%,20px);' +
    'background:#0f1416;color:#fff;padding:13px 22px;border-radius:999px;font-size:14.5px;' +
    'font-weight:600;opacity:0;transition:all .25s;z-index:9999;box-shadow:0 6px 24px rgba(0,0,0,.25);' +
    'max-width:88vw;text-align:center}' +
    '.jm-toast.ver{opacity:1;transform:translate(-50%,0)}';
  document.head.appendChild(st);

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-add]');
    if (!b) return;
    e.preventDefault();
    agregar({
      id: b.dataset.add,
      name: b.dataset.name || '',
      price: b.dataset.price,
      color: b.dataset.color || '',
      storage: b.dataset.storage || '',
      img: b.dataset.img || ''
    });
  });

  document.addEventListener('DOMContentLoaded', pintarBadge);
  if (document.readyState !== 'loading') pintarBadge();

  window.JMC = { leer: leer, contar: contar, agregar: agregar, badge: pintarBadge };
})();
