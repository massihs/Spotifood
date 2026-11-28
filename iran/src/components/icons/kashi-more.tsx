import { dot, icon, oct, p, star } from "./kashi";

/**
 * The rest of the Kashi set: food for the menu's categories, and every other icon the app
 * shows. Same rules as `kashi.tsx`: straight strokes, square ends, sharp joins, octagons
 * for circles, the khatam star for badges, and the small saffron diamond as an accent.
 */

const o = (cx: number, cy: number, r: number) => p(oct(cx, cy, r));

/* ── Food & drink ─────────────────────────────────────────────────────────── */

export const UtensilsCrossed = icon(
  "utensils-crossed",
  p("M4 3v5l3 3 3-3V3M7 3v5M7 11l13 10M20 3l-4 4v4L4 21"),
);
export const Coffee = icon(
  "coffee",
  <>
    {p("M4 9h13v7l-3 4H7l-3-4zM17 11h3v4h-3M8 3v3M12 3v3")}
    {dot(10.5, 14)}
  </>,
);
export const Salad = icon("salad", p("M3 12h18l-3 8H6zM7.5 12l3-6 3 6M14 12l3-4 2 4"));
export const Pizza = icon(
  "pizza",
  <>
    {p("M3 5h18L12 21zM5.2 8.5h13.6")}
    {dot(10, 12)}
    {dot(14.5, 11.5)}
    {dot(12, 16)}
  </>,
);
export const Cake = icon(
  "cake",
  <>
    {p("M4 21v-9h16v9M2 21h20M4 15.5l4-2 4 2 4-2 4 2M8 12V9M12 12V9M16 12V9")}
    {dot(8, 6.3, 1.1)}
    {dot(12, 6.3, 1.1)}
    {dot(16, 6.3, 1.1)}
  </>,
);
export const CakeSlice = icon("cake-slice", p("M3 21v-9l14-6 4 3v12zM3 12h18M3 16.5h18"));
export const IceCreamCone = icon(
  "ice-cream-cone",
  <>
    {p("M7 11l5 10 5-10z")}
    {p("M7 11l-.5-2.5L9 5l3-1.5L15 5l2.5 3.5L17 11")}
  </>,
);
export const IceCreamBowl = icon(
  "ice-cream-bowl",
  <>
    {p("M3 13h18l-3 7H6zM7 13l.5-3.5L10 7h4l2.5 2.5.5 3.5")}
    {dot(12, 10, 1.2)}
  </>,
);
export const Leaf = icon("leaf", p("M4 20v-9l7-7h9v9l-7 7zM4 20l9-9"));
export const LeafyGreen = icon("leafy-green", p("M4 20l4-11 7-5 5 5-5 7zM4 20l10-10M9 13l4 1M11 9l1 3"));
export const Sandwich = icon("sandwich", p("M3 11l9-6 9 6zM3 11v3h18v-3M4 17h16l-1 3H5z"));
export const Soup = icon("soup", p("M3 11h18l-2 9H5zM8 3l1 2-1 2M12 3l1 2-1 2M16 3l1 2-1 2"));
export const Apple = icon(
  "apple",
  <>
    {o(12, 13.5, 7.5)}
    {p("M12 6V2.5l3 1.5")}
  </>,
);
export const Cookie = icon(
  "cookie",
  <>
    {o(12, 12, 9)}
    {dot(9, 9, 1.3)}
    {dot(15, 10, 1.3)}
    {dot(10, 15, 1.3)}
    {dot(15.5, 15, 1.3)}
  </>,
);
export const CupSoda = icon("cup-soda", p("M5 8h14l-2 13H7zM4 8h16M12 8l2-6h3M6 13h12"));
export const HandPlatter = icon("hand-platter", p("M3 17h18M5 17l2-6 5-3 5 3 2 6M12 8V5M10 5h4M2 20.5h20"));
export const Wine = icon("wine", p("M8 2.5h8l1 5-5 6-5-6zM12 13.5v7M8 20.5h8M7.5 6h9"));
export const Beef = icon("beef", p("M4 9l4-5h8l4 4v5l-5 6H9l-5-4zM9 11l3-3 3 3-3 3z"));
export const EggFried = icon(
  "egg-fried",
  <>
    {p("M5 6l5-3 6 1 4 5-1 6-5 5-6-1-4-4z")}
    {o(12, 11.5, 3.3)}
  </>,
);
export const Egg = icon("egg", p("M12 2.5l5 6 1.5 6.5-3 5.5h-7l-3-5.5L7 8.5z"));
export const Fish = icon(
  "fish",
  <>
    {p("M3 12l4-4.5h6.5L18 12l-4.5 4.5H7zM18 12l3.5-3.5v7zM12 9l1.5 3-1.5 3")}
    {dot(7.5, 11, 1.1)}
  </>,
);
export const Shrimp = icon(
  "shrimp",
  p("M5 6h9l5 4v5l-4 4h-3l-2-3h4l2-2v-2l-2-2H5zM5 6L3 3.5M5 8.5L2 8M12 10v6M9 10v5"),
);
export const Beer = icon("beer", p("M5 7h11v14H5zM16 10h3v7h-3M8.5 11v6M12.5 11v6M5 7l1.5-3h8L16 7"));
export const Candy = icon(
  "candy",
  <>
    {o(12, 12, 4.2)}
    {p("M8 12L3.5 8.5v7zM16 12l4.5-3.5v7z")}
  </>,
);
export const CandyCane = icon("candy-cane", p("M8 21V7l3-3h3l3 3v3M8 17l3-3M8 12l3-3M11 4l2 3"));
export const Lollipop = icon(
  "lollipop",
  <>
    {o(14, 9, 6)}
    {p("M14 9h2.5V6.5h-5v5H19M9.8 13.2L3 20")}
  </>,
);
export const Croissant = icon(
  "croissant",
  p("M3 16l2-7 4-3h6l4 3 2 7-4-2-3-4h-4l-3 4zM9 6l1.5 4M15 6l-1.5 4"),
);
export const Droplets = icon("droplets", p("M9 3l5 8-1 5-4 2-4-2-1-5zM17.5 8l3 4.5-.5 3-2.5 1.5"));
export const GlassWater = icon("glass-water", p("M5 3h14l-2 18H7zM6 9l3-1 3 1 3-1 3 1"));
export const Martini = icon(
  "martini",
  <>
    {p("M3 3h18l-9 10zM12 13v8M8 21h8")}
    {dot(14, 6, 1.3)}
  </>,
);
export const Milk = icon("milk", p("M8 2h8v3l2 4v13H6V9l2-4zM6 9h12M8 5h8M10 13h4v4h-4z"));
export const Popcorn = icon(
  "popcorn",
  p("M6 9l2 12h8l2-12zM10 9l.5 12M14 9l-.5 12M5 9l1.5-3 2.5 1 3-3 3 3 2.5-1L19 9"),
);
export const Popsicle = icon("popsicle", p("M8 3h8l2 2v10H6V5zM12 15v6M10 6v5M14 6v5"));
export const Snowflake = icon(
  "snowflake",
  p("M12 2v20M3.3 7l17.4 10M3.3 17l17.4-10M9.5 3.5L12 6l2.5-2.5M9.5 20.5L12 18l2.5 2.5"),
);
export const Sprout = icon("sprout", p("M12 21v-9M12 12L6 9V4l6 3zM12 14l6-3V6l-6 3M8 21h8"));
export const Banana = icon("banana", p("M3.5 8l2 6.5 5.5 4h6l4-4.5-5 1h-4.5L7 12 5.5 8zM21 14l.5-2.5"));
export const Bean = icon("bean", p("M8 4h6l5 5v4l-7 7H6l-2-2v-6l4-4zM9 15l4-4"));
export const Blend = icon(
  "blend",
  <>
    {o(9, 12, 6)}
    {o(15, 12, 6)}
  </>,
);
export const BottleWine = icon("bottle-wine", p("M10 2h4v5l2 3v12H8V10l2-3zM8 14h8v4H8z"));
export const CanSoda = icon("can-soda", p("M6 4h12v17H6zM6 7h12M6 18h12M10 2h4M12 10v5"));
export const Carrot = icon("carrot", p("M3 21l4-11 7 7zM14 10l3-3M17 7h4M17 7V3M8 14l2 2M6 18l1.5 1"));
export const Cherry = icon(
  "cherry",
  <>
    {o(7, 17, 3.5)}
    {o(16.5, 16, 3.5)}
    {p("M7 13.5L12 3l4.5 9.5M12 3l5 1.5")}
  </>,
);
export const Citrus = icon(
  "citrus",
  <>
    {o(12, 12, 9)}
    {o(12, 12, 6)}
    {p("M12 6v12M6 12h12M7.8 7.8l8.4 8.4M16.2 7.8l-8.4 8.4")}
  </>,
);
export const CookingPot = icon("cooking-pot", p("M4 10h16v9l-2 2H6l-2-2zM2 10h20M8 6V4M12 6V3M16 6V4"));
export const Cupcake = icon(
  "cupcake",
  p("M5 12l2 9h10l2-9zM4 12l2-5 3 1 3-4 3 4 3-1 2 5zM10 12l.5 9M14 12l-.5 9"),
);
export const Dessert = icon(
  "dessert",
  <>
    {p("M6 15l2-8h8l2 8zM3 15h18M4.5 18.5h15")}
    {dot(12, 4.5, 1.6)}
  </>,
);
export const Donut = icon(
  "donut",
  <>
    {o(12, 12, 9.5)}
    {o(12, 12, 3.5)}
    {dot(7, 9, 1)}
    {dot(16.5, 7.5, 1)}
    {dot(17, 15.5, 1)}
    {dot(8, 16.5, 1)}
  </>,
);
export const Drumstick = icon("drumstick", p("M15 3h5v5l-4 7h-4l-3-3V8zM10 14l-5 5M3.5 17.5l3 3"));
export const Grape = icon(
  "grape",
  <>
    {o(8.5, 9.5, 2.6)}
    {o(15.5, 9.5, 2.6)}
    {o(12, 13.5, 2.6)}
    {o(8.5, 17, 2.6)}
    {o(15.5, 17, 2.6)}
    {p("M12 7V2.5l3 1.5")}
  </>,
);
export const Ham = icon("ham", p("M4 12l6-8h6l4 4v6l-6 6H8zM5 18l-2.5 3M10 12l4-4M8 18h5"));
export const Hamburger = icon("hamburger", p("M4 10l2-5h12l2 5zM3 13h18M4 16h16v4H4z"));
export const Hop = icon("hop", p("M12 3l4 4-4 4-4-4zM12 11l4 4-4 4-4-4zM8 7l-4 4 4 4M16 7l4 4-4 4M12 19v3"));
export const Nut = icon("nut", p("M5 10h14l-1-3-6-3-6 3zM6 10v4l6 6 6-6v-4M12 4V2"));
export const Vegan = icon("vegan", p("M2 4l8 16 4-8M14 12l3-8h4l-3 6z"));
export const Wheat = icon(
  "wheat",
  p("M12 22V8M12 8L9 5l3-3 3 3zM12 13l-4-2V8l4 2zM12 13l4-2V8l-4 2zM12 18l-4-2v-3l4 2zM12 18l4-2v-3l-4 2z"),
);
export const WheatOff = icon(
  "wheat-off",
  p("M12 22V8M12 8L9 5l3-3 3 3zM12 13l-4-2V8l4 2zM12 18l-4-2v-3l4 2zM12 18l4-2v-3l-4 2zM3 3l18 18"),
);
export const Cigarette = icon(
  "cigarette",
  p("M2 15h16v4H2zM18 15h4v4h-4M17 11l-1.5-2L17 7l-1.5-2M20.5 11L19 9l1.5-2L19 5"),
);

