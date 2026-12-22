import { startExtrasPanel } from "./extras-panel.js"

// Hiland Bot — asistente de una llantería. Las respuestas son reglas locales que imitan
// lo que hace el asistente real (que usa un modelo de IA con los datos del negocio).

const TYPING_MS = 900
const VOICE_TEXT = "¿Tienen llantas aro 15 para un Corolla?"

const EXTRA_UI = {
  extraChannel: { name: "WhatsApp y web a la vez", hint: "El mismo asistente responde en tu WhatsApp y en el chat de tu página.", target: ".channels" },
  ragPdf: { name: "Aprende de tus documentos", hint: "Lee tu manual o lista de precios en PDF y responde citando la página.", target: '[data-ask="garantia"]' },
  voice: { name: "Notas de voz", hint: "Entiende audios de WhatsApp y los responde por escrito.", target: "#mic" },
  extraTool: { name: "Agenda turnos solo", hint: "Además de responder, anota el turno en tu agenda.", target: '[data-ask="turno"]' },
  promptTuning: { name: "Ajuste de tono", hint: "Eliges si habla cercano o formal, como tu marca.", target: ".tone" },
  quietHours: { name: "Horario de atención", hint: "Fuera de horario avisa cuándo responde una persona.", target: ".quiet" },
  humanHandoff: { name: "Pasa a una persona", hint: "Si el cliente lo pide, te avisa y sigues tú en WhatsApp.", target: '[data-ask="humano"]' },
}

const CHIPS = [
  { id: "stock", text: "¿Tienen llantas aro 15?" },
  { id: "horario", text: "¿Hasta qué hora atienden?" },
  { id: "turno", text: "Quiero turno para alineación" },
  { id: "garantia", text: "¿Qué garantía tienen las llantas?" },
  { id: "humano", text: "Quiero hablar con una persona" },
]

const INTENTS = [
  { id: "humano", pattern: /persona|humano|asesor|encargad|hablar con/i },
  { id: "garantia", pattern: /garant[ií]a|devoluci|falla|defecto/i },
  { id: "turno", pattern: /turno|cita|reserv|alineaci|balanceo|agendar/i },
  { id: "horario", pattern: /hora|horario|abren|cierran|atienden|domingo/i },
  { id: "stock", pattern: /llanta|aro|rin|neum|stock|tienen|185|195|r1[456]/i },
  { id: "saludo", pattern: /^(hola|buenas|buen d[ií]a|buenas tardes|buenas noches)\b/i },
]

const state = { tone: "cercano", channel: "whatsapp", answered: 37, leads: 6, human: 2, orderNumber: 212 }
const convos = [
  { name: "Marcelo R.", text: "Reservó turno para 4 llantas", tag: "Compra", time: "10:42" },
  { name: "Gaby S.", text: "Preguntó por balanceo y precio", tag: "Respondido", time: "09:15" },
  { name: "+591 76…", text: "Pidió hablar con una persona", tag: "Te espera", time: "08:51" },
]

let isActive = () => false
const $ = (selector) => document.querySelector(selector)
const pick = (texts) => texts[state.tone]

