import { startExtrasPanel } from "./extras-panel.js"

// Panel Norte — panel para organizar el inventario de una distribuidora de repuestos.
// Los datos viven en memoria: al recargar vuelve el ejemplo original.

const PAGE_SIZE = 6
const LOW_STOCK = 5
const IMPORT_SAMPLE = [
  { nombre: "Correa de distribución", codigo: "CD-210", categoria: "Motor", stock: 7, precio: 320 },
  { nombre: "Foco H4 halógeno", codigo: "FH-044", categoria: "Eléctrico", stock: 24, precio: 35 },
  { nombre: "Amortiguador trasero", codigo: "AT-118", categoria: "Suspensión", stock: 4, precio: 410 },
]

const EXTRA_UI = {
  extraResource: { name: "Otra tabla", hint: "Una segunda lista con su propio alta y edición, por ejemplo proveedores.", target: '[data-tab="proveedores"]' },
  exportCsv: { name: "Exportar a Excel", hint: "Bajas la lista que estás viendo, con los filtros aplicados.", target: "#export" },
  changeLog: { name: "Historial de cambios", hint: "Quién creó, editó o borró cada registro y cuándo.", target: '[data-tab="historial"]' },
  photoUpload: { name: "Foto por producto", hint: "Cada ítem con su foto para reconocerlo de un vistazo.", target: "#table-wrap" },
  combinedFilters: { name: "Filtros combinados", hint: "Categoría y stock a la vez, junto con la búsqueda.", target: ".filters" },
  readOnlyRole: { name: "Tercer rol: solo lectura", hint: "Alguien que ve todo pero no puede tocar nada (ej. tu contadora).", target: "#role" },
  importCsv: { name: "Importar desde Excel", hint: "Cargas cientos de filas de una vez desde un CSV.", target: "#import" },
}

const ROLES = {
  admin: { name: "Ana", canEdit: true, canDelete: true, note: "Puede crear, editar y borrar." },
  operador: { name: "Luis", canEdit: true, canDelete: false, note: "Puede crear y editar, no borrar." },
  lectura: { name: "Contadora", canEdit: false, canDelete: false, note: "Solo ve. Los botones se ocultan." },
}

const CATEGORY_TONES = { Frenos: "#c2410c", Motor: "#0f766e", Filtros: "#7c3aed", Eléctrico: "#ca8a04", Suspensión: "#2563eb" }

const RESOURCES = {
  productos: {
    title: "Productos",
    singular: "producto",
    fields: [
      { key: "nombre", label: "Nombre", type: "text" },
      { key: "codigo", label: "Código", type: "text", placeholder: "AA-000" },
      { key: "categoria", label: "Categoría", type: "select", options: Object.keys(CATEGORY_TONES) },
      { key: "stock", label: "Stock", type: "number" },
      { key: "precio", label: "Precio Bs", type: "number" },
    ],
    rows: [
      { id: 1, nombre: "Pastillas de freno delanteras", codigo: "PF-102", categoria: "Frenos", stock: 3, precio: 180 },
      { id: 2, nombre: "Filtro de aceite", codigo: "FA-015", categoria: "Filtros", stock: 41, precio: 45 },
      { id: 3, nombre: "Batería 12V 75Ah", codigo: "BT-075", categoria: "Eléctrico", stock: 6, precio: 890 },
      { id: 4, nombre: "Disco de freno ventilado", codigo: "DF-220", categoria: "Frenos", stock: 0, precio: 350 },
      { id: 5, nombre: "Bujía de iridio", codigo: "BJ-008", categoria: "Motor", stock: 58, precio: 60 },
      { id: 6, nombre: "Filtro de aire", codigo: "FR-031", categoria: "Filtros", stock: 17, precio: 70 },
      { id: 7, nombre: "Kit de embrague", codigo: "KE-150", categoria: "Motor", stock: 2, precio: 1250 },
      { id: 8, nombre: "Terminal de dirección", codigo: "TD-064", categoria: "Suspensión", stock: 12, precio: 140 },
      { id: 9, nombre: "Sensor de oxígeno", codigo: "SO-090", categoria: "Eléctrico", stock: 5, precio: 380 },
      { id: 10, nombre: "Líquido de frenos DOT4", codigo: "LF-004", categoria: "Frenos", stock: 30, precio: 55 },
      { id: 11, nombre: "Rótula inferior", codigo: "RI-077", categoria: "Suspensión", stock: 9, precio: 210 },
    ],
  },
  proveedores: {
    title: "Proveedores",
    singular: "proveedor",
    fields: [
      { key: "nombre", label: "Empresa", type: "text" },
      { key: "contacto", label: "Contacto", type: "text" },
      { key: "whatsapp", label: "WhatsApp", type: "text", placeholder: "7XXXXXXX" },
      { key: "ciudad", label: "Ciudad", type: "select", options: ["Santa Cruz", "La Paz", "Cochabamba", "Iquique (ZOFRI)"] },
    ],
    rows: [
      { id: 1, nombre: "Importadora Sirari", contacto: "Marcelo Rojas", whatsapp: "71234560", ciudad: "Santa Cruz" },
      { id: 2, nombre: "Repuestos El Trompillo", contacto: "Gaby Suárez", whatsapp: "76012345", ciudad: "Santa Cruz" },
      { id: 3, nombre: "AutoParts Andina", contacto: "Rodrigo Mamani", whatsapp: "72098811", ciudad: "La Paz" },
      { id: 4, nombre: "Zona Franca Import", contacto: "Paola Vaca", whatsapp: "69900112", ciudad: "Iquique (ZOFRI)" },
    ],
  },
}

