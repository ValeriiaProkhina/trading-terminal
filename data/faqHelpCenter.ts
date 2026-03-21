import type { Language } from '../App';

export type FaqArticle = { id: string; title: string };
export type FaqCategoryData = {
  slug: string;
  title: string;
  description: string;
  articles: FaqArticle[];
};

export const FAQ_CATEGORY_SLUGS = [
  'general',
  'getting-started',
  'funding',
  'platform',
  'security',
  'compliance',
] as const;

export type FaqCategorySlug = (typeof FAQ_CATEGORY_SLUGS)[number];

const EN: FaqCategoryData[] = [
  {
    slug: 'general',
    title: 'General',
    description: 'Company profile, eligibility, and how we work with clients.',
    articles: [
      { id: 'what-is-frontegra', title: 'What is Frontegra and who is it for?' },
      { id: 'supported-regions', title: 'Which regions and client types do you support?' },
      { id: 'fees-overview', title: 'How are commissions and fees structured?' },
      { id: 'hours-support', title: 'What are your support hours and response times?' },
      { id: 'contact-channels', title: 'How can I contact support or account management?' },
      { id: 'account-types', title: 'Retail vs professional accounts: what is the difference?' },
    ],
  },
  {
    slug: 'getting-started',
    title: 'Getting started',
    description: 'Applications, verification, and your first login.',
    articles: [
      { id: 'open-account', title: 'How do I open a trading account?' },
      { id: 'documents-kyc', title: 'Which documents are required for KYC?' },
      { id: 'open-account-online', title: 'Can I open an account online?' },
      { id: 'approval-time', title: 'How long does account approval take?' },
      { id: 'first-deposit', title: 'When can I fund my account after approval?' },
      { id: 'platform-access', title: 'How do I download or access the trading platform?' },
      { id: 'demo-account', title: 'Do you offer a demo account?' },
    ],
  },
  {
    slug: 'funding',
    title: 'Funding & withdrawals',
    description: 'Deposits, withdrawals, and settlement timelines.',
    articles: [
      { id: 'deposit-methods', title: 'What deposit methods are available?' },
      { id: 'withdraw-funds', title: 'How do I withdraw funds to my bank account?' },
      { id: 'withdrawal-time', title: 'How long do withdrawals take to process?' },
      { id: 'currency-accounts', title: 'Can I hold balances in multiple currencies?' },
      { id: 'third-party-payments', title: 'Do you accept third-party deposits?' },
      { id: 'minimum-deposit', title: 'Is there a minimum deposit or account balance?' },
    ],
  },
  {
    slug: 'platform',
    title: 'Trading platform',
    description: 'Charts, orders, watchlists, and technical issues.',
    articles: [
      { id: 'order-types', title: 'Which order types are supported?' },
      { id: 'margin-leverage', title: 'How does margin and leverage work on my account?' },
      { id: 'market-hours', title: 'Where can I see trading hours per instrument?' },
      { id: 'platform-latency', title: 'What should I do if the platform performance is slow?' },
      { id: 'mobile-web', title: 'Can I trade from mobile or web browsers?' },
      { id: 'data-feeds', title: 'Are market data and quotes real-time?' },
    ],
  },
  {
    slug: 'security',
    title: 'Account security',
    description: 'Passwords, sessions, and keeping your account safe.',
    articles: [
      { id: 'password-reset', title: 'How do I reset my password?' },
      { id: 'two-factor', title: 'Is two-factor authentication available?' },
      { id: 'session-timeout', title: 'Why was I logged out automatically?' },
      { id: 'phishing', title: 'How do I verify official Frontegra communications?' },
      { id: 'device-trust', title: 'Can I restrict logins to trusted devices?' },
    ],
  },
  {
    slug: 'compliance',
    title: 'Compliance & legal',
    description: 'Regulatory disclosures, tax reporting, and policies.',
    articles: [
      { id: 'risk-disclosure', title: 'Where can I read the risk disclosure statement?' },
      { id: 'privacy-data', title: 'How is my personal data processed and stored?' },
      { id: 'tax-reporting', title: 'Do you provide statements for tax reporting?' },
      { id: 'complaints', title: 'How do I submit a formal complaint?' },
      { id: 'terms-updates', title: 'How are terms and policy updates communicated?' },
    ],
  },
];

