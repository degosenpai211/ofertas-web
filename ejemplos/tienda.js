import { startExtrasPanel } from "./extras-panel.js"

const ALL = "Todas"
const FREE_SHIPPING_FROM_BS = 300
const SHIPPING_BS = 25
const LOW_STOCK = 3
const COUPON = { code: "BIENVENIDA10", rate: 0.1 }
const FIRST_ORDER_NUMBER = 1042
const EXTRA_PRODUCT_UNITS = 6
const PAY_DELAY_MS = 1100
const PAYMENT = { whatsapp: "whatsapp", qr: "qr", card: "card" }
const STEPS = { cart: "cart", checkout: "checkout", done: "done", favorites: "favorites" }
const ZONES = ["Equipetrol", "Urbarí", "Plan 3000", "Norte (4.º anillo en adelante)", "Otra zona"]

// El precio de cada extra sale del catálogo; aquí solo va cómo se explica y qué parte de la página toca.
const EXTRA_UI = {
  extraProduct: { name: "Productos extra", hint: "El pack trae 30; aquí se suman 6 más al catálogo.", target: ".card.is-new", units: EXTRA_PRODUCT_UNITS },
  stripe: { name: "Pago con tarjeta (Stripe)", hint: "Clientes de afuera pagan con Visa o Mastercard al cerrar el pedido." },
  bankQr: { name: "QR bancario", hint: "Al cerrar el pedido aparece el QR con el monto exacto." },
  coupons: { name: "Cupones de descuento", hint: "Un código que baja el total del carrito. Prueba BIENVENIDA10." },
  stockAlerts: { name: "Stock y aviso de agotado", hint: "Muestra cuántas quedan y no deja vender lo que no tienes.", target: ".stock-badge" },
  ordersToSheets: { name: "Pedidos a Google Sheets", hint: "Cada pedido cae como una fila en tu planilla." },
  variants: { name: "Variantes (talla y color)", hint: "El cliente elige color o tamaño, y el precio cambia si corresponde.", target: ".variant-dots" },
  wishlist: { name: "Lista de favoritos", hint: "El cliente guarda lo que le gusta para comprarlo después.", target: "#open-favs" },
  orderEmail: { name: "Email de confirmación", hint: "Al comprar, el cliente recibe el detalle en su correo." },
}

// Paletas de las ilustraciones: fondo, color principal, segundo color, acento.
const PALETTES = {
  rojo: ["#f3e3d8", "#a23b2a", "#e2a33b", "#2f5d50"],
  azul: ["#e2e8ef", "#24477a", "#d9a441", "#b23a3a"],
  verde: ["#e3ece2", "#2f6a4f", "#e0b04a", "#a8402f"],
  arcilla: ["#efe4d6", "#b9693f", "#f6efe6", "#3c2a1e"],
  cafe: ["#eadfce", "#3c2a1e", "#c9a26b", "#8c3b2a"],
  crema: ["#efe7dc", "#d8c3a5", "#8c5a3c", "#5c3d2e"],
  plata: ["#e8e6ee", "#9b9aa8", "#c9a7e0", "#5a4f7a"],
  cuero: ["#ecdfd0", "#7a4a2b", "#d9b48a", "#2a1c16"],
  mimbre: ["#f1e6d3", "#c79a5a", "#8a6232", "#a23b2a"],
  cera: ["#ece4dc", "#e9d7bf", "#c96f3b", "#4a3a30"],
  miel: ["#f4ead2", "#d99a24", "#f6e3b0", "#6b4a1e"],
  cacao: ["#eadcd2", "#4a2a1e", "#b0643c", "#e9cf9e"],
}

const BASE_PRODUCTS = [
  { id: "aguayo", name: "Aguayo de mesa", cat: "Textil", price: 120, stock: 8, art: "aguayo", palette: "rojo", text: "Tejido a mano en La Paz. 1,2 × 0,9 m, lana de oveja teñida con tintes naturales.", variant: { label: "Color", options: [{ id: "rojo", name: "Rojo", palette: "rojo" }, { id: "azul", name: "Azul", palette: "azul" }, { id: "verde", name: "Verde", palette: "verde" }] } },
  { id: "taza", name: "Taza de cerámica", cat: "Casa", price: 85, stock: 2, art: "mug", palette: "arcilla", text: "Torneada y esmaltada en un taller de Cochabamba. 350 ml, apta para lavavajillas." },
  { id: "cafe", name: "Café de Caranavi 250 g", cat: "Alimentos", price: 65, stock: 14, art: "coffee", palette: "cafe", text: "Tueste medio, notas de cacao y panela. Molido para prensa o en grano.", variant: { label: "Molienda", options: [{ id: "grano", name: "En grano" }, { id: "molido", name: "Molido" }] } },
  { id: "manta", name: "Manta de alpaca", cat: "Textil", price: 280, stock: 3, art: "blanket", palette: "crema", text: "Alpaca bebé de Potosí, suave y abrigada. Lavar a mano en agua fría.", variant: { label: "Tamaño", options: [{ id: "1p", name: "1 plaza", extra: 0 }, { id: "2p", name: "2 plazas", extra: 90 }] } },
  { id: "collar", name: "Collar de plata y cuarzo", cat: "Joyas", price: 95, stock: 0, art: "necklace", palette: "plata", text: "Plata 950 con cuarzo rosado. Cadena de 45 cm con cierre de mosquetón." },
  { id: "cuaderno", name: "Cuaderno de cuero", cat: "Casa", price: 40, stock: 21, art: "notebook", palette: "cuero", text: "Tapa de cuero curtido al vegetal, 96 hojas de papel reciclado." },
  { id: "canasta", name: "Canasta de palma", cat: "Casa", price: 110, stock: 5, art: "basket", palette: "mimbre", text: "Tejida en palma de sao por artesanas de Beni. Ideal para pan o frutas." },
  { id: "chal", name: "Chal de vicuña", cat: "Textil", price: 240, stock: 1, art: "scarf", palette: "verde", text: "Mezcla de vicuña y alpaca, 180 × 60 cm. Teñido en verde andino.", variant: { label: "Color", options: [{ id: "verde", name: "Verde", palette: "verde" }, { id: "rojo", name: "Terracota", palette: "rojo" }] } },
]