function reply(intent) {
  switch (intent) {
    case "saludo":
      return {
        text: pick({ cercano: "¡Hola! Soy el asistente de Hiland. Te ayudo con llantas, precios y turnos. ¿Qué necesitas?", formal: "Buenas tardes. Soy el asistente virtual de Hiland. ¿En qué puedo ayudarle?" }),
        action: "Saludó y ofreció ayuda.",
      }
    case "stock":
      state.leads += 1
      return {
        text: pick({
          cercano: "Sí, tenemos 185/65 R15 Bridgestone: quedan 8, a 620 Bs cada una con instalación y balanceo. ¿Te guardo 4?",
          formal: "Sí, contamos con 185/65 R15 Bridgestone: 8 unidades disponibles a 620 Bs c/u, instalación y balanceo incluidos. ¿Desea que le reservemos 4?",
        }),
        action: "Revisó tu stock (8 llantas 185/65 R15) y ofreció reservar. Lo marcó como posible compra.",
        tag: "Compra",
      }
    case "horario":
      return {
        text: pick({
          cercano: "Atendemos de lunes a sábado, de 8:30 a 18:30, en el 3er anillo y Av. Banzer. Los domingos cerramos.",
          formal: "Nuestro horario es de lunes a sábado, de 8:30 a 18:30, en 3er anillo y Av. Banzer. Los domingos permanecemos cerrados.",
        }),
        action: "Respondió con tu horario y dirección.",
      }
    case "turno":
      if (isActive("extraTool")) {
        state.orderNumber += 1
        state.leads += 1
        return {
          text: pick({
            cercano: `¡Listo! Te anoté para mañana a las 10:00: alineación y balanceo, 150 Bs. Tu número de orden es OT-${state.orderNumber}.`,
            formal: `Su turno quedó registrado para mañana a las 10:00: alineación y balanceo, 150 Bs. Número de orden: OT-${state.orderNumber}.`,
          }),
          action: `Creó la orden OT-${state.orderNumber} en tu agenda para mañana a las 10:00.`,
          tag: "Turno",
          card: { title: `Orden OT-${state.orderNumber}`, lines: ["Alineación y balanceo", "Mañana · 10:00", "150 Bs"] },
        }
      }
      state.leads += 1
      return {
        text: pick({
          cercano: "La alineación y balanceo cuesta 150 Bs y tarda 40 minutos. Déjame tu nombre y te confirman el turno por aquí.",
          formal: "La alineación y balanceo tiene un costo de 150 Bs y toma 40 minutos. Indíquenos su nombre y le confirmaremos el turno.",
        }),
        action: "Dio precio y duración, y pidió el nombre para que tú confirmes el turno.",
        tag: "Compra",
      }
    case "garantia":
      if (isActive("ragPdf")) {
        return {
          text: pick({
            cercano: "Las Bridgestone tienen 2 años o 40.000 km por defecto de fábrica. Trae la factura y la llanta sin reparar.",
            formal: "Las llantas Bridgestone cuentan con garantía de 2 años o 40.000 km por defectos de fábrica. Se requiere la factura y que la llanta no haya sido reparada.",
          }),
          source: "Garantia-Bridgestone.pdf · página 4",
          action: "Buscó en tu manual de garantía (pág. 4) y respondió citándolo.",
        }
      }
      state.human += 1
      return {
        text: pick({
          cercano: "Eso no lo tengo seguro y no quiero inventarte nada. Le paso tu pregunta al equipo y te responden hoy.",
          formal: "No cuento con esa información confirmada. Derivo su consulta al equipo para que le respondan hoy.",
        }),
        action: "No sabía la respuesta: no inventó y te dejó la pregunta pendiente.",
        tag: "Te espera",
      }
    case "humano":
      state.human += 1
      if (isActive("humanHandoff")) {
        return {
          text: pick({
            cercano: "Claro, ya le avisé a Diego del taller. Te escribe por este mismo chat en unos minutos.",
            formal: "Por supuesto. Ya notifiqué al encargado; le escribirá por este mismo chat en unos minutos.",
          }),
          action: "Te avisó por WhatsApp y pausó el asistente en este chat para que sigas tú.",
          tag: "Te espera",
          handoff: true,
        }
      }
      return {
        text: pick({
          cercano: "Te dejo el número del taller: 3-345-6789. También puedes seguir escribiéndome aquí.",
          formal: "Puede comunicarse al 3-345-6789. También puede continuar escribiendo por este medio.",
        }),
        action: "Dio el teléfono del taller.",
        tag: "Te espera",
      }
    default:
      state.human += 1
      return {
        text: pick({
          cercano: "Mmm, de eso no estoy seguro. Para no inventarte nada, le paso tu pregunta al equipo.",
          formal: "No tengo información confiable sobre eso. Derivo su consulta al equipo.",
        }),
        action: "No encontró la respuesta en tus datos y la dejó para ti.",
        tag: "Te espera",
      }
  }
}

function intentOf(text) {
  return INTENTS.find((intent) => intent.pattern.test(text))?.id ?? "otro"
}

function bubble(role, html, extraClass = "") {
  const element = document.createElement("div")
  element.className = `msg ${role} ${extraClass}`.trim()
  element.innerHTML = html
  $("#chat").appendChild(element)
  $("#chat").scrollTop = $("#chat").scrollHeight
  return element
}

