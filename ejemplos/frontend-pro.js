import { startExtrasPanel } from "./extras-panel.js"

// Aurea Studio — home de alto detalle. Todo el movimiento sigue el scroll de la vista previa
// (el .stage del panel), no el de la ventana.

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
const hasFinePointer = window.matchMedia("(pointer: fine)").matches
const LOADER_MS = 1100
const ROTATE_MS = 2400
const VOICE_MS = 5200
const COUNT_DURATION_MS = 1400
const PRICE_DURATION_MS = 600
const INSTALLMENTS = 6
const INSTALLMENT_MARKUP = 1.08
const MAGNET_PULL = 0.3
const CLIENTS = ["Tostadero Mañana", "Clínica Sana", "Norte Finanzas", "Casa Chiquitana", "Hilandería", "Andes Market", "Panel Norte", "Café Barrio"]

const EXTRA_UI = {
  extraInnerPage: { name: "Página interna", hint: "Una página por caso con el mismo diseño. Toca un caso para abrirla.", target: "#casos" },
  themeToggle: { name: "Modo claro y oscuro", hint: "Botón para cambiar de tema, con transición suave.", target: "#theme" },
  webgl: { name: "Fondo 3D animado", hint: "Un fondo vivo en la portada que sigue al mouse.", target: ".hero" },
  secondLanguageMotion: { name: "Segundo idioma", hint: "Español e inglés con las mismas animaciones.", target: ".lang" },
  casesCarousel: { name: "Carrusel de casos", hint: "Los casos pasan deslizando, también con el dedo.", target: "#casos" },
  tooltips: { name: "Ayudas al pasar el mouse", hint: "Pequeñas notas que explican cada enlace del menú.", target: ".nav-links" },
  animatedPricing: { name: "Sección de precios", hint: "Planes con precio que cambia animado entre contado y cuotas.", target: "#precios" },
}

const CASES = [
  {
    name: "Tostadero Mañana", art: "art-coffee", artHtml: "<span>Tostadero</span><b>Mañana</b>", tone: "#c45c26", year: "2026", result: "+38% ventas web",
    es: { kind: "Identidad y tienda online", title: "De café de barrio a marca que se vende sola.", challenge: "Buen café, pero una web que parecía de 2012 y ventas solo por WhatsApp.", work: "Nueva identidad, fotos de producto y una tienda que carga en menos de 1 segundo.", outcome: "<b>+38%</b> ventas web en 3 meses." },
    en: { kind: "Identity and online store", title: "From corner café to a brand that sells itself.", challenge: "Great coffee, a website stuck in 2012 and sales only through WhatsApp.", work: "New identity, product photography and a store that loads in under a second.", outcome: "<b>+38%</b> web sales in 3 months." },
  },
  {
    name: "Clínica Sana", art: "art-clinic", artHtml: "<i></i><i></i><i></i><b>Clínica Sana</b>", tone: "#3b6e5a", year: "2025", result: "2× turnos online",
    es: { kind: "Sitio y agenda en línea", title: "Una clínica que se agenda sola, incluso un domingo.", challenge: "Recepción saturada de llamadas para pedir turno.", work: "Sitio claro por especialidad y agenda en línea conectada al calendario.", outcome: "<b>2×</b> turnos pedidos por la web." },
    en: { kind: "Website and online booking", title: "A clinic that books itself, even on Sundays.", challenge: "Front desk swamped with calls to book appointments.", work: "A clear site by specialty and online booking tied to the calendar.", outcome: "<b>2×</b> appointments booked online." },
  },
  {
    name: "Norte Finanzas", art: "art-fin", artHtml: '<span>Bs 12.480</span><svg viewBox="0 0 200 60" aria-hidden="true"><path d="M0 50 C30 45 40 20 70 28 S120 10 140 18 S180 5 200 8" /></svg>', tone: "#5b4bd1", year: "2025", result: "4,1% conversión",
    es: { kind: "Landing de producto", title: "Explicar un crédito en 5 segundos.", challenge: "Un producto bueno que nadie terminaba de entender.", work: "Landing con simulador animado y una sola llamada a la acción.", outcome: "<b>4,1%</b> de visitas que piden el crédito." },
    en: { kind: "Product landing page", title: "Explaining a loan in 5 seconds.", challenge: "A good product nobody fully understood.", work: "A landing page with an animated simulator and a single call to action.", outcome: "<b>4.1%</b> of visitors apply." },
  },
  {
    name: "Casa Chiquitana", art: "art-hotel", artHtml: "<b>Casa Chiquitana</b><span>— hotel boutique —</span>", tone: "#b48a2c", year: "2024", result: "−22% comisión",
    es: { kind: "Marca y reservas directas", title: "Reservas directas, sin regalarle la comisión a nadie.", challenge: "El 80% de las reservas llegaban por apps que cobran hasta 18%.", work: "Marca nueva, sitio con galería y motor de reservas propio.", outcome: "<b>−22%</b> en comisiones el primer año." },
    en: { kind: "Brand and direct bookings", title: "Direct bookings, no commission given away.", challenge: "80% of bookings came through apps charging up to 18%.", work: "New brand, a gallery site and its own booking engine.", outcome: "<b>−22%</b> in commissions the first year." },
  },
]