const state = { tab: "productos", page: 1, query: "", category: "", stock: "", role: "admin", editingId: null }
const log = [
  { who: "Ana", action: "editó", target: "Batería 12V 75Ah", detail: "precio 850 → 890 Bs", time: "hoy 09:12" },
  { who: "Luis", action: "creó", target: "Rótula inferior", detail: "9 unidades", time: "ayer 17:40" },
]
let nextId = 100
// Lo entrega el panel en cada render; hasta entonces ningún extra está activo.
let isActive = () => false

const $ = (selector) => document.querySelector(selector)
const formatBs = (value) => `${value.toLocaleString("es-BO")} Bs`
const escapeHtml = (text) => String(text).replace(/[&<>"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[char])
const role = () => ROLES[state.role]
const resource = () => RESOURCES[state.tab]
const nowLabel = () => `hoy ${new Date().toLocaleTimeString("es-BO", { hour: "2-digit", minute: "2-digit" })}`

function addLog(action, target, detail = "") {
  log.unshift({ who: role().name, action, target, detail, time: nowLabel() })
}

function visibleRows() {
  const query = state.query.trim().toLowerCase()
  return resource().rows.filter((row) => {
    if (query && !Object.values(row).join(" ").toLowerCase().includes(query)) return false
    if (state.tab !== "productos" || !isActive("combinedFilters")) return true
    if (state.category && row.categoria !== state.category) return false
    if (state.stock === "low" && !(row.stock > 0 && row.stock <= LOW_STOCK)) return false
    if (state.stock === "out" && row.stock !== 0) return false
    return true
  })
}

function stockBadge(stock) {
  if (stock === 0) return '<span class="badge out">Agotado</span>'
  if (stock <= LOW_STOCK) return `<span class="badge low">${stock} · bajo</span>`
  return `<span class="badge ok">${stock}</span>`
}

function thumb(row) {
  const tone = CATEGORY_TONES[row.categoria] ?? "#475569"
  const initials = row.nombre.split(" ").filter((word) => word.length > 2).slice(0, 2).map((word) => word[0].toUpperCase()).join("")
  return `<span class="thumb" style="--tone:${tone}">${initials}</span>`
}

function cellMarkup(field, row) {
  const value = row[field.key]
  if (field.key === "stock") return stockBadge(value)
  if (field.key === "precio") return formatBs(value)
  if (field.key === "codigo") return `<code>${escapeHtml(value)}</code>`
  if (field.key === "nombre" && state.tab === "productos" && isActive("photoUpload")) {
    return `<span class="with-thumb">${thumb(row)}<strong>${escapeHtml(value)}</strong></span>`
  }
  if (field.key === "nombre") return `<strong>${escapeHtml(value)}</strong>`
  return escapeHtml(value)
}

function actionsMarkup(row) {
  const buttons = []
  if (role().canEdit) buttons.push(`<button type="button" class="link" data-edit="${row.id}">Editar</button>`)
  if (role().canDelete) buttons.push(`<button type="button" class="link danger" data-delete="${row.id}">Borrar</button>`)
  return buttons.join("")
}

function renderKpis() {
  const kpis = $("#kpis")
  kpis.hidden = state.tab !== "productos"
  if (kpis.hidden) return
  const rows = RESOURCES.productos.rows
  const low = rows.filter((row) => row.stock <= LOW_STOCK).length
  const value = rows.reduce((sum, row) => sum + row.stock * row.precio, 0)
  kpis.innerHTML = `
    <div class="kpi"><span>Productos</span><strong>${rows.length}</strong></div>
    <div class="kpi warn"><span>Para reponer</span><strong>${low}</strong></div>
    <div class="kpi"><span>Valor en bodega</span><strong>${formatBs(value)}</strong></div>`
}

function renderTable() {
  const fields = resource().fields
  const rows = visibleRows()
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE))
  state.page = Math.min(state.page, pages)
  const pageRows = rows.slice((state.page - 1) * PAGE_SIZE, state.page * PAGE_SIZE)

  $("#thead").innerHTML = `<tr>${fields.map((field) => `<th class="col-${field.key}">${field.label}</th>`).join("")}<th></th></tr>`
  $("#tbody").innerHTML = pageRows.length
    ? pageRows.map((row) => `<tr>${fields.map((field) => `<td class="col-${field.key}" data-label="${field.label}">${cellMarkup(field, row)}</td>`).join("")}<td class="actions">${actionsMarkup(row)}</td></tr>`).join("")
    : `<tr><td class="empty" colspan="${fields.length + 1}"><strong>Nada coincide con la búsqueda.</strong><span>Prueba con otra palabra o limpia los filtros.</span></td></tr>`

  const from = rows.length ? (state.page - 1) * PAGE_SIZE + 1 : 0
  const to = Math.min(state.page * PAGE_SIZE, rows.length)
  $("#pager").innerHTML = `<span>${from}–${to} de ${rows.length}</span>
    <span class="pager-buttons">
      <button type="button" class="btn ghost small" data-page="-1" ${state.page === 1 ? "disabled" : ""}>Anterior</button>
      <button type="button" class="btn ghost small" data-page="1" ${state.page === pages ? "disabled" : ""}>Siguiente</button>
    </span>`
}

