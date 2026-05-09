# Mobile portfolio UI — Phase 0 audit (`TradingTerminal.tsx`)

Статус: **read-only аналіз** для подальшого безпечного extraction. Код додатку не змінювався.

Фокус: блок **Portfolio Panel** у `components/TradingTerminal.tsx` (приблизно рядки **8104–8680**), плюс залежності (refs/effects/CSS). Файли зараз **не переміщувати** — лише межі та ризики.

---

## 1. Поточне render tree (спрощено)

Один **спільний** DOM для всіх breakpoint’ів; відмінності mobile/desktop задаються **`max-md:` / `md:`** у `styles/trading-terminal-portfolio.css`, а не окремими JSX-гілками.

```text
div.tt-portfolio-root | hidden
└── div.tt-portfolio-shell
    ├── div.tt-portfolio-tabs.scrollbar-hide
    │   └── div.tt-portfolio-tabs-inner  [ref: portfolioTabsInnerRef]
    │       ├── div.tt-mobile-tab-indicator  (inline width/transform)
    │       └── button.tt-portfolio-tab ×4  [refs: portfolioTabButtonRefs]
    ├── div.tt-portfolio-toolbar
    │   ├── div → label.tt-portfolio-expand-label + input.tt-portfolio-checkbox
    │   └── div.tt-portfolio-toolbar-right
    │       ├── span.tt-portfolio-pl-summary (closed vs net)
    │       ├── div.tt-portfolio-filter-row → select.tt-portfolio-filter-select
    │       └── button.tt-portfolio-pdf-btn
    └── div.tt-portfolio-scroll.tt-scrollbar-glass
        ├── [portfolioTab === 'trades'] → loading/empty | grouped instrument blocks
        │   └── per instrument: div.tt-portfolio-instrument-block
        │       ├── div.tt-portfolio-instrument-header (toggle expand)
        │       ├── [expanded] div.tt-portfolio-summary-band
        │       └── [expanded] div.tt-portfolio-table-wrap → table.tt-portfolio-table → …
        ├── [portfolioTab === 'closed'] → div.tt-portfolio-section-pad → cards stack
        ├── [portfolioTab === 'orders'] → div.tt-portfolio-section-pad → pending cards
        └── [portfolioTab === 'alerts'] → div.tt-portfolio-alerts-section → alert cards
```

**Поза цим деревом, але тригеряться з портфеля:**

- `createPortal(…)` — **Close all orders** (`closeAllInstrument`), одразу після закриття `tt-portfolio-root` (~8683+).
- Окремо: share sheet / edit SL-TP (`shareOrder`, `editSlTpOrderId`) — також portals нижче по файлу.

---

## 2. «Mobile-only» vs «desktop-only» JSX-гілки

### 2.1 У `TradingTerminal.tsx` для портфеля

**Окремих гілок вигляду `max-md:hidden` / `hidden md:block` для портфеля немає.** Умовний рендер лише за **`showPortfolioPanel`** і **`portfolioTab`**, не за viewport.

Тому **немає файлів рівня JSX «тільки mobile» або «тільки desktop»** для цього блоку — є **один набір вузлів**.

### 2.2 Фактичний «mobile portfolio» досвід (CSS)

Поведінка на вузькому екрані задається в **`styles/trading-terminal-portfolio.css`**:

- **Таби:** `max-md:block`, горизонтальний скрол, прозорий фон, hairline `::after`; `md:` — інший фон/блокова модель.
- **Toolbar:** `max-md:flex-col`, `max-md:order-*` через `.tt-portfolio-toolbar-right` (`max-md:contents`) та правила для першого child; на `md+` — один ряд.
- **Інструмент header / картки:** сильні відмінності `max-md:bg-base` vs `md:bg-white/…` + blur.
- **Таблиця:** `min-w-[640px]` на базовому рівні, `md:min-w-0` — на mobile майже завжди **горизонтальний скрол** усередині `.tt-portfolio-table-wrap`.