const RU: FaqCategoryData[] = [
  {
    slug: 'general',
    title: 'Общие вопросы',
    description: 'О компании, категории клиентов и принципы работы.',
    articles: [
      { id: 'what-is-frontegra', title: 'Что такое Frontegra и для кого платформа?' },
      { id: 'supported-regions', title: 'Какие регионы и типы клиентов вы обслуживаете?' },
      { id: 'fees-overview', title: 'Как устроены комиссии и сборы?' },
      { id: 'hours-support', title: 'Часы работы поддержки и сроки ответа' },
      { id: 'contact-channels', title: 'Как связаться с поддержкой или персональным менеджером?' },
      { id: 'account-types', title: 'Розница и профессиональные счета: в чём разница?' },
    ],
  },
  {
    slug: 'getting-started',
    title: 'С чего начать',
    description: 'Заявка, верификация и первый вход.',
    articles: [
      { id: 'open-account', title: 'Как открыть торговый счёт?' },
      { id: 'documents-kyc', title: 'Какие документы нужны для KYC?' },
      { id: 'open-account-online', title: 'Можно ли открыть счёт онлайн?' },
      { id: 'approval-time', title: 'Сколько длится одобрение счёта?' },
      { id: 'first-deposit', title: 'Когда можно пополнить счёт после одобрения?' },
      { id: 'platform-access', title: 'Как скачать или зайти на торговую платформу?' },
      { id: 'demo-account', title: 'Предлагаете ли вы демо-счёт?' },
    ],
  },
  {
    slug: 'funding',
    title: 'Пополнение и вывод',
    description: 'Ввод средств, вывод и сроки зачисления.',
    articles: [
      { id: 'deposit-methods', title: 'Какие способы пополнения доступны?' },
      { id: 'withdraw-funds', title: 'Как вывести средства на банковский счёт?' },
      { id: 'withdrawal-time', title: 'Сколько обрабатывается вывод?' },
      { id: 'currency-accounts', title: 'Можно ли держать остатки в разных валютах?' },
      { id: 'third-party-payments', title: 'Принимаете ли платежи от третьих лиц?' },
      { id: 'minimum-deposit', title: 'Есть ли минимальное пополнение или остаток?' },
    ],
  },
  {
    slug: 'platform',
    title: 'Торговая платформа',
    description: 'Графики, заявки, списки инструментов и сбои.',
    articles: [
      { id: 'order-types', title: 'Какие типы заявок поддерживаются?' },
      { id: 'margin-leverage', title: 'Как работают маржа и кредитное плечо?' },
      { id: 'market-hours', title: 'Где смотреть часы торгов по инструментам?' },
      { id: 'platform-latency', title: 'Что делать, если платформа работает медленно?' },
      { id: 'mobile-web', title: 'Можно ли торговать с телефона или браузера?' },
      { id: 'data-feeds', title: 'Котировки и данные в реальном времени?' },
    ],
  },
  {
    slug: 'security',
    title: 'Безопасность счёта',
    description: 'Пароли, сессии и защита аккаунта.',
    articles: [
      { id: 'password-reset', title: 'Как сбросить пароль?' },
      { id: 'two-factor', title: 'Доступна ли двухфакторная аутентификация?' },
      { id: 'session-timeout', title: 'Почему меня выбило из системы?' },
      { id: 'phishing', title: 'Как проверить, что письмо от Frontegra?' },
      { id: 'device-trust', title: 'Можно ли ограничить вход доверенными устройствами?' },
    ],
  },
  {
    slug: 'compliance',
    title: 'Комплаенс и право',
    description: 'Раскрытия, налоги и политики.',
    articles: [
      { id: 'risk-disclosure', title: 'Где заявление о рисках?' },
      { id: 'privacy-data', title: 'Как обрабатываются персональные данные?' },
      { id: 'tax-reporting', title: 'Есть ли выписки для налоговой отчётности?' },
      { id: 'complaints', title: 'Как подать официальную жалобу?' },
      { id: 'terms-updates', title: 'Как сообщаете об изменениях условий?' },
    ],
  },
];