/* ── Places, people, things ───────────────────────────────────────────────── */

export const BedDouble = icon("bed-double", p("M3 20V5M3 12h18v8M3 16h18M7 12V9h4v3M13 12V9h4v3"));
export const Bike = icon(
  "bike",
  <>
    {o(5.5, 16, 3.6)}
    {o(18.5, 16, 3.6)}
    {p("M5.5 16l4-7h6l3 7M9.5 9l2.5 7h6.5M14 5h2.5l-1 4")}
  </>,
);
export const Car = icon(
  "car",
  <>
    {p("M3 17v-5l2-5h14l2 5v5zM3 12h18M5 17v3h3v-3M16 17v3h3v-3")}
    {dot(7, 14.5, 1.2)}
    {dot(17, 14.5, 1.2)}
  </>,
);
export const Tractor = icon(
  "tractor",
  <>
    {o(7, 16, 4.5)}
    {o(18.5, 18, 2.5)}
    {p("M4 11.5V5h7l2 6.5h6l2 3v3.5M11 5v6.5")}
  </>,
);
export const Briefcase = icon("briefcase", p("M3 7h18v13H3zM8 7V4h8v3M3 12.5h18M11 12.5v2h2v-2"));
export const Luggage = icon("luggage", p("M6 7h12v13H6zM9 7V3h6v4M10 10v7M14 10v7M8 20v2M16 20v2"));
export const Landmark = icon(
  "landmark",
  p("M3 21h18M4 18h16M5 10v8M9.5 10v8M14.5 10v8M19 10v8M2.5 10L12 3l9.5 7z"),
);
export const Building2 = icon(
  "building",
  <>
    {p("M4 21V3h10v18M14 9h6v12M2 21h20M7.5 7h3M7.5 11h3M7.5 15h3")}
    {dot(17, 13, 1)}
    {dot(17, 17, 1)}
  </>,
);
export const House = icon("house", p("M3 11l9-8 9 8M5 9v12h14V9M10 21v-6h4v6"));
export const DoorOpen = icon(
  "door-open",
  <>
    {p("M3 21h18M6 21V3h8v18M14 5h4v16")}
    {dot(11, 12, 1)}
  </>,
);
export const Armchair = icon("armchair", p("M5 11V5h14v6M3 11h4v4h10v-4h4v7H3zM5 18v3M19 18v3"));
export const Heart = icon("heart", p("M12 20l-8-8V7l3-3h3l2 2 2-2h3l3 3v5z"));
export const HeartHandshake = icon(
  "heart-handshake",
  p("M12 20l-8-8V7l3-3h3l2 2 2-2h3l3 3v5zM12 6L8.5 9.5 10 11l2-2 4 4"),
);
export const Baby = icon(
  "baby",
  <>
    {o(12, 12.5, 8.5)}
    {dot(9, 11.5, 1)}
    {dot(15, 11.5, 1)}
    {p("M10 15.5h4M12 4l1.5 2")}
  </>,
);
export const Dog = icon(
  "dog",
  <>
    {p("M4 9l2-5 4 3h4l4-3 2 5-1 4 1 5-4 3h-8l-4-3 1-5z")}
    {dot(9, 12, 1)}
    {dot(15, 12, 1)}
    {p("M11 16h2")}
  </>,
);
export const Hand = icon(
  "hand",
  p("M7 11V5h2.5v5M9.5 10V3.5H12V10M12 10V4.5h2.5V11M14.5 11V7H17v8l-3 6H9l-4-5-1-3 2-1 1 2"),
);
export const HandCoins = icon(
  "hand-coins",
  <>
    {o(16, 6, 3.5)}
    {p("M2 14h4l4 1.5h4l-1 2.5H9M6 21l4-2h6l5-5-1.5-1.5L15 16")}
  </>,
);
export const Footprints = icon(
  "footprints",
  p("M4 16V8l2-4h2l1 4v8l-2 2H6zM14 12V6l2-3h2l1 3v6l-2 2h-2zM5 20.5h3M15 16.5h3"),
);
export const Accessibility = icon(
  "accessibility",
  <>
    {dot(12, 4, 1.8)}
    {p("M5 8l7 1.5L19 8M12 9.5V14l-4 7M12 14l4 7")}
  </>,
);
export const Shirt = icon("shirt", p("M8 3L2.5 6l2 5 2.5-1v11h10V10l2.5 1 2-5L16 3l-2 2.5h-4z"));
export const Crown = icon(
  "crown",
  <>
    {p("M3 18L2 7l5.5 4L12 4l4.5 7L22 7l-1 11zM3 21h18")}
    {dot(12, 14, 1.4)}
  </>,
);
export const Gem = icon("gem", p("M6 3h12l4 6-10 12L2 9zM2 9h20M12 21L8 9l2-6M12 21l4-12-2-6"));
export const Gift = icon(
  "gift",
  p("M3 8h18v4H3zM5 12v9h14v-9M12 8v13M12 8L8.5 4.5 6 6l2 2M12 8l3.5-3.5L18 6l-2 2"),
);
export const PartyPopper = icon(
  "party-popper",
  <>
    {p("M3 21l4-12 8 8zM7 9l8 8M13 3l-1 3M18 4l-3 3M21 9l-3 1")}
    {dot(20, 14, 1.2)}
    {dot(10, 4, 1.2)}
  </>,
);
export const Award = icon(
  "award",
  <>
    {o(12, 8.5, 6)}
    {p("M8 13.5L6.5 22l5.5-3 5.5 3-1.5-8.5")}
  </>,
);
export const Medal = icon(
  "medal",
  <>
    {p("M7 3l3 6.5M17 3l-3 6.5M7 3h10")}
    {o(12, 15, 6)}
    {dot(12, 15, 1.6)}
  </>,
);
export const Trophy = icon(
  "trophy",
  p("M7 3h10v6l-2 4H9L7 9zM7 5H3v3l4 2M17 5h4v3l-4 2M12 13v5M8 21h8M9.5 18h5"),
);
export const BadgeCheck = icon(
  "badge-check",
  <>
    {p(star(12, 12, 10))}
    {p("M8 12.5l2.5 2.5 5-5")}
  </>,
);
export const BadgePercent = icon(
  "badge-percent",
  <>
    {p(star(12, 12, 10))}
    {p("M15 9l-6 6")}
    {dot(9.5, 9.5, 1.2)}
    {dot(14.5, 14.5, 1.2)}
  </>,
);
export const Tag = icon(
  "tag",
  <>
    {p("M3 3h9l9 9-9 9-9-9z")}
    {dot(8, 8, 1.6)}
  </>,
);
export const Percent = icon(
  "percent",
  <>
    {p("M19 5L5 19")}
    {o(7, 7, 2.5)}
    {o(17, 17, 2.5)}
  </>,
);
export const Banknote = icon(
  "banknote",
  <>
    {p("M2 6h20v12H2z")}
    {o(12, 12, 3)}
    {dot(6, 12, 1)}
    {dot(18, 12, 1)}
  </>,
);
export const Coins = icon(
  "coins",
  <>
    {o(9, 9, 6)}
    {p("M14.5 9.6l3.3 1.4 1.7 4-1.7 4-4 1.7-4-1.7-1.4-3.3")}
  </>,
);
export const WalletCards = icon("wallet-cards", p("M3 6h18v14H3zM3 10h18M16 14h2M5 3h14"));
export const Calculator = icon(
  "calculator",
  <>
    {p("M5 2.5h14v19H5zM8 5.5h8v4H8z")}
    {dot(8.5, 13, 1)}
    {dot(12, 13, 1)}
    {dot(15.5, 13, 1)}
    {dot(8.5, 16.5, 1)}
    {dot(12, 16.5, 1)}
    {dot(15.5, 16.5, 1)}
  </>,
);
export const Receipt = icon(
  "receipt",
  p("M5 2.5h14v19l-2.5-1.5-2.5 1.5-2-1.5-2 1.5-2.5-1.5L5 21.5zM8.5 7.5h7M8.5 11h7M8.5 14.5h4"),
);
export const Scale = icon("scale", p("M12 3v18M7 21h10M4 7h16M1.5 14h5L4 7zM17.5 14h5L20 7z"));
export const Package = icon("package", p("M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10M7.5 5l9 4"));
export const Boxes = icon("boxes", p("M3 13h8v8H3zM13 13h8v8h-8zM8 3h8v8H8z"));
export const ShoppingBasket = icon(
  "shopping-basket",
  p("M2 10h20l-2 10H4zM6 10l4-7M18 10l-4-7M9 14v3M15 14v3M12 14v3"),
);
export const ShoppingCart = icon(
  "shopping-cart",
  <>
    {p("M2 3h3l3 13h11l2-9H6.5")}
    {dot(9, 20, 1.6)}
    {dot(18, 20, 1.6)}
  </>,
);
export const SprayCan = icon(
  "spray-can",
  <>
    {p("M7 9h7v12H7zM8.5 9V6h4v3M8.5 6V4h2")}
    {dot(17, 4, 1)}
    {dot(20, 6, 1)}
    {dot(17, 8, 1)}
    {dot(20, 10, 1)}
  </>,
);
export const Wrench = icon("wrench", p("M15 3h3l-2 3 2 2 3-2v3l-3 3h-3L6 21l-3-3 9-9V6z"));
export const KeyRound = icon(
  "key-round",
  <>
    {o(8, 15, 5)}
    {p("M11.5 11.5L21 2M17 6l3 3M14.5 8.5l2 2")}
    {dot(8, 15, 1.3)}
  </>,
);
export const Lightbulb = icon("lightbulb", p("M9 18h6M10 21.5h4M9 15l-2.5-3V7l3-3.5h5l3 3.5v5L15 15z"));
export const Umbrella = icon("umbrella", p("M2 12l2-5 4-3.5h8L20 7l2 5zM12 12v7l-2 2-2-2M12 3.5V2"));
export const Fan = icon("fan", p("M12 12V3l4 2-1 5zM12 12h9l-2 4-5-1zM12 12v9l-4-2 1-5zM12 12H3l2-4 5 1z"));
export const Tv = icon("tv", p("M2 7h20v13H2zM7 2l5 5 5-5"));
export const Monitor = icon("monitor", p("M2 4h20v13H2zM8 21h8M12 17v4"));
export const MonitorSmartphone = icon(
  "monitor-smartphone",
  p("M2 4h15v10H2zM7 18h5M9.5 14v4M15 10h7v11h-7z"),
);
export const Laptop = icon("laptop", p("M5 5h14v10H5zM2 19h20l-2-4H4z"));
export const Gamepad2 = icon(
  "gamepad",
  <>
    {p("M6 7h12l4 4v6l-2 2-4-3H8l-4 3-2-2v-6zM8 10v4M6 12h4")}
    {dot(15, 11, 1.2)}
    {dot(17.5, 13.5, 1.2)}
  </>,
);
export const Dices = icon(
  "dices",
  <>
    {p("M3 9h11v11H3zM10 9V4h11v11h-7")}
    {dot(6.5, 12.5, 1.1)}
    {dot(10.5, 16.5, 1.1)}
    {dot(17.5, 7.5, 1.1)}
  </>,
);
export const Puzzle = icon("puzzle", p("M4 7h4V5l2-2 2 2v2h4v4h2l2 2-2 2h-2v4h-4v-2l-2-2-2 2v2H4z"));
export const Shapes = icon(
  "shapes",
  <>
    {p("M8 3l5 8H3zM14 14h7v7h-7z")}
    {o(7.5, 17.5, 3.5)}
  </>,
);
export const Blocks = icon("blocks", p("M3 9h6v12H3zM9 15h6v6H9zM9 9h6v6H9zM15 3h6v6h-6z"));
export const Bug = icon(
  "bug",
  p("M8 7l1-3h6l1 3M6 8h12v6l-3 6H9l-3-6zM12 8v12M2 12h4M18 12h4M3 18l3-2M21 18l-3-2M3 6l3 2M21 6l-3 2"),
);
export const Bot = icon(
  "bot",
  <>
    {p("M5 8h14v12H5zM12 8V4M10 4h4M2 13v3M22 13v3M9.5 17h5")}
    {dot(9, 12.5, 1.3)}
    {dot(15, 12.5, 1.3)}
  </>,
);
export const Wand2 = icon("wand", p("M3 21L16 8M14 6l4 4M18 2v4M16 4h4M20.5 10v3M19 11.5h3"));
export const Siren = icon(
  "siren",
  p("M6 18v-7l2-4h8l2 4v7M4 18h16v3H4zM12 3V1.5M3 7l1.5 1M21 7l-1.5 1M12 11v4"),
);
export const Flag = icon("flag", p("M5 21V3M5 4h14l-3 4.5 3 4.5H5"));
export const Trees = icon(
  "trees",
  p("M7 2.5l5 7.5H9.5L13 15H1l3.5-5H2zM7 15v6M17 6l4.5 7H19l2.5 4h-6M18 17v4"),
);
export const Sunrise = icon(
  "sunrise",
  p("M12 2v6M9 5l3-3 3 3M2 18h20M5 22h14M4.5 13L6 14.5M19.5 13L18 14.5M7 18l1.5-3 3.5-1.5 3.5 1.5L17 18"),
);
export const SunMoon = icon(
  "sun-moon",
  <>
    {o(12, 12, 4.5)}
    {p(
      "M12 7.5v9M12 2v2.5M12 19.5V22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M2 12h2.5M19.5 12H22M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8",
    )}
  </>,
);
export const Wind = icon("wind", p("M3 8h11l2-2-2-2M3 12h17l2 2-2 2M3 16h8l2 2-2 2"));
export const Thermometer = icon("thermometer", p("M10 3h4v11l2 2.5V19l-2 2.5h-4L8 19v-2.5l2-2.5zM12 9v8"));
export const ThermometerSun = icon(
  "thermometer-sun",
  p("M8 3h4v11l2 2.5V19l-2 2.5H8L6 19v-2.5L8 14zM10 9v8M18 3v2M22 7h-2M21.5 11.5L20 10M14.5 5.5L16 4"),
);
export const Droplet = icon("droplet", p("M12 3l6 9-1 5-5 3-5-3-1-5z"));