**Висновок для extraction:** винесення презентаційного компонента без зміни класів **автоматично змінює і desktop**, якщо не дублювати компоненти (що заборонено вимогами «без зміни поведінки»). Тобто **цільові `MobilePortfolio*` — концептуальні імена для майбутніх презентаційних обгорток одного й того ж DOM/CSS**, а не окремі mobile-дерева.

---

## 3. Shared логіка, що має лишатися в `TradingTerminal.tsx` (phase 0)

| Категорія | Що саме | Чому |
|-----------|---------|------|
| **Visibility / навігація додатку** | `showPortfolioPanel`, `setShowPortfolioPanel` (синхронізація з chart, sidebar rail, `MobileBottomNav`, `mobileTabTrigger`, sessionStorage sidebar) | Купа `useEffect` залежить від `showPortfolioPanel` (chart symbol, алерти, індикатор табів). |
| **Індикатор підкреслення табів** | `portfolioTabsInnerRef`, `portfolioTabButtonRefs`, `portfolioTabIndicator`, `syncPortfolioTabIndicator`, `useLayoutEffect` + `ResizeObserver` + `resize` (~4516–4550) | Залежить від DOM-геометрії кнопок усередині рядка табів. |
| **Завантаження / WS / API** | `loadOrders`, `loadClosedOrders`, `loadAlerts`, обробник WS `orders_update`, `price_update` (оновлення `instruments`), `applyMeDataToContext` для `totalClosedPL` тощо | Заборона змінювати мережу/WS/мапінг. |
| **Доменні хелпери** | `formatPL`, `formatPrice`, `getServerUrl`, тип `Instrument`, моки `isPortfolioStyleMockEnabled` / `getPortfolioStyleMock*` | Використовуються скрізь у терміналі. |
| **Дії ордерів (side effects)** | `closeFloatingPanels`, `setSelectedInstrument`, `setShowOrderPanel`, `setShowSellPanel`, `setSellOrderId`, `setSellQuantity`, `closeOrderPanel`, `setChartInterval` / `setChartIntervalRef`, `mobileChartBackIntentRef`, `setCloseAllInstrument`, `handleCancelPending`, оновлення share/edit state | Тісно пов’язані з глобальним станом термінала. |
| **Контекст** | `useTradingContext()` — `orders`, `byInstrument`, `netPL`, `netPLPct`, `totalClosedPL`, `leverageEnabled`, `setBalance` у close-all тощо | Single source для портфельних метрик (частина списку closed — локально, див. audit). |

**Phase 0:** виносити лише **JSX-шар** з **пропами-колбеками**; уся перелічена логіка лишається в батьку.

---

## 4. Локальний UI state, жорстко прив’язаний до рендеру портфеля

| State | Тип / місце | Зв’язок |
|--------|-------------|---------|
| `portfolioTab` | `useState<'trades' \| 'orders' \| 'alerts' \| 'closed'>` (~2338) | Який контент у `tt-portfolio-scroll`. |
| `expandedInstruments` | `useState<Set<string>>` (~2342) | Розгортання блоку інструмента + summary + таблиця. |
| `expandAll` | `useState<boolean>` (~2343) | Синхронізується з чекбоксом; масово заповнює `expandedInstruments`. |
| `portfolioCategoryFilter` | `useState<string \| null>` (~2344) | Фільтр категорій для open / closed / pending. |
| `portfolioTabIndicator` | `useState<{ left, width }>` (~2341) | Позиція `tt-mobile-tab-indicator`. |
| `closeAllInstrument` | state для confirm dialog | Тригер з `tt-portfolio-close-all-btn` per instrument. |

**Локальні дані для вкладок (не «UI», але рендер портфеля):**

- `loadingOrders`, `closedOrders`, `loadingClosedOrders` — оголошені в цьому ж компоненті; список closed **не** береться з `TradingContext.closedOrders` у переглянутому коді.
- `liquidationAlerts`, `activeAlertsCount` — для вкладки alerts.

---

## 5. Небезпечні залежності (для extraction)