// Lo que se suma con el extra "Productos extra".
const EXTRA_PRODUCTS = [
  { id: "vela", name: "Vela de cera de abeja", cat: "Casa", price: 55, stock: 9, art: "candle", palette: "cera", text: "Cera de abeja de los Yungas en frasco de vidrio. 30 horas de luz." },
  { id: "miel", name: "Miel de los Yungas 500 g", cat: "Alimentos", price: 48, stock: 12, art: "honey", palette: "miel", text: "Miel multifloral cruda, sin pasteurizar." },
  { id: "aretes", name: "Aretes de filigrana", cat: "Joyas", price: 120, stock: 4, art: "earrings", palette: "plata", text: "Filigrana de plata hecha a mano en Potosí." },
  { id: "chocolate", name: "Chocolate 70% de Alto Beni", cat: "Alimentos", price: 32, stock: 30, art: "chocolate", palette: "cacao", text: "Cacao silvestre de Alto Beni, 80 g." },
  { id: "camino", name: "Camino de mesa", cat: "Textil", price: 95, stock: 6, art: "aguayo", palette: "azul", text: "Tejido en telar de pedal, 1,8 × 0,35 m." },
  { id: "jarro", name: "Jarra de barro", cat: "Casa", price: 130, stock: 2, art: "mug", palette: "cafe", text: "Barro cocido de Huayculi, 1,2 litros." },
]