/* ── Media & sound ────────────────────────────────────────────────────────── */

export const Music = icon(
  "music",
  <>
    {p("M9 18V5l11-2v13")}
    {o(6.5, 18, 2.6)}
    {o(17.5, 16, 2.6)}
  </>,
);
export const Music2 = icon(
  "music-2",
  <>
    {p("M10 18V4l8 3")}
    {o(7, 18, 3)}
  </>,
);
export const ListMusic = icon(
  "list-music",
  <>
    {p("M3 6h12M3 10h12M3 14h8M16 18V8l5-1")}
    {o(13.5, 18, 2.5)}
  </>,
);
export const Radio = icon(
  "radio",
  <>
    {p("M3 8h18v13H3zM6 8l12-5M6 12.5h5M6 16h5")}
    {o(15.5, 14.5, 3)}
  </>,
);
export const SkipBack = icon("skip-back", p("M19 20L9 12l10-8zM5 19V5"));
export const SkipForward = icon("skip-forward", p("M5 4l10 8-10 8zM19 5v14"));
export const Repeat = icon("repeat", p("M17 2l4 4-4 4M3 11V6h18M7 22l-4-4 4-4M21 13v5H3"));
export const Shuffle = icon("shuffle", p("M2 18h4L18 6h4M18 2l4 4-4 4M2 6h4l4 4M14 14l4 4h4M18 14l4 4-4 4"));
export const Volume1 = icon("volume-1", p("M3 9h4l5-5v16l-5-5H3zM15.5 8.5L17 12l-1.5 3.5"));
export const Volume2 = icon(
  "volume-2",
  p("M3 9h4l5-5v16l-5-5H3zM15.5 8.5L17 12l-1.5 3.5M18.5 5.5L21 12l-2.5 6.5"),
);
export const VolumeX = icon("volume-x", p("M3 9h4l5-5v16l-5-5H3zM16 9l6 6M22 9l-6 6"));
export const SquarePlay = icon("square-play", p("M3 3h18v18H3zM10 8l6 4-6 4z"));
export const CirclePause = icon(
  "circle-pause",
  <>
    {o(12, 12, 9.5)}
    {p("M10 9v6M14 9v6")}
  </>,
);
export const Power = icon("power", p("M12 2.5v9M6.5 5.5L4 8v7l4 4h8l4-4V8l-2.5-2.5"));
export const Wifi = icon(
  "wifi",
  <>
    {p("M2 8.5L7 5h10l5 3.5M5.5 12.5L9 10h6l3.5 2.5M9 16.5l1.5-1h3l1.5 1")}
    {dot(12, 19.5, 1.4)}
  </>,
);
export const WifiOff = icon(
  "wifi-off",
  <>
    {p("M2 8.5L7 5h10l5 3.5M5.5 12.5L9 10h6l3.5 2.5M9 16.5l1.5-1h3l1.5 1M3 3l18 18")}
    {dot(12, 19.5, 1.4)}
  </>,
);
export const BatteryCharging = icon("battery-charging", p("M2 7h16v10H2zM18 10h3v4h-3M11 8.5L8 12h4l-3 3.5"));
export const Image = icon("image", p("M3 4h18v16H3zM3 16l5-5 4 4 2-2 7 6"));
export const ImagePlus = icon("image-plus", p("M3 4h11M3 4v16h18v-7M3 16l5-5 4 4 2-2 7 6M18 2v6M15 5h6"));
export const ImageUp = icon("image-up", p("M3 4h10M3 4v16h18V10M3 16l5-5 4 4 2-2 7 6M18 9V2M15 5l3-3 3 3"));
export const ImageOff = icon("image-off", p("M3 4h18v16H3zM3 16l5-5 4 4 2-2 7 6M2 2l20 20"));
export const Images = icon("images", p("M6 6h15v12H6zM3 9v12h15M6 15l4-4 4 4 2-2 5 5"));
export const Newspaper = icon("newspaper", p("M3 4h15v16H5l-2-2zM18 8h3v10l-2 2M7 8h7v4H7zM7 15h7M7 18h4"));