const COPY = {
  es: {
    titleBefore: "Hacemos que tu", titleAfter: "se vea inolvidable.", rotate: ["marca", "tienda", "clínica", "hotel"],
    statement: "No hacemos plantillas. Diseñamos cada pantalla para que tu cliente entienda en *5 segundos* por qué elegirte.",
    labels: { challenge: "Reto", work: "Qué hicimos", outcome: "Resultado", view: "Ver", drag: "Arrastra", case: "Caso" },
  },
  en: {
    titleBefore: "We make your", titleAfter: "look unforgettable.", rotate: ["brand", "store", "clinic", "hotel"],
    statement: "We don’t do templates. We design every screen so your customer gets, in *5 seconds*, why they should pick you.",
    labels: { challenge: "Challenge", work: "What we did", outcome: "Result", view: "View", drag: "Drag", case: "Case" },
  },
}

const EN = {
  navWork: "Work", navStudio: "Studio", navPricing: "Pricing", navCta: "Let’s talk",
  kicker: "Santa Cruz · brand & web studio",
  heroLead: "Identity, website and launch for brands that want to charge what they’re worth.",
  heroCta: "Scroll to see work", workTitle: "Work", viewList: "List", viewGrid: "Grid",
  n1: "brands launched", n2: "speed score", n3: "years in Santa Cruz",
  quote1: "“Since the new site, customers show up knowing what they want and what it costs.”",
  quote2: "“Online booking filled up our Tuesdays, which used to be dead.”",
  quote3: "“We finally stopped paying 18% to booking apps.”",
  pricingTitle: "Fixed-price plans", once: "One payment", monthly: "6 installments",
  plan1: "Brand + landing", plan2: "Brand + site + launch", plan3: "Monthly improvements",
  ctaKicker: "Got a project?", ctaTitle: "Let’s talk", foot: "Sample site · fictional data",
  back: "Back to work", nextCase: "Next case",
}

const $ = (selector) => document.querySelector(selector)
const page = $("#page")
const original = new Map()
const state = { lang: "es", theme: "dark", view: "list", slide: 0, billing: "once", rotateIndex: 0, voice: 0, caseIndex: 0 }
let isActive = () => false
let panel

const copy = () => COPY[state.lang]
const caseText = (item) => item[state.lang]

/* Texto -------------------------------------------------------------------- */
function charsMarkup(text, startIndex) {
  let index = startIndex
  const html = text
    .split(" ")
    .map((word) => `<span class="word">${[...word].map((char) => `<span class="char" style="--i:${index++}">${char}</span>`).join("")}</span>`)
    .join(" ")
  return { html, next: index }
}

// Título letra por letra con una palabra que va rotando (marca → tienda → clínica…).
function renderTitle() {
  const before = charsMarkup(copy().titleBefore, 0)
  const after = charsMarkup(copy().titleAfter, before.next + 1)
  $("#title").innerHTML = `${before.html} <span class="rotator" style="--i:${before.next}"><span class="rotator-word">${copy().rotate[state.rotateIndex]}</span></span> ${after.html}`
  const title = $("#title")
  title.classList.remove("is-in")
  void title.offsetWidth
  title.classList.add("is-in")
}

