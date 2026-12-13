# Промпты для ChatGPT / image gen — «Наряд»

Слоты в коде: `app/constants/brand.ts` → `ASSET_SLOTS`.  
Кладём файлы в `public/brand/` с именами ниже. Ассеты уже подключены в лендинг, логотип и навигацию.

**Общий стиль (добавляй к каждому промпту):**

> Russian fintech / bank app icon language (Сбер, Центр-Инвест): clear cool emerald `#0F9F6E` (not grass, not olive), soft mint air, warm sand accent sparingly. Soft 3D glass / frosted acrylic, subtle refraction, soft studio light, no text, no logos of real banks, no muddy olive, no purple, no neon glow spam. Clean product UI asset, centered, high detail, transparent or soft mint backdrop.

---

## 1. Логотип-марка — `logo-mark.png`

Square app icon, 1024×1024. Soft 3D frosted-glass square tile with rounded corners. Inside: abstract “job ticket / work order” mark — a vertical slip with a soft emerald stitch or thread arc, carved in glass. Clear cool emerald `#0F9F6E`. Soft contact shadow. No letters.

## 2. Слово-лого — `logo-word.png`

Horizontal wordmark lockup only as a graphic plate (we overlay real type in UI): empty frosted glass pill / plate that can sit beside the mark. Soft mint reflections. Leave center calm/empty. 1600×480. No readable fake text.

## 3. Hero-баннер лендинга — `hero-banner.png`

Wide 3D scene, 1600×1280. Frosted glass work desk for a workshop CRM: floating glass cards for “order”, “client”, “cash”, emerald accents, soft mint depth fog. Feels like a modern Russian bank home screen but for a craft workshop. No UI screenshots, no tiny unreadable text, no people faces.

## 4. Feature: заказы — `feature-orders.png`

Square 1024×1024. Soft 3D glass kanban / status board metaphor: three frosted tiles in a row, one highlighted emerald. Clean, iconic, bank-app friendly.

## 5. Feature: клиенты — `feature-clients.png`

Square 1024×1024. Frosted glass contact card / person silhouette reduced to abstract shapes, emerald accent dot, soft sand warmth. Not a photo of a real person.

## 6. Feature: деньги — `feature-money.png`

Square 1024×1024. Frosted glass coin / ledger tile with a soft upward emerald bar. Calm cash desk metaphor. No currency symbols from real banks, no ruble spam — abstract amount bars ok.

## 7–12. Nav 3D icons (optional, replace SCSS masks later)

Same size 512×512, identical framing, soft glass tile + simple glyph:

| File | Prompt focus |
|------|----------------|
| `icon-today.png` | sun-over-checklist / “today” desk |
| `icon-orders.png` | stacked job slips |
| `icon-clients.png` | two abstract contacts |
| `icon-money.png` | wallet / coin stack glass |
| `icon-estimate.png` | calculator + ruler abstract |
| `icon-settings.png` | soft gear in glass |

Repeat the **общий стиль** block for each.

---

## Как вставить

1. Сгенерируй PNG (лучше с прозрачностью, где уместно).
2. Положи в `public/brand/` с точным именем из таблицы слотов.
3. Обнови страницу — слот подхватит картинку сам.