/* ── Charts, data, documents ─────────────────────────────────────────────── */

export const ChartColumn = icon("chart-column", p("M3 3v18h18M7 17v-5M11 17V8M15 17v-7M19 17V5"));
export const BarChart3 = ChartColumn;
export const Activity = icon("activity", p("M2 12h4l3-8 6 16 3-8h4"));
export const Gauge = icon(
  "gauge",
  <>
    {p("M3 17l1-5 3-4 5-2 5 2 3 4 1 5zM12 15l4-5")}
    {dot(12, 15, 1.5)}
  </>,
);
export const Target = icon(
  "target",
  <>
    {o(12, 12, 9.5)}
    {o(12, 12, 5.5)}
    {dot(12, 12, 2)}
  </>,
);
export const Database = icon(
  "database",
  p("M4 5l8-2.5L20 5v14l-8 2.5L4 19zM4 5l8 2.5L20 5M4 12l8 2.5 8-2.5"),
);
export const Network = icon("network", p("M9 2h6v6H9zM2 16h6v6H2zM16 16h6v6h-6zM12 8v4M5 16v-4h14v4"));
export const Layers = icon("layers", p("M12 3l10 5-10 5L2 8zM2 12.5l10 5 10-5M2 17l10 5 10-5"));
export const FileText = icon("file-text", p("M5 2.5h9l5 5v14H5zM14 2.5v5h5M8.5 12.5h7M8.5 16h7M8.5 9h2"));
export const FileSpreadsheet = icon(
  "file-spreadsheet",
  p("M5 2.5h9l5 5v14H5zM14 2.5v5h5M8 11h8v7H8zM8 14.5h8M12 11v7"),
);
export const ClipboardCheck = icon("clipboard-check", p("M5 4.5h14v17H5zM9 3h6v3H9zM8.5 13l2.5 2.5 4.5-5"));
export const ClipboardList = icon(
  "clipboard-list",
  p("M5 4.5h14v17H5zM9 3h6v3H9zM8.5 11h7M8.5 14.5h7M8.5 18h4"),
);
export const NotebookPen = icon(
  "notebook-pen",
  p("M5 3h11v18H5zM3 7h4M3 12h4M3 17h4M20 7l1.5 1.5-6 6H14V13z"),
);
export const BookOpenText = icon(
  "book-open-text",
  p("M2 4h7l3 2 3-2h7v15h-7l-3 2-3-2H2zM12 6v15M5 9h4M5 12.5h4M15 9h4M15 12.5h4"),
);
export const BookUser = icon(
  "book-user",
  <>
    {p("M5 3h14v18H5zM5 17h14M8.5 15l1-1.5 2.5-1 2.5 1 1 1.5")}
    {o(12, 9, 2.5)}
  </>,
);
export const Library = icon("library", p("M3 3h4v18H3zM9 3h4v18H9zM15 4.5l3.5-1 4 16.5-3.5 1z"));
export const List = icon(
  "list",
  <>
    {p("M8 6h13M8 12h13M8 18h13")}
    {dot(3.5, 6, 1.2)}
    {dot(3.5, 12, 1.2)}
    {dot(3.5, 18, 1.2)}
  </>,
);
export const SquareMenu = icon("square-menu", p("M3 3h18v18H3zM7 8h10M7 12h10M7 16h10"));
export const Hash = icon("hash", p("M4 9h16M4 15h16M10 3L8 21M16 3l-2 18"));
export const Save = icon("save", p("M4 3h13l4 4v14H4zM7 3v5h8V3M7 21v-7h10v7"));
export const Languages = icon(
  "languages",
  p("M3 5h11M8.5 3v2M5 5l3 5 5 3M12 5l-3 5-5 3M13 21l4-10 4 10M14.5 17.5h5"),
);
export const LayoutDashboard = icon(
  "layout-dashboard",
  p("M3 3h8v10H3zM13 3h8v6h-8zM13 11h8v10h-8zM3 15h8v6H3z"),
);