const ES: FaqCategoryData[] = [
  {
    slug: 'general',
    title: 'General',
    description: 'Perfil de la empresa, elegibilidad y cómo trabajamos con clientes.',
    articles: [
      { id: 'what-is-frontegra', title: '¿Qué es Frontegra y para quién es?' },
      { id: 'supported-regions', title: '¿Qué regiones y tipos de cliente atienden?' },
      { id: 'fees-overview', title: '¿Cómo se estructuran comisiones y tarifas?' },
      { id: 'hours-support', title: 'Horario de soporte y tiempos de respuesta' },
      { id: 'contact-channels', title: '¿Cómo contactar con soporte o la gestión de cuentas?' },
      { id: 'account-types', title: 'Cuentas minoristas vs profesionales: diferencias' },
    ],
  },
  {
    slug: 'getting-started',
    title: 'Primeros pasos',
    description: 'Solicitudes, verificación y primer acceso.',
    articles: [
      { id: 'open-account', title: '¿Cómo abro una cuenta de trading?' },
      { id: 'documents-kyc', title: '¿Qué documentos se requieren para KYC?' },
      { id: 'open-account-online', title: '¿Puedo abrir una cuenta en línea?' },
      { id: 'approval-time', title: '¿Cuánto tarda la aprobación de la cuenta?' },
      { id: 'first-deposit', title: '¿Cuándo puedo depositar tras la aprobación?' },
      { id: 'platform-access', title: '¿Cómo accedo o descargo la plataforma?' },
      { id: 'demo-account', title: '¿Ofrecen cuenta demo?' },
    ],
  },
  {
    slug: 'funding',
    title: 'Fondos e ingresos',
    description: 'Depósitos, retiros y plazos.',
    articles: [
      { id: 'deposit-methods', title: '¿Qué métodos de depósito hay?' },
      { id: 'withdraw-funds', title: '¿Cómo retiro fondos a mi banco?' },
      { id: 'withdrawal-time', title: '¿Cuánto tardan los retiros?' },
      { id: 'currency-accounts', title: '¿Puedo tener saldos en varias divisas?' },
      { id: 'third-party-payments', title: '¿Aceptan depósitos de terceros?' },
      { id: 'minimum-deposit', title: '¿Hay depósito mínimo o saldo mínimo?' },
    ],
  },
  {
    slug: 'platform',
    title: 'Plataforma de trading',
    description: 'Gráficos, órdenes, listas e incidencias.',
    articles: [
      { id: 'order-types', title: '¿Qué tipos de orden están soportados?' },
      { id: 'margin-leverage', title: '¿Cómo funcionan margen y apalancamiento?' },
      { id: 'market-hours', title: '¿Dónde ver el horario por instrumento?' },
      { id: 'platform-latency', title: '¿Qué debo hacer si el rendimiento de la plataforma es lento?' },
      { id: 'mobile-web', title: '¿Se puede operar desde móvil o navegador?' },
      { id: 'data-feeds', title: '¿Las cotizaciones son en tiempo real?' },
    ],
  },
  {
    slug: 'security',
    title: 'Seguridad de la cuenta',
    description: 'Contraseñas, sesiones y protección.',
    articles: [
      { id: 'password-reset', title: '¿Cómo restablezco mi contraseña?' },
      { id: 'two-factor', title: '¿Hay autenticación de dos factores?' },
      { id: 'session-timeout', title: '¿Por qué cerró sesión automáticamente?' },
      { id: 'phishing', title: '¿Cómo verificar comunicaciones oficiales?' },
      { id: 'device-trust', title: '¿Puedo limitar el acceso a dispositivos de confianza?' },
    ],
  },
  {
    slug: 'compliance',
    title: 'Cumplimiento y legal',
    description: 'Divulgaciones, impuestos y políticas.',
    articles: [
      { id: 'risk-disclosure', title: '¿Dónde está la declaración de riesgos?' },
      { id: 'privacy-data', title: '¿Cómo se tratan mis datos personales?' },
      { id: 'tax-reporting', title: '¿Emiten extractos para fines fiscales?' },
      { id: 'complaints', title: '¿Cómo presento una reclamación formal?' },
      { id: 'terms-updates', title: '¿Cómo avisan cambios en términos y políticas?' },
    ],
  },
];