const ART = {
  aguayo: ([bg, a, b, c]) => `<rect width="200" height="150" fill="${bg}"/>
    <g transform="rotate(-8 100 75)"><rect x="34" y="22" width="132" height="106" rx="6" fill="${a}"/>
    <rect x="34" y="44" width="132" height="10" fill="${b}"/><rect x="34" y="58" width="132" height="4" fill="${c}"/>
    <path d="M34 76l11-8 11 8 11-8 11 8 11-8 11 8 11-8 11 8 11-8 11 8 11-8 11 8" stroke="${b}" stroke-width="4" fill="none"/>
    <rect x="34" y="92" width="132" height="4" fill="${c}"/><rect x="34" y="100" width="132" height="10" fill="${b}"/></g>`,
  mug: ([bg, a, b, c]) => `<rect width="200" height="150" fill="${bg}"/>
    <ellipse cx="100" cy="122" rx="52" ry="8" fill="${c}" opacity=".12"/>
    <path d="M128 66c18 0 18 34 0 34" stroke="${a}" stroke-width="9" fill="none" stroke-linecap="round"/>
    <path d="M66 50h64v52a20 20 0 0 1-20 20H86a20 20 0 0 1-20-20z" fill="${a}"/>
    <path d="M66 50h64v14H66z" fill="${b}" opacity=".55"/><ellipse cx="98" cy="50" rx="32" ry="6" fill="${c}"/>
    <path d="M88 38c-4-6 4-10 0-16M104 38c-4-6 4-10 0-16" stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".35"/>`,
  coffee: ([bg, a, b, c]) => `<rect width="200" height="150" fill="${bg}"/>
    <ellipse cx="100" cy="128" rx="46" ry="6" fill="${a}" opacity=".15"/>
    <path d="M70 34h60l6 92H64z" fill="${a}"/><path d="M70 34h60l-4 10H74z" fill="${c}"/>
    <rect x="78" y="62" width="44" height="40" rx="4" fill="${b}"/>
    <ellipse cx="100" cy="78" rx="8" ry="11" fill="${a}"/><path d="M100 68c-4 6 4 14 0 20" stroke="${b}" stroke-width="2" fill="none"/>
    <rect x="84" y="92" width="32" height="3" rx="1.5" fill="${a}" opacity=".5"/>`,
  blanket: ([bg, a, b, c]) => `<rect width="200" height="150" fill="${bg}"/>
    <rect x="44" y="84" width="112" height="34" rx="10" fill="${b}"/><rect x="40" y="58" width="120" height="34" rx="10" fill="${a}"/>
    <rect x="46" y="34" width="108" height="32" rx="10" fill="${c}"/>
    <path d="M58 66v10M70 66v10M82 66v10M94 66v10M106 66v10M118 66v10M130 66v10M142 66v10" stroke="${b}" stroke-width="2"/>
    <path d="M56 50h88" stroke="${a}" stroke-width="3" stroke-dasharray="6 5"/>`,
  necklace: ([bg, a, b, c]) => `<rect width="200" height="150" fill="${bg}"/>
    <path d="M52 30c4 52 30 74 48 74s44-22 48-74" stroke="${a}" stroke-width="3" fill="none" stroke-dasharray="2 4" stroke-linecap="round"/>
    <path d="M100 104l-12 14 12 18 12-18z" fill="${b}"/><path d="M100 104l-12 14h24z" fill="#fff" opacity=".45"/>
    <circle cx="100" cy="104" r="4" fill="${c}"/>`,
  notebook: ([bg, a, b, c]) => `<rect width="200" height="150" fill="${bg}"/>
    <rect x="60" y="24" width="84" height="106" rx="6" fill="${a}"/><rect x="60" y="24" width="14" height="106" rx="4" fill="${c}" opacity=".45"/>
    <rect x="136" y="70" width="18" height="12" rx="3" fill="${c}"/><path d="M144 70V60" stroke="${c}" stroke-width="3"/>
    <rect x="88" y="46" width="40" height="22" rx="3" fill="${b}"/><rect x="94" y="54" width="28" height="3" fill="${a}" opacity=".6"/>`,
  basket: ([bg, a, b, c]) => `<rect width="200" height="150" fill="${bg}"/>
    <path d="M62 66c0-32 76-32 76 0" stroke="${b}" stroke-width="6" fill="none"/>
    <path d="M48 66h104l-12 54H60z" fill="${a}"/>
    <path d="M52 80h96M55 94h90M58 108h84" stroke="${b}" stroke-width="3"/>
    <path d="M74 66l-6 54M100 66v54M126 66l6 54" stroke="${b}" stroke-width="2" opacity=".6"/>
    <rect x="48" y="62" width="104" height="8" rx="4" fill="${c}"/>`,
  scarf: ([bg, a, b, c]) => `<rect width="200" height="150" fill="${bg}"/>
    <path d="M70 20c20 18 40 18 60 0l6 18c-24 22-48 22-72 0z" fill="${a}"/>
    <path d="M82 40l-6 84h24l4-72zM118 40l6 84h-24l-4-72z" fill="${a}"/>
    <path d="M76 124v10M82 124v10M88 124v10M94 124v10M106 124v10M112 124v10M118 124v10M124 124v10" stroke="${b}" stroke-width="2"/>
    <path d="M78 96h22M100 100h22" stroke="${b}" stroke-width="3"/>`,
  candle: ([bg, a, b, c]) => `<rect width="200" height="150" fill="${bg}"/>
    <rect x="70" y="52" width="60" height="72" rx="10" fill="${a}" stroke="${c}" stroke-opacity=".2" stroke-width="2"/>
    <rect x="70" y="84" width="60" height="22" fill="${b}" opacity=".85"/>
    <path d="M100 52v-8" stroke="${c}" stroke-width="2"/><path d="M100 26c8 8 6 18 0 18s-8-10 0-18z" fill="${b}"/>`,
  honey: ([bg, a, b, c]) => `<rect width="200" height="150" fill="${bg}"/>
    <rect x="74" y="34" width="52" height="14" rx="3" fill="${c}"/>
    <path d="M70 52h60v62a12 12 0 0 1-12 12H82a12 12 0 0 1-12-12z" fill="${a}"/>
    <rect x="80" y="72" width="40" height="26" rx="4" fill="${b}"/>
    <path d="M94 80l6-4 6 4v7l-6 4-6-4z" fill="${a}"/>`,
  earrings: ([bg, a, b, c]) => `<rect width="200" height="150" fill="${bg}"/>
    <g fill="none" stroke="${a}" stroke-width="3"><circle cx="76" cy="40" r="6"/><circle cx="124" cy="40" r="6"/></g>
    <g fill="${a}"><path d="M76 48l-16 26 16 36 16-36z" opacity=".85"/><path d="M124 48l-16 26 16 36 16-36z" opacity=".85"/></g>
    <g fill="none" stroke="#fff" stroke-width="1.5" opacity=".6"><path d="M76 58l-8 16 8 22 8-22z"/><path d="M124 58l-8 16 8 22 8-22z"/></g>
    <circle cx="76" cy="112" r="4" fill="${b}"/><circle cx="124" cy="112" r="4" fill="${b}"/>`,
  chocolate: ([bg, a, b, c]) => `<rect width="200" height="150" fill="${bg}"/>
    <g transform="rotate(-10 100 75)"><rect x="52" y="40" width="96" height="70" rx="6" fill="${a}"/>
    <path d="M84 40v70M116 40v70M52 64h96M52 88h96" stroke="${b}" stroke-width="2" opacity=".5"/>
    <path d="M52 40h50v70H52z" fill="${c}"/><rect x="60" y="64" width="34" height="20" rx="3" fill="${b}"/></g>`,
}

const pageText = {
  whatsappSent: "En tu tienda, este botón abre WhatsApp con el pedido ya escrito.",
  notify: (name) => `Listo: te avisamos por correo cuando vuelva ${name}.`,
  couponOk: "Cupón aplicado: 10% menos en tu pedido.",
  couponBad: "Ese cupón no existe. Prueba BIENVENIDA10.",
  needFields: "Faltan tu nombre y un teléfono para coordinar la entrega.",
}

const state = {
  category: ALL,
  cart: [],
  favorites: new Set(),
  coupon: null,
  step: STEPS.cart,
  payment: PAYMENT.whatsapp,
  orders: [],
  lastOrder: null,
  modalProductId: null,
  modalVariant: null,
  paying: false,
}

