// MODO YA · demo interactiva.
// Recrea la app real (Flutter + Supabase) con datos de ejemplo y sin servidor: los cuatro roles
// comparten un mismo pedido que vive en la memoria del navegador (sessionStorage). Los textos de
// estados y botones son los de la app; nada de lo que se ve acá cobra, envía ni guarda datos reales.
(() => {
  'use strict';
  const EN = new URLSearchParams(location.search).get('lang') === 'en';
  const L = (es, en) => (EN ? en : es);
  const money = (n) => '$' + Math.round(n).toLocaleString('es-AR');
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ── Íconos (trazos propios, 24 × 24) ───────────────────────────────
  const P = {
    back: '<path d="M19 12H5M11 18l-6-6 6-6"/>',
    bell: '<path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 8 2.5 8h-17S6 15 6 9z"/><path d="M10.3 20.5a2 2 0 0 0 3.4 0"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.6-4 4.6-6 8-6s6.4 2 8 6"/>',
    userc: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="10" r="3"/><path d="M6.5 18.5c1.4-2 3.3-3 5.5-3s4.1 1 5.5 3"/>',
    home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    homef: '<path class="i-f" d="M12 2.5 2.5 10.4V20a1.5 1.5 0 0 0 1.5 1.5h5v-6.5h6v6.5h5a1.5 1.5 0 0 0 1.5-1.5v-9.6z" stroke="none" fill="currentColor"/>',
    receipt: '<path d="M6 2.5h12v19l-3-2-3 2-3-2-3 2z"/><path d="M9 7.5h6M9 11.5h6M9 15.5h4"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    pin: '<path d="M12 21.5s7-6 7-11.5a7 7 0 0 0-14 0c0 5.5 7 11.5 7 11.5z"/><circle cx="12" cy="10" r="2.5"/>',
    pinf: '<path d="M12 22s7.5-6.2 7.5-12a7.5 7.5 0 0 0-15 0c0 5.8 7.5 12 7.5 12z" fill="currentColor" stroke="none"/><circle cx="12" cy="10" r="2.6" fill="#fff" stroke="none"/>',
    chevR: '<path d="m9 6 6 6-6 6"/>',
    chevD: '<path d="m6 9 6 6 6-6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    trash: '<path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/>',
    bag: '<path d="M5.5 8h13l-1 13h-11z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    pot: '<path d="M4 11h16v2.5A6.5 6.5 0 0 1 13.5 20h-3A6.5 6.5 0 0 1 4 13.5z"/><path d="M2 11h20M8.5 7.5c0-1.5 1-1.5 1-3M12 7.5c0-1.5 1-1.5 1-3M15.5 7.5c0-1.5 1-1.5 1-3"/>',
    moto: '<circle cx="5.5" cy="16.5" r="3"/><circle cx="18.5" cy="16.5" r="3"/><path d="M8.5 16.5h6.5l2.5-6.5H14M5.5 13.5 8 9h4.5l2 4"/><path d="M13 6.5h3"/>',
    store: '<path d="M3.5 9.5 5 4h14l1.5 5.5"/><path d="M4 9.5V20h16V9.5"/><path d="M3.5 9.5h17M9.5 20v-5.5h5V20"/>',
    pkg: '<path d="m3 7.5 9-4.5 9 4.5v9L12 21l-9-4.5z"/><path d="m3 7.5 9 4.5 9-4.5M12 12v9"/>',
    navi: '<path d="M12 2.5 20 21l-8-4-8 4z"/>',
    flag: '<path d="M5.5 21V4M5.5 4h11l-2 4 2 4h-11"/>',
    support: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3.5" y="13.5" width="4" height="6" rx="1.5"/><rect x="16.5" y="13.5" width="4" height="6" rx="1.5"/>',
    star: '<path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/>',
    money: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.8"/>',
    dash: '<rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="5" rx="1.5"/><rect x="13" y="10" width="8" height="11" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/>',
    truck: '<path d="M2.5 6h11v10h-11zM13.5 10h4l3 3v3h-7"/><circle cx="6.5" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
    tune: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
    mega: '<path d="M3.5 10.5v3a1 1 0 0 0 1 1h2l5 4v-13l-5 4h-2a1 1 0 0 0-1 1z"/><path d="M15.5 9a4 4 0 0 1 0 6M18.5 6a8 8 0 0 1 0 12"/>',
    book: '<path d="M3.5 5.5A1.5 1.5 0 0 1 5 4h6v16H5a1.5 1.5 0 0 1-1.5-1.5zM13 4h6a1.5 1.5 0 0 1 1.5 1.5v13A1.5 1.5 0 0 1 19 20h-6"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    card: '<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19M6 15h4"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    grid: '<circle cx="6" cy="6" r="1.6" fill="currentColor"/><circle cx="12" cy="6" r="1.6" fill="currentColor"/><circle cx="18" cy="6" r="1.6" fill="currentColor"/><circle cx="6" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="18" cy="12" r="1.6" fill="currentColor"/><circle cx="6" cy="18" r="1.6" fill="currentColor"/><circle cx="12" cy="18" r="1.6" fill="currentColor"/><circle cx="18" cy="18" r="1.6" fill="currentColor"/>',
    route: '<circle cx="6" cy="5" r="2"/><circle cx="18" cy="19" r="2"/><path d="M6 7v6a3 3 0 0 0 3 3h3a3 3 0 0 1 3 3"/>',
    wallet: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 9.5h18M16 14h2"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.8v.2"/>',
    target: '<circle cx="12" cy="12" r="6.5"/><circle cx="12" cy="12" r="2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3"/>',
    tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8" r="1.3"/>',
    arrowR: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    refresh: '<path d="M20 12a8 8 0 1 1-2.4-5.7M20 4v5h-5"/>',
    moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
    shield: '<path d="M12 3 4.5 6v6c0 4.5 3.2 7.8 7.5 9 4.3-1.2 7.5-4.5 7.5-9V6z"/><path d="m8.5 12 2.5 2.5 4.5-4.5"/>',
    warn: '<path d="M12 3.5 2.5 20h19z"/><path d="M12 10v4.5M12 17.3v.2"/>',
    ok: '<circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.8 2.8L16.5 9.5"/>',
    fork: '<path d="M7 3v8M4.5 3v5a2.5 2.5 0 0 0 5 0V3M7 11v10M17 3c-2 0-3.5 2-3.5 5s1.5 4 3.5 4v9"/>',
  };
  const ic = (n, cls = '') => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${P[n] || ''}</svg>`;

  // ── Datos de ejemplo ───────────────────────────────────────────────
  const LOCALES = {
    cumbre: { nombre: 'Cumbre Burgers', rubro: 'Hamburguesería', cat: 'hamburguesas', foto: 'doble-cheddar', dir: 'Comandante Salas 320', tiempo: '25–35 min', secciones: [['Hamburguesas', ['doble', 'triple']], ['Para compartir', ['papas', 'pollo']]] },
    posta: { nombre: 'La Posta Pizzas', rubro: 'Pizzería', cat: 'pizzas', foto: 'pizza', dir: 'San Martín 1120', tiempo: '30–40 min', oferta: 20, secciones: [['Pizzas', ['muzza']]] },
    centro: { nombre: 'Empanadas del Centro', rubro: 'Empanadas', cat: 'empanadas', foto: 'empanadas', dir: 'Rufino Ortega 455', tiempo: '20–30 min', oferta: 15, secciones: [['Empanadas', ['docena']]] },
    cruce: { nombre: 'Lomitería El Cruce', rubro: 'Lomos y sándwiches', cat: 'lomos', foto: 'lomo', dir: 'Av. General Roca 890', tiempo: '30–45 min', secciones: [['Lomos', ['lomo']]] },
    polar: { nombre: 'Heladería Polar', rubro: 'Helados', cat: 'helados', foto: 'helado', dir: 'Saturnino Torres 120', tiempo: '15–25 min', secciones: [['Helados', ['cuarto']]] },
  };
  const PROD = {
    doble: { nombre: 'Doble cheddar', desc: 'Dos medallones, cheddar, pepinillos, lechuga y salsa de la casa', precio: 9800, foto: 'doble-cheddar', opciones: ['Tamaño', [['Simple', 0], ['Grande', 2000]]] },
    triple: { nombre: 'Triple cumbre', desc: 'Tres medallones, doble cheddar, cebolla caramelizada y panceta', precio: 12400, foto: 'triple-cumbre' },
    papas: { nombre: 'Papas fritas', desc: 'Porción grande con alioli', precio: 5200, foto: 'papas' },
    pollo: { nombre: 'Bocados de pollo', desc: 'Ocho unidades con salsa barbacoa', precio: 6900, foto: 'pollo' },
    muzza: { nombre: 'Muzzarella grande', desc: 'Salsa de tomate, muzzarella y aceitunas verdes', precio: 12000, foto: 'pizza' },
    docena: { nombre: 'Docena de empanadas', desc: 'Carne cortada a cuchillo, jamón y queso o pollo', precio: 11000, foto: 'empanadas' },
    lomo: { nombre: 'Lomo completo', desc: 'Lomo, jamón, queso, huevo, lechuga y tomate, con papas', precio: 13500, foto: 'lomo' },
    cuarto: { nombre: '1/4 kg de helado', desc: 'Hasta tres gustos', precio: 4800, foto: 'helado' },
  };
  const CATS = [['todo', 'Todo', null], ['hamburguesas', 'Hamburguesas', 'doble-cheddar'], ['pizzas', 'Pizzas', 'pizza'], ['lomos', 'Lomos', 'lomo'], ['empanadas', 'Empanadas', 'empanadas'], ['helados', 'Helados', 'helado']];
  const ENVIO = 2200, GANANCIA = 1800;
  const img = (f) => `img/${f}.webp`;
  const precioDe = (pid, localId) => { const o = LOCALES[localId]?.oferta; const p = PROD[pid].precio; return o ? Math.round((p * (100 - o)) / 100 / 50) * 50 : p; };

  // Mapa: coordenadas en píxeles de img/mapa.webp (OpenStreetMap, Malargüe, z15).
  const PT = { local: [605, 687], casa: [893, 707], rider0: [551, 452] };
  const LEG = {
    local: [[551, 452], [555, 560], [560, 688], [605, 687]],
    casa: [[605, 687], [750, 681], [893, 676], [893, 707]],
  };
  const OTROS_RIDERS = [['Damián', 452, 560, 1], ['Sol', 640, 520, 1], ['Julia', 700, 600, 0], ['Nico', 480, 770, 0]];
  const DESTINOS = [[430, 575], [760, 470], [470, 690], [650, 800]];

  // ── Estado ─────────────────────────────────────────────────────────
  const KEY = 'modoya-demo-v1';
  const fresh = () => ({
    role: 'cliente',
    scr: { cliente: 'home', local: 'pedidos', rider: 'inicio', admin: 'resumen' },
    cat: 'todo', q: '', localId: 'cumbre',
    cart: { localId: null, items: [] }, nota: '',
    order: null,
    abierto: true, agotados: {},
    ltab: 'atender', atab: 'curso',
    riderOn: true, viajes: 212, ganado: 7200, hoyViajes: 4,
    otros: [
      { code: 'MY-1049', cliente: 'Elena Prado', dir: 'Maza Norte 141', hace: 12, items: [['doble', 'Simple', 1]], total: 9800, estado: 'aceptado' },
      { code: 'MY-1050', cliente: 'Bruno Díaz', dir: 'Saturnino Torres 233', hace: 9, items: [['pollo', null, 2], ['papas', null, 1]], total: 19000, estado: 'preparacion' },
      { code: 'MY-1046', cliente: 'Lucas Vera', dir: 'Fray Luis Beltrán 77', hace: 31, items: [['triple', null, 1], ['papas', null, 1]], total: 17600, estado: 'en_camino', rider: 'Damián' },
      { code: 'MY-1047', cliente: 'Sofía Gómez', dir: 'Jorge Newbery 410', hace: 48, items: [['triple', null, 1]], total: 12400, estado: 'entregado', rider: 'Sol' },
    ],
    sheet: null,
  });
  let S;
  try { S = Object.assign(fresh(), JSON.parse(sessionStorage.getItem(KEY) || 'null') || {}); } catch { S = fresh(); }
  S.sheet = null;
  const save = () => { try { const { sheet, ...rest } = S; sessionStorage.setItem(KEY, JSON.stringify(rest)); } catch { /* sin almacenamiento: la demo igual anda */ } };

  // ── Lógica del pedido ──────────────────────────────────────────────
  const cartCount = () => S.cart.items.reduce((a, x) => a + x.qty, 0);
  const lineTotal = (x) => (precioDe(x.pid, S.cart.localId) + optPrice(x)) * x.qty;
  const optPrice = (x) => (x.opt && PROD[x.pid].opciones ? PROD[x.pid].opciones[1].find((o) => o[0] === x.opt)?.[1] || 0 : 0);
  const cartSub = () => S.cart.items.reduce((a, x) => a + lineTotal(x), 0);
  const O = () => S.order;
  const local = () => LOCALES[O()?.localId || 'cumbre'];

  function addToCart(pid, opt, qty) {
    if (S.cart.localId && S.cart.localId !== S.localId && S.cart.items.length) S.cart = { localId: null, items: [] };
    S.cart.localId = S.localId;
    const it = S.cart.items.find((x) => x.pid === pid && x.opt === opt);
    if (it) it.qty += qty; else S.cart.items.push({ pid, opt, qty });
  }
  function confirmOrder() {
    const items = S.cart.items.map((x) => ({ ...x, precio: precioDe(x.pid, S.cart.localId) + optPrice(x) }));
    const sub = items.reduce((a, x) => a + x.precio * x.qty, 0);
    S.order = { code: 'MY-1051', localId: S.cart.localId, items, sub, envio: ENVIO, total: sub + ENVIO, nota: S.nota.trim(), estado: 'enviado', env: null, code4: String(1000 + Math.floor(Math.random() * 9000)), p: 0, t: Date.now() };
    S.cart = { localId: null, items: [] }; S.nota = '';
    S.scr.cliente = 'seguimiento';
    S.ltab = 'atender';
  }
  const act = {
    aceptar: () => { O().estado = 'aceptado'; },
    preparar: () => { O().estado = 'preparacion'; },
    llamarRider: () => { O().estado = 'listo'; O().env = 'buscando'; },
    tomar: () => { O().env = 'asignado'; O().p = 0; O().legT = Date.now(); S.scr.rider = 'servicio'; },
    enLocal: () => { O().env = 'enLocal'; O().p = 1; },
    retire: () => { O().env = 'retirado'; O().estado = 'en_camino'; O().p = 0; },
    salgo: () => { O().env = 'enCamino'; O().p = 0; O().legT = Date.now(); },
    entregar: () => { O().env = 'entregado'; O().estado = 'entregado'; O().p = 1; S.viajes++; S.hoyViajes++; S.ganado += GANANCIA; S.scr.rider = 'inicio'; },
    rechazar: (motivo) => { O().estado = 'rechazado'; O().motivo = motivo || null; O().env = null; },
    abandonar: () => { O().env = 'buscando'; O().p = 0; S.scr.rider = 'inicio'; },
  };

  // Fases para la guía: qué falta, quién lo hace y cómo hacerlo solo.
  function phase() {
    const o = O();
    if (!o) return cartCount() ? 'carrito' : 'arma';
    if (o.estado === 'rechazado') return 'rechazado';
    if (o.estado === 'entregado') return 'entregado';
    if (o.env) return o.env;
    return o.estado;
  }
  const PH = {
    arma: { n: 1, role: 'cliente', t: L('Sos Martina. Elegí algo de Cumbre Burgers y armá tu pedido.', 'You are Martina. Pick something from Cumbre Burgers and build your order.') },
    carrito: { n: 2, role: 'cliente', t: L('Abrí tu pedido y confirmalo. El pago es simulado.', 'Open your order and confirm it. Payment is simulated.') },
    enviado: { n: 3, role: 'local', t: L('El pedido llegó a Cumbre Burgers. Pasá al local y aceptalo.', 'The order reached Cumbre Burgers. Switch to the restaurant and accept it.') },
    aceptado: { n: 4, role: 'local', t: L('Empezá a prepararlo.', 'Start preparing it.') },
    preparacion: { n: 5, role: 'local', t: L('Cuando esté listo, llamá a un rider.', 'When it is ready, call a rider.') },
    buscando: { n: 6, role: 'rider', t: L('A Marcos le llegó la oferta. Pasá al rider y aceptala.', 'Marcos got the offer. Switch to the rider and accept it.') },
    asignado: { n: 7, role: 'rider', t: L('Marcos va al local. Cuando llegue, tocá «Llegué al local».', 'Marcos rides to the restaurant. Tap “Llegué al local” when he arrives.') },
    enLocal: { n: 8, role: 'rider', t: L('Retirá el pedido.', 'Pick up the order.') },
    retirado: { n: 9, role: 'rider', t: L('Salí para lo de Martina.', 'Leave for Martina’s place.') },
    enCamino: { n: 10, role: 'rider', t: '' },
    entregado: { n: 11, role: null, t: L('¡Entregado! Mirá cómo lo ve cada rol o empezá de nuevo.', 'Delivered! See how each role sees it, or start over.') },
    rechazado: { n: 11, role: null, t: L('El local lo rechazó: a Martina le avisa que le devuelven el dinero.', 'The restaurant declined it: Martina is told she gets her money back.') },
  };
  const ROLE_N = { cliente: L('Cliente', 'Customer'), local: L('Local', 'Restaurant'), rider: 'Rider', admin: L('Administración', 'Admin') };

  function autoStep() {
    const ph = phase();
    const need = PH[ph].role;
    if (need && S.role !== need) S.role = need;
    switch (ph) {
      case 'arma': S.localId = 'cumbre'; addToCart('doble', 'Simple', 2); addToCart('papas', null, 1); S.scr.cliente = 'carrito'; break;
      case 'carrito': S.scr.cliente = 'carrito'; S.sheet = { t: 'pagar', auto: true }; break;
      case 'enviado': S.scr.local = 'pedidos'; S.ltab = 'atender'; act.aceptar(); toast(L('Pedido aceptado', 'Order accepted')); break;
      case 'aceptado': S.scr.local = 'pedidos'; act.preparar(); break;
      case 'preparacion': S.scr.local = 'pedidos'; act.llamarRider(); toast(L('Buscando rider…', 'Looking for a rider…')); break;
      case 'buscando': S.riderOn = true; act.tomar(); break;
      case 'asignado': act.enLocal(); break;
      case 'enLocal': act.retire(); break;
      case 'retirado': act.salgo(); break;
      case 'enCamino': S.scr.rider = 'servicio'; S.sheet = { t: 'codigo', val: O().code4.split(''), auto: true }; break;
      default: S.role = 'admin'; S.scr.admin = 'resumen';
    }
    commit();
    if (S.sheet?.t === 'pagar' && S.sheet.auto) setTimeout(pay, 700);
    if (S.sheet?.t === 'codigo' && S.sheet.auto) setTimeout(() => { if (S.sheet?.t === 'codigo' && O()?.env === 'enCamino') { act.entregar(); S.sheet = { t: 'entregado' }; commit(); } }, 900);
  }

  // ── Render ─────────────────────────────────────────────────────────
  const $ = (s, r = document) => r.querySelector(s);
  const stage = $('#stage');
  let toastMsg = '', toastT = 0;
  function toast(m) { toastMsg = m; clearTimeout(toastT); toastT = setTimeout(() => { toastMsg = ''; const t = $('.toast'); if (t) t.remove(); }, 2600); }

  function commit() { save(); render(); }

  function render() {
    // Conservar scroll y foco entre renders de la misma pantalla.
    const keyNow = S.role + ':' + S.scr[S.role];
    const scr = $('.scr', stage);
    const prev = scr ? { k: stage.dataset.k, top: scr.scrollTop } : null;
    const a = document.activeElement;
    const focusSel = a && a.dataset && a.dataset.a ? `[data-a="${a.dataset.a}"]${a.dataset.v != null ? `[data-v="${CSS.escape(a.dataset.v)}"]` : ''}` : null;

    renderBar();
    renderGuide();
    const mobile = S.role === 'cliente' || S.role === 'rider';
    const view = { cliente: vCliente, local: vLocal, rider: vRider, admin: vAdmin }[S.role]();
    stage.innerHTML = (mobile ? aside() : '') + `<section class="app ${mobile ? 'app-m' : 'app-d'}" aria-label="${esc(L('App de MODO YA · ', 'MODO YA app · ') + ROLE_N[S.role])}">${view}${sheet()}${toastMsg ? `<div class="toast" role="status">${esc(toastMsg)}</div>` : ''}</section>`;
    stage.dataset.k = keyNow;
    const nscr = $('.scr', stage);
    if (nscr && prev && prev.k === keyNow) nscr.scrollTop = prev.top;
    if (focusSel) { const f = $(focusSel, stage) || $(focusSel); if (f) f.focus({ preventScroll: true }); }
    if (S.sheet && !document.activeElement?.closest('.sheet')) { const f = $('.sheet [data-first]', stage) || $('.sheet button, .sheet input', stage); if (f) f.focus(); }
    initMaps();
    loop();
  }

  function renderBar() {
    const ph = phase();
    const need = PH[ph].role;
    $('#roles').innerHTML = ['cliente', 'local', 'rider', 'admin'].map((r) => `<button type="button" data-a="role" data-v="${r}" aria-pressed="${S.role === r}">${need === r && S.role !== r ? '<span class="dot" aria-hidden="true"></span>' : ''}${ROLE_N[r]}${need === r && S.role !== r ? `<span class="sr"> ${L('(te toca acá)', '(your turn here)')}</span>` : ''}</button>`).join('');
  }
  function renderGuide() {
    const ph = phase(); const g = PH[ph];
    let t = g.t;
    if (ph === 'enCamino') t = L(`Pedile a Martina el código de 4 números: lo ve en su app (es ${O().code4}).`, `Ask Martina for the 4-digit code: she sees it in her app (it is ${O().code4}).`);
    if (ph === 'buscando' && !S.riderOn) t = L('Marcos está desconectado: conectalo para que le llegue la oferta.', 'Marcos is offline: connect him so the offer reaches him.');
    let btns = '';
    if (g.role && S.role !== g.role) btns = `<button type="button" class="g1" data-a="role" data-v="${g.role}">${L('Ir a', 'Go to')} ${ROLE_N[g.role]} ${ic('arrowR', 'i-s')}</button><button type="button" class="g2" data-a="auto">${L('Hacelo por mí', 'Do it for me')}</button>`;
    else if (g.role) btns = `<button type="button" class="g1" data-a="auto">${L('Hacelo por mí', 'Do it for me')} ${ic('arrowR', 'i-s')}</button>`;
    else btns = (S.role !== 'admin' ? `<button type="button" class="g1" data-a="role" data-v="admin">${L('Ver Administración', 'See Admin')}</button>` : '') + `<button type="button" class="g2" data-a="reset">${ic('refresh', 'i-s')} ${L('Empezar de nuevo', 'Start over')}</button>`;
    $('#guide').innerHTML = `<i class="gbar" aria-hidden="true" style="width:${g.n <= 10 ? (g.n - 1) * 10 : 100}%"></i><div class="gt"><b>${g.n <= 10 ? L(`Paso ${g.n} de 10`, `Step ${g.n} of 10`) : L('Listo', 'Done')}</b> <span>${esc(t)}</span></div><div class="ga">${btns}</div>`;
  }

  const STEPS = [
    ['cliente', L('Martina arma el pedido', 'Martina builds the order')], ['cliente', L('Lo confirma y paga', 'Confirms and pays')],
    ['local', L('El local lo acepta', 'Restaurant accepts')], ['local', L('Lo empieza a preparar', 'Starts preparing')], ['local', L('Llama a un rider', 'Calls a rider')],
    ['rider', L('Marcos toma el envío', 'Marcos takes the delivery')], ['rider', L('Llega al local', 'Arrives at the restaurant')], ['rider', L('Retira el pedido', 'Picks it up')], ['rider', L('Sale para lo de Martina', 'Leaves for Martina’s')], ['rider', L('Entrega con el código', 'Delivers with the code')],
  ];
  function aside() {
    const n = PH[phase()].n;
    const who = S.role === 'cliente'
      ? [L('Martina pide desde su casa', 'Martina orders from home'), L('Elige, paga y sigue su pedido en el mapa, sin llamar a nadie.', 'She chooses, pays and follows the order on the map without calling anyone.')]
      : [L('Marcos reparte en moto', 'Marcos delivers by motorbike'), L('Una acción por pantalla: ir, retirar, salir, entregar.', 'One action per screen: go, pick up, leave, deliver.')];
    return `<aside class="aside"><div class="ov">${ROLE_N[S.role]}</div><h2>${who[0]}</h2><p>${who[1]}</p><ol>${STEPS.map(([r, s], i) => `<li class="${i + 1 < n ? 'done' : i + 1 === n ? 'on' : ''}"><i>${i + 1 < n ? '✓' : i + 1}</i><span>${s} <span class="muted small">· ${ROLE_N[r]}</span></span></li>`).join('')}</ol>
    <p class="fine">${L('Recreación interactiva de la app real, con sus textos y su diseño, y con datos de ejemplo: no se cobra ni se envía nada. La app está hecha en Flutter con Supabase.', 'Interactive recreation of the real app, with its copy and design and sample data: nothing is charged or sent. The app is built in Flutter with Supabase.')}</p></aside>`;
  }

  // ── Cliente ────────────────────────────────────────────────────────
  function vCliente() {
    const s = S.scr.cliente;
    if (s === 'local') return cLocal();
    if (s === 'carrito') return cCarrito();
    if (s === 'seguimiento' && O()) return cSeguimiento();
    if (s === 'pedidos') return cPedidos();
    if (s === 'perfil') return cPerfil();
    return cHome();
  }
  function cNav(cur) {
    const o = O(); const act1 = o && !['entregado', 'rechazado'].includes(o.estado);
    const b = (k, icn, lb, n) => `<button type="button" data-a="cnav" data-v="${k}" ${cur === k ? 'aria-current="page"' : ''} aria-label="${lb}">${ic(icn)}<span>${lb}</span>${n ? `<i class="n">${n}</i>` : ''}</button>`;
    return `<nav class="nav" aria-label="Menú">${b('home', 'home', 'Inicio')}${b('pedidos', 'receipt', 'Pedidos', act1 ? 1 : 0)}${b('perfil', 'userc', 'Perfil')}</nav>`;
  }
  function header(addr, initials) {
    return `<div class="ah"><span class="logo"><img src="img/logo.webp" alt=""></span><span class="nm">MODO YA</span><span class="addr">${ic('pinf')}<span class="t">${addr}</span>${ic('chevD', 'i-s')}</span><span class="grow"></span><button type="button" class="ic-btn" data-a="nada" aria-label="Avisos">${ic('bell')}</button><span class="av" aria-hidden="true">${initials}</span></div>`;
  }
  function cHome() {
    const q = S.q.trim().toLowerCase();
    const list = Object.entries(LOCALES).filter(([, l]) => (S.cat === 'todo' || l.cat === S.cat) && (!q || (l.nombre + ' ' + l.rubro + ' ' + l.secciones.flatMap((x) => x[1]).map((p) => PROD[p].nombre).join(' ')).toLowerCase().includes(q)));
    const o = O();
    const live = o && !['entregado', 'rechazado'].includes(o.estado);
    return `<div class="scr pb-nav">${header('Illescas 640', 'MR')}
    <div class="pad stack" style="padding-top:10px">
      <div><div class="ov">Malargüe</div><h1 class="t-d" style="margin-top:6px">Hola, Martina</h1><p class="sub">¿Qué pedimos hoy?</p></div>
      <label class="search">${ic('search')}<span class="sr">Buscar</span><input type="search" placeholder="¿Qué se te antoja hoy?" value="${esc(S.q)}" data-in="q" autocomplete="off"></label>
      ${live ? `<button type="button" class="cur" data-a="cnav" data-v="seguimiento"><span class="round">${ic(o.estado === 'en_camino' ? 'moto' : 'pot')}</span><span class="grow"><b class="small" style="color:var(--y-ink)">${o.code}</b><b style="display:block;font:600 17px var(--f-t)">${trackTitle(o)}</b><span class="small muted">${esc(local().nombre)}</span></span>${ic('chevR')}</button>` : ''}
      <div class="banner"><div><b>El mejor sabor,<br>en tu casa</b><span>Delivery rápido, simple y local</span></div><img src="img/logo.webp" alt=""></div>
      <button type="button" class="lst" data-a="mandado"><span class="round">${ic('moto')}</span><span class="grow"><b style="display:block">¿Necesitás un mandado?</b><span class="small muted">Un rider te retira algo y te lo lleva</span></span>${ic('chevR')}</button>
      <h2 class="t-h" style="margin-top:22px">¿Qué comemos?</h2>
      <div class="cats" role="group" aria-label="Categorías">${CATS.map(([k, n, f]) => `<button type="button" data-a="cat" data-v="${k}" aria-pressed="${S.cat === k}"><span class="ci">${f ? `<img src="${img(f)}" alt="">` : ic('grid')}</span><span class="t">${n}</span></button>`).join('')}</div>
      ${S.cat === 'todo' && !q ? `<h2 class="t-h" style="margin-top:14px">Ofertas de hoy</h2><p class="sub" style="margin-top:2px">Descuentos que pusieron los locales</p>
      <div class="offers">${['posta', 'centro'].map((id) => `<button type="button" class="offer" data-a="openLocal" data-v="${id}"><span class="im" style="display:block"><img src="${img(LOCALES[id].foto)}" alt=""><span class="tag">${ic('tag', 'i-s')}${LOCALES[id].oferta}% OFF</span></span><span class="tx" style="display:block"><b>${LOCALES[id].nombre}</b><span>${LOCALES[id].rubro}</span></span></button>`).join('')}</div>` : ''}
      <h2 class="t-h" style="margin-top:14px">${q || S.cat !== 'todo' ? 'Resultados' : 'Locales abiertos'}</h2>
      ${list.length ? list.map(([id, l]) => { const cerrado = id === 'cumbre' && !S.abierto; return `<button type="button" class="loc${cerrado ? ' closed' : ''}" data-a="openLocal" data-v="${id}"><span class="im"><img src="${img(l.foto)}" alt=""></span><span class="grow"><b>${l.nombre}</b><span class="small muted">${l.rubro}</span><span class="small" style="display:flex;gap:10px;margin-top:4px">${cerrado ? '<span class="chip chip-bad">Cerrado ahora</span>' : `<span>${ic('clock', 'i-s')} ${l.tiempo}</span><span class="muted">Envío ${money(ENVIO)}</span>`}</span></span>${l.oferta ? `<span class="chip chip-y">${l.oferta}% OFF</span>` : ''}</button>`; }).join('') : `<p class="empty">No encontramos nada con «${esc(S.q)}».</p>`}
    </div></div>${cNav('home')}`;
  }
  function cLocal() {
    const id = S.localId; const l = LOCALES[id];
    const cerrado = id === 'cumbre' && !S.abierto;
    const inCart = S.cart.localId === id ? cartCount() : 0;
    return `<div class="scr" style="padding-bottom:${inCart ? 96 : 24}px"><div class="cover"><img src="${img(l.foto)}" alt=""><button type="button" class="ic-btn" data-a="cnav" data-v="home" aria-label="Volver">${ic('back')}</button></div>
      <div class="lh"><div class="ov">${l.rubro}</div><h1 class="t-d" style="margin-top:6px">${l.nombre}</h1>
      <p class="sub">${cerrado ? '<span class="chip chip-bad">Cerrado ahora · no está tomando pedidos</span>' : `<span class="chip chip-ok">Abierto</span> · ${l.tiempo} · Envío ${money(ENVIO)}`}</p>
      ${l.oferta ? `<p class="small" style="margin:10px 0 0"><span class="chip chip-y">${ic('tag', 'i-s')} ${l.oferta}% OFF en todo el menú</span></p>` : ''}</div>
      <div class="pad stack" style="padding-top:8px">${l.secciones.map(([sec, ids]) => `<h2 class="t-h" style="margin-top:14px">${sec}</h2>${ids.map((pid) => prodRow(pid, id, cerrado)).join('')}`).join('')}</div></div>
      ${inCart ? `<div class="cartbar"><button type="button" class="btn" data-a="cnav" data-v="carrito"><span class="row">${ic('bag')} Ver pedido (${inCart})</span><b>${money(cartSub())}</b></button></div>` : ''}`;
  }
  function prodRow(pid, id, cerrado) {
    const p = PROD[pid]; const off = !!S.agotados[pid] && id === 'cumbre';
    const pr = precioDe(pid, id);
    return `<button type="button" class="prod${off ? ' off' : ''}" data-a="prod" data-v="${pid}" ${off || cerrado ? 'aria-disabled="true"' : ''}><span class="im"><img src="${img(p.foto)}" alt=""></span><span class="grow"><b style="display:block">${p.nombre}</b><span class="ds">${p.desc}</span><span style="display:block;margin-top:4px">${off ? '<span class="chip">Sin stock por hoy</span>' : `<span class="price">${money(pr)}</span>${pr !== p.precio ? `<span class="old">${money(p.precio)}</span>` : ''}${p.opciones ? ' <span class="small muted">· 2 opciones</span>' : ''}`}</span></span>${off || cerrado ? '' : `<span class="add" aria-hidden="true">${ic('plus')}</span>`}</button>`;
  }
  function cCarrito() {
    const items = S.cart.items; const l = LOCALES[S.cart.localId || S.localId];
    if (!items.length) return `<div class="scr">${pageHead('Tu pedido', 'Todavía está vacío', null, 'home')}<div class="pad"><p class="empty">Elegí algo de un local para empezar.</p><button type="button" class="btn btn-w" data-a="openLocal" data-v="cumbre">Ver Cumbre Burgers</button></div></div>`;
    const cerrado = S.cart.localId === 'cumbre' && !S.abierto;
    return `<div class="scr">${pageHead('Tu pedido', 'Revisá y confirmá', l.nombre, 'local')}
    <div class="pad stack" style="padding-top:4px">
      <div class="row between"><h2 class="t-h">Productos (${cartCount()})</h2><button type="button" class="lnk" data-a="openLocal" data-v="${S.cart.localId}">Agregar más</button></div>
      <div class="card" style="padding:14px">${items.map((x, i) => `${i ? '<hr class="hr">' : ''}<div class="row" style="align-items:flex-start"><span class="im" style="width:62px;height:62px;border-radius:14px;overflow:hidden;background:#f6efe0;flex:none"><img src="${img(PROD[x.pid].foto)}" alt="" style="width:100%;height:100%;object-fit:cover"></span><div class="grow"><div class="row between"><b>${PROD[x.pid].nombre}</b><b>${money(lineTotal(x))}</b></div>${x.opt ? `<div class="small muted">${x.opt}</div>` : ''}<div class="qty" style="margin-top:8px"><button type="button" data-a="qty" data-v="${i}:-1" aria-label="${x.qty === 1 ? 'Quitar' : 'Uno menos'}">${ic(x.qty === 1 ? 'trash' : 'minus', 'i-s')}</button><b aria-live="polite">${x.qty}</b><button type="button" data-a="qty" data-v="${i}:1" aria-label="Uno más">${ic('plus', 'i-s')}</button></div></div></div>`).join('')}</div>
      <div class="row between" style="margin-top:20px"><h2 class="t-h">Dirección de entrega</h2><button type="button" class="lnk" data-a="nada">Cambiar</button></div>
      <div class="card" style="padding:14px"><div class="row"><span style="color:var(--y)">${ic('homef')}</span><b class="grow">Illescas 640</b><span class="chip">Casa</span></div><p class="small muted" style="margin:4px 0 12px 34px">"Portón verde"</p>${mapHtml('c-cart', 130, { fit: ['casa'], zoom: 1.4 })}</div>
      <h2 class="t-h" style="margin-top:20px">Nota (opcional)</h2>
      <label class="search" style="align-items:flex-start"><span class="sr">Nota para el local</span><textarea data-in="nota" rows="2" placeholder="Ej.: el timbre anda, tocar el de la derecha" style="border:0;outline:0;resize:none;width:100%;padding:12px 0;background:transparent">${esc(S.nota)}</textarea></label>
      <h2 class="t-h" style="margin-top:20px">Pago</h2>
      <div class="card row" style="padding:14px">${ic('card')}<span class="grow"><b style="display:block">Tarjeta</b><span class="small muted">Con Mercado Pago, dentro de la app</span></span><span class="chip chip-ys">Simulado</span></div>
      <div class="soft" style="padding:14px"><div class="li"><span>Productos</span><span>${money(cartSub())}</span></div><div class="li"><span>Envío</span><span>${money(ENVIO)}</span></div></div>
    </div></div>
    <div class="foot"><div class="row between" style="margin-bottom:10px"><b class="t-m">Total</b><b class="price" style="font:700 24px var(--f-t)">${money(cartSub() + ENVIO)}</b></div><button type="button" class="btn btn-w" data-a="confirmar" ${cerrado ? 'disabled' : ''}>${ic('bag')} ${cerrado ? 'El local cerró' : 'Confirmar pedido'}</button></div>`;
  }
  function pageHead(t, sub, ov, back) {
    return `<div class="ph"><button type="button" class="ic-btn" data-a="cnav" data-v="${back}" aria-label="Volver">${ic('back')}</button><div>${ov ? `<div class="ov">${esc(ov)}</div>` : ''}<h1 class="t-d" style="font-size:28px;margin-top:2px">${t}</h1><p class="sub">${sub}</p></div></div>`;
  }
  function trackTitle(o) { return trackTxt(o)[0]; }
  function trackTxt(o) {
    const lc = LOCALES[o.localId].nombre;
    switch (o.estado) {
      case 'enviado': return ['Enviado al local', `Esperando que ${lc} lo acepte. Si no responde en 15 minutos, te devolvemos todo.`];
      case 'aceptado': return ['Pedido aceptado', `${lc} ya lo tiene.`];
      case 'preparacion': return ['En preparación', 'Lo están preparando.'];
      case 'listo': return o.env === 'buscando' ? ['Listo, buscando rider', 'Le estamos avisando al rider más cercano.'] : ['Marcos va a buscarlo', 'En unos minutos sale para tu casa.'];
      case 'en_camino': return ['En camino', 'Marcos va para tu casa.'];
      case 'entregado': return ['Entregado', '¡Que lo disfrutes!'];
      case 'rechazado': return ['El local no pudo tomarlo', o.motivo || 'Te devolvemos el dinero.'];
    }
    return ['', ''];
  }
  const etaMin = (o) => ({ enviado: 32, aceptado: 28, preparacion: 22, listo: o.env === 'buscando' ? 16 : 14 - Math.round(o.p * 4) }[o.estado] ?? (o.estado === 'en_camino' ? (o.env === 'enCamino' ? Math.max(1, Math.ceil(8 * (1 - o.p))) : 9) : 0));
  function cSeguimiento() {
    const o = O(); const [tt, tb] = trackTxt(o);
    const cur = { enviado: -1, aceptado: 0, preparacion: 1, listo: 1, en_camino: 2, entregado: 3 }[o.estado] ?? -1;
    const st = [['check', 'Confirmado'], ['pot', 'En cocina'], ['moto', 'En camino'], ['home', 'Entregado']];
    const rider = o.env && o.env !== 'buscando';
    const fit = rider && o.env !== 'entregado' ? ['casa', 'local', 'rider'] : ['casa', 'local'];
    return `<div class="scr">${pageHead('Tu pedido', 'Se actualiza solo', LOCALES[o.localId].nombre, 'home')}
    <div class="pad stack" style="padding-top:4px">
      ${o.estado !== 'rechazado' ? mapHtml('c-track', 220, { fit, route: rider && ['asignado', 'enLocal', 'retirado', 'enCamino'].includes(o.env) ? (['retirado', 'enCamino'].includes(o.env) ? 'casa' : 'local') : null, rider, labels: {} }) : ''}
      <div class="row between"><span class="row" style="gap:8px"><span class="dotl" style="width:10px;height:10px;border-radius:50%;background:${o.estado === 'rechazado' ? 'var(--bad)' : o.estado === 'entregado' ? 'var(--ok)' : 'var(--y)'}"></span><span class="chip ${o.estado === 'rechazado' ? 'chip-bad' : o.estado === 'entregado' ? 'chip-ok' : 'chip-y'}">${tt}</span></span><span class="small muted" style="font-weight:600">Pedido ${o.code}</span></div>
      ${['entregado', 'rechazado'].includes(o.estado) ? `<p class="t-h" style="margin:0">${esc(tb)}</p>` : `<div><div class="eta" data-eta>~${etaMin(o)}<small>min</small></div><p class="sub" style="margin-top:6px">${esc(tb)}</p></div>`}
      ${o.estado !== 'rechazado' ? `<ol class="steps" style="margin:0">${st.map(([i, n], k) => `<li class="${k <= cur ? 'on' : ''}"${k === cur && o.estado !== 'entregado' ? ' aria-current="step"' : ''}><span class="c">${ic(k < cur || o.estado === 'entregado' ? 'check' : i)}</span>${n}</li>`).join('')}</ol>` : ''}
      ${rider && o.estado !== 'entregado' ? `<div class="codebox"><span class="round" style="width:42px;height:42px;border-radius:50%;background:var(--y);display:grid;place-items:center">${ic('shield')}</span><div><div class="ov">Código de entrega</div><b>${o.code4.split('').join(' ')}</b><div class="small" style="color:var(--y-ink)">Decile este código al rider cuando te entregue.</div></div></div>
      <div class="card row" style="padding:14px"><span class="av">M</span><span class="grow"><b style="display:block">Marcos</b><span class="small muted">Moto · ★ 4.9</span></span><span class="chip chip-ys">Tu rider</span></div>` : ''}
      <details class="card det" ${o.estado === 'entregado' ? 'open' : ''}><summary>${ic('receipt')}<span class="grow"><b style="display:block">Detalle del pedido</b><span class="small muted">${o.items.reduce((a, x) => a + x.qty, 0)} productos · ${money(o.total)}</span></span><span class="chev">${ic('chevD')}</span></summary><div class="body">${o.items.map((x) => `<div class="li"><span>${x.qty}× ${PROD[x.pid].nombre}${x.opt ? ` <span class="muted">(${x.opt})</span>` : ''}</span><span>${money(x.precio * x.qty)}</span></div>`).join('')}<div class="li"><span>Envío</span><span>${money(o.envio)}</span></div><div class="li tot"><span>Total</span><span>${money(o.total)}</span></div>${o.nota ? `<p class="note" style="margin:10px 0 0">Nota: ${esc(o.nota)}</p>` : ''}</div></details>
      <div class="soft row" style="padding:14px"><span style="color:var(--y-ink)">${ic('support')}</span><span class="grow small">¿Algo salió mal con este pedido?</span><button type="button" class="btn btn-g btn-s" data-a="reclamar">${ic('flag', 'i-s')} Reclamar</button></div>
    </div></div>`;
  }
  function cPedidos() {
    const o = O();
    const row = (code, lc, tot, st, cls, go) => `<button type="button" class="loc" ${go ? `data-a="cnav" data-v="seguimiento"` : 'data-a="nada"'}><span class="im">${ic('receipt')}</span><span class="grow"><b>${lc}</b><span class="small muted">${code} · ${money(tot)}</span></span><span class="chip ${cls}">${st}</span></button>`;
    return `<div class="scr pb-nav"><div class="ph"><div><h1 class="t-d" style="font-size:28px">Tus pedidos</h1><p class="sub">Los activos y los anteriores</p></div></div><div class="pad stack" style="padding-top:0">
      ${o ? row(o.code, LOCALES[o.localId].nombre, o.total, trackTitle(o), o.estado === 'entregado' ? 'chip-ok' : o.estado === 'rechazado' ? 'chip-bad' : 'chip-y', true) : '<p class="empty">Todavía no hiciste un pedido en esta demo.</p>'}
      <h2 class="t-h" style="margin-top:18px">Anteriores</h2>${row('MY-0987', 'La Posta Pizzas', 14300, 'Entregado', 'chip-ok')}${row('MY-0942', 'Cumbre Burgers', 17600, 'Entregado', 'chip-ok')}</div></div>${cNav('pedidos')}`;
  }
  function cPerfil() {
    return `<div class="scr pb-nav"><div class="ph"><span class="av" style="width:64px;height:64px;font-size:22px">MR</span><div><h1 class="t-d" style="font-size:28px">Martina Ríos</h1><p class="sub">Cliente · Malargüe</p></div></div><div class="pad stack" style="padding-top:0">
      <div class="card" style="padding:14px"><div class="row">${ic('home')}<span class="grow"><b style="display:block">Illescas 640</b><span class="small muted">Casa · "Portón verde"</span></span></div></div>
      <div class="card" style="padding:14px"><div class="row">${ic('card')}<span class="grow"><b style="display:block">Pagos con tarjeta</b><span class="small muted">Mercado Pago, dentro de la app</span></span></div></div>
      <p class="info">${ic('info', 'i-s')}<span>${L('Perfil de ejemplo para la demo.', 'Sample profile for the demo.')}</span></p></div></div>${cNav('perfil')}`;
  }

  // ── Local ──────────────────────────────────────────────────────────
  const LNAV = [['inicio', 'home', 'Inicio'], ['pedidos', 'receipt', 'Pedidos'], ['dinero', 'money', 'Dinero'], ['campanias', 'mega', 'Campañas'], ['menu', 'book', 'Menú'], ['envios', 'moto', 'Envíos'], ['milocal', 'store', 'Mi local']];
  function localOrders() {
    const mine = O() && O().localId === 'cumbre' ? [{ ...O(), cliente: 'Martina Ríos', dir: 'Illescas 640', hace: 0, mine: true, items: O().items.map((x) => [x.pid, x.opt, x.qty]) }] : [];
    return [...mine, ...S.otros];
  }
  function vLocal() {
    const s = S.scr.local; const os = localOrders();
    const nuevos = os.filter((o) => o.estado === 'enviado').length;
    const nav = LNAV.map(([k, i, n]) => `<button type="button" data-a="lnav" data-v="${k}" ${s === k ? 'aria-current="page"' : ''}>${ic(i)}${n}${k === 'pedidos' && nuevos ? `<span class="n">${nuevos}</span>` : ''}</button>`).join('');
    return `<div class="side"><div class="brand"><span class="logo"><img src="img/logo.webp" alt=""></span><div><b>MODO YA</b><em>LOCAL</em><small>Cumbre Burgers</small></div></div><nav aria-label="Secciones del local">${nav}</nav></div>
    <div class="main"><div class="top"><button type="button" class="status${S.abierto ? '' : ' off'}" data-a="abrir" aria-pressed="${S.abierto}"><span class="led"></span>${S.abierto ? 'Recibiendo pedidos' : 'Cerrado: no recibe pedidos'}</button><span class="grow"></span><button type="button" class="ic-btn" data-a="nada" aria-label="Avisos">${ic('bell')}</button><button type="button" class="ic-btn" data-a="nada" aria-label="Modo oscuro">${ic('moon')}</button><div class="who"><span><b>Cumbre Burgers</b>cumbre</span><span class="av">CB</span></div></div>
    <div class="mnav" role="group" aria-label="Secciones del local">${LNAV.map(([k, , n]) => `<button type="button" data-a="lnav" data-v="${k}" ${s === k ? 'aria-current="page"' : ''}>${n}${k === 'pedidos' && nuevos ? ` (${nuevos})` : ''}</button>`).join('')}</div>
    <div class="scr"><div class="dpad">${s === 'menu' ? lMenu() : lPedidos(os)}</div></div></div>`;
  }
  function lPedidos(os) {
    const atender = os.filter((o) => ['enviado', 'aceptado', 'preparacion', 'listo'].includes(o.estado));
    const camino = os.filter((o) => o.estado === 'en_camino');
    const cerr = os.filter((o) => ['entregado', 'rechazado'].includes(o.estado));
    const tab = (k, n, c) => `<button type="button" data-a="ltab" data-v="${k}" aria-pressed="${S.ltab === k}">${n} (${c})</button>`;
    let body = '';
    if (S.ltab === 'atender') {
      const grupos = [['Nuevos', 'bell', ['enviado']], ['En cocina', 'pot', ['aceptado', 'preparacion']], ['Listos', 'pkg', ['listo']]];
      body = grupos.map(([g, i, est]) => { const l = atender.filter((o) => est.includes(o.estado)); return l.length ? `<div class="grp">${ic(i)} ${g}<span class="cnt">${l.length}</span></div><div class="orders">${l.map(orderCard).join('')}</div>` : ''; }).join('') || '<p class="empty">No hay pedidos por atender. Cuando entre uno, suena y aparece acá.</p>';
    } else body = `<div class="orders" style="margin-top:14px">${(S.ltab === 'camino' ? camino : cerr).map(orderCard).join('') || '<p class="empty">Nada por acá.</p>'}</div>`;
    return `<div class="ov">En vivo</div><h1 class="t-d" style="margin-top:6px">Pedidos</h1><p class="sub">Los que te hacen desde la app. Suenan apenas llegan.</p>
    <div class="tabs" role="group" aria-label="Filtrar pedidos">${tab('atender', 'Por atender', atender.length)}${tab('camino', 'En camino', camino.length)}${tab('cerrados', 'Cerrados', cerr.length)}</div>${body}`;
  }
  function orderCard(o) {
    const chip = { enviado: ['Nuevo', 'chip-y'], aceptado: ['Aceptado', ''], preparacion: ['En preparación', ''], listo: [o.env === 'buscando' ? 'Buscando rider…' : o.env === 'enLocal' ? `${o.rider || 'Marcos'} llegó` : `${o.rider || 'Marcos'} va a buscarlo`, 'chip-ys'], en_camino: [`En camino con ${o.rider || 'Marcos'}`, 'chip-ys'], entregado: ['Entregado', 'chip-ok'], rechazado: ['Rechazado', 'chip-bad'] }[o.estado];
    const btn = {
      enviado: `<div class="row"><button type="button" class="btn btn-g grow" data-a="lrech" data-v="${o.code}">Rechazar</button><button type="button" class="btn grow" data-a="lacc" data-v="${o.code}">${ic('check')} Aceptar pedido</button></div>`,
      aceptado: `<button type="button" class="btn btn-w" data-a="lprep" data-v="${o.code}">${ic('pot')} Empezar a preparar</button>`,
      preparacion: `<button type="button" class="btn btn-w" data-a="llist" data-v="${o.code}">${ic('moto')} Listo: llamar rider</button>`,
    }[o.estado] || '';
    const hace = o.mine ? (o.estado === 'entregado' ? 'hace un rato' : 'recién') : `hace ${o.hace} min`;
    return `<article class="card oc${o.mine && o.estado === 'enviado' ? ' new' : ''}"><div class="row" style="gap:8px"><span class="chip chip-k">${o.code}</span><span class="chip ${chip[1]}">${chip[0]}</span></div>
      <div class="row between" style="margin-top:10px;align-items:flex-start"><div><b class="t-m">${o.cliente}</b><div class="small muted">${hace} · ${o.dir}</div></div><b class="price">${money(o.mine ? o.sub : o.total)}</b></div>
      <div class="its">${o.items.map(([pid, opt, q]) => `<div><em>${q}×</em><span>${PROD[pid].nombre}${opt ? `<small>Tamaño: ${opt}</small>` : ''}</span></div>`).join('')}</div>
      ${o.nota ? `<div class="note">Nota: ${esc(o.nota)}</div>` : ''}${o.estado === 'rechazado' && o.motivo ? `<div class="note">Motivo: ${esc(o.motivo)}</div>` : ''}${btn}</article>`;
  }
  function lMenu() {
    const ids = LOCALES.cumbre.secciones.flatMap((x) => x[1]);
    return `<div class="ov">Catálogo</div><h1 class="t-d" style="margin-top:6px">Menú</h1><p class="sub">${ids.length} productos · ${L('Lo que apagues acá deja de poder pedirse en la app del cliente.', 'Anything you switch off here can no longer be ordered in the customer app.')}</p>
    ${LOCALES.cumbre.secciones.map(([sec, list]) => `<div class="grp">${sec}<span class="muted small" style="font-family:var(--f-b);font-weight:500">${list.length}</span></div><div class="mgrid">${list.map((pid) => { const p = PROD[pid]; const on = !S.agotados[pid]; return `<div class="card mcard"><div class="im"><img src="${img(p.foto)}" alt=""></div><div class="tx"><b style="display:block">${p.nombre}</b><span class="ds small muted" style="display:block;min-height:38px">${p.desc}</span><div class="row between" style="margin-top:8px"><div><b class="price" style="font-size:18px">${money(p.precio)}</b>${p.opciones ? '<div class="small muted">2 opciones</div>' : ''}</div><span class="row small" style="gap:8px">${on ? 'Hay' : 'No hay'}<button type="button" class="sw" role="switch" aria-checked="${on}" data-a="stock" data-v="${pid}" aria-label="${p.nombre}: ${on ? 'hay' : 'no hay'}"></button></span></div></div></div>`; }).join('')}</div>`).join('')}`;
  }

  // ── Rider ──────────────────────────────────────────────────────────
  function vRider() {
    const o = O();
    const enCurso = o && o.env && !['buscando', 'entregado'].includes(o.env);
    if (S.scr.rider === 'servicio' && enCurso) return rServicio();
    if (S.scr.rider === 'dinero') return rDinero();
    return rInicio();
  }
  function rNav(cur) {
    const b = (k, icn, lb) => `<button type="button" data-a="rnav" data-v="${k}" ${cur === k ? 'aria-current="page"' : ''} aria-label="${lb}">${ic(icn)}<span>${lb}</span></button>`;
    return `<nav class="nav" aria-label="Menú">${b('inicio', 'moto', 'Inicio')}${b('envios', 'truck', 'Envíos')}${b('dinero', 'money', 'Dinero')}${b('perfil', 'userc', 'Perfil')}</nav>`;
  }
  function rInicio() {
    const o = O();
    const oferta = o && o.env === 'buscando' && S.riderOn;
    const enCurso = o && o.env && !['buscando', 'entregado'].includes(o.env);
    const sub = enCurso ? { asignado: `Andá a retirarlo a ${local().dir}`, enLocal: 'Retirá el pedido en el local', retirado: 'Salí para Illescas 640', enCamino: 'Llevalo a Illescas 640' }[o.env] : '';
    return `<div class="scr pb-nav"><div class="ah"><span class="logo"><img src="img/logo.webp" alt=""></span><span class="nm">MODO YA</span><span class="addr">${ic('pinf')}<span class="t">Malargüe</span>${ic('chevD', 'i-s')}</span><span class="grow"></span><button type="button" class="ic-btn" data-a="nada" aria-label="Avisos">${ic('bell')}</button><span class="av" aria-hidden="true">${ic('user', 'i-s')}</span></div>
    <div class="pad stack" style="padding-top:10px">
      <div class="dark"><div class="row between"><span class="chip">${S.riderOn ? '● CONECTADO' : '○ DESCONECTADO'}</span><button type="button" class="lnk" style="color:#fff" data-a="conectar">${S.riderOn ? 'Desconectarme' : 'Conectarme'}</button></div><h1 class="t-d" style="margin-top:16px">Hola, Marcos</h1><p class="muted" style="margin:6px 0 0">${S.riderOn ? 'Tu ubicación se comparte solo mientras estás conectado.' : 'Conectate para que te lleguen envíos.'}</p></div>
      ${S.riderOn ? `<p class="okline">${ic('target', 'i-s')} Ubicación enviada</p>` : ''}
      ${oferta ? `<div class="offer-card" role="alert"><div class="row between"><span class="ov">Nuevo envío</span><b class="price" style="font:700 22px var(--f-t)">${money(GANANCIA)}</b></div>
        <div class="stop" style="margin-top:12px"><span class="round">${ic('fork', 'i-s')}</span><div><div class="ov" style="font-size:10.5px">Retiro</div><b>${local().nombre}</b><div class="small muted">${local().dir}</div></div></div>
        <div class="stop"><span class="round k">${ic('home', 'i-s')}</span><div><div class="ov" style="font-size:10.5px">Entrega</div><b>Barrio Este · 1,9 km</b><div class="small muted">La dirección y el cliente se ven cuando aceptás.</div></div></div>
        <div class="row" style="margin-top:14px"><button type="button" class="btn btn-g grow" data-a="nada">Ahora no</button><button type="button" class="btn grow" data-a="tomar">Aceptar envío</button></div></div>` : ''}
      <h2 class="t-h" style="margin-top:18px">Tu envío en curso</h2>
      ${enCurso ? `<button type="button" class="cur" data-a="rnav" data-v="servicio"><span class="round">${ic('pinf')}</span><span class="grow"><b class="small" style="color:var(--y-ink)">${o.code}</b><b style="display:block;font:600 19px var(--f-t)">${local().nombre}</b><span class="small">${sub}</span></span>${ic('chevR')}</button>` : `<p class="empty" style="padding:22px">${S.riderOn ? 'Ninguno por ahora. Cuando un local pida rider, te llega acá.' : 'Desconectado: no te llegan envíos.'}</p>`}
      <p class="info">${ic('info', 'i-s')}<span>Mientras repartís te puede llegar otro envío. Llevás hasta dos a la vez.</span></p>
      <h2 class="t-h" style="margin-top:18px">Tu jornada</h2>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px"><div class="stat"><b>${ic('pkg')}${S.viajes}</b><span>Viajes</span></div><div class="stat"><b>${ic('star')}4.9</b><span>Reputación</span></div><div class="stat"><b>${ic('moto')}Moto</b><span>Vehículo</span></div></div>
    </div></div>${rNav('inicio')}`;
  }
  function rDinero() {
    return `<div class="scr pb-nav"><div class="ph"><div><div class="ov">Hoy</div><h1 class="t-d" style="font-size:28px;margin-top:4px">Dinero</h1><p class="sub">Lo que ganaste repartiendo</p></div></div><div class="pad stack" style="padding-top:0">
      <div class="dark"><div class="muted small">Ganado hoy</div><div style="font:700 40px var(--f-t);margin-top:6px">${money(S.ganado)}</div><div class="muted small">${S.hoyViajes} viajes</div></div>
      ${O() && O().env === 'entregado' ? `<div class="card row" style="padding:14px">${ic('check')}<span class="grow"><b style="display:block">${O().code} · ${local().nombre}</b><span class="small muted">Recién</span></span><b class="price">+${money(GANANCIA)}</b></div>` : ''}
      <div class="card row" style="padding:14px">${ic('check')}<span class="grow"><b style="display:block">MY-1041 · La Posta Pizzas</b><span class="small muted">Hace 1 h</span></span><b class="price">+${money(1800)}</b></div>
      <div class="card row" style="padding:14px">${ic('check')}<span class="grow"><b style="display:block">MY-1036 · Empanadas del Centro</b><span class="small muted">Hace 2 h</span></span><b class="price">+${money(1800)}</b></div>
    </div></div>${rNav('dinero')}`;
  }
  function rServicio() {
    const o = O(); const e = o.env; const lc = local();
    const k = ['asignado', 'enLocal', 'retirado', 'enCamino'].indexOf(e);
    const vaAlLocal = k < 2;
    const pasos = ['Ir al local', 'Retirar', 'Salir', 'Entregar'];
    const sub = { asignado: `Retira el pedido en ${lc.dir}.`, enLocal: 'Avisale al local que llegaste y retirá el pedido.', retirado: 'Tenés el pedido. Salí para el domicilio.', enCamino: 'Al llegar, pedile el código de 4 números al cliente.' }[e];
    const bt = { asignado: ['Llegué al local', 'store', 'enLocal'], enLocal: ['Retiré el pedido', 'pkg', 'retire'], retirado: ['Salgo para el cliente', 'navi', 'salgo'], enCamino: ['Confirmar entrega', 'check', 'codigo'] }[e];
    return `<div class="scr" style="padding-bottom:20px"><div class="ph" style="align-items:center"><button type="button" class="ic-btn" data-a="rnav" data-v="inicio" aria-label="Volver">${ic('back')}</button><h1 class="t-m" style="font-size:19px">Servicio</h1></div>
    <div class="pad stack" style="padding-top:4px">
      <div class="dark"><div class="row between"><span class="chip">${o.code}</span><b style="font:700 26px var(--f-t)">${money(GANANCIA)}</b></div><div class="segs" aria-hidden="true">${pasos.map((_, i) => `<i class="${i <= k ? 'on' : ''}"></i>`).join('')}</div><div class="small" style="color:var(--y);font-weight:600">Paso ${k + 1} de 4 · ${pasos[k]}</div>
        <h2 class="t-d" style="margin-top:12px;font-size:28px">${vaAlLocal ? `Andá a ${lc.nombre}` : 'Llevalo a Illescas 640'}</h2><p class="muted" style="margin:6px 0 0">${sub}</p></div>
      ${mapHtml('r-serv', 230, { fit: ['local', 'casa', 'rider'], route: e === 'asignado' ? 'local' : e === 'enCamino' || e === 'retirado' ? 'casa' : null, rider: true, labels: { rider: 'Vos', local: vaAlLocal ? 'Retirá acá' : 'Retiro', casa: vaAlLocal ? 'Entrega' : 'Entregá acá' } })}
      <button type="button" class="btn btn-o btn-w" data-a="comoLlegar">${ic('navi')} ${vaAlLocal ? `Cómo llegar a ${lc.nombre}` : 'Cómo llegar a la entrega'}</button>
      <div style="padding:6px 4px"><div class="stop"><span class="round">${ic('fork', 'i-s')}</span><div><div class="ov" style="font-size:10.5px">Retiro</div><b>${lc.nombre}</b><div class="small muted">${lc.dir}</div></div></div><div class="stop"><span class="round k">${ic('home', 'i-s')}</span><div><div class="ov" style="font-size:10.5px">Entrega</div><b>Martina Ríos</b><div class="small muted">Illescas 640 · "Portón verde"</div></div></div></div>
      <button type="button" class="btn btn-w" data-a="${bt[2]}">${ic(bt[1])} ${bt[0]}</button>
      <div style="text-align:center"><button type="button" class="lnk lnk-bad" data-a="abandonar">${ic('close', 'i-s')} No puedo seguir con este envío</button></div>
    </div></div>`;
  }

  // ── Administración ─────────────────────────────────────────────────
  const ANAV = [['resumen', 'dash', 'Resumen'], ['liq', 'wallet', 'Liquidaciones'], ['locales', 'store', 'Locales'], ['riders', 'moto', 'Riders'], ['pedidos', 'receipt', 'Pedidos'], ['envios', 'route', 'Envíos'], ['tarifas', 'tune', 'Tarifas y reglas'], ['carteles', 'mega', 'Carteles'], ['notif', 'bell', 'Notificaciones'], ['reclamos', 'support', 'Reclamos']];
  function allOrders() {
    const o = O();
    const mine = o ? [{ code: o.code, local: LOCALES[o.localId].nombre, cliente: 'Martina Ríos', total: o.total, estado: o.estado, env: o.env, rider: o.env && o.env !== 'buscando' ? 'Marcos' : null, mine: true, dest: 'Illescas 640' }] : [];
    const cb = S.otros.map((x) => ({ code: x.code, local: 'Cumbre Burgers', cliente: x.cliente, total: x.total + ENVIO, estado: x.estado, env: x.env, rider: x.rider, dest: x.dir }));
    const rest = [
      { code: 'MY-1045', local: 'La Posta Pizzas', cliente: 'Carla Méndez', total: 14300, estado: 'en_camino', rider: 'Sol', dest: 'Pedro Segura 215' },
      { code: 'MY-1044', local: 'Empanadas del Centro', cliente: 'Diego Ruiz', total: 11550, estado: 'entregado', rider: 'Julia', dest: 'Esquivel Aldao 530' },
      { code: 'MY-1043', local: 'Lomitería El Cruce', cliente: 'Ana Torres', total: 15700, estado: 'entregado', rider: 'Nico', dest: 'Francisco Villegra 92' },
    ];
    return [...mine, ...cb, ...rest];
  }
  const ESTADO_N = { enviado: ['Por aceptar', 'chip-y'], aceptado: ['Aceptado', ''], preparacion: ['En preparación', ''], listo: ['Listo', 'chip-ys'], en_camino: ['En camino', 'chip-ys'], entregado: ['Entregado', 'chip-ok'], rechazado: ['Rechazado', 'chip-bad'] };
  function vAdmin() {
    const s = S.scr.admin;
    const nav = ANAV.map(([k, i, n]) => `<button type="button" data-a="anav" data-v="${k}" ${s === k ? 'aria-current="page"' : ''}>${ic(i)}${n}</button>`).join('');
    const riders = 4 + (S.riderOn ? 1 : 0);
    const body = s === 'pedidos' ? aPedidos() : s === 'envios' ? aEnvios() : aResumen();
    return `<div class="side"><div class="brand"><span class="logo"><img src="img/logo.webp" alt=""></span><div><b>MODO YA</b><em>ADMIN</em><small>Malargüe · Mendoza</small></div></div><nav aria-label="Secciones de administración">${nav}</nav></div>
    <div class="main"><div class="top"><span class="status"><span class="led"></span>Servicio operativo <span class="y hide-s">· ${riders} riders conectados</span></span><span class="grow"></span><button type="button" class="ic-btn" data-a="nada" aria-label="Avisos">${ic('bell')}</button><div class="who"><span><b>Administración</b>Administración</span><span class="av">A</span></div></div>
    <div class="mnav" role="group" aria-label="Secciones de administración">${ANAV.map(([k, , n]) => `<button type="button" data-a="anav" data-v="${k}" ${s === k ? 'aria-current="page"' : ''}>${n}</button>`).join('')}</div>
    <div class="scr"><div class="dpad">${body}</div></div></div>`;
  }
  function aResumen() {
    const os = allOrders(); const o = O();
    const calle = os.filter((x) => ['listo', 'en_camino'].includes(x.estado)).length;
    const buscando = os.filter((x) => x.env === 'buscando').length;
    const riders = 4 + (S.riderOn ? 1 : 0);
    const enViaje = 2 + (o && o.env && !['buscando', 'entregado'].includes(o.env) ? 1 : 0);
    const abiertos = S.abierto ? 5 : 4;
    const att = [];
    if (o && o.estado === 'enviado') att.push(`${o.code} espera que ${local().nombre} lo acepte.`);
    if (o && o.env === 'buscando') att.push(`${o.code} está buscando rider.`);
    if (!S.abierto) att.push('Cumbre Burgers cerró y no recibe pedidos.');
    return `<div class="ov">Malargüe · en vivo</div><h1 class="t-d" style="margin-top:6px">Resumen</h1><p class="sub">Cómo viene la operación ahora</p>
    <div class="kpis">
      <div class="card kpi"><div class="hd"><span class="ov">Envíos en la calle</span><span class="ico">${ic('route')}</span></div><div class="big">${calle}</div><div class="small muted">${buscando} buscando rider</div></div>
      <div class="card kpi"><div class="hd"><span class="ov">Locales abiertos</span><span class="ico">${ic('store')}</span></div><div class="big">${abiertos} <small>de 6</small></div><div class="small muted">6 locales en total</div><div class="bar2"><i style="width:${(abiertos / 6) * 100}%"></i></div></div>
      <div class="card kpi"><div class="hd"><span class="ov">Riders conectados</span><span class="ico">${ic('moto')}</span></div><div class="big">${riders} <small>de 6</small></div><div class="small muted">${enViaje} en viaje · ${riders - enViaje} libres</div><div class="bar2"><i style="width:${(riders / 6) * 100}%"></i></div></div>
    </div>
    <div class="cols"><div class="card" style="padding:18px"><div class="row" style="gap:10px"><b class="t-m">Mapa en vivo</b><span class="chip chip-y">● En vivo</span></div><div class="legend"><span><i style="background:var(--ok)"></i>Rider libre</span><span><i style="background:var(--y)"></i>Rider en servicio</span><span><i style="background:var(--ink)"></i>Destino de un envío</span></div>${mapHtml('a-live', 340, { fit: ['all'], rider: true, admin: true })}</div>
    <div class="card att"><div class="row" style="margin-bottom:12px">${ic('bell')}<b class="t-m">Requiere tu atención</b></div>${att.length ? att.map((x) => `<div class="warn">${ic('warn', 'i-s')}<span>${x}</span></div>`).join('') : `<div class="ok">${ic('ok', 'i-s')}<span>Todo en orden. Si pasa algo que necesite tu intervención, aparece acá.</span></div>`}</div></div>`;
  }
  function aPedidos() {
    const tabs = [['curso', 'En curso', (x) => ['aceptado', 'preparacion', 'listo', 'en_camino'].includes(x.estado)], ['aceptar', 'Por aceptar', (x) => x.estado === 'enviado'], ['pago', 'Esperando pago', () => false], ['cerrados', 'Cerrados', (x) => ['entregado', 'rechazado'].includes(x.estado)]];
    const f = tabs.find((t) => t[0] === S.atab) || tabs[0];
    const rows = allOrders().filter(f[2]);
    return `<div class="ov">En vivo</div><h1 class="t-d" style="margin-top:6px">Pedidos</h1><p class="sub">Los de la app, de todos los locales</p>
    <div class="tabs" role="group" aria-label="Filtrar pedidos">${tabs.map(([k, n, fn]) => `<button type="button" data-a="atab" data-v="${k}" aria-pressed="${S.atab === k}">${n} (${allOrders().filter(fn).length})</button>`).join('')}</div>
    <div class="card" style="overflow-x:auto;margin-top:10px">${rows.length ? `<table class="tb"><thead><tr><th scope="col">Pedido</th><th scope="col">Local</th><th scope="col">Cliente</th><th scope="col" class="r">Total</th><th scope="col" class="r">Estado</th></tr></thead><tbody>${rows.map((x) => `<tr class="${x.mine ? 'mine' : ''}"><td><b>${x.code}</b>${x.mine ? ` <span class="small muted">${L('(el tuyo)', '(yours)')}</span>` : ''}</td><td>${x.local}</td><td>${x.cliente}</td><td class="r">${money(x.total)}</td><td class="r"><span class="chip ${ESTADO_N[x.estado][1]}">${x.env === 'buscando' ? 'Buscando rider' : ESTADO_N[x.estado][0]}</span></td></tr>`).join('')}</tbody></table>` : '<p class="empty" style="margin:16px">Nada por acá. Se actualiza solo cuando entra o cambia un pedido.</p>'}</div>`;
  }
  function aEnvios() {
    const rows = allOrders().filter((x) => x.env && x.env !== 'entregado' || x.estado === 'en_camino');
    const st = (x) => (x.env === 'buscando' ? 'Buscando…' : { asignado: 'Va al local', enLocal: 'En el local', retirado: 'Retirado', enCamino: 'En camino' }[x.env] || 'En camino');
    return `<div class="ov">Trazabilidad</div><h1 class="t-d" style="margin-top:6px">Envíos</h1><p class="sub">Todo lo que está en la calle, en vivo</p>
    <div class="card" style="overflow-x:auto;margin-top:16px">${rows.length ? `<table class="tb"><thead><tr><th scope="col">Envío</th><th scope="col">Local</th><th scope="col">Destino</th><th scope="col">Rider</th><th scope="col" class="r">Estado</th></tr></thead><tbody>${rows.map((x) => `<tr class="${x.mine ? 'mine' : ''}"><td><b>${x.code}</b></td><td>${x.local}</td><td>${x.dest}</td><td>${x.rider || 'Buscando…'}</td><td class="r"><span class="chip chip-ys">${st(x)}</span></td></tr>`).join('')}</tbody></table>` : '<p class="empty" style="margin:16px">No hay envíos activos. Se actualiza solo cuando un local pide un rider o acepta un pedido.</p>'}</div>`;
  }

  // ── Hojas y diálogos ───────────────────────────────────────────────
  function sheet() {
    const sh = S.sheet; if (!sh) return '';
    let h = '';
    if (sh.t === 'prod') {
      const p = PROD[sh.pid]; const pr = precioDe(sh.pid, S.localId) + (p.opciones ? p.opciones[1].find((o) => o[0] === sh.opt)[1] : 0);
      h = `<div class="hero"><img src="${img(p.foto)}" alt=""></div><h2 class="t-h" id="sh-t">${p.nombre}</h2><p class="sub">${p.desc}</p>
      ${p.opciones ? `<p class="ov" style="margin:16px 0 8px">${p.opciones[0]} · obligatorio</p><div class="stack" role="radiogroup" aria-label="${p.opciones[0]}">${p.opciones[1].map(([n, plus]) => `<button type="button" class="opt" role="radio" aria-checked="${sh.opt === n}" data-a="opt" data-v="${n}"><span class="rd"></span><span class="grow">${n}</span><span class="muted">${plus ? '+' + money(plus) : ''}</span></button>`).join('')}</div>` : ''}
      <div class="row between" style="margin-top:18px"><div class="qty"><button type="button" data-a="sqty" data-v="-1" aria-label="Uno menos">${ic('minus', 'i-s')}</button><b aria-live="polite">${sh.qty}</b><button type="button" data-a="sqty" data-v="1" aria-label="Uno más">${ic('plus', 'i-s')}</button></div><button type="button" class="btn" data-a="addCart" data-first>Agregar ${money(pr * sh.qty)}</button></div>`;
    } else if (sh.t === 'pagar') {
      h = sh.paying ? `<div style="text-align:center;padding:30px 0"><div class="spin" style="margin:0 auto 14px;width:36px;height:36px"></div><b class="t-m">Procesando el pago…</b><p class="sub">${L('Simulado: no se cobra nada.', 'Simulated: nothing is charged.')}</p></div>`
        : `<h2 class="t-h" id="sh-t">Pagar ${money(cartSub() + ENVIO)}</h2><p class="sub">Con tarjeta, por Mercado Pago</p>
      <div class="card row" style="padding:14px;margin-top:14px">${ic('card')}<span class="grow"><b style="display:block">Tarjeta de prueba</b><span class="small muted">•••• 4242 · vence 12/29</span></span><span class="chip chip-ys">Demo</span></div>
      <p class="info" style="margin:12px 0 16px">${ic('info', 'i-s')}<span>${L('En esta demo el pago es simulado, como en la app cuando se compila sin clave de Mercado Pago. No se cobra nada.', 'Payment is simulated in this demo, like the app when it is built without a Mercado Pago key. Nothing is charged.')}</span></p>
      <button type="button" class="btn btn-w" data-a="pay" data-first>${ic('shield')} Pagar ${money(cartSub() + ENVIO)}</button><button type="button" class="lnk btn-w" style="margin-top:8px" data-a="close">Cancelar</button>`;
    } else if (sh.t === 'codigo') {
      const v = sh.val || [];
      h = `<h2 class="t-h" id="sh-t">Código de entrega</h2><p class="sub">Pedíselo a Martina: lo ve en su app.</p>
      <div class="code">${[0, 1, 2, 3].map((i) => `<input inputmode="numeric" maxlength="1" aria-label="Número ${i + 1}" data-code="${i}" value="${esc(v[i] || '')}" ${i === 0 ? 'data-first' : ''}>`).join('')}</div><div class="err" role="alert">${sh.err ? 'Ese no es el código. Volvé a pedírselo.' : ''}</div>
      <button type="button" class="btn btn-w" data-a="checkCode">${ic('check')} Confirmar entrega</button><button type="button" class="lnk btn-w" style="margin-top:8px" data-a="close">Cancelar</button>`;
    } else if (sh.t === 'entregado') {
      h = `<div class="done-ic">${ic('check')}</div><h2 class="t-d" id="sh-t" style="text-align:center">¡Entregado!</h2><p class="sub" style="text-align:center">Buen trabajo. Ya podés tomar el próximo.</p><p class="price" style="text-align:center;font:700 24px var(--f-t);margin:12px 0 18px">+${money(GANANCIA)}</p><button type="button" class="btn btn-w" data-a="close" data-first>Listo</button>`;
    } else if (sh.t === 'rechazo') {
      h = `<h2 class="t-h" id="sh-t">Rechazar ${sh.code}</h2><p class="sub">${L('Al cliente se le devuelve el dinero.', 'The customer gets a refund.')}</p><label style="display:block;margin:14px 0"><span class="small" style="font-weight:600">Motivo (lo ve el cliente)</span><span class="search" style="margin-top:6px"><input data-in="motivo" value="${esc(sh.motivo || '')}" placeholder="Ej.: nos quedamos sin pan" data-first></span></label><div class="row"><button type="button" class="btn btn-g grow" data-a="close">Volver</button><button type="button" class="btn btn-d grow" data-a="confirmRech">Rechazar</button></div>`;
    } else if (sh.t === 'abandonar') {
      h = `<h2 class="t-h" id="sh-t">¿No podés seguir?</h2><p class="sub">El envío vuelve a buscar rider y el local se entera. Usalo solo si de verdad no podés.</p><div class="row" style="margin-top:16px"><button type="button" class="btn btn-g grow" data-a="close" data-first>Sigo</button><button type="button" class="btn btn-d grow" data-a="confirmAband">Dejar el envío</button></div>`;
    } else if (sh.t === 'about') {
      h = `<h2 class="t-h" id="sh-t">${L('Sobre esta demo', 'About this demo')}</h2><div class="stack" style="margin-top:10px"><p class="sub" style="margin:0">${L('Es una recreación interactiva de MODO YA, la app de delivery que diseñamos y desarrollamos en un equipo de dos para una clienta de Malargüe. Las pantallas, los textos y los estados son los de la app real; los locales, las personas y los pedidos son de ejemplo.', 'An interactive recreation of MODO YA, the delivery app we designed and built as a team of two for a client in Malargüe. Screens, copy and states match the real app; restaurants, people and orders are sample data.')}</p><p class="sub" style="margin:0">${L('La app real está hecha en Flutter con Supabase y cobra con Mercado Pago. Acá todo pasa en tu navegador: no se cobra, no se envía ni se guarda nada fuera de esta pestaña.', 'The real app is built in Flutter with Supabase and charges through Mercado Pago. Here everything runs in your browser: nothing is charged, sent or stored outside this tab.')}</p><p class="small muted" style="margin:0">${L('Mapa: © colaboradores de OpenStreetMap.', 'Map: © OpenStreetMap contributors.')}</p></div><button type="button" class="btn btn-w" style="margin-top:16px" data-a="close" data-first>${L('Entendido', 'Got it')}</button>`;
    }
    return `<div class="sheet-bg" data-a="bg"><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sh-t">${h}</div></div>`;
  }
  function pay() {
    if (!S.sheet || S.sheet.t !== 'pagar') return;
    S.sheet.paying = true; render();
    setTimeout(() => { S.sheet = null; confirmOrder(); toast(L('Pago aprobado (simulado)', 'Payment approved (simulated)')); commit(); }, 1100);
  }

  // ── Mapa ───────────────────────────────────────────────────────────
  const views = {};
  function mapHtml(key, h, opt) {
    return `<div class="map" data-map="${key}" data-opt='${JSON.stringify(opt)}' style="height:${h}px" role="img" aria-label="${L('Mapa de Malargüe con el recorrido del pedido', 'Map of Malargüe with the order route')}"><div class="map-w"><img src="img/mapa.webp" alt="" draggable="false"></div><svg class="rt" aria-hidden="true"><polyline fill="none" stroke="#141416" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg><div class="map-m"></div><div class="map-z"><button type="button" data-a="zoom" data-v="${key}:1" aria-label="Acercar">${ic('plus', 'i-s')}</button><button type="button" data-a="zoom" data-v="${key}:-1" aria-label="Alejar">${ic('minus', 'i-s')}</button></div><span class="map-a">© OpenStreetMap</span></div>`;
  }
  // Punto a una fracción t del recorrido y lo que falta desde ahí.
  const walk = (pts, t) => {
    const seg = []; let tot = 0;
    for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); tot += d; }
    let d = Math.max(0, Math.min(1, t)) * tot;
    for (let i = 0; i < seg.length; i++) {
      if (d <= seg[i]) { const f = seg[i] ? d / seg[i] : 0; const p = [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f]; return { p, rest: [p, ...pts.slice(i + 1)] }; }
      d -= seg[i];
    }
    const last = pts[pts.length - 1];
    return { p: last, rest: [last] };
  };
  const along = (pts, t) => walk(pts, t).p;
  function riderPos() {
    const o = O();
    if (!o || !o.env || o.env === 'buscando') return PT.rider0;
    if (o.env === 'asignado') return along(LEG.local, o.p);
    if (o.env === 'enLocal' || o.env === 'retirado') return PT.local;
    if (o.env === 'enCamino') return along(LEG.casa, o.p);
    return PT.casa;
  }
  function otherRiders(t) { return OTROS_RIDERS.map(([n, x, y, busy], i) => [n, x + Math.sin(t / 2200 + i) * 14, y + Math.cos(t / 2600 + i * 2) * 10, busy]); }
  function markers(el, opt) {
    const lb = opt.labels || {};
    const out = [];
    const o = O();
    if (opt.admin) {
      DESTINOS.forEach((d) => out.push({ k: 'dest', x: d[0], y: d[1], cls: 'k', icon: 'homef' }));
      if (o && o.env && !['buscando', 'entregado'].includes(o.env)) out.push({ k: 'casa', x: PT.casa[0], y: PT.casa[1], cls: 'k', icon: 'homef' });
      otherRiders(performance.now()).forEach(([n, x, y, busy], i) => out.push({ k: 'r' + i, x, y, cls: busy ? '' : 'g', icon: 'moto', label: n }));
      const busy = o && o.env && !['buscando', 'entregado'].includes(o.env);
      if (S.riderOn) { const [x, y] = riderPos(); out.push({ k: 'rider', x, y, cls: busy ? '' : 'g', icon: 'moto', label: 'Marcos' }); }
      return out;
    }
    if ((opt.fit || []).includes('local') || opt.route) out.push({ k: 'local', x: PT.local[0], y: PT.local[1], cls: '', icon: 'store', label: lb.local });
    out.push({ k: 'casa', x: PT.casa[0], y: PT.casa[1], cls: 'k', icon: 'homef', label: lb.casa });
    if (opt.rider && o && o.env && o.env !== 'buscando' && o.env !== 'entregado') { const [x, y] = riderPos(); out.push({ k: 'rider', x, y, cls: '', icon: 'moto', label: lb.rider }); }
    return out;
  }
  function initMaps() {
    document.querySelectorAll('.map').forEach((el) => {
      const key = el.dataset.map; const opt = JSON.parse(el.dataset.opt);
      const W = el.clientWidth, H = el.clientHeight;
      if (!views[key] || views[key].W !== W || views[key].fitSig !== JSON.stringify(opt.fit)) {
        let pts = [];
        if ((opt.fit || []).includes('all')) pts = [[420, 440], [920, 800]];
        else (opt.fit || []).forEach((f) => pts.push(f === 'rider' ? riderPos() : PT[f]));
        if (opt.route) pts.push(...LEG[opt.route]);
        const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
        const pad = 46;
        const bw = Math.max(60, Math.max(...xs) - Math.min(...xs)), bh = Math.max(60, Math.max(...ys) - Math.min(...ys));
        let s = pts.length === 1 ? opt.zoom || 1.3 : Math.min((W - pad * 2) / bw, (H - pad * 2) / bh);
        s = Math.max(0.45, Math.min(opt.zoom || 1.5, s));
        const cx = (Math.max(...xs) + Math.min(...xs)) / 2, cy = (Math.max(...ys) + Math.min(...ys)) / 2;
        views[key] = { s, cx, cy, W, fitSig: JSON.stringify(opt.fit) };
      }
      el._opt = opt;
      placeMap(el);
      if (!el._drag) bindDrag(el);
    });
  }
  function placeMap(el) {
    const v = views[el.dataset.map]; const opt = el._opt; const W = el.clientWidth, H = el.clientHeight;
    const tx = W / 2 - v.cx * v.s, ty = H / 2 - v.cy * v.s;
    el.querySelector('.map-w').style.transform = `translate(${tx}px,${ty}px) scale(${v.s})`;
    const toS = (x, y) => [x * v.s + tx, y * v.s + ty];
    const pl = el.querySelector('polyline');
    if (opt.route) {
      const o = O();
      let pts = LEG[opt.route];
      if (o && ((opt.route === 'local' && o.env === 'asignado') || (opt.route === 'casa' && o.env === 'enCamino'))) pts = walk(pts, o.p).rest;
      pl.setAttribute('points', pts.map((p) => toS(p[0], p[1]).join(',')).join(' '));
    } else pl.setAttribute('points', '');
    const m = el.querySelector('.map-m');
    const mk = markers(el, opt).map((k) => { const [x, y] = toS(k.x, k.y); return { ...k, sx: x, sy: y }; });
    // Si dos etiquetas quedan encimadas, gana la del marcador de arriba (el último).
    mk.forEach((k, i) => { if (k.label && mk.slice(i + 1).some((j) => j.label && Math.abs(j.sx - k.sx) < 76 && Math.abs(j.sy - k.sy) < 30)) k.label = ''; });
    m.innerHTML = mk.map((k) => `<span class="mk ${k.cls}" style="left:${k.sx}px;top:${k.sy}px">${k.label ? `<span class="lb">${k.label}</span>` : ''}<span class="p">${ic(k.icon)}</span></span>`).join('');
  }
  function bindDrag(el) {
    el._drag = true;
    let st = null;
    el.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; st = { x: e.clientX, y: e.clientY, v: { ...views[el.dataset.map] } }; el.setPointerCapture(e.pointerId); });
    el.addEventListener('pointermove', (e) => { if (!st) return; const v = views[el.dataset.map]; v.cx = st.v.cx - (e.clientX - st.x) / v.s; v.cy = st.v.cy - (e.clientY - st.y) / v.s; v.cx = Math.max(0, Math.min(1280, v.cx)); v.cy = Math.max(0, Math.min(1024, v.cy)); placeMap(el); });
    const end = () => { st = null; };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  }

  // Movimiento del rider y de los demás riders del mapa de administración.
  let raf = 0, lastSave = 0;
  function loop() {
    cancelAnimationFrame(raf);
    const o = O();
    const moving = o && ['asignado', 'enCamino'].includes(o.env) && o.p < 1;
    const adminMap = S.role === 'admin' && S.scr.admin === 'resumen';
    if (!moving && !adminMap) return;
    const dur = o && o.env === 'asignado' ? 25000 : 35000;
    let prev = performance.now(), drawn = 0;
    const step = (now) => {
      const dt = now - prev; prev = now;
      if (moving && o.p < 1) {
        o.p = Math.min(1, o.p + dt / dur);
        if (now - lastSave > 1000) { lastSave = now; save(); const eta = $('[data-eta]'); if (eta) eta.innerHTML = `~${etaMin(o)}<small>min</small>`; }
      }
      // Con movimiento reducido, o si sólo se mueven los riders de fondo, se redibuja menos seguido.
      const every = reduce ? 1000 : moving ? 0 : 120;
      if (now - drawn >= every) { drawn = now; document.querySelectorAll('.map').forEach(placeMap); }
      if ((moving && o.p < 1) || adminMap) raf = requestAnimationFrame(step);
      else document.querySelectorAll('.map').forEach(placeMap);
    };
    raf = requestAnimationFrame(step);
  }

  // Pedidos de los demás clientes: avanzan solos para que el local y la administración se vean vivos.
  setInterval(() => {
    let changed = false; const now = Date.now();
    S.otros.forEach((x) => {
      if (!x.tNext || now < x.tNext) return;
      if (x.env === 'buscando') { x.env = 'asignado'; x.rider = 'Sol'; x.tNext = now + 6000; }
      else if (x.env === 'asignado') { x.env = 'enCamino'; x.estado = 'en_camino'; x.tNext = now + 20000; }
      else if (x.env === 'enCamino') { x.env = 'entregado'; x.estado = 'entregado'; x.tNext = 0; }
      changed = true;
    });
    if (changed) { save(); if (!S.sheet && (S.role === 'local' || S.role === 'admin')) render(); }
  }, 1000);

  // ── Eventos ────────────────────────────────────────────────────────
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-a]'); if (!t) return;
    const a = t.dataset.a, v = t.dataset.v;
    if (a === 'bg') { if (e.target === t) { S.sheet = null; render(); } return; }
    if (t.getAttribute('aria-disabled') === 'true') { toast(S.abierto || S.localId !== 'cumbre' ? L('No hay por hoy', 'Out of stock today') : L('El local está cerrado', 'The restaurant is closed')); render(); return; }
    const o = O();
    const other = (code) => S.otros.find((x) => x.code === code);
    switch (a) {
      case 'role': S.role = v; S.sheet = null; break;
      case 'auto': autoStep(); return;
      case 'reset': S = fresh(); toast(L('Demo reiniciada', 'Demo restarted')); break;
      case 'about': S.sheet = { t: 'about' }; break;
      case 'close': S.sheet = null; break;
      case 'nada': toast(L('No incluido en esta demo', 'Not part of this demo')); break;
      case 'mandado': toast(L('Los mandados existen en la app; acá probás el pedido a un local.', 'Errands exist in the app; here you try an order from a restaurant.')); break;
      case 'cnav': S.scr.cliente = v === 'local' ? 'local' : v; break;
      case 'cat': S.cat = v; break;
      case 'openLocal': S.localId = v; S.scr.cliente = 'local'; break;
      case 'prod': { const p = PROD[v]; S.sheet = { t: 'prod', pid: v, qty: 1, opt: p.opciones ? p.opciones[1][0][0] : null }; break; }
      case 'opt': S.sheet.opt = v; break;
      case 'sqty': S.sheet.qty = Math.max(1, Math.min(20, S.sheet.qty + +v)); break;
      case 'addCart': {
        if (o && !['entregado', 'rechazado'].includes(o.estado)) { S.sheet = null; toast(L('Ya tenés un pedido en curso en esta demo', 'You already have an order in progress in this demo')); break; }
        // Un pedido es de un solo local: si había productos de otro, se empieza uno nuevo.
        const otro = S.cart.localId && S.cart.localId !== S.localId && S.cart.items.length;
        addToCart(S.sheet.pid, S.sheet.opt, S.sheet.qty);
        toast(otro ? L(`Empezaste un pedido nuevo en ${LOCALES[S.localId].nombre}`, `New order started at ${LOCALES[S.localId].nombre}`) : L('Agregado a tu pedido', 'Added to your order'));
        S.sheet = null; break;
      }
      case 'qty': { const [i, d] = v.split(':').map(Number); const it = S.cart.items[i]; it.qty += d; if (it.qty <= 0) S.cart.items.splice(i, 1); if (!S.cart.items.length) S.cart.localId = null; break; }
      case 'confirmar': if (o && !['entregado', 'rechazado'].includes(o.estado)) { toast(L('Ya tenés un pedido en curso', 'You already have an order in progress')); break; } S.sheet = { t: 'pagar' }; break;
      case 'pay': pay(); return;
      case 'reclamar': toast(L('En la app se abre un reclamo con motivo; en la demo no se envía.', 'In the app this opens a claim with a reason; the demo does not send it.')); break;
      case 'lnav': if (!['pedidos', 'menu'].includes(v)) { toast(L('En esta demo: Pedidos y Menú', 'In this demo: Orders and Menu')); break; } S.scr.local = v; break;
      case 'ltab': S.ltab = v; break;
      case 'abrir': S.abierto = !S.abierto; toast(S.abierto ? L('El local vuelve a recibir pedidos', 'The restaurant takes orders again') : L('Cerrado: la app del cliente lo muestra cerrado', 'Closed: the customer app shows it as closed')); break;
      case 'stock': S.agotados[v] = !S.agotados[v]; break;
      case 'lacc': if (o && v === o.code) act.aceptar(); else { const x = other(v); if (x) x.estado = 'aceptado'; } break;
      case 'lprep': if (o && v === o.code) act.preparar(); else { const x = other(v); if (x) x.estado = 'preparacion'; } break;
      case 'llist': if (o && v === o.code) { act.llamarRider(); toast(L('Buscando rider…', 'Looking for a rider…')); } else { const x = other(v); if (x) { x.estado = 'listo'; x.env = 'buscando'; x.tNext = Date.now() + 4000; } } break;
      case 'lrech': S.sheet = { t: 'rechazo', code: v, motivo: '' }; break;
      case 'confirmRech': { const code = S.sheet.code; const m = (S.sheet.motivo || '').trim(); if (o && code === o.code) act.rechazar(m); else { const x = other(code); if (x) { x.estado = 'rechazado'; x.motivo = m; } } S.sheet = null; S.ltab = 'cerrados'; break; }
      case 'rnav': if (!['inicio', 'servicio', 'dinero'].includes(v)) { toast(L('En esta demo: Inicio, el envío y Dinero', 'In this demo: Home, the delivery and Money')); break; } S.scr.rider = v; break;
      case 'conectar': S.riderOn = !S.riderOn; break;
      case 'tomar': act.tomar(); break;
      case 'enLocal': act.enLocal(); break;
      case 'retire': act.retire(); break;
      case 'salgo': act.salgo(); break;
      case 'codigo': S.sheet = { t: 'codigo', val: [] }; break;
      case 'checkCode': { const val = [...document.querySelectorAll('[data-code]')].map((x) => x.value).join(''); if (val === o.code4) { act.entregar(); S.sheet = { t: 'entregado' }; } else { S.sheet.err = true; S.sheet.val = val.split(''); } break; }
      case 'abandonar': S.sheet = { t: 'abandonar' }; break;
      case 'confirmAband': act.abandonar(); S.sheet = null; break;
      case 'comoLlegar': toast(L('En la app abre la navegación del teléfono', 'In the app this opens the phone’s navigation')); break;
      case 'anav': if (!['resumen', 'pedidos', 'envios'].includes(v)) { toast(L('En esta demo: Resumen, Pedidos y Envíos', 'In this demo: Overview, Orders and Deliveries')); break; } S.scr.admin = v; break;
      case 'atab': S.atab = v; break;
      case 'zoom': { const [k, d] = v.split(':'); const vw = views[k]; if (vw) { vw.s = Math.max(0.4, Math.min(2.4, vw.s * (+d > 0 ? 1.35 : 1 / 1.35))); const el = document.querySelector(`[data-map="${k}"]`); if (el) placeMap(el); } return; }
      default: return;
    }
    commit();
  });
  document.addEventListener('input', (e) => {
    const t = e.target;
    if (t.dataset.in === 'q') { S.q = t.value; const pos = t.selectionStart; commit(); const n = document.querySelector('[data-in="q"]'); if (n) { n.focus(); n.setSelectionRange(pos, pos); } }
    else if (t.dataset.in === 'nota') { S.nota = t.value; save(); }
    else if (t.dataset.in === 'motivo' && S.sheet) S.sheet.motivo = t.value;
    else if (t.dataset.code != null) { t.value = t.value.replace(/\D/g, '').slice(-1); const nx = document.querySelector(`[data-code="${+t.dataset.code + 1}"]`); if (t.value && nx) nx.focus(); }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && S.sheet) { S.sheet = null; render(); }
    if (e.key === 'Enter' && e.target.dataset && e.target.dataset.code != null) document.querySelector('[data-a="checkCode"]')?.click();
    if (e.key === 'Backspace' && e.target.dataset && e.target.dataset.code != null && !e.target.value) document.querySelector(`[data-code="${+e.target.dataset.code - 1}"]`)?.focus();
    if (e.key === 'Tab' && S.sheet) { // foco atrapado en el diálogo
      const f = [...document.querySelectorAll('.sheet button, .sheet input, .sheet textarea')]; if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
  addEventListener('resize', () => initMaps());

  // Barra fija de la demo
  const back = EN ? '../../work/modo-ya/#solution' : '../../es/proyectos/modo-ya/#solution';
  document.documentElement.lang = EN ? 'en' : 'es';
  // Si se abrió desde el portfolio, «Volver» lleva a esa página (ver assets/js/volver.js).
  const vu = window.lmVolver;
  $('#back').href = vu ? vu.url : back;
  $('#back span').textContent = vu && vu.inicio ? L('Volver al portfolio', 'Back to the portfolio') : L('Volver al caso', 'Back to the case');
  $('#dm-sub').textContent = L('Demo interactiva', 'Interactive demo');
  $('#roles').setAttribute('aria-label', L('Ver la app como', 'See the app as'));
  $('#about span').textContent = L('Sobre la demo', 'About');
  $('#about').setAttribute('data-a', 'about');
  $('#reset span').textContent = L('Reiniciar', 'Restart');
  $('#reset').setAttribute('data-a', 'reset');
  $('#lang-es').setAttribute('aria-current', String(!EN)); $('#lang-en').setAttribute('aria-current', String(EN));
  document.title = L('MODO YA · Demo interactiva', 'MODO YA · Interactive demo');
  render();
})();