function rotateWord() {
  const word = $(".rotator-word")
  if (!word) return
  state.rotateIndex = (state.rotateIndex + 1) % copy().rotate.length
  word.classList.add("is-out")
  setTimeout(() => {
    word.textContent = copy().rotate[state.rotateIndex]
    word.classList.remove("is-out")
    word.classList.add("is-in")
    setTimeout(() => word.classList.remove("is-in"), 500)
  }, 350)
}

// Frase que se "enciende" palabra por palabra mientras bajas.
function renderStatement() {
  $("#statement").innerHTML = copy()
    .statement.split(/(\*[^*]+\*)/)
    .flatMap((part) => {
      const isAccent = part.startsWith("*")
      return part.replace(/\*/g, "").split(" ").filter(Boolean).map((word) => `<span class="sw${isAccent ? " accent" : ""}">${word}</span>`)
    })
    .join(" ")
}

function applyLanguage() {
  page.querySelectorAll("[data-i18n]").forEach((element) => {
    if (!original.has(element)) original.set(element, element.innerHTML)
    const key = element.dataset.i18n
    element.innerHTML = state.lang === "en" && EN[key] ? EN[key] : original.get(element)
  })
  document.documentElement.lang = state.lang
  document.querySelectorAll("[data-lang]").forEach((button) => button.classList.toggle("is-on", button.dataset.lang === state.lang))
  renderTitle()
  renderStatement()
  renderWork()
  if (!$("#case-view").hidden) renderCase()
  updateScroll()
}

/* Casos -------------------------------------------------------------------- */
function renderWork() {
  $("#work-list").innerHTML = CASES.map(
    (item, index) => `<li class="row" data-case="${index}" style="--tone:${item.tone}">
      <span class="row-num">0${index + 1}</span>
      <span class="row-name">${item.name}</span>
      <span class="row-kind">${caseText(item).kind}</span>
      <span class="row-year">${item.year}</span>
    </li>`,
  ).join("")
  $("#cases").innerHTML = CASES.map(
    (item, index) => `<article class="case" data-case="${index}" style="--tone:${item.tone}">
      <div class="case-art ${item.art}"><div class="art-inner">${item.artHtml}</div></div>
      <div class="case-meta"><h3>${item.name}</h3><p>${caseText(item).kind}</p><span>${item.result}</span></div>
    </article>`,
  ).join("")
  observeReveals($("#cases").querySelectorAll(".case"))
  observeReveals($("#work-list").querySelectorAll(".row"))
  applyView()
}

function applyView() {
  const carousel = isActive("casesCarousel")
  const view = carousel ? "grid" : state.view
  $("#work-list").hidden = view !== "list"
  $("#cases").hidden = view !== "grid"
  $("#carousel-nav").hidden = !carousel
  document.querySelectorAll("[data-view]").forEach((button) => button.classList.toggle("is-on", button.dataset.view === view))
  const cases = $("#cases")
  cases.classList.toggle("is-carousel", carousel)
  if (!carousel || cases.hidden) {
    cases.style.setProperty("--slide", 0)
    return
  }
  // En tablet se ven dos casos a la vez: el último paso deja los dos últimos en pantalla.
  const perView = Math.max(1, Math.round(cases.clientWidth / cases.firstElementChild.clientWidth))
  const steps = CASES.length - perView + 1
  state.slide = (state.slide + steps) % steps
  cases.style.setProperty("--slide", state.slide)
  $("#slide-count").textContent = `${state.slide + 1} / ${steps}`
}

function movePreview(event) {
  const preview = $("#preview")
  const box = $("#casos").getBoundingClientRect()
  preview.style.setProperty("--x", `${event.clientX - box.left}px`)
  preview.style.setProperty("--y", `${event.clientY - box.top}px`)
}

function showPreview(index) {
  const preview = $("#preview")
  if (index === null) {
    preview.classList.remove("is-on")
    return
  }
  const item = CASES[index]
  if (preview.dataset.case !== String(index)) {
    preview.dataset.case = index
    preview.innerHTML = `<div class="case-art ${item.art}"><div class="art-inner">${item.artHtml}</div></div>`
  }
  preview.classList.add("is-on")
}