const PL: FaqCategoryData[] = [
  {
    slug: 'general',
    title: 'Ogólne',
    description: 'Profil firmy, kwalifikacja klientów i zasady współpracy.',
    articles: [
      { id: 'what-is-frontegra', title: 'Czym jest Frontegra i dla kogo jest platforma?' },
      { id: 'supported-regions', title: 'Jakie regiony i typy klientów obsługujecie?' },
      { id: 'fees-overview', title: 'Jak wyglądają prowizje i opłaty?' },
      { id: 'hours-support', title: 'Godziny wsparcia i czas odpowiedzi' },
      { id: 'contact-channels', title: 'Jak skontaktować się z pomocą techniczną lub opiekunem rachunku?' },
      { id: 'account-types', title: 'Konto detaliczne vs profesjonalne: różnice' },
    ],
  },
  {
    slug: 'getting-started',
    title: 'Pierwsze kroki',
    description: 'Wnioski, weryfikacja i pierwsze logowanie.',
    articles: [
      { id: 'open-account', title: 'Jak otworzyć rachunek tradingowy?' },
      { id: 'documents-kyc', title: 'Jakie dokumenty są wymagane do KYC?' },
      { id: 'open-account-online', title: 'Czy mogę otworzyć konto online?' },
      { id: 'approval-time', title: 'Jak długo trwa zatwierdzenie rachunku?' },
      { id: 'first-deposit', title: 'Kiedy mogę wpłacić środki po zatwierdzeniu?' },
      { id: 'platform-access', title: 'Jak pobrać lub wejść na platformę tradingową?' },
      { id: 'demo-account', title: 'Czy oferujecie konto demo?' },
    ],
  },
  {
    slug: 'funding',
    title: 'Wpłaty i wypłaty',
    description: 'Depozyty, wypłaty i terminy rozliczeń.',
    articles: [
      { id: 'deposit-methods', title: 'Jakie metody wpłat są dostępne?' },
      { id: 'withdraw-funds', title: 'Jak wypłacić środki na konto bankowe?' },
      { id: 'withdrawal-time', title: 'Jak długo trwa realizacja wypłaty?' },
      { id: 'currency-accounts', title: 'Czy można mieć salda w wielu walutach?' },
      { id: 'third-party-payments', title: 'Czy akceptujecie wpłaty od osób trzecich?' },
      { id: 'minimum-deposit', title: 'Czy jest minimalna wpłata lub saldo?' },
    ],
  },
  {
    slug: 'platform',
    title: 'Platforma tradingowa',
    description: 'Wykresy, zlecenia, listy instrumentów i problemy techniczne.',
    articles: [
      { id: 'order-types', title: 'Jakie typy zleceń są obsługiwane?' },
      { id: 'margin-leverage', title: 'Jak działa depozyt zabezpieczający i dźwignia?' },
      { id: 'market-hours', title: 'Gdzie sprawdzić godziny handlu dla instrumentu?' },
      { id: 'platform-latency', title: 'Co zrobić, jeśli wydajność platformy jest niska?' },
      { id: 'mobile-web', title: 'Czy można handlować z telefonu lub przeglądarki?' },
      { id: 'data-feeds', title: 'Czy notowania są w czasie rzeczywistym?' },
    ],
  },
  {
    slug: 'security',
    title: 'Bezpieczeństwo konta',
    description: 'Hasła, sesje i ochrona dostępu.',
    articles: [
      { id: 'password-reset', title: 'Jak zresetować hasło?' },
      { id: 'two-factor', title: 'Czy dostępna jest uwierzytelnianie dwuskładnikowe?' },
      { id: 'session-timeout', title: 'Dlaczego zostałem wylogowany automatycznie?' },
      { id: 'phishing', title: 'Jak zweryfikować oficjalne wiadomości Frontegra?' },
      { id: 'device-trust', title: 'Czy mogę ograniczyć logowanie do zaufanych urządzeń?' },
    ],
  },
  {
    slug: 'compliance',
    title: 'Zgodność i prawo',
    description: 'Ujawnienia, podatki i polityki.',
    articles: [
      { id: 'risk-disclosure', title: 'Gdzie jest oświadczenie o ryzyku?' },
      { id: 'privacy-data', title: 'Jak przetwarzane są moje dane osobowe?' },
      { id: 'tax-reporting', title: 'Czy wystawiacie zestawienia do rozliczeń podatkowych?' },
      { id: 'complaints', title: 'Jak złożyć formalną skargę?' },
      { id: 'terms-updates', title: 'Jak komunikujecie zmiany regulaminu i polityk?' },
    ],
  },
];

const BY_LANG: Record<Language, FaqCategoryData[]> = {
  en: EN,
  ru: RU,
  es: ES,
  pl: PL,
};

export function getFaqCategories(language: Language): FaqCategoryData[] {
  return BY_LANG[language] ?? EN;
}

export function getFaqCategoryBySlug(language: Language, slug: string): FaqCategoryData | undefined {
  return getFaqCategories(language).find((c) => c.slug === slug);
}