const $ = (selector) => document.querySelector(selector)
const money = (amount) => `${String(Math.round(amount)).replace(/\B(?=(\d{3})+(?!\d))/g, ".")} Bs`
const clock = () => new Date().toLocaleTimeString("es-BO", { hour: "2-digit", minute: "2-digit" })

let panel
// El panel avisa qué extras están activos en cada repintado; antes del primero, ninguno.
let isOn = () => false

function products() {
  return isOn("extraProduct") ? [...BASE_PRODUCTS, ...EXTRA_PRODUCTS] : BASE_PRODUCTS
}

const productById = (id) => [...BASE_PRODUCTS, ...EXTRA_PRODUCTS].find((product) => product.id === id)
const isExtraProduct = (product) => EXTRA_PRODUCTS.includes(product)
const tracksStock = () => isOn("stockAlerts")
const isSoldOut = (product) => tracksStock() && product.stock === 0
const usesVariants = (product) => isOn("variants") && Boolean(product.variant)

function variantOption(product, variantId) {
  return product.variant?.options.find((option) => option.id === variantId) ?? product.variant?.options[0]
}

function priceOf(product, variantId) {
  if (!usesVariants(product)) return product.price
  return product.price + (variantOption(product, variantId)?.extra ?? 0)
}

function artMarkup(product, variantId) {
  const paletteName = (usesVariants(product) && variantOption(product, variantId)?.palette) || product.palette
  return `<svg viewBox="0 0 200 150" role="img" aria-label="${product.name}" preserveAspectRatio="xMidYMid slice">${ART[product.art](PALETTES[paletteName])}</svg>`
}

function stockBadge(product) {
  if (!tracksStock()) return ""
  if (product.stock === 0) return `<span class="stock-badge is-out">Agotado</span>`
  if (product.stock <= LOW_STOCK) return `<span class="stock-badge">Quedan ${product.stock}</span>`
  return ""
}

function heartButton(product) {
  if (!isOn("wishlist")) return ""
  const isFav = state.favorites.has(product.id)
  return `<button class="heart${isFav ? " is-on" : ""}" type="button" data-fav="${product.id}" aria-pressed="${isFav}" aria-label="${isFav ? "Quitar de favoritos" : "Guardar en favoritos"}">
    <svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" /></svg>
  </button>`
}

function variantDots(product) {
  if (!usesVariants(product) || !product.variant.options.some((option) => option.palette)) return ""
  return `<span class="variant-dots" aria-label="${product.variant.options.length} colores">${product.variant.options.map((option) => `<i style="background:${PALETTES[option.palette][1]}"></i>`).join("")}</span>`
}

function cardMarkup(product) {
  const soldOut = isSoldOut(product)
  return `<article class="card${isExtraProduct(product) ? " is-new" : ""}${soldOut ? " is-out" : ""}">
    <button class="card-media" type="button" data-open="${product.id}" aria-label="Ver ${product.name}">${artMarkup(product)}</button>
    ${heartButton(product)}
    <div class="card-tags">${isExtraProduct(product) ? `<span class="new-badge">Nuevo</span>` : ""}${stockBadge(product)}</div>
    <div class="card-info">
      <span class="card-cat">${product.cat}</span>
      <button class="card-name" type="button" data-open="${product.id}">${product.name}</button>
      <div class="card-row"><strong>${usesVariants(product) && product.variant.options.some((o) => o.extra) ? `desde ${money(product.price)}` : money(product.price)}</strong>${variantDots(product)}</div>
    </div>
    ${soldOut
      ? `<button class="card-add is-ghost" type="button" data-notify="${product.id}">Avísame cuando llegue</button>`
      : `<button class="card-add" type="button" data-add="${product.id}">Agregar</button>`}
  </article>`
}

function renderFilters() {
  const categories = [ALL, ...new Set(products().map((product) => product.cat))]
  if (!categories.includes(state.category)) state.category = ALL
  $("#filters").innerHTML = categories
    .map((category) => `<button type="button" data-cat="${category}" aria-pressed="${category === state.category}">${category}</button>`)
    .join("")
}

function renderProducts() {
  const shown = products().filter((product) => state.category === ALL || product.cat === state.category)
  $("#products").innerHTML = shown.map(cardMarkup).join("")
  $("#result-count").textContent = `${shown.length} productos`
}

// ---------- carrito ----------
const lineKey = (productId, variantId) => `${productId}:${variantId ?? ""}`
const cartCount = () => state.cart.reduce((sum, line) => sum + line.qty, 0)
const subtotal = () => state.cart.reduce((sum, line) => sum + priceOf(productById(line.productId), line.variantId) * line.qty, 0)
const discount = () => (state.coupon && isOn("coupons") ? Math.round(subtotal() * state.coupon.rate) : 0)
const shipping = () => (subtotal() - discount() >= FREE_SHIPPING_FROM_BS || state.cart.length === 0 ? 0 : SHIPPING_BS)
const total = () => subtotal() - discount() + shipping()

function lineName(line) {
  const product = productById(line.productId)
  const option = usesVariants(product) ? variantOption(product, line.variantId) : null
  return option ? `${product.name} · ${option.name}` : product.name
}

