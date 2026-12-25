export default {
  id: "caviar",
  icon: "icon.webp",
  title: { en: "Samara Caviar House", ru: "Самарский Икорный Дом" },
  tagline: { en: "Three live stores on a legacy CMS", ru: "Три живых магазина на легаси CMS" },
  kind: "commercial",
  note: { en: "+52% online orders", ru: "+52% онлайн-заказов" },

  from: "2026-03",
  to: null,
  role: { en: "Web developer, on staff since June", ru: "Веб-разработчик, в штате с июня" },
  scope: {
    en: [
      "Redesign",
      "CMS templates",
      "Cart and checkout",
      "Online payment",
      "Speed and SEO",
      "Labels for print",
    ],
    ru: [
      "Редизайн",
      "Шаблоны CMS",
      "Корзина и заказ",
      "Онлайн-оплата",
      "Скорость и SEO",
      "Этикетки в печать",
    ],
  },
  stack: ["UMI.CMS", "JavaScript", "HTML", "CSS"],
  also: ["PHP"],
  links: [
    { label: "ikra163.ru", href: "https://ikra163.ru" },
    { label: "ikra177.ru", href: "https://ikra177.ru" },
    { label: "ikorniydom.com", href: "https://ikorniydom.com" },
  ],

  shots: [
    { id: "home", label: { en: "Home", ru: "Главная" }, before: true },
    { id: "catalog", label: { en: "Catalog", ru: "Каталог" }, before: true },
    { id: "product", label: { en: "Product", ru: "Товар" }, before: true },
    { id: "cart", label: { en: "Cart", ru: "Корзина" }, before: true },
    { id: "delivery", label: { en: "Delivery", ru: "Доставка" }, before: true },
    { id: "articles", label: { en: "Articles", ru: "Статьи" }, before: true },
    { id: "phone", label: { en: "Phone", ru: "Телефон" }, phones: 3, before: true },
  ],

  stats: [
    { id: "orders", value: "+52%", label: { en: "online orders", ru: "онлайн-заказов" } },
    { id: "sum", value: "+47%", label: { en: "total order value", ru: "сумма заказов" } },
    { id: "conv", value: "+45%", label: { en: "from cart to order", ru: "из корзины в заказ" } },
    { id: "median", value: "+38%", label: { en: "median order", ru: "медианный чек" } },
  ],

  lead: {
    en: "All three company sites run on one old installation of UMI.CMS, and moving off it was not an option. So I reworked everything right on it: the design, the templates, the catalog, the cart, the checkout and much more.",
    ru: "Все три сайта компании работают на одной старой установке UMI.CMS, переезжать с которой было нельзя, поэтому я перерабатывал все прямо на ней: дизайн, шаблоны, каталог, корзину, оформление заказа и многое другое.",
  },
  points: {
    en: [
      [
        "Legacy in production",
        "Everything lives on one engine with a shared database and no repository, so a mistake in a common file hits every store at once. I ship in small parts, each with a backup and a check on the live site.",
      ],
      [
        "Cart, checkout and payment",
        "I reworked the logic of the cart and connected online payment through the bank, with SBP (the Russian instant payment system), fiscal receipts and payment statuses.",
      ],
      [
        "Speed, SEO and sales",
        "On a mobile network the catalog opens in 1.9 seconds instead of 9. Titles, texts and structured data are new on 345 pages. The site itself naturally leads to an order.",
      ],
      [
        "Labels",
        "I also worked on the redesign of the product [labels](labels). They went to print, and the jars with them are already on the shelves.",
      ],
    ],
    ru: [
      [
        "Легаси на проде",
        "Все живет на одном движке с единой базой и без репозитория, поэтому ошибка в общем файле бьет по всем магазинам сразу. Выкатываю небольшими частями, к каждой бэкап и проверка на живом сайте.",
      ],
      [
        "Корзина, заказ и оплата",
        "Переработал логику корзины и подключил онлайн-оплату через банк с оплатой по СБП, формированием фискальных чеков и обработкой статусов платежа.",
      ],
      [
        "Скорость, SEO и продажи",
        "С мобильной сети каталог открывается за 1,9 секунды вместо 9. На 345 страницах новые заголовки, тексты и микроразметка. Сам сайт нативно ведет к заказу.",
      ],
      [
        "Этикетки",
        "Также работал над редизайном [этикеток](labels) продукции, которые в результате ушли в печать, и банки с ними уже стоят на полках.",
      ],
    ],
  },
  albums: {
    labels: [
      { id: "riettes", label: { en: "Rillettes", ru: "Риеты" } },
      { id: "fish", label: { en: "Canned fish", ru: "Рыбные консервы" } },
      { id: "seafood", label: { en: "Crab and scallop", ru: "Краб и гребешок" } },
      { id: "liver", label: { en: "Cod liver", ru: "Печень трески" } },
      { id: "seaweed", label: { en: "Seaweed", ru: "Морская капуста" } },
      { id: "range", label: { en: "The whole range", ru: "Вся линейка" } },
    ],
  },

  cover: ({ range, dot, rowY, ROWS, INK, HOT }) =>
    range(38, (c) =>
      range(ROWS - (c % 2), (r) =>
        dot(
          (2.1 + c * 5.2).toFixed(1),
          rowY(r) + (c % 2) * 3,
          Math.min(2.5, 0.8 + c * 0.36).toFixed(2),
          c === 3 && r === 3 ? HOT : INK,
        ),
      ),
    ),
};