/* ── Time ─────────────────────────────────────────────────────────────────── */

export const Clock3 = icon(
  "clock-3",
  <>
    {o(12, 12, 9.2)}
    {p("M12 7v5h4.5")}
  </>,
);
export const AlarmClock = icon(
  "alarm-clock",
  <>
    {o(12, 13, 8)}
    {p("M12 9v4l2.5 1.5M3 5l3-3M21 5l-3-3M6 20l-2 2M18 20l2 2")}
  </>,
);
export const Hourglass = icon(
  "hourglass",
  p("M6 2.5h12M6 21.5h12M7 2.5v4l5 5.5-5 5.5v4M17 2.5v4l-5 5.5 5 5.5v4"),
);
export const CalendarRange = icon(
  "calendar-range",
  p("M3.5 5h17v15.5h-17zM3.5 9.5h17M8 3v4M16 3v4M7 13.5h5M12 17h5"),
);
export const CalendarClock = icon(
  "calendar-clock",
  <>
    {p("M20.5 10V5h-17v15.5H10M3.5 9.5h17M8 3v4M16 3v4M17 15v2l1.5 1")}
    {o(17, 17, 4.5)}
  </>,
);

/* ── People & messages ────────────────────────────────────────────────────── */

const person = (dx = 0) => (
  <>
    {o(10 + dx, 8, 4)}
    {p(`M${2.5 + dx} 21v-1.5c0-3.3 3.4-6 7.5-6 1.6 0 3.1.4 4.3 1.1`)}
  </>
);
export const UserPlus = icon(
  "user-plus",
  <>
    {person()}
    {p("M19 12v7M15.5 15.5h7")}
  </>,
);
export const UserCheck = icon(
  "user-check",
  <>
    {person()}
    {p("M15.5 16l2.5 2.5 4.5-5")}
  </>,
);
export const UserX = icon(
  "user-x",
  <>
    {person()}
    {p("M16.5 13.5l5 5M21.5 13.5l-5 5")}
  </>,
);
export const UserRoundSearch = icon(
  "user-round-search",
  <>
    {person()}
    {o(18, 16.5, 2.8)}
    {p("M20 18.5l2 2")}
  </>,
);
export const MessageCircle = icon(
  "message-circle",
  <>
    {o(12, 11.5, 9)}
    {p("M5.6 17.9L3 21.5l4.9-1.6")}
  </>,
);
export const MessageCircleQuestion = icon(
  "message-circle-question",
  <>
    {o(12, 11.5, 9)}
    {p("M5.6 17.9L3 21.5l4.9-1.6M9.5 9l1-1.5h3l1 1.5v1.5L12 12v1")}
    {dot(12, 15.6, 1)}
  </>,
);
export const MessageSquare = icon("message-square", p("M3 4h18v13H8l-5 4z"));
export const MessagesSquare = icon("messages-square", p("M3 3h12v9H8l-5 4zM9 15v2h7l5 4V8h-3"));
export const Megaphone = icon("megaphone", p("M3 10h4l10-6v16L7 14H3zM7 14l1.5 6h3L10 14M20 10v4"));
export const Share2 = icon(
  "share",
  <>
    {o(18, 5, 2.8)}
    {o(6, 12, 2.8)}
    {o(18, 19, 2.8)}
    {p("M8.5 10.7l7-4.4M8.5 13.3l7 4.4")}
  </>,
);
export const Link2 = icon("link", p("M9 17H6l-4-4v-2l4-4h3M15 7h3l4 4v2l-4 4h-3M8 12h8"));
export const ThumbsUp = icon("thumbs-up", p("M7 10v11H3V10zM7 10l4-7h1.5l1 2-1 4.5H20l1 2-2 9.5H7"));

