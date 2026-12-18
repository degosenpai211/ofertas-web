import { formatBs, formatUsd, toUsd } from "../core/format.js"
import { waHref } from "../core/contact.js"
import { dict } from "../core/text.js"

// Promo de diciembre (la del volante). theme-boot.js decide si es temporada y marca
// <html data-season="navidad"> antes del primer pintado; aquí solo se lee esa marca.
export const SEASON = { id: "navidad" }
export const PROMO = { priceBs: 500 }

const RIBBON_ID = "season-ribbon"

export function isSeasonOn() {
  return document.documentElement.dataset.season === SEASON.id
}

function promoWaHref() {
  return waHref(dict().xmas.waMessage)
}

const FEATURE_ICONS = [
  '<rect x="4" y="4" width="7" height="7" rx="1.5" /><rect x="13" y="4" width="7" height="7" rx="1.5" /><rect x="4" y="13" width="7" height="7" rx="1.5" /><rect x="13" y="13" width="7" height="7" rx="1.5" />',
  '<path d="M20 11.5a8 8 0 0 1-11.8 7L4 19.5l1.1-4A8 8 0 1 1 20 11.5z" />',
  '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.4" />',
  '<rect x="7" y="2.5" width="10" height="19" rx="2.5" /><path d="M11 18.5h2" />',
]

function featureMarkup(label, index) {
  return `<li><span class="promo-icon" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${FEATURE_ICONS[index]}</svg></span>${label}</li>`
}

function phoneMockMarkup() {
  const x = dict().xmas
  const tiles = '<span class="mock-tile"><i></i><b></b><b></b></span>'.repeat(4)
  return `<div class="promo-phone" aria-hidden="true">
    <div class="mock-top"><strong>${x.mockBrand}</strong><span class="mock-menu"></span></div>
    <div class="mock-hero"><strong>${x.mockTitle}</strong><span>${x.mockSub}</span></div>
    <div class="mock-grid">${tiles}</div>
    <div class="mock-map"><span></span></div>
    <span class="mock-cta">${x.mockCta}</span>
  </div>`
}

export function promoCardMarkup() {
  const x = dict().xmas
  const [stickerTop, stickerBottom] = x.sticker
  return `<article class="promo-card">
    <div class="promo-visual">
      <span class="promo-sticker"><small>${stickerTop}</small>${stickerBottom}</span>
      ${phoneMockMarkup()}
    </div>
    <div class="promo-body">
      <p class="eyebrow promo-eyebrow">${x.eyebrow}</p>
      <h2 class="promo-title">${x.title[0]} <em>${x.title[1]}</em></h2>
      <p class="promo-lead">${x.lead}</p>
      <ul class="promo-features">${x.features.map(featureMarkup).join("")}</ul>
      <div class="promo-foot">
        <p class="promo-price"><small>${x.from}</small><strong>${formatBs(PROMO.priceBs)}</strong><span>${formatUsd(toUsd(PROMO.priceBs))}</span></p>
        <a class="btn btn-primary promo-cta" href="${promoWaHref()}" target="_blank" rel="noopener">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11.5a8 8 0 0 1-11.8 7L4 19.5l1.1-4A8 8 0 1 1 20 11.5z" /></svg>
          ${x.cta}
        </a>
      </div>
    </div>
  </article>`
}

function ribbonMarkup() {
  const x = dict().xmas
  return `<p class="season-ribbon-text"><span class="season-ribbon-star" aria-hidden="true">✦</span>${x.ribbon.replace("{price}", formatBs(PROMO.priceBs))}</p>
    <a class="season-ribbon-link" href="${promoWaHref()}" target="_blank" rel="noopener">${x.ribbonCta}</a>`
}

// La cinta va arriba de todas las páginas; se reutiliza al cambiar de idioma.
export function renderSeasonRibbon() {
  if (!isSeasonOn()) return
  let ribbon = document.getElementById(RIBBON_ID)
  if (!ribbon) {
    ribbon = document.createElement("div")
    ribbon.id = RIBBON_ID
    ribbon.className = "season-ribbon"
    document.body.prepend(ribbon)
  }
  ribbon.innerHTML = ribbonMarkup()
}
