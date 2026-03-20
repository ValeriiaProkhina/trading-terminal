# Восстановление логики из чата (Open Account + сайдбар)

Старый чат в Cursor **нельзя** подгрузить как файл целиком. Этот документ — **эталон**: по нему можно вручную вернуть правки, если рабочая копия снова потеряется (без коммита, другой клон и т.д.).

## Проверка «всё ли на месте»

```bash
grep -n onRegisterSuccess components/forms/OpenAccountLeadForm.tsx
grep -n requestCloseMainSidebar App.tsx
grep -n CLOSE_MAIN_SIDEBAR_EVENT components/Header.tsx
test -f utils/closeMainSidebar.ts && echo OK closeMainSidebar
grep -n passwordTooShort translations.ts | head -4
```

## Файлы и роль

| Файл | Назначение |
|------|------------|
| `utils/closeMainSidebar.ts` | Событие `frontegra:close-main-sidebar` и `requestCloseMainSidebar()` |
| `components/Header.tsx` | Подписка на событие → `closeSidebar()`; проп `onOpenAccountRegisterSuccess` → `Sidebar` |
| `components/Sidebar.tsx` | Проп `onOpenAccountRegisterSuccess`; в Get Started передать в форму как `onRegisterSuccess` |
| `components/forms/OpenAccountLeadForm.tsx` | Поля **Password** / **Confirm** (6–72), валидация как в `Register.tsx`, `postRegister` с пользовательским паролем, после успеха `onRegisterSuccess?.(token, user)` |
| `App.tsx` | `handleOpenAccountRegisterSuccess`: вызвать `handleRegisterSuccess` + `requestCloseMainSidebar()`; проброс в `headerProps.onOpenAccountRegisterSuccess` |
| `translations.ts` | Во всех `auth` блоках: `passwordTooShort` |
| `tests/translations.test.ts` | В `requiredAuthKeys`: `'passwordTooShort'` |
| `utils/authPublicApi.ts` | **Нет** `generateClientRegistrationPassword` — пароль только из формы |

## Содержимое `utils/closeMainSidebar.ts` (целиком)

```ts
/** Dispatched on `window`; `Header` closes the main sidebar (Get Started / language / login). */
export const CLOSE_MAIN_SIDEBAR_EVENT = 'frontegra:close-main-sidebar';

export function requestCloseMainSidebar() {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(CLOSE_MAIN_SIDEBAR_EVENT));
}
```

## Логика App (суть)

```ts
import { requestCloseMainSidebar } from './utils/closeMainSidebar';

const handleOpenAccountRegisterSuccess = (token: string, userData: any) => {
  handleRegisterSuccess(token, userData);
  requestCloseMainSidebar();
};

const headerProps = {
  // ...
  onOpenAccountRegisterSuccess: handleOpenAccountRegisterSuccess,
};
```

## Логика Header (суть)

- Импорт `CLOSE_MAIN_SIDEBAR_EVENT` из `../utils/closeMainSidebar`
- `useEffect`: `window.addEventListener(CLOSE_MAIN_SIDEBAR_EVENT, () => closeSidebar())`
- В `<Sidebar ... onOpenAccountRegisterSuccess={onOpenAccountRegisterSuccess} />`

## Если правок нет локально

1. **Cursor / VS Code**: ПКМ по файлу → **Open Timeline** (локальная история).
2. **macOS Time Machine** — если включена.
3. Скопировать файлы из другой машины/ветки, где этот документ совпадает с кодом.

## Другое из того же чата (саммари)

- **`components/InstrumentsGrid.tsx`**: плитки «Client categories» = первые 6 пунктов меню Trade из `config/nav.ts` (`getTradeMenuGridItems`), ссылки как в хедере (`TRADE_CHILD_HREFS`).