function addToCart(productId, variantId = null) {
  const product = productById(productId)
  if (isSoldOut(product)) return
  const chosen = usesVariants(product) ? variantOption(product, variantId).id : null
  const key = lineKey(productId, chosen)
  const line = state.cart.find((item) => item.key === key)
  const inCart = state.cart.filter((item) => item.productId === productId).reduce((sum, item) => sum + item.qty, 0)
  if (tracksStock() && inCart >= product.stock) {
    panel.showToast(`Solo quedan ${product.stock} de ${product.name}.`)
    return
  }
  if (line) line.qty += 1
  else state.cart.push({ key, productId, variantId: chosen, qty: 1 })
  state.step = STEPS.cart
  closeModal()
  openDrawer()
}

function changeQty(key, delta) {
  const line = state.cart.find((item) => item.key === key)
  if (!line) return
  const product = productById(line.productId)
  if (delta > 0 && tracksStock()) {
    const inCart = state.cart.filter((item) => item.productId === line.productId).reduce((sum, item) => sum + item.qty, 0)
    if (inCart >= product.stock) {
      panel.showToast(`Solo quedan ${product.stock} de ${product.name}.`)
      return
    }
  }
  line.qty += delta
  if (line.qty <= 0) state.cart = state.cart.filter((item) => item.key !== key)
  renderDrawer()
  renderCounts()
}

function summaryMarkup() {
  const rows = [`<div><span>Subtotal</span><span>${money(subtotal())}</span></div>`]
  if (discount()) rows.push(`<div class="is-discount"><span>Cupón ${state.coupon.code}</span><span>− ${money(discount())}</span></div>`)
  rows.push(`<div><span>Envío</span><span>${shipping() ? money(shipping()) : "Gratis"}</span></div>`)
  rows.push(`<div class="is-total"><span>Total</span><strong>${money(total())}</strong></div>`)
  return `<div class="summary">${rows.join("")}</div>`
}

function cartMarkup() {
  if (state.cart.length === 0) {
    return `<div class="empty"><p>Tu carrito está vacío.</p><button class="btn is-ghost" type="button" data-close>Ver productos</button></div>`
  }
  const missing = FREE_SHIPPING_FROM_BS - (subtotal() - discount())
  return `<ul class="lines">${state.cart.map((line) => {
    const product = productById(line.productId)
    return `<li class="line">
      <span class="line-art">${artMarkup(product, line.variantId)}</span>
      <span class="line-info"><strong>${lineName(line)}</strong><span>${money(priceOf(product, line.variantId))}</span></span>
      <span class="qty"><button type="button" data-qty="${line.key}" data-delta="-1" aria-label="Uno menos">−</button><b>${line.qty}</b><button type="button" data-qty="${line.key}" data-delta="1" aria-label="Uno más">+</button></span>
    </li>`
  }).join("")}</ul>
  ${missing > 0 ? `<p class="ship-note">Te faltan ${money(missing)} para el envío gratis.</p>` : `<p class="ship-note is-ok">Tu pedido tiene envío gratis.</p>`}
  ${isOn("coupons") ? `<form class="coupon" id="coupon-form">
    <label for="coupon-code">Cupón de descuento</label>
    <div><input id="coupon-code" name="code" placeholder="BIENVENIDA10" autocomplete="off" value="${state.coupon?.code ?? ""}" /><button class="btn is-ghost" type="submit">Aplicar</button></div>
  </form>` : ""}
  ${summaryMarkup()}
  <button class="btn is-block" type="button" data-step="${STEPS.checkout}">Finalizar pedido</button>`
}

function paymentOptions() {
  const options = [[PAYMENT.whatsapp, "Coordinar por WhatsApp", "Pagas al recibir o por transferencia."]]
  if (isOn("bankQr")) options.push([PAYMENT.qr, "QR bancario", "Escaneas con la app de tu banco."])
  if (isOn("stripe")) options.push([PAYMENT.card, "Tarjeta de crédito o débito", "Visa o Mastercard, con Stripe."])
  if (!options.some(([id]) => id === state.payment)) state.payment = PAYMENT.whatsapp
  return options
}

function checkoutMarkup() {
  const options = paymentOptions()
  return `<button class="back-link" type="button" data-step="${STEPS.cart}">← Volver al carrito</button>
  <form class="checkout" id="checkout-form" novalidate>
    <label>Nombre<input name="name" autocomplete="name" placeholder="Ej. Carla Méndez" /></label>
    <label>Teléfono / WhatsApp<input name="phone" type="tel" autocomplete="tel" placeholder="Ej. 71000001" /></label>
    ${isOn("orderEmail") ? `<label>Email<input name="email" type="email" autocomplete="email" placeholder="para mandarte la confirmación" /></label>` : ""}
    <label>Zona de entrega<select name="zone">${ZONES.map((zone) => `<option>${zone}</option>`).join("")}</select></label>
    <fieldset class="pay-options"><legend>Cómo pagas</legend>
      ${options.map(([id, label, hint]) => `<label class="pay-option"><input type="radio" name="payment" value="${id}" ${id === state.payment ? "checked" : ""} /><span><strong>${label}</strong><small>${hint}</small></span></label>`).join("")}
    </fieldset>
    ${state.payment === PAYMENT.card ? `<div class="card-field" aria-label="Tarjeta de prueba">
      <span class="card-field-tag">Modo prueba de Stripe</span>
      <div class="card-field-row"><span>4242 4242 4242 4242</span><span>12 / 29</span><span>CVC 123</span></div>
      <small>En la demo no se escribe una tarjeta real: se usa la tarjeta de prueba de Stripe y no se cobra nada.</small>
    </div>` : ""}
    ${summaryMarkup()}
    <p class="form-error" id="checkout-error" role="alert" hidden></p>
    <button class="btn is-block" type="submit" ${state.paying ? "disabled" : ""}>${state.paying ? "Procesando pago…" : submitLabel()}</button>
  </form>`
}