function renderLog() {
  $("#log").innerHTML = log
    .map((entry) => `<li><span class="avatar">${entry.who[0]}</span><p><strong>${entry.who}</strong> ${entry.action} <strong>${escapeHtml(entry.target)}</strong>${entry.detail ? ` · ${escapeHtml(entry.detail)}` : ""}</p><time>${entry.time}</time></li>`)
    .join("")
}

function render() {
  if (state.tab === "proveedores" && !isActive("extraResource")) state.tab = "productos"
  if (state.tab === "historial" && !isActive("changeLog")) state.tab = "productos"
  if (state.role === "lectura" && !isActive("readOnlyRole")) state.role = "admin"
  $("#role").value = state.role

  const isLog = state.tab === "historial"
  document.querySelectorAll(".tab").forEach((tab) => tab.classList.toggle("is-on", tab.dataset.tab === state.tab))
  $("#title").textContent = isLog ? "Historial" : resource().title
  $("#subtitle").textContent = isLog
    ? "Cada cambio queda registrado con nombre y hora."
    : `Alta, edición y búsqueda de ${resource().title.toLowerCase()}.`
  $("#role-note").textContent = role().note
  $("#new").hidden = isLog || !role().canEdit
  $("#import").hidden = isLog || state.tab !== "productos" || !isActive("importCsv") || !role().canEdit
  $("#export").hidden = isLog || !isActive("exportCsv")
  $("#toolbar").hidden = isLog
  $("#table-wrap").hidden = isLog
  $("#pager").hidden = isLog
  $("#log").hidden = !isLog
  document.querySelector(".filters").hidden = state.tab !== "productos" || !isActive("combinedFilters")

  renderKpis()
  if (isLog) renderLog()
  else renderTable()
}