function openCase(index) {
  if (!isActive("extraInnerPage")) {
    panel.showToast("Con el extra “Página interna”, cada caso abre su propia página.")
    return
  }
  state.caseIndex = index
  renderCase()
  $("#home").hidden = true
  $("#case-view").hidden = false
  $("#case-view").classList.remove("is-in")
  void $("#case-view").offsetWidth
  $("#case-view").classList.add("is-in")
  showPreview(null)
  panel.stage.scrollTo({ top: 0, behavior: "instant" })
}

function closeCase() {
  $("#home").hidden = false
  $("#case-view").hidden = true
  panel.stage.scrollTo({ top: $("#casos").offsetTop - 60, behavior: "instant" })
  updateScroll()
}

function renderCase() {
  const item = CASES[state.caseIndex]
  const text = caseText(item)
  const labels = copy().labels
  const next = CASES[(state.caseIndex + 1) % CASES.length]
  $("#case-kicker").textContent = `${labels.case} · ${item.name} · ${item.year}`
  $("#case-title").textContent = text.title
  $("#case-hero").className = `case-hero case-art ${item.art}`
  $("#case-hero").innerHTML = `<div class="art-inner">${item.artHtml}</div>`
  $("#case-cols").innerHTML = ["challenge", "work", "outcome"].map((key) => `<div><h3>${labels[key]}</h3><p>${text[key]}</p></div>`).join("")
  $("#next-name").textContent = next.name
}

/* Aparición y scroll ------------------------------------------------------- */
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return
      entry.target.classList.add("is-in")
      entry.target.querySelectorAll("[data-count]").forEach(countUp)
      revealObserver.unobserve(entry.target)
    })
  },
  { threshold: 0.15 },
)

function observeReveals(elements) {
  elements.forEach((element, index) => {
    element.style.setProperty("--d", `${index * 80}ms`)
    revealObserver.observe(element)
  })
}