/* ── Status & controls ────────────────────────────────────────────────────── */

export const Loader2 = icon("loader", p("M12 3h3.7L21 8.3v7.4L15.7 21"));
export const XCircle = icon(
  "x-circle",
  <>
    {o(12, 12, 9.5)}
    {p("M8.5 8.5l7 7M15.5 8.5l-7 7")}
  </>,
);
export const CircleHelp = icon(
  "circle-help",
  <>
    {o(12, 12, 9.5)}
    {p("M9.5 9.5l1-1.5h3l1 1.5V11L12 12.5v1")}
    {dot(12, 16.6, 1)}
  </>,
);
export const CircleOff = icon(
  "circle-off",
  <>
    {o(12, 12, 9.5)}
    {p("M3 3l18 18")}
  </>,
);
export const Shield = icon("shield", p("M12 2.5l8 3v7l-3 5-5 4-5-4-3-5v-7z"));
export const ShieldAlert = icon(
  "shield-alert",
  <>
    {p("M12 2.5l8 3v7l-3 5-5 4-5-4-3-5v-7zM12 8v5")}
    {dot(12, 16, 1.1)}
  </>,
);
export const EyeOff = icon(
  "eye-off",
  <>
    {p("M2 12l4-5h12l4 5-4 5H6zM3 3l18 18")}
    {o(12, 12, 3)}
  </>,
);
export const SearchX = icon(
  "search-x",
  <>
    {o(10.5, 10.5, 6.8)}
    {p("M15.5 15.5l5 5M8.5 8.5l4 4M12.5 8.5l-4 4")}
  </>,
);
export const ZoomIn = icon(
  "zoom-in",
  <>
    {o(10.5, 10.5, 6.8)}
    {p("M15.5 15.5l5 5M10.5 8v5M8 10.5h5")}
  </>,
);
export const ZoomOut = icon(
  "zoom-out",
  <>
    {o(10.5, 10.5, 6.8)}
    {p("M15.5 15.5l5 5M8 10.5h5")}
  </>,
);
export const Settings2 = icon(
  "settings-2",
  <>
    {p("M3 7h9.5M17.5 7H21M3 17h3.5M11.5 17H21")}
    {o(15, 7, 2.4)}
    {o(9, 17, 2.4)}
  </>,
);
export const MoreHorizontal = icon(
  "more-horizontal",
  <>
    {dot(5, 12, 1.7)}
    {dot(12, 12, 1.7)}
    {dot(19, 12, 1.7)}
  </>,
);
export const MoreVertical = icon(
  "more-vertical",
  <>
    {dot(12, 5, 1.7)}
    {dot(12, 12, 1.7)}
    {dot(12, 19, 1.7)}
  </>,
);
export const LocateFixed = icon(
  "locate-fixed",
  <>
    {o(12, 12, 7)}
    {dot(12, 12, 2)}
    {p("M12 2v3M12 19v3M2 12h3M19 12h3")}
  </>,
);
export const Navigation = icon("navigation", p("M3 11L21 3l-8 18-2-8z"));
export const ArrowLeftRight = icon("arrow-left-right", p("M3 8h17M16 4l4 4-4 4M21 16H4M8 12l-4 4 4 4"));
export const ArrowDownRight = icon("arrow-down-right", p("M7 7l10 10M17 9v8H9"));
export const ArrowDownToLine = icon("arrow-down-to-line", p("M12 3v13M6 10l6 6 6-6M4 21h16"));
export const ArrowUpFromLine = icon("arrow-up-from-line", p("M12 21V8M6 14l6-6 6 6M4 3h16"));
export const CornerDownLeft = icon("corner-down-left", p("M20 4v9H4M9 8l-5 5 5 5"));
export const AArrowDown = icon("a-arrow-down", p("M3 20l5-16 5 16M5 14h6M18 6v12M15 15l3 3 3-3"));
export const AArrowUp = icon("a-arrow-up", p("M3 20l5-16 5 16M5 14h6M18 18V6M15 9l3-3 3 3"));