function openForm(row) {
  state.editingId = row?.id ?? null
  $("#form-title").textContent = `${row ? "Editar" : "Nuevo"} ${resource().singular}`
  $("#fields").innerHTML = resource().fields
    .map((field) => {
      const value = row ? escapeHtml(row[field.key]) : ""
      const control = field.type === "select"
        ? `<select name="${field.key}">${field.options.map((option) => `<option ${row?.[field.key] === option ? "selected" : ""}>${option}</option>`).join("")}</select>`
        : `<input name="${field.key}" type="${field.type}" value="${value}" placeholder="${field.placeholder ?? ""}" ${field.type === "number" ? 'min="0" step="1"' : ""} />`
      return `<label class="field"><span>${field.label}</span>${control}<small class="error" data-error="${field.key}"></small></label>`
    })
    .join("")
  $("#modal").hidden = false
  $("#fields").querySelector("input")?.focus()
}

function closeForm() {
  $("#modal").hidden = true
}

function validate(data) {
  const errors = {}
  resource().fields.forEach((field) => {
    if (String(data[field.key] ?? "").trim() === "") errors[field.key] = "Este dato es obligatorio."
  })
  if (state.tab === "productos") {
    if (data.codigo && !/^[A-Z]{2}-\d{3}$/.test(data.codigo)) errors.codigo = "Usa el formato AA-000."
    const repeated = resource().rows.some((row) => row.codigo === data.codigo && row.id !== state.editingId)
    if (repeated) errors.codigo = "Ya hay un producto con ese código."
    if (data.stock !== "" && Number(data.stock) < 0) errors.stock = "No puede ser negativo."
    if (data.precio !== "" && Number(data.precio) <= 0) errors.precio = "Tiene que ser mayor a 0."
  }
  if (state.tab === "proveedores" && data.whatsapp && !/^[67]\d{7}$/.test(data.whatsapp)) errors.whatsapp = "8 dígitos, empieza con 6 o 7."
  return errors
}

function saveForm(event) {
  event.preventDefault()
  const form = event.target
  const data = Object.fromEntries(new FormData(form))
  if (data.codigo) data.codigo = data.codigo.toUpperCase()
  const errors = validate(data)
  form.querySelectorAll("[data-error]").forEach((element) => {
    element.textContent = errors[element.dataset.error] ?? ""
  })
  if (Object.keys(errors).length > 0) return

  resource().fields.forEach((field) => {
    if (field.type === "number") data[field.key] = Number(data[field.key])
  })
  const rows = resource().rows
  const existing = rows.find((row) => row.id === state.editingId)
  if (existing) {
    Object.assign(existing, data)
    addLog("editó", data.nombre)
  } else {
    rows.unshift({ id: nextId++, ...data })
    addLog("creó", data.nombre)
    state.page = 1
  }
  closeForm()
  render()
  panel.showToast(existing ? "Cambios guardados." : `${resource().singular[0].toUpperCase()}${resource().singular.slice(1)} creado.`)
}

function deleteRow(id) {
  const rows = resource().rows
  const index = rows.findIndex((row) => row.id === id)
  if (index === -1) return
  const [removed] = rows.splice(index, 1)
  addLog("borró", removed.nombre)
  render()
  panel.showToast(`Se borró "${removed.nombre}".`)
}

