# Откуда данные: сервер vs расчёт на фронте

Фронт **всегда опирается на сервер**. Fallback-расчёты убраны. Если сервер не отдаёт поле — в UI показывается "—". Требования к API: см. **BACKEND_TZ.md** в корне проекта.

---

## ✅ С сервера (только отображаем)

| Данные | Источник API | Где используется |
|--------|--------------|-------------------|
| **Баланс** | `GET /api/auth/me` → `balance` | useBalance → контекст |
| **Кредит** (лимит, баланс, использовано, счёт) | `GET /api/auth/me` → `credit_amount`, `credit_balance`, `used_credit`, `credit_account` | useBalance → контекст |
| **Маржа и свободная маржа** | `GET /api/auth/me` → `free_margin`, `margin`; также `GET /api/orders` → `free_margin`, `margin`, `used_credit` | useBalance, useOrders → контекст |
| **Net P/L (общий)** | `GET /api/auth/me` → `net_pl`; также `GET /api/orders` → `net_pl` | useBalance, useOrders → контекст |
| **Флаги** (кредит, плечо) | `GET /api/auth/me` → `credit_enabled`, `leverage_enabled` | useBalance → контекст |
| **Скрытые рынки** | `GET /api/auth/me` → `disabled_markets` (string[]) | useBalance → контекст |
| **Список ордеров** | `GET /api/orders` → `orders` | useOrders → контекст |
| **Net amount / Net P/L / по инструментам** | `GET /api/orders` → `net_amount`, `net_pl`, `by_instrument` (по символу: `net_amount`, `net_pl`, `avg_entry_price`) | useOrders → контекст |
| **Закрытые сделки** | `GET /api/orders/history` → `orders`, `total_closed_pl` | useOrders → контекст |
| **Список инструментов** | `GET /api/instruments` → символы, категории, `base_price` и т.д. | useInstruments, TradingTerminal (дублирующая загрузка) |
| **Цены инструментов (реал-тайм)** | WebSocket `/ws` → `price_update` (price, change, change_percent) | useWebSocket → обновление `instruments` (sellPrice, buyPrice, change, changePercent) |
| **Свечи для графика** | `GET /api/bars` | datafeed (TradingView) |
| **Ордера** (цена, quantity, pl, current_price, stop_loss, take_profit и т.д.) | В объектах из `GET /api/orders` | Портфель, панели ордеров/продажи |
| **Уведомления, алерты, вывод, KYC, избранное** | Соответствующие `/api/*` | Разные компоненты |

---

## Не с сервера (только отображение / UI)

| Что | Где | Примечание |
|-----|-----|------------|
| **Текущая цена** (средняя для отображения) | Разные компоненты | `(sellPrice + buyPrice) / 2` — цены с сервера/WebSocket. |
| **Сумма ордера / маржа в форме** | OrderPanel, TradingTerminal | `price * quantity`, `(price * quantity) / leverage` — только для превью в форме по введённым полям. |
| **change / changePercent** при первой загрузке | useInstruments.ts | Случайные значения до прихода WebSocket. |

---

## Итог

Всё, что относится к балансу, марже, P/L и портфелю, **приходит только с сервера**. Fallback-расчёты убраны: если API не отдаёт поле, в UI показывается "—". Требования к полям ответов описаны в **BACKEND_TZ.md**.