function submitLabel() {
  if (state.payment === PAYMENT.card) return `Pagar ${money(total())}`
  if (state.payment === PAYMENT.qr) return "Generar QR de pago"
  return "Enviar pedido por WhatsApp"
}

// QR de muestra: un patrón fijo que se dibuja a partir del número de pedido (no es un QR real).
function qrMarkup(seed) {
  const size = 21
  let value = seed
  const random = () => {
    value = (value * 9301 + 49297) % 233280
    return value / 233280
  }
  const isFinder = (x, y) => [[0, 0], [size - 7, 0], [0, size - 7]].some(([fx, fy]) => x >= fx && x < fx + 7 && y >= fy && y < fy + 7)
  const finderCell = (x, y) => {
    const [fx, fy] = [x >= size - 7 ? size - 7 : 0, y >= size - 7 ? size - 7 : 0]
    const [dx, dy] = [x - fx, y - fy]
    return dx === 0 || dy === 0 || dx === 6 || dy === 6 || (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4)
  }
  const cells = []
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const on = isFinder(x, y) ? finderCell(x, y) : random() > 0.52
      if (on) cells.push(`<rect x="${x}" y="${y}" width="1" height="1"/>`)
    }
  }
  return `<svg class="qr" viewBox="-1 -1 ${size + 2} ${size + 2}" role="img" aria-label="QR de pago de muestra"><rect x="-1" y="-1" width="${size + 2}" height="${size + 2}" fill="#fff"/><g fill="#1b1410">${cells.join("")}</g></svg>`
}

function doneMarkup() {
  const order = state.lastOrder
  const head = `<div class="done-head"><span class="done-check" aria-hidden="true">✓</span><h3>Pedido #${order.number} recibido</h3><p>${order.lines.length} producto${order.lines.length === 1 ? "" : "s"} · ${money(order.total)} · ${order.zone}</p></div>`
  if (order.payment === PAYMENT.qr && !order.paid) {
    return `${head}<div class="qr-box">${qrMarkup(order.number)}<p><strong>${money(order.total)}</strong>Escanea con la app de tu banco. El monto ya está cargado.</p><span class="fine">QR de muestra: en tu tienda lo genera tu banco.</span></div>
      <button class="btn is-block" type="button" id="qr-paid">Ya pagué</button>`
  }
  if (order.payment === PAYMENT.whatsapp) {
    return `${head}<div class="wa-preview"><span class="fine">Mensaje que te llega por WhatsApp</span><p>${orderText(order).replace(/\n/g, "<br />")}</p></div>
      <button class="btn is-block is-wa" type="button" id="send-wa">Abrir WhatsApp</button>
      <button class="btn is-block is-ghost" type="button" data-close>Seguir comprando</button>`
  }
  return `${head}<p class="paid-note">Pago confirmado${order.payment === PAYMENT.card ? " con tarjeta" : " por QR"}. Te escribimos para coordinar la entrega.</p>
    <button class="btn is-block is-ghost" type="button" data-close>Seguir comprando</button>`
}

function favoritesMarkup() {
  const favorites = [...state.favorites].map(productById)
  if (favorites.length === 0) return `<div class="empty"><p>Todavía no guardaste nada. Toca el corazón de un producto.</p></div>`
  return `<ul class="lines">${favorites.map((product) => `<li class="line">
    <span class="line-art">${artMarkup(product)}</span>
    <span class="line-info"><strong>${product.name}</strong><span>${money(product.price)}</span></span>
    ${isSoldOut(product) ? `<span class="fine">Agotado</span>` : `<button class="btn is-small" type="button" data-add="${product.id}">Agregar</button>`}
  </li>`).join("")}</ul>`
}

function renderDrawer() {
  const titles = { [STEPS.cart]: "Tu pedido", [STEPS.checkout]: "Datos de entrega", [STEPS.done]: "¡Gracias!", [STEPS.favorites]: "Favoritos" }
  const views = { [STEPS.cart]: cartMarkup, [STEPS.checkout]: checkoutMarkup, [STEPS.done]: doneMarkup, [STEPS.favorites]: favoritesMarkup }
  if (state.step === STEPS.done && !state.lastOrder) state.step = STEPS.cart
  $("#drawer-title").textContent = titles[state.step]
  $("#drawer-body").innerHTML = views[state.step]()
}

function renderCounts() {
  $("#cart-count").textContent = String(cartCount())
  $("#fav-count").textContent = String(state.favorites.size)
}

function openDrawer() {
  renderDrawer()
  $("#drawer").hidden = false
  $("#scrim").hidden = false
  renderCounts()
}

function closeDrawer() {
  $("#drawer").hidden = true
  if ($("#product-modal").hidden) $("#scrim").hidden = true
  if (state.step === STEPS.done) state.step = STEPS.cart
}