function exportCsv() {
  const fields = resource().fields
  const lines = [fields.map((field) => field.label).join(";")]
  visibleRows().forEach((row) => lines.push(fields.map((field) => `"${String(row[field.key]).replace(/"/g, '""')}"`).join(";")))
  // El BOM hace que Excel lea bien las tildes.
  const blob = new Blob([`\uFEFF${lines.join("\n")}`], { type: "text/csv;charset=utf-8" })
  const link = document.createElement("a")
  link.href = URL.createObjectURL(blob)
  link.download = `${state.tab}-panel-norte.csv`
  link.click()
  URL.revokeObjectURL(link.href)
  panel.showToast(`Se descargó ${state.tab}.csv con ${visibleRows().length} filas.`)
}

function importCsv() {
  const rows = RESOURCES.productos.rows
  const fresh = IMPORT_SAMPLE.filter((item) => !rows.some((row) => row.codigo === item.codigo))
  if (fresh.length === 0) {
    panel.showToast("Esas filas ya estaban cargadas: no se duplican.")
    return
  }
  fresh.forEach((item) => rows.unshift({ id: nextId++, ...item }))
  addLog("importó", `${fresh.length} productos`, "desde inventario.csv")
  state.page = 1
  render()
  panel.showToast(`Se importaron ${fresh.length} productos desde inventario.csv.`)
}

const panel = startExtrasPanel({
  packId: "packCrud",
  packName: "el panel para organizar",
  title: "Arma tu panel",
  included: [
    "Una tabla principal con alta, edición y borrado",
    "Validación, búsqueda y páginas",
    "Login y 2 roles (admin y operador)",
    "Funciona en celular y computadora",
    "Publicación y 2 rondas de cambios",
  ],
  extraUi: EXTRA_UI,
  onRender: (api) => {
    isActive = api.isActive
    render()
  },
  onToggle: (extraId, isOn, api) => {
    isActive = api.isActive
    if (!isOn) return false
    if (extraId === "extraResource") state.tab = "proveedores"
    if (extraId === "changeLog") state.tab = "historial"
    if (extraId === "readOnlyRole") state.role = "lectura"
    if (extraId === "combinedFilters" || extraId === "photoUpload" || extraId === "importCsv") state.tab = "productos"
    render()
    return false
  },
})

$("#f-cat").innerHTML = `<option value="">Todas las categorías</option>${Object.keys(CATEGORY_TONES).map((name) => `<option>${name}</option>`).join("")}`

document.querySelector(".tabs").addEventListener("click", (event) => {
  const tab = event.target.closest("[data-tab]")
  if (!tab) return
  Object.assign(state, { tab: tab.dataset.tab, page: 1, query: "" })
  $("#q").value = ""
  render()
})
$("#q").addEventListener("input", (event) => {
  Object.assign(state, { query: event.target.value, page: 1 })
  render()
})
$("#f-cat").addEventListener("change", (event) => {
  Object.assign(state, { category: event.target.value, page: 1 })
  render()
})
$("#f-stock").addEventListener("change", (event) => {
  Object.assign(state, { stock: event.target.value, page: 1 })
  render()
})
$("#role").addEventListener("change", (event) => {
  state.role = event.target.value
  render()
  panel.showToast(`Ahora ves el panel como ${role().name}. ${role().note}`)
})
$("#pager").addEventListener("click", (event) => {
  const step = Number(event.target.dataset.page)
  if (!step) return
  state.page += step
  render()
})
$("#tbody").addEventListener("click", (event) => {
  const editId = Number(event.target.dataset.edit)
  const deleteId = Number(event.target.dataset.delete)
  if (editId) openForm(resource().rows.find((row) => row.id === editId))
  if (deleteId) deleteRow(deleteId)
})
$("#new").addEventListener("click", () => openForm(null))
$("#export").addEventListener("click", exportCsv)
$("#import").addEventListener("click", importCsv)
$("#cancel").addEventListener("click", closeForm)
$("#form").addEventListener("submit", saveForm)
$("#modal").addEventListener("click", (event) => {
  if (event.target.id === "modal") closeForm()
})
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !$("#modal").hidden) closeForm()
})