const escapeHtml = (text) => text.replace(/[&<>"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[char])
const timeNow = () => new Date().toLocaleTimeString("es-BO", { hour: "2-digit", minute: "2-digit" })

function botMarkup(answer) {
  let html = `<p>${answer.text}</p>`
  if (answer.source) html += `<span class="source"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h7l5 5v13H7zM14 3v5h5" /></svg>${answer.source}</span>`
  if (answer.card) html += `<div class="order-card"><strong>${answer.card.title}</strong>${answer.card.lines.map((line) => `<span>${line}</span>`).join("")}</div>`
  if (isActive("quietHours")) html += '<span class="after-hours">Mañana 8:30 te confirma una persona.</span>'
  return `${html}<time>${timeNow()}</time>`
}

async function ask(text, { voice = false } = {}) {
  if (voice) {
    bubble("user", `<span class="voice-note"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg><i></i>0:06</span><small class="transcript">Transcripción: “${VOICE_TEXT}”</small><time>${timeNow()}</time>`)
  } else {
    bubble("user", `<p>${escapeHtml(text)}</p><time>${timeNow()}</time>`)
  }
  const typing = bubble("bot", "<span class=\"dots\"><i></i><i></i><i></i></span>", "typing")
  $("#status").textContent = "escribiendo…"
  await new Promise((resolve) => setTimeout(resolve, TYPING_MS))
  typing.remove()
  const answer = reply(intentOf(text))
  state.answered += 1
  bubble("bot", botMarkup(answer))
  $("#status").textContent = isActive("quietHours") ? "fuera de horario · el asistente responde" : "en línea · responde al instante"
  $("#last-action").textContent = answer.action
  convos.unshift({ name: "Tú (esta demo)", text: answer.action, tag: answer.tag ?? "Respondido", time: timeNow() })
  if (convos.length > 5) convos.pop()
  if (answer.handoff) panel.showToast("Te llega por WhatsApp: “Un cliente quiere hablar contigo”.")
  renderOwner()
}

function renderOwner() {
  $("#stat-answered").textContent = state.answered
  $("#stat-leads").textContent = state.leads
  $("#stat-human").textContent = state.human
  $("#convos").innerHTML = convos
    .map((convo) => `<li><span class="who">${convo.name[0]}</span><div><strong>${convo.name}</strong><p>${convo.text}</p></div><span class="tag" data-tag="${convo.tag}">${convo.tag}</span></li>`)
    .join("")
}

function renderChips() {
  $("#chips").innerHTML = CHIPS.map((chip) => `<button type="button" data-ask="${chip.id}">${chip.text}</button>`).join("")
}

function renderChrome() {
  $(".phone").dataset.channel = isActive("extraChannel") ? state.channel : "whatsapp"
  $(".phone").classList.toggle("is-quiet", isActive("quietHours"))
  if (!isActive("promptTuning")) state.tone = "cercano"
  document.querySelectorAll("[data-tone]").forEach((button) => button.classList.toggle("is-on", button.dataset.tone === state.tone))
  document.querySelectorAll("[data-channel]").forEach((button) => button.classList.toggle("is-on", button.dataset.channel === state.channel))
  if ($("#status").textContent !== "escribiendo…") {
    $("#status").textContent = isActive("quietHours") ? "fuera de horario · el asistente responde" : "en línea · responde al instante"
  }
}

const panel = startExtrasPanel({
  packId: "packIA",
  packName: "el asistente con IA",
  title: "Arma tu asistente",
  included: [
    "Un canal: WhatsApp o el chat de tu web",
    "Conoce tus precios, stock u horario",
    "Dice “no sé” en vez de inventar",
    "Resumen de las últimas 50 conversaciones",
    "2 rondas de ajustes",
  ],
  extraUi: EXTRA_UI,
  onRender: (api) => {
    isActive = api.isActive
    renderChrome()
  },
  onToggle: (extraId, isOn, api) => {
    isActive = api.isActive
    if (!isOn) return false
    const tryIt = {
      ragPdf: "Pregúntale por la garantía: ahora responde leyendo tu PDF.",
      voice: "Toca el micrófono para mandarle una nota de voz.",
      extraTool: "Pídele un turno: ahora lo anota solo en tu agenda.",
      humanHandoff: "Pide hablar con una persona y mira el aviso que te llega.",
      promptTuning: "Cambia el tono y vuelve a preguntar.",
    }[extraId]
    if (tryIt) api.showToast(tryIt)
    return false
  },
})

$("#chips").addEventListener("click", (event) => {
  const chip = event.target.closest("[data-ask]")
  if (chip) ask(chip.textContent)
})
$("#composer").addEventListener("submit", (event) => {
  event.preventDefault()
  const input = $("#message")
  const text = input.value.trim()
  if (!text) return
  input.value = ""
  ask(text)
})
$("#mic").addEventListener("click", () => ask(VOICE_TEXT, { voice: true }))
document.querySelector(".tone").addEventListener("click", (event) => {
  const button = event.target.closest("[data-tone]")
  if (!button) return
  state.tone = button.dataset.tone
  renderChrome()
})
document.querySelector(".channels").addEventListener("click", (event) => {
  const button = event.target.closest("[data-channel]")
  if (!button) return
  state.channel = button.dataset.channel
  renderChrome()
})

renderChips()
renderOwner()
bubble("bot", `<p>¡Hola! Soy el asistente de Hiland. Pregúntame por llantas, precios, horario o turnos.</p><time>${timeNow()}</time>`)