function countUp(element) {
  const target = Number(element.dataset.count)
  if (prefersReducedMotion) {
    element.textContent = target
    return
  }
  const start = performance.now()
  const tick = (now) => {
    const progress = Math.min(1, (now - start) / COUNT_DURATION_MS)
    element.textContent = Math.round(target * (1 - (1 - progress) ** 3))
    if (progress < 1) requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
}

// Efectos atados al scroll: palabras que se encienden, parallax de los casos y la portada que se aleja.
let scrollQueued = false
function updateScroll() {
  scrollQueued = false
  if (!panel) return
  const stageBox = panel.stage.getBoundingClientRect()
  const height = stageBox.height

  const statement = $("#statement")
  const box = statement.getBoundingClientRect()
  const progress = Math.min(1, Math.max(0, (stageBox.bottom - box.top) / (height * 0.55 + box.height)))
  const words = statement.querySelectorAll(".sw")
  const lit = prefersReducedMotion ? words.length : Math.round(progress * words.length)
  words.forEach((word, index) => word.classList.toggle("is-lit", index < lit))

  if (prefersReducedMotion) return
  const hero = $(".hero")
  const heroProgress = Math.min(1, Math.max(0, (stageBox.top - hero.getBoundingClientRect().top) / hero.offsetHeight))
  hero.style.setProperty("--hero-out", heroProgress.toFixed(3))

  page.querySelectorAll(".case-art .art-inner").forEach((inner) => {
    const art = inner.parentElement.getBoundingClientRect()
    const center = (art.top + art.height / 2 - stageBox.top) / height - 0.5
    inner.style.setProperty("--parallax", `${(center * -40).toFixed(1)}px`)
  })
}

function queueScroll() {
  if (scrollQueued) return
  scrollQueued = true
  requestAnimationFrame(updateScroll)
}

/* Detalles ----------------------------------------------------------------- */
function runLoader() {
  const loader = $("#loader")
  if (prefersReducedMotion) {
    loader.remove()
    return Promise.resolve()
  }
  const count = $("#loader-count")
  const start = performance.now()
  return new Promise((resolve) => {
    const tick = (now) => {
      const progress = Math.min(1, (now - start) / LOADER_MS)
      count.textContent = Math.round(100 * (1 - (1 - progress) ** 2))
      if (progress < 1) {
        requestAnimationFrame(tick)
        return
      }
      loader.classList.add("is-done")
      setTimeout(() => loader.remove(), 900)
      resolve()
    }
    requestAnimationFrame(tick)
  })
}

function setupCursor() {
  const cursor = $("#cursor")
  if (!hasFinePointer || prefersReducedMotion) {
    cursor.remove()
    return
  }
  const target = { x: 0, y: 0 }
  const current = { x: 0, y: 0 }
  const overlay = cursor.parentElement
  panel.stage.addEventListener("pointermove", (event) => {
    const box = overlay.getBoundingClientRect()
    target.x = event.clientX - box.left
    target.y = event.clientY - box.top
    cursor.classList.add("is-visible")
    const hot = event.target.closest(".row, .case, .magnetic, a, button")
    const onCase = event.target.closest(".row, .case")
    cursor.classList.toggle("is-hot", Boolean(hot))
    cursor.classList.toggle("is-label", Boolean(onCase))
    $("#cursor-label").textContent = onCase ? (isActive("casesCarousel") && event.target.closest(".case") ? copy().labels.drag : copy().labels.view) : ""
  })
  panel.stage.addEventListener("pointerleave", () => cursor.classList.remove("is-visible"))
  const follow = () => {
    current.x += (target.x - current.x) * 0.2
    current.y += (target.y - current.y) * 0.2
    cursor.style.transform = `translate(${current.x}px, ${current.y}px)`
    requestAnimationFrame(follow)
  }
  requestAnimationFrame(follow)
}

// Botones "magnéticos": se acercan un poco al mouse.
function setupMagnets() {
  if (!hasFinePointer || prefersReducedMotion) return
  page.querySelectorAll(".magnetic").forEach((element) => {
    element.addEventListener("pointermove", (event) => {
      const box = element.getBoundingClientRect()
      const x = (event.clientX - box.left - box.width / 2) * MAGNET_PULL
      const y = (event.clientY - box.top - box.height / 2) * MAGNET_PULL
      element.style.transform = `translate(${x}px, ${y}px)`
    })
    element.addEventListener("pointerleave", () => {
      element.style.transform = ""
    })
  })
}

function setupClients() {
  const logos = CLIENTS.map((name) => `<span>${name}</span><i>✦</i>`).join("")
  $("#clients").innerHTML = logos + logos
}

function showVoice(index) {
  const voices = [...document.querySelectorAll(".voice")]
  state.voice = (index + voices.length) % voices.length
  voices.forEach((voice, voiceIndex) => voice.classList.toggle("is-on", voiceIndex === state.voice))
  document.querySelectorAll(".voice-dots button").forEach((dot, dotIndex) => dot.setAttribute("aria-pressed", String(dotIndex === state.voice)))
}

function updateClock() {
  $("#clock").textContent = new Date().toLocaleTimeString("es-BO", { timeZone: "America/La_Paz", hour: "2-digit", minute: "2-digit", hour12: false })
}

function applyTheme() {
  const theme = isActive("themeToggle") ? state.theme : "dark"
  page.dataset.theme = theme
  $("#theme").setAttribute("aria-label", theme === "dark" ? "Cambiar a modo claro" : "Cambiar a modo oscuro")
}

function animatePrices() {
  page.querySelectorAll("[data-price]").forEach((element) => {
    const base = Number(element.dataset.price)
    const target = state.billing === "once" ? base : Math.round((base * INSTALLMENT_MARKUP) / INSTALLMENTS)
    const from = Number(element.textContent.replace(/\D/g, "")) || target
    const start = performance.now()
    const tick = (now) => {
      const progress = prefersReducedMotion ? 1 : Math.min(1, (now - start) / PRICE_DURATION_MS)
      element.textContent = Math.round(from + (target - from) * (1 - (1 - progress) ** 3)).toLocaleString("es-BO")
      if (progress < 1) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  })
  page.querySelectorAll("[data-per]").forEach((element) => {
    element.textContent = state.billing === "once" ? "" : state.lang === "en" ? " /mo" : " /mes"
  })
  document.querySelectorAll("[data-billing]").forEach((button) => button.classList.toggle("is-on", button.dataset.billing === state.billing))
}

function showTooltip(link) {
  const tooltip = $("#tooltip")
  const box = link.getBoundingClientRect()
  const pageBox = page.getBoundingClientRect()
  tooltip.textContent = link.dataset.tip
  tooltip.hidden = false
  tooltip.style.left = `${box.left - pageBox.left + box.width / 2}px`
  tooltip.style.top = `${box.bottom - pageBox.top + 10}px`
}

// Fondo WebGL: un degradado que se mueve con el tiempo y sigue al mouse.
const gl = (() => {
  const canvas = $("#gl")
  const context = canvas.getContext("webgl")
  if (!context) return { start() {}, stop() {} }
  const vertex = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}"
  const fragment = `precision mediump float;uniform vec2 r;uniform float t;uniform vec2 m;
    void main(){vec2 uv=gl_FragCoord.xy/r;vec2 q=uv-m;float d=length(q*vec2(r.x/r.y,1.));
    float w=sin(uv.x*6.+t*.7)*.5+sin(uv.y*5.-t*.5)*.5;
    vec3 a=vec3(.77,.36,.15),b=vec3(.36,.29,.82),c=vec3(.05,.05,.045);
    vec3 col=mix(a,b,uv.y+w*.25);col=mix(col,c,smoothstep(.05,.75,d));
    gl_FragColor=vec4(col,1.);}`
  const program = context.createProgram()
  ;[
    [context.VERTEX_SHADER, vertex],
    [context.FRAGMENT_SHADER, fragment],
  ].forEach(([type, source]) => {
    const shader = context.createShader(type)
    context.shaderSource(shader, source)
    context.compileShader(shader)
    context.attachShader(program, shader)
  })
  context.linkProgram(program)
  context.useProgram(program)
  context.bindBuffer(context.ARRAY_BUFFER, context.createBuffer())
  context.bufferData(context.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), context.STATIC_DRAW)
  const position = context.getAttribLocation(program, "p")
  context.enableVertexAttribArray(position)
  context.vertexAttribPointer(position, 2, context.FLOAT, false, 0, 0)
  const uniforms = { r: context.getUniformLocation(program, "r"), t: context.getUniformLocation(program, "t"), m: context.getUniformLocation(program, "m") }
  const mouse = { x: 0.7, y: 0.6 }
  let frame = 0

  canvas.parentElement.addEventListener("pointermove", (event) => {
    const box = canvas.getBoundingClientRect()
    mouse.x = (event.clientX - box.left) / box.width
    mouse.y = 1 - (event.clientY - box.top) / box.height
  })

  function draw(now) {
    const { clientWidth: width, clientHeight: height } = canvas
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width
      canvas.height = height
      context.viewport(0, 0, width, height)
    }
    context.uniform2f(uniforms.r, width, height)
    context.uniform1f(uniforms.t, now / 1000)
    context.uniform2f(uniforms.m, mouse.x, mouse.y)
    context.drawArrays(context.TRIANGLE_STRIP, 0, 4)
    if (!prefersReducedMotion) frame = requestAnimationFrame(draw)
  }

  return {
    start() {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(draw)
    },
    stop() {
      cancelAnimationFrame(frame)
    },
  }
})()