1. **Refs на табах:** `forwardRef` + `useImperativeHandle` заборонені вимогами phase 0 як «нова архітектура» — найпростіше залишити **refs у `TradingTerminal`** і передати їх **явними пропами** (`innerRef`, `buttonRefs`, `indicatorStyle`) у майбутній `MobilePortfolioTabs`.
2. **`.drawer-open` на `trading-terminal-root`:** у `trading-terminal-portfolio.css` є правила для **mobile + portfolio + відкритий профільний drawer** (приховування `::before`, `isolation`, індикатора табів). Порушення класів на предках або обгортці **`.tt-portfolio-shell`** може поламати iOS-композитинг.
3. **`tt-mobile-tab-indicator`:** клас з **`styles/trading-terminal.css`**, не з `trading-terminal-portfolio.css`; межа стилів уже **розподілена між файлами**.
4. **Похідні поля в рядку таблиці:** `effectivePrice`, `displayPl`, `orderChangePercent` обчислюються **інлайн у JSX-гілці** (~8367–8387). Заборона змінювати мапінг → при extract **копіювати той самий блок** як тіло дочірнього компонента або передавати вже обчислені примітиви (це зміна сигнатури, але не формул).
5. **`InstrumentLogo`:** зовнішній компонент; розміри задані **Tailwind** (`h-5 w-5`, `h-4 w-4` на pending).
6. **Паралельний світ:** `TradingContext` містить `portfolioTab` / `expandedInstruments` для **іншого** `PortfolioPanel` (`components/trading/TradingTerminal.tsx`) — плутанина при пошуку state; **не плутати** з локальним state монолітного `TradingTerminal.tsx`.

---

## 6. Ризиковані side effects (тригери з UI портфеля)

| Подія | Наслідок |
|--------|----------|
| Перемикання табу | Лише `setPortfolioTab` → перемалювання; індикатор синхронізується effects. |
| Expand / expand all | Оновлення `Set` → великий піддерево таблиць при багатьох інструментах. |
| New trade (по інструменту) | `closeFloatingPanels`, `mobileChartBackIntentRef`, `setSelectedInstrument`, order panel, **`setShowPortfolioPanel(false)`** — зміна всього layout дерева термінала. |
| Sell з рядка | Аналогічно + `setChartInterval('1')` через ref або state setter. |
| Share / Edit SL-TP | Локальний модальний state + portals. |
| PDF | `fetch` blob, `URL.createObjectURL`, click по `<a>`. |
| Cancel pending | `handleCancelPending` → confirm dialog + `doCancelPending` → `loadOrders`. |
| Close all | `setCloseAllInstrument` → portal → `POST /api/orders/close-all` → `setBalance`, `loadOrders`, `loadClosedOrders`, `loadAlerts`, події. |

Жоден з цих шляхів у phase 0 **не повинен** переїжджати в нові hooks — лише прокидання **типу тієї ж** функції з батька.

---

## 7. Мінімальна extraction strategy (без зміни runtime)

Принцип: **presentational components** в тому ж файлі або пізніше в окремих файлах; **без** нових hooks; **без** зміни порядку хуків у `TradingTerminal`; **без** зміни CSS файлів; **ідентичні** `className` та `key`.

### 7.1 `MobilePortfolioTabs` (майбутній)

- **Межа:** від `div.tt-portfolio-tabs` до кінця внутрішнього рядка кнопок включно.
- **Пропси (ілюстраційно):** `tabsInnerRef`, `tabButtonRefs`, `indicatorStyle`, `tabs` (масив `{ id, label, count }`), `activeTab`, `onTabChange`, `t` / підписи.
- **Ризик:** refs + `offsetLeft` — батько **має** лишатися власником `syncPortfolioTabIndicator` або передати стабільні ref-об’єкти без зміни семантіки.

### 7.2 `MobilePortfolioToolbar` (майбутній)

- **Межа:** `div.tt-portfolio-toolbar` цілком.
- **Пропси:** `expandAll`, `onExpandAllChange`, `portfolioTab`, `totalClosedPL`, `netPL`, `netPLPct`, `portfolioCategoryFilter`, `onCategoryChange`, `categoryOptions` (або `children` для `<select>`), `onDownloadPdf`, `formatPL`, переклади.
- **Нотатка:** IIFE для `<option>` (~8192–8203) — або залишається **інлайн у батьку** з `children`, або копіюється **байт-в-байт** у дитину без зміни логіки.