// ---------- ficha de producto ----------
function modalMarkup(product) {
  const option = usesVariants(product) ? variantOption(product, state.modalVariant) : null
  const soldOut = isSoldOut(product)
  return `<button class="icon-btn modal-close" type="button" data-close-modal aria-label="Cerrar">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
    </button>
    <div class="modal-art">${artMarkup(product, option?.id)}</div>
    <div class="modal-info">
      <span class="card-cat">${product.cat}</span>
      <h2 id="modal-title">${product.name}</h2>
      <p class="modal-price">${money(priceOf(product, option?.id))} ${stockBadge(product)}</p>
      <p>${product.text}</p>
      ${option ? `<div class="variant-pick"><span>${product.variant.label}: <strong>${option.name}</strong></span>
        <div role="group" aria-label="${product.variant.label}">${product.variant.options.map((item) => `<button type="button" data-variant="${item.id}" aria-pressed="${item.id === option.id}" class="${item.palette ? "is-swatch" : ""}" ${item.palette ? `style="--swatch:${PALETTES[item.palette][1]}" aria-label="${item.name}"` : ""}>${item.palette ? "" : `${item.name}${item.extra ? ` +${item.extra}` : ""}`}</button>`).join("")}</div>
      </div>` : ""}
      ${soldOut
        ? `<form class="notify" data-notify-form="${product.id}"><label for="notify-email">Avísame cuando vuelva</label><div><input id="notify-email" type="email" placeholder="tu@correo.com" required /><button class="btn" type="submit">Avisarme</button></div></form>`
        : `<button class="btn is-block" type="button" data-add="${product.id}" data-variant-choice="${option?.id ?? ""}">Agregar al carrito</button>`}
      ${heartButton(product).replace('class="heart', 'class="heart is-inline')}
    </div>`
}

function openModal(productId) {
  state.modalProductId = productId
  state.modalVariant = null
  renderModal()
  $("#product-modal").hidden = false
  $("#scrim").hidden = false
}

function renderModal() {
  if (!state.modalProductId) return
  $("#modal-card").innerHTML = modalMarkup(productById(state.modalProductId))
}

function closeModal() {
  state.modalProductId = null
  $("#product-modal").hidden = true
  if ($("#drawer").hidden) $("#scrim").hidden = true
}

// ---------- pedido ----------
function orderText(order) {
  const lines = order.lines.map((line) => `${line.qty} × ${line.name} (${money(line.price * line.qty)})`)
  return [`Hola Andes Market, soy ${order.name}. Quiero:`, ...lines, `Total: ${money(order.total)}`, `Entrega en ${order.zone}.`].join("\n")
}

function placeOrder(form) {
  const data = Object.fromEntries(new FormData(form).entries())
  if (!data.name?.trim() || !data.phone?.trim()) {
    const error = $("#checkout-error")
    error.textContent = pageText.needFields
    error.hidden = false
    return
  }
  const order = {
    number: FIRST_ORDER_NUMBER + state.orders.length,
    name: data.name.trim(),
    phone: data.phone.trim(),
    email: data.email?.trim() || "cliente@correo.com",
    zone: data.zone,
    payment: state.payment,
    lines: state.cart.map((line) => ({ name: lineName(line), qty: line.qty, price: priceOf(productById(line.productId), line.variantId) })),
    discount: discount(),
    shipping: shipping(),
    total: total(),
    time: clock(),
    paid: false,
  }
  const finish = () => {
    if (state.payment === PAYMENT.card) order.paid = true
    if (tracksStock()) {
      state.cart.forEach((line) => {
        const product = productById(line.productId)
        product.stock = Math.max(0, product.stock - line.qty)
      })
    }
    state.orders.unshift(order)
    state.lastOrder = order
    state.cart = []
    state.coupon = null
    state.paying = false
    state.step = STEPS.done
    renderAll()
    if (isOn("ordersToSheets") || isOn("orderEmail")) panel.showToast("Mira en el panel lo que pasó con el pedido.")
  }
  if (state.payment === PAYMENT.card) {
    state.paying = true
    renderDrawer()
    setTimeout(finish, PAY_DELAY_MS)
  } else {
    finish()
  }
}

// ---------- pruebas del panel ----------
function sheetsProof() {
  const rows = state.orders.map((order) => `<tr><td>${order.number}</td><td>${order.time}</td><td>${order.name}</td><td>${money(order.total)}</td><td>${{ whatsapp: "WhatsApp", qr: "QR", card: "Tarjeta" }[order.payment]}</td></tr>`).join("")
  return `<div class="proof">
    <p class="proof-title">Pedidos · Google Sheets</p>
    <div class="sheet"><table><thead><tr><th>#</th><th>Hora</th><th>Cliente</th><th>Total</th><th>Pago</th></tr></thead>
    <tbody>${rows || `<tr><td colspan="5" class="sheet-empty">Haz un pedido en la tienda y aparece aquí.</td></tr>`}</tbody></table></div>
  </div>`
}

function emailProof() {
  const order = state.lastOrder
  if (!order) return `<div class="proof"><p class="proof-title">Termina un pedido y aquí ves el correo que recibe tu cliente.</p></div>`
  return `<div class="proof">
    <p class="proof-title">Correo que recibe ${order.email}</p>
    <div class="mail">
      <p class="mail-subject">Tu pedido #${order.number} en Andes Market</p>
      <p>Hola ${order.name}, recibimos tu pedido. Te lo llevamos a ${order.zone} en 24 a 48 horas.</p>
      <ul>${order.lines.map((line) => `<li><span>${line.qty} × ${line.name}</span><span>${money(line.price * line.qty)}</span></li>`).join("")}</ul>
      <p class="mail-total"><span>Total</span><strong>${money(order.total)}</strong></p>
    </div>
  </div>`
}