/* Arranque ----------------------------------------------------------------- */
renderStatement()
setupClients()

panel = startExtrasPanel({
  packId: "packFront",
  packName: "el frontend animado",
  title: "Arma tu home",
  included: [
    "Una home de alto detalle: portada, casos, testimonios y contacto",
    "Animaciones al entrar, al pasar el mouse y al bajar",
    "Diseño pensado para celular, no solo achicado",
    "SEO básico y publicación",
    "2 rondas de cambios",
  ],
  extraUi: EXTRA_UI,
  onRender: (api) => {
    isActive = api.isActive
    if (!isActive("secondLanguageMotion") && state.lang !== "es") {
      state.lang = "es"
      applyLanguage()
    }
    if (!isActive("extraInnerPage") && !$("#case-view").hidden) closeCase()
    if (!isActive("tooltips")) $("#tooltip").hidden = true
    if (isActive("webgl")) gl.start()
    else gl.stop()
    page.classList.toggle("has-gl", isActive("webgl"))
    applyTheme()
    if ($("#work-list").children.length) applyView()
  },
  onToggle: (extraId, isOn, api) => {
    isActive = api.isActive
    if (!isOn) return false
    if (extraId === "extraInnerPage") {
      openCase(0)
      return true
    }
    if (extraId === "tooltips") api.showToast("Pasa el mouse por el menú de arriba.")
    if (extraId === "webgl") {
      api.stage.scrollTo({ top: 0, behavior: "smooth" })
      return true
    }
    return false
  },
})