### 7.3 `MobilePortfolioTradesList` (майбутній)

- **Межа:** вміст гілки `portfolioTab === 'trades'`: loading, empty, grouped map, **включно** з `tt-portfolio-instrument-block`, summary band, `tt-portfolio-table-wrap`, note, close-all row.
- **Заборона phase 0:** виносити `useMemo` / змінювати порядок обчислень; IIFE можна обгорнути в функцію `renderTradesTab()` **в тому ж модулі** без hooks — це технічно «extract», але не окремий файл; для окремого файлу — компонент з **тими ж** залежностями пропсів.

### 7.4 `MobilePortfolioTradeCard` — **неймінг vs реальність**

У поточному коді **відкрита позиція** — це **рядок таблиці** (`<tr className="tt-portfolio-tr">`), а не картка.

| Термін у плані | Фактична відповідність у коді |
|----------------|-------------------------------|
| `MobilePortfolioTradeCard` | **Один open-order row** (клітинки + action buttons) **або** (якщо пізніше з’явиться card-layout) окремий компонент; **зараз card UI для open trades немає**. |
| «Картки» | `tt-portfolio-closed-card`, `tt-portfolio-pending-card`, `tt-portfolio-alert-card` — **інші** вкладки. |

**Безпечна межа для phase 0:** винести лише **`PortfolioOpenOrderRow`** (логічний аналог «TradeCard») з **тим самим** `<tr>` і тими ж `key={order.id}`.

---

## 8. Що залишити inline найдовше (вищий ризик)

- Повний **trades IIFE** з `groupedOrders` і замиканням на `expandedInstruments` — поки не буде гарантовано стабільних пропсів і тестів на регресію скролу.
- **Portal Close all** — прив’язаний до `document.body` і глобальних toasts; не плутати з «портфельним скролом».
- **Share / Edit SL-TP portals** — спільні з іншими екранами.

---

## 9. Що безпечніше extract першим (низький регрес)

1. **Окремий рядок таблиці** (умовний `PortfolioOpenOrderRow`) — лише презентація + **прокинуті** `onShare`, `onEditSlTp`, `onSell` з **ідентичними** тілами handler’ів з батька.
2. **Шапка інструмента** (chevron + logo + title + stats + New trade) — обмежений набір пропсів; обережно з `stopPropagation` на кнопці.
3. **Один closed card** або **pending card** як presentational — якщо потрібна симетрія з Home cards (опційно, поза іменами phase 0).

**Важче першим:** `MobilePortfolioTabs` через пару ref + indicator.

---

## 10. Hydration / render ризики

- Застосунок збирається як **Vite SPA**; **SSR для цього блоку в репозиторії не очевидний**. Якщо колись з’явиться SSR: `Date` / `toLocaleString` у closed trades та alerts дадуть **розбіжності**, якщо не обгорнути в suppress або client-only boundary.
- **`localStorage` у PDF handler** — лише по кліку; hydration не чіпає.
- **Динамічні лічильники табів** (`orders.filter`) — при кожному ре-рендері батька; extract у дитину **не змінює** частоту, якщо пропси ті самі.

---

## 11. Scroll / flex ризики

| Ризик | Деталь |
|-------|--------|
| Подвійний скрол | `trading-terminal-root` має `overflow-y-auto` на mobile; `tt-portfolio-scroll` теж `overflow-y-auto`. Ланцюг `flex-1 min-h-0` зазвичай утримує внутрішній скрол, але регресії можливі при зміні обгорток. |
| Горизонтальний скрол таблиці | `min-w-[640px]` + `overflow-x-auto` на wrap — зміни структури DOM можуть зламати фокус/scroll chaining на iOS. |
| `max-md:overflow-x-auto` на `.tt-portfolio-tabs` | Горизонтальний скрол рядка табів; ref для індикатора має залишатися на **тому ж** вузлі `.tt-portfolio-tabs-inner`. |
| `drawer-open` | Див. §5 — mobile-специфічні оверрайди для портфеля. |