function renderAll() {
  renderFilters()
  renderProducts()
  renderCounts()
  if (!$("#drawer").hidden) renderDrawer()
  renderModal()
}

function handleToggle(extraId, isOn, api) {
  if (extraId === "extraProduct" && isOn) {
    state.category = ALL
    renderAll()
    api.highlight(".card.is-new")
    return true
  }
  if ((extraId === "stripe" || extraId === "bankQr") && isOn) {
    if (state.cart.length === 0) addToCart("cafe")
    state.step = STEPS.checkout
    state.payment = extraId === "stripe" ? PAYMENT.card : PAYMENT.qr
    openDrawer()
    return true
  }
  if (extraId === "coupons" && isOn) {
    if (state.cart.length === 0) addToCart("aguayo")
    state.step = STEPS.cart
    openDrawer()
    return true
  }
  if (extraId === "wishlist" && isOn) {
    api.highlight(".heart")
    return true
  }
  if (extraId === "ordersToSheets" || extraId === "orderEmail") {
    if (!isOn) return false
    if (state.orders.length === 0 && state.cart.length === 0) addToCart("taza")
    if (!state.lastOrder) {
      state.step = STEPS.checkout
      openDrawer()
    }
    return true
  }
  return false
}

panel = startExtrasPanel({
  packId: "packShop",
  packName: "el e-commerce inicial",
  title: "Arma tu tienda",
  included: [
    "Hasta 30 productos con foto, precio y descripción",
    "Categorías, ficha de producto y carrito",
    "Pedido por WhatsApp con el detalle ya escrito",
    "Diseño para celular y computadora",
    "Publicación y 2 rondas de cambios",
  ],
  extraUi: EXTRA_UI,
  proofs: { ordersToSheets: sheetsProof, orderEmail: emailProof },
  onRender: (api) => {
    isOn = api.isActive
    renderAll()
  },
  onToggle: handleToggle,
})

// ---------- eventos ----------
const { page, overlay } = panel

page.addEventListener("click", (event) => {
  const target = event.target.closest("button, a")
  if (!target) return
  if (target.dataset.home !== undefined) {
    event.preventDefault()
    state.category = ALL
    renderAll()
    panel.stage.scrollTo({ top: 0 })
  }
  if (target.dataset.cat) {
    state.category = target.dataset.cat
    renderFilters()
    renderProducts()
  }
  if (target.dataset.open) openModal(target.dataset.open)
  if (target.dataset.add) addToCart(target.dataset.add)
  if (target.dataset.notify) openModal(target.dataset.notify)
  if (target.dataset.fav) toggleFavorite(target.dataset.fav)
  if (target.id === "open-cart") {
    state.step = state.step === STEPS.favorites ? STEPS.cart : state.step
    openDrawer()
  }
  if (target.id === "open-favs") {
    state.step = STEPS.favorites
    openDrawer()
  }
})

function toggleFavorite(productId) {
  if (state.favorites.has(productId)) state.favorites.delete(productId)
  else state.favorites.add(productId)
  renderAll()
}

overlay.addEventListener("click", (event) => {
  if (event.target.id === "scrim") {
    closeModal()
    closeDrawer()
    return
  }
  if (event.target.id === "product-modal") {
    closeModal()
    return
  }
  const target = event.target.closest("button")
  if (!target) return
  if (target.id === "close-drawer" || target.dataset.close !== undefined) closeDrawer()
  if (target.dataset.closeModal !== undefined) closeModal()
  if (target.dataset.add) addToCart(target.dataset.add, target.dataset.variantChoice || null)
  if (target.dataset.fav) toggleFavorite(target.dataset.fav)
  if (target.dataset.variant) {
    state.modalVariant = target.dataset.variant
    renderModal()
  }
  if (target.dataset.qty) changeQty(target.dataset.qty, Number(target.dataset.delta))
  if (target.dataset.step) {
    state.step = target.dataset.step
    renderDrawer()
  }
  if (target.id === "qr-paid") {
    state.lastOrder.paid = true
    renderDrawer()
    panel.renderProofs()
  }
  if (target.id === "send-wa") panel.showToast(pageText.whatsappSent)
})

overlay.addEventListener("change", (event) => {
  if (event.target.name === "payment") {
    state.payment = event.target.value
    // Se conserva lo escrito en el formulario al repintar el método de pago.
    const form = $("#checkout-form")
    const values = Object.fromEntries(new FormData(form).entries())
    renderDrawer()
    Object.entries(values).forEach(([name, value]) => {
      const field = $("#checkout-form").elements[name]
      if (field && name !== "payment") field.value = value
    })
  }
})

overlay.addEventListener("submit", (event) => {
  event.preventDefault()
  const form = event.target
  if (form.id === "coupon-form") {
    const code = form.elements.code.value.trim().toUpperCase()
    state.coupon = code === COUPON.code ? COUPON : null
    panel.showToast(state.coupon ? pageText.couponOk : pageText.couponBad)
    renderDrawer()
  }
  if (form.id === "checkout-form") placeOrder(form)
  if (form.dataset.notifyForm) {
    panel.showToast(pageText.notify(productById(form.dataset.notifyForm).name))
    closeModal()
  }
})

panel.stage.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return
  closeModal()
  closeDrawer()
})