renderWork()
observeReveals(page.querySelectorAll(".reveal"))
setupCursor()
setupMagnets()
updateClock()
setInterval(updateClock, 30_000)
$("#voice-dots").innerHTML = [...document.querySelectorAll(".voice")].map((_, index) => `<button type="button" aria-label="Testimonio ${index + 1}" aria-pressed="${index === 0}"></button>`).join("")
panel.stage.addEventListener("scroll", queueScroll, { passive: true })
window.addEventListener("resize", queueScroll)
updateScroll()

runLoader().then(() => {
  renderTitle()
  if (prefersReducedMotion) return
  setInterval(rotateWord, ROTATE_MS)
  setInterval(() => showVoice(state.voice + 1), VOICE_MS)
})

/* Eventos ------------------------------------------------------------------ */
$("#work-list").addEventListener("pointermove", (event) => {
  const row = event.target.closest(".row")
  if (!hasFinePointer) return
  movePreview(event)
  showPreview(row ? Number(row.dataset.case) : null)
})
$("#work-list").addEventListener("pointerleave", () => showPreview(null))

let justSwiped = false
$("#casos").addEventListener("click", (event) => {
  const item = event.target.closest("[data-case]")
  if (justSwiped || !item) return
  openCase(Number(item.dataset.case))
})
$("#view-switch").addEventListener("click", (event) => {
  const view = event.target.dataset.view
  if (!view) return
  if (isActive("casesCarousel") && view === "list") {
    panel.showToast("Con el carrusel activo, los casos se muestran en grilla.")
    return
  }
  state.view = view
  applyView()
  queueScroll()
})
$("#back").addEventListener("click", closeCase)
$("#next-case").addEventListener("click", () => openCase((state.caseIndex + 1) % CASES.length))
$("#theme").addEventListener("click", () => {
  state.theme = state.theme === "dark" ? "light" : "dark"
  applyTheme()
})
document.querySelector(".lang").addEventListener("click", (event) => {
  const lang = event.target.dataset.lang
  if (!lang || lang === state.lang) return
  state.lang = lang
  applyLanguage()
  animatePrices()
})
$("#carousel-nav").addEventListener("click", (event) => {
  const step = Number(event.target.dataset.slide)
  if (!step) return
  state.slide += step
  applyView()
  queueScroll()
})
document.querySelector(".billing").addEventListener("click", (event) => {
  const billing = event.target.dataset.billing
  if (!billing || billing === state.billing) return
  state.billing = billing
  animatePrices()
})
$("#voice-dots").addEventListener("click", (event) => {
  const dots = [...$("#voice-dots").children]
  const index = dots.indexOf(event.target)
  if (index !== -1) showVoice(index)
})
document.querySelector(".nav-links").addEventListener("pointerover", (event) => {
  const link = event.target.closest("[data-tip]")
  if (link && isActive("tooltips")) showTooltip(link)
})
document.querySelector(".nav-links").addEventListener("pointerout", () => {
  $("#tooltip").hidden = true
})
page.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault()
    if (link.id === "cta") {
      panel.showToast("En tu sitio, este enlace abre el correo o WhatsApp.")
      return
    }
    if (!$("#case-view").hidden) closeCase()
    page.querySelector(link.getAttribute("href"))?.scrollIntoView({ behavior: "smooth" })
  })
})

// Deslizar con el dedo en el carrusel.
let swipeStartX = null
$("#cases").addEventListener("pointerdown", (event) => {
  swipeStartX = event.clientX
})
$("#cases").addEventListener("pointerup", (event) => {
  if (swipeStartX === null || !isActive("casesCarousel")) return
  const distance = event.clientX - swipeStartX
  swipeStartX = null
  justSwiped = Math.abs(distance) >= 40
  if (!justSwiped) return
  setTimeout(() => {
    justSwiped = false
  })
  state.slide += distance < 0 ? 1 : -1
  applyView()
})