---

## 12. Повний список класів, релевантних портфельному UI

### 12.1 `tt-portfolio-*` (із `trading-terminal-portfolio.css`)

`tt-portfolio-root`, `tt-portfolio-shell`, `tt-portfolio-tabs`, `tt-portfolio-tabs-inner`, `tt-portfolio-tab`, `tt-portfolio-tab--active`, `tt-portfolio-tab--inactive`, `tt-portfolio-tab-badge`, `tt-portfolio-toolbar`, `tt-portfolio-expand-label`, `tt-portfolio-checkbox`, `tt-portfolio-toolbar-right`, `tt-portfolio-pl-summary`, `tt-portfolio-pl-summary--green`, `tt-portfolio-pl-summary--red`, `tt-portfolio-net-pl-sub`, `tt-portfolio-filter-row`, `tt-portfolio-filter-label`, `tt-portfolio-filter-select`, `tt-portfolio-pdf-btn`, `tt-portfolio-pdf-btn-label`, `tt-portfolio-scroll`, `tt-portfolio-empty`, `tt-portfolio-section-pad`, `tt-portfolio-instrument-block`, `tt-portfolio-instrument-header`, `tt-portfolio-chevron`, `tt-portfolio-instrument-title`, `tt-portfolio-instrument-stats`, `tt-portfolio-stat-muted`, `tt-portfolio-stat-val`, `tt-portfolio-pl-pos`, `tt-portfolio-pl-neg`, `tt-portfolio-pl-muted`, `tt-portfolio-new-trade-btn`, `tt-portfolio-summary-band`, `tt-portfolio-summary-grid`, `tt-portfolio-summary-label`, `tt-portfolio-summary-pl-pos`, `tt-portfolio-summary-pl-neg`, `tt-portfolio-table-wrap`, `tt-portfolio-table`, `tt-portfolio-thead-row`, `tt-portfolio-th`, `tt-portfolio-th-right`, `tt-portfolio-tr`, `tt-portfolio-td`, `tt-portfolio-td-muted`, `tt-portfolio-td-date`, `tt-portfolio-td-xs`, `tt-portfolio-chg-zero`, `tt-portfolio-chg-pos`, `tt-portfolio-chg-neg`, `tt-portfolio-pl-cell-pos`, `tt-portfolio-pl-cell-neg`, `tt-portfolio-qty-badge`, `tt-portfolio-actions-cell`, `tt-portfolio-actions-row`, `tt-portfolio-icon-btn-share`, `tt-portfolio-icon-btn-edit`, `tt-portfolio-sell-row-btn`, `tt-portfolio-pl-note`, `tt-portfolio-close-all-row`, `tt-portfolio-close-all-btn`, `tt-portfolio-closed-stack`, `tt-portfolio-closed-card`, `tt-portfolio-closed-card-head`, `tt-portfolio-closed-symbol`, `tt-portfolio-closed-meta`, `tt-portfolio-closed-actions`, `tt-portfolio-share-btn-closed`, `tt-portfolio-pl-inline-pos`, `tt-portfolio-pl-inline-neg`, `tt-portfolio-closed-grid`, `tt-portfolio-closed-extra`, `tt-portfolio-muted-k`, `tt-portfolio-meta-k`, `tt-portfolio-pending-stack`, `tt-portfolio-pending-hint`, `tt-portfolio-pending-card`, `tt-portfolio-pending-body`, `tt-portfolio-pending-symbol`, `tt-portfolio-pending-detail`, `tt-portfolio-cancel-pending-btn`, `tt-portfolio-alerts-section`, `tt-portfolio-alerts-intro`, `tt-portfolio-alerts-empty`, `tt-portfolio-alerts-stack`, `tt-portfolio-alert-card`, `tt-portfolio-alert-card--active`, `tt-portfolio-alert-card--inactive`, `tt-portfolio-alert-inner`, `tt-portfolio-alert-body`, `tt-portfolio-alert-symbol`, `tt-portfolio-alert-title-active`, `tt-portfolio-alert-title-inactive`, `tt-portfolio-alert-msg`, `tt-portfolio-alert-metrics`, `tt-portfolio-alert-resolved`.

**Побічні залежності CSS:** `tt-portfolio-filter-select` підтягує **`tt-wd-input`**; `tt-portfolio-new-trade-btn` — **`tt-btn`**.

### 12.2 Інші класи в JSX портфеля / портфель-сусіди

- `hidden` (умова `showPortfolioPanel`).
- **`tt-mobile-tab-indicator`** — `styles/trading-terminal.css`.
- **`scrollbar-hide`**, **`tt-scrollbar-glass`** — глобальні утиліти терміналу.
- **Tailwind utility:** `flex`, `items-center`, `space-x-2`, `rotate-90`, `h-5`, `w-5`, `h-4`, `w-4`, `h-3`, `w-3`, `w-3.5`, `h-3.5` на іконках / рядках.

### 12.3 Класи модалок, що відкриваються з портфеля (поза `tt-portfolio-*`)

`tt-modal-backdrop`, `tt-modal-panel`, `tt-order-dialog-title`, `tt-order-dialog-desc`, `tt-order-dialog-rows`, `tt-order-dialog-row`, `tt-order-dialog-label`, `tt-order-dialog-value`, `tt-order-dialog-actions`, `tt-order-dialog-cancel`, `tt-order-dialog-confirm--danger` (close-all confirm).

---

## 13. Handlers та колбеки, використані портфельним деревом

| Джерело | Подія / призначення |
|---------|---------------------|
| `setPortfolioTab(tab.id)` | Клік по табу. |
| `setExpandAll`, `setExpandedInstruments` | Чекбокс Expand all. |
| `setPortfolioCategoryFilter` | Зміна `select` категорії. |
| Анонімний `onClick` | Завантаження PDF (`fetch` + blob). |
| `onClick` header інструмента | Toggle одного символа в `expandedInstruments`. |
| `onClick` New trade | `closeFloatingPanels`, `mobileChartBackIntentRef`, `setSelectedInstrument`, `closeSellPanel`, `setShowOrderPanel`, `setShowPortfolioPanel(false)`, `setIsSidebarCollapsed`. |
| `onClick` qty badge | Немає (кнопка без handler у переглянутому фрагменті). |
| Share (row) | `setShareOrder(order)`, `setShareOrderClosed(false)`. |
| Edit SL/TP | `setEditSlTpOrderId`, `setEditSlTpSl`, `setEditSlTpTp`. |
| Sell | `closeFloatingPanels`, `setSelectedInstrument`, `setSellOrderId`, `setSellQuantity`, `setShowSellPanel`, `closeOrderPanel`, `setShowPortfolioPanel(false)`, `setChartIntervalRef.current \|\| setChartInterval` → `'1'`. |
| Close all (instrument) | `setCloseAllInstrument(instrument)`. |
| Share (closed card) | `setShareOrder(order)`, `setShareOrderClosed(true)`. |
| Cancel pending | `handleCancelPending(order.id)`. |
| `tt-modal-backdrop` (close all) | `setCloseAllInstrument(null)`; confirm викликає `fetch` close-all тощо (див. код після ~8684). |

---

## 14. Висновок phase 0

- **Один JSX-потік** обслуговує mobile і desktop; «mobile portfolio» = **той самий компонент + responsive CSS**.
- **Найбезпечніший перший крок extract:** дрібні презентаційні листки (**open order row**, шапка інструмента) з пропсами-колбеками з `TradingTerminal`.
- **Найризикованіше рано чіпати:** таби з ref/індикатором і повний trades list без ретельної перевірки scroll/flex на iOS.
- **`MobilePortfolioTradeCard`** у поточному UI = **рядок таблиці**, не card; перейменування в документації коду на майбутніх фазах бажане для ясності.

Кінець документа phase 0.
