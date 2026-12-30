(() => {
"use strict";


const categories = [
  { id: "burgers", name: "Burgers", blurb: "Stacked, saucy and worth the mess." },
  { id: "sides", name: "Sides", blurb: "The supporting cast that steals the scene." },
  { id: "momos", name: "Momos", blurb: "Steamed soft or kurkure crunchy." },
  { id: "pasta", name: "Pasta", blurb: "Red, white and everything in between." },
  { id: "wraps", name: "Wraps", blurb: "Rolled up and ready to go." },
  { id: "pizza", name: "Pizza", blurb: "Small, medium or large — no judgement." },
  { id: "beverages", name: "Beverages", blurb: "Shakes, mojitos and cold sips." },
  { id: "sandwiches", name: "Sandwiches", blurb: "Grilled, pressed and loaded." },
  { id: "maggie", name: "Maggie", blurb: "The comfort bowl everyone needs." },
  { id: "tea-coffee", name: "Tea & Coffee", blurb: "Your conversation fuel." },
  { id: "desserts", name: "Desserts", blurb: "Save room. Seriously." },
];

const p = (x) => ({
  available: true,
  ...x,
});

const products = [
  // ───────────── BURGERS (veg) ─────────────
  p({ id: "aloo-tikki-burger", name: "Aloo Tikki Burger", category: "burgers", price: 30, veg: true, moods: [], image: "1586190848861-99aa4a171e90", alt: "Burger with lettuce and tomato", description: "The classic: a crisp spiced potato tikki in a soft toasted bun." }),
  p({ id: "desi-samosa-burger", name: "Desi Samosa Burger", category: "burgers", price: 40, veg: true, moods: ["spicy"], image: "1601050690597-df0568f70950", alt: "Golden fried samosas with green chilli", description: "A crunchy samosa tucked into a bun with tangy chutneys." }),
  p({ id: "vada-pav", name: "Vada Pav", category: "burgers", price: 50, veg: true, moods: ["spicy"], image: "1723575992108-ebd3194f8774", alt: "Mumbai street vada pav", description: "Mumbai's favourite: batata vada, pav and chutney." }),
  // CHECK: printed as "Uttamın Srocker" on the board — confirm the exact name.
  p({ id: "uttamin-srocker-burger", name: "Uttamin Srocker", category: "burgers", price: 79, veg: true, moods: [], image: "1610440042657-612c34d95e9f", alt: "Burger with lettuce and tomato", description: "A house favourite veg burger with fresh veggies and sauces." }),
  // CHECK: "Signature Veggie-" and "Paneer Delight" read as two burgers (89 and 99).
  p({ id: "signature-veggie-burger", name: "Signature Veggie Burger", category: "burgers", price: 89, veg: true, moods: [], image: "1603064752734-4c48eff53d05", alt: "Veggie burger with lettuce and tomato", description: "Our signature veg patty with crunchy greens." }),
  p({ id: "paneer-delight-burger", name: "Paneer Delight Burger", category: "burgers", price: 99, veg: true, moods: [], image: "1550547660-d9450f859349", alt: "Burger with vegetables on a wooden tray", description: "Golden paneer patty, creamy sauce and fresh veggies." }),
  p({ id: "cafe-special-spinach-corn-burger", name: "Café Special (Spinach Corn) Burger", category: "burgers", price: 129, veg: true, moods: ["cheesy"], image: "1568901346375-23c9450c58cd", alt: "Loaded burger with lettuce and tomatoes", description: "Our café special: a spinach and corn patty, loaded up." }),
  p({ id: "mexicano-burger", name: "Mexicano Burger", category: "burgers", price: 89, veg: true, moods: ["spicy"], image: "1776260486895-a35357e2505b", alt: "Juicy burger with lettuce, tomato and sauces", description: "Mexican-style spice with a zingy salsa kick." }),
  p({ id: "zesty-masala-burger", name: "Zesty Masala Burger", category: "burgers", price: 49, veg: true, moods: ["spicy"], image: "1713330801172-03f8d1c0dde7", alt: "Burger on a wooden cutting board", description: "Masala-packed patty for the spice crowd." }),
  p({ id: "cheesy-lover-burger", name: "Cheesy Lover Burger", category: "burgers", price: 129, veg: true, moods: ["cheesy"], image: "1572802419224-296b0aeee0d9", alt: "Double cheeseburger with melted cheese", description: "Extra cheese, then a little more cheese." }),
  // ───────────── BURGERS (non-veg) ─────────────
  p({ id: "fried-egg-burger", name: "Fried Egg Burger", category: "burgers", price: 59, veg: false, moods: [], image: "1541657267876-788b156193bc", alt: "Egg and tomato burger on a plate", description: "A sunny fried egg in a toasted bun." }),
  p({ id: "chicken-patty-burger", name: "Chicken Patty Burger", category: "burgers", price: 69, veg: false, moods: [], image: "1571091718767-18b5b1457add", alt: "Burger with lettuce, tomato and onion", description: "Juicy chicken patty with crunchy lettuce." }),
  p({ id: "fried-chicken-burger", name: "Fried Chicken Burger", category: "burgers", price: 99, veg: false, moods: ["starving"], image: "1785960072741-a049c641f795", alt: "Crispy chicken sandwich cut in half", description: "Crispy fried chicken, crunchy and saucy." }),
  p({ id: "tandoori-chicken-burger", name: "Tandoori Chicken Burger", category: "burgers", price: 109, veg: false, moods: ["spicy"], image: "1776260699502-cdf0f9613bf6", alt: "Burger with lettuce, tomato, onion and cheese", description: "Smoky tandoori chicken with mint mayo vibes." }),
  p({ id: "chicken-cheese-burger", name: "Chicken Cheese Burger", category: "burgers", price: 119, veg: false, moods: ["cheesy"], image: "1607013251379-e6eecfffe234", alt: "Double cheeseburger with pickles", description: "Chicken patty under a blanket of melted cheese." }),
  p({ id: "cafe-special-chicken-burger", name: "Café Special Chicken Burger", category: "burgers", price: 149, veg: false, moods: ["starving"], image: "1767065703793-7012f5fced19", alt: "Juicy burger with lettuce, tomato and fries", description: "The non-veg café special — our biggest burger." }),

  // ───────────── SIDES ─────────────
  p({ id: "cheese-corn-bite", name: "Café Special – Cheese Corn Bite", category: "sides", price: 99, veg: true, moods: ["cheesy"], image: "1696265498747-efc4c0dd7b98", alt: "Bowl of fried bites with mayonnaise", description: "Crispy outside, gooey cheese and corn inside." }),
  p({ id: "fries-small", name: "Fries (Small)", category: "sides", price: 59, veg: true, moods: [], image: "1573080496219-bb080dd4f877", alt: "Golden french fries", description: "Classic salted fries." }),
  p({ id: "fries-large", name: "Fries (Large)", category: "sides", price: 79, veg: true, moods: ["starving"], image: "1630384060421-cb20d0e0649d", alt: "Basket of french fries on a wooden table", description: "Classic salted fries — the sharing size." }),
  // CHECK: printed as "Pan Pen Fries".
  p({ id: "pan-pen-fries", name: "Pan Pen Fries", category: "sides", price: 99, veg: true, moods: ["spicy"], image: "1762303441992-ab59156602a4", alt: "Basket of crispy seasoned fries", description: "Fries tossed in a spicy seasoning." }),
  p({ id: "smoking-bbq-fries", name: "Smoking BBQ Fries", category: "sides", price: 109, veg: true, moods: ["spicy"], image: "1639744210631-209fce3e256c", alt: "Tray of fries with cheese and toppings", description: "Smoky barbecue sauce over crispy fries." }),
  p({ id: "classic-cheese-loaded-fries", name: "Classic Cheese Loaded Fries", category: "sides", price: 119, veg: true, moods: ["cheesy", "starving"], image: "1700835880456-2e5519fa54d6", alt: "Fries topped with cheese and sauce", description: "Fries drowning (happily) in cheese sauce." }),
  p({ id: "potato-wedges", name: "Potato Wedges", category: "sides", price: 99, veg: true, moods: [], image: "1790010381804-b02c9655c9da", alt: "Golden fried potato wedges", description: "Thick-cut, seasoned and crisp." }),
  p({ id: "garlic-bread", name: "Garlic Bread", category: "sides", price: 99, veg: true, moods: [], image: "1556008531-57e6eefc7be4", alt: "Garlic bread slices", description: "Buttery, garlicky, toasted." }),
  p({ id: "garlic-bread-stuffed", name: "Garlic Bread (Stuffed)", category: "sides", price: 129, veg: true, moods: ["cheesy"], image: "1761344788266-5f6957aeea33", alt: "Toasted bread with melted cheese and herbs", description: "Garlic bread with a cheesy filling." }),
  p({ id: "chicken-strips", name: "Chicken Strips (5 pcs)", category: "sides", price: 129, veg: false, moods: ["starving"], image: "1768204039907-77a974159ef0", alt: "Basket of fried chicken tenders", description: "Five crispy chicken strips with dip." }),
  p({ id: "corn-cheese-nuggets", name: "Corn Cheese Nuggets", category: "sides", price: 149, veg: true, moods: ["cheesy"], image: "1627662055487-551888db3aa8", alt: "Plate of fried nuggets", description: "Bite-sized nuggets of corn and cheese." }),
  p({ id: "crispy-chicken-wings", name: "Crispy Chicken Wings (5 pcs)", category: "sides", price: 149, veg: false, moods: ["spicy", "starving"], image: "1567620832903-9fc6debc209f", alt: "Chicken wings with dip", description: "Five crispy wings with a saucy dip." }),
  p({ id: "crispy-chicken-nuggets", name: "Crispy Chicken Nuggets", category: "sides", price: 149, veg: false, moods: [], image: "1562967914-608f82629710", alt: "Fried chicken nuggets with dip", description: "Golden chicken nuggets for dipping." }),
  p({ id: "onion-rings", name: "Onion Rings", category: "sides", price: 119, veg: true, moods: [], image: "1639024471283-03518883512d", alt: "Pile of fried onion rings", description: "Battered, fried, ring-shaped joy." }),

  // ───────────── MOMOS ─────────────
  p({ id: "veg-steamed-momos", name: "Veg Steamed Momos", category: "momos", price: 50, veg: true, moods: [], image: "1534422298391-e4f8c172dddb", alt: "Steamed dumplings", description: "Soft steamed veg momos with spicy chutney." }),
  p({ id: "veg-kurkure-momos", name: "Veg Kurkure Momos", category: "momos", price: 60, veg: true, moods: ["spicy"], image: "1625220194771-7ebdea0b70b9", alt: "Crispy fried momos on a tray", description: "Veg momos coated and fried extra crunchy." }),
  p({ id: "paneer-steamed-momos", name: "Paneer Steamed Momos", category: "momos", price: 70, veg: true, moods: [], image: "1694923450868-b432a8ee52aa", alt: "Plate of dumplings with sauce", description: "Steamed momos with a paneer filling." }),
  p({ id: "paneer-kurkure-momos", name: "Paneer Kurkure Momos", category: "momos", price: 80, veg: true, moods: ["spicy"], image: "1625220194771-7ebdea0b70b9", alt: "Crispy fried momos on a tray", description: "Paneer momos with a crunchy kurkure coat." }),
  p({ id: "chicken-steamed-momos", name: "Chicken Steamed Momos", category: "momos", price: 80, veg: false, moods: [], image: "1647999019630-dabe1a837693", alt: "Plate of dumplings with dipping sauce", description: "Juicy chicken momos, steamed soft." }),
  p({ id: "chicken-kurkure-momos", name: "Chicken Kurkure Momos", category: "momos", price: 90, veg: false, moods: ["spicy"], image: "1738608084602-f9543952188e", alt: "Plate of momos with dipping sauce", description: "Chicken momos fried kurkure-crunchy." }),

  // ───────────── PASTA ─────────────
  p({ id: "white-sauce-pasta-veg", name: "White Sauce Pasta (Veg)", category: "pasta", price: 129, veg: true, moods: ["cheesy"], image: "1628410040883-c412c8d9a0f9", alt: "Creamy white pasta in a bowl", description: "Creamy, cheesy white sauce with veggies." }),
  p({ id: "white-sauce-pasta-nonveg", name: "White Sauce Pasta (Non Veg)", category: "pasta", price: 149, veg: false, moods: ["cheesy"], image: "1600803907087-f56d462fd26b", alt: "Pasta dish in a white bowl", description: "Creamy white sauce pasta with chicken." }),
  p({ id: "red-sauce-pasta-veg", name: "Red Sauce Pasta (Veg)", category: "pasta", price: 129, veg: true, moods: ["spicy"], image: "1776810250123-119d15036790", alt: "Penne in tomato sauce with herbs", description: "Tangy tomato sauce with herbs and veggies." }),
  p({ id: "red-sauce-pasta-nonveg", name: "Red Sauce Pasta (Non Veg)", category: "pasta", price: 149, veg: false, moods: ["spicy"], image: "1621996346565-e3dbc646d9a9", alt: "Penne with meat sauce and cheese", description: "Tomato sauce pasta with chicken." }),
  // CHECK: the board's pasta lines are misaligned. Read as:
  // "Pan Peni (Veg)" 109, "Café Special" 149, "Pan Peni (Non Veg)" with no price.
  p({ id: "pan-peni-veg", name: "Pan Peni (Veg)", category: "pasta", price: 109, veg: true, moods: [], image: "1777333033313-e6d72e7fadc5", alt: "Penne coated in red sauce on a fork", description: "Penne tossed in our house sauce." }),
  p({ id: "cafe-special-pasta", name: "Café Special Pasta", category: "pasta", price: 149, veg: true, moods: ["starving"], image: "1611270629569-8b357cb88da9", alt: "Pasta dish in a black bowl", description: "The café's own special pasta." }),
  p({ id: "pan-peni-nonveg", name: "Pan Peni (Non Veg)", category: "pasta", price: null, priceLabel: "Ask at counter", veg: false, moods: [], image: "1608219992759-8d74ed8d76eb", alt: "Pasta dish in a white bowl", description: "Penne in our house sauce with chicken." }),

  // ───────────── WRAPS ─────────────
  p({ id: "ultimate-potato-wrap", name: "Ultimate Potato Wrap", category: "wraps", price: 99, veg: true, moods: [], image: "1626700051175-6818013e1d4f", alt: "Wrap on a white plate", description: "Spiced potato rolled up with crunchy veggies." }),
  p({ id: "classic-falafel-wrap", name: "Classic Falafel Wrap", category: "wraps", price: 99, veg: true, moods: [], image: "1760888548893-bc2f7e09e972", alt: "Hand holding a wrap in paper", description: "Crispy falafel, fresh veggies and sauce." }),
  p({ id: "classic-spicy-veggie-wrap", name: "Classic Spicy Veggie Wrap", category: "wraps", price: 99, veg: true, moods: ["spicy"], image: "1762284513012-a00abd38c179", alt: "Wrap on a tray", description: "Fiery veggie filling for heat seekers." }),
  p({ id: "paneer-delight-wrap", name: "Paneer Delight Wrap", category: "wraps", price: 149, veg: true, moods: [], image: "1646530208887-8a791bff4701", alt: "Wrap with salad on a plate", description: "Paneer chunks wrapped with veggies and sauce." }),
  p({ id: "classic-fried-chicken-wrap", name: "Classic Fried Chicken Wrap", category: "wraps", price: 149, veg: false, moods: ["starving"], image: "1778168199427-4e839943d20f", alt: "Stack of meat and lettuce wraps", description: "Crispy fried chicken, rolled tight." }),
  p({ id: "chicken-tandoori-wrap", name: "Chicken Tandoori Wrap", category: "wraps", price: 149, veg: false, moods: ["spicy"], image: "1529006557810-274b9b2fc783", alt: "Chicken wrap", description: "Smoky tandoori chicken in a soft wrap." }),
  p({ id: "chicken-mexican-wrap", name: "Chicken Mexican Wrap", category: "wraps", price: 149, veg: false, moods: ["spicy"], image: "1719282431565-3b30bb7d2658", alt: "Wrap with meat and vegetables on a board", description: "Chicken with Mexican-style spice and salsa." }),

  // ───────────── PIZZA (S / M / L) ─────────────
  p({ id: "onion-pizza", name: "Onion Pizza", category: "pizza", price: 59, sizes: [{ label: "S", price: 59 }], veg: true, moods: [], image: "1574071318508-1cdbab80d002", alt: "Round cooked pizza", description: "Simple and classic with onion." }),
  p({ id: "capsicum-pizza", name: "Capsicum Pizza", category: "pizza", price: 59, sizes: [{ label: "S", price: 59 }], veg: true, moods: [], image: "1593560708920-61dd98c46a4e", alt: "Pizza with green toppings", description: "Crunchy capsicum on a cheesy base." }),
  p({ id: "cheese-tomato-pizza", name: "Cheese & Tomato Pizza", category: "pizza", price: 59, sizes: [{ label: "S", price: 59 }], veg: true, moods: ["cheesy"], image: "1513104890138-7c749659a591", alt: "Cheese pizza with cherry tomatoes", description: "Cheese and tomato, nothing to hide." }),
  p({ id: "corn-pizza", name: "Corn Pizza", category: "pizza", price: 59, sizes: [{ label: "S", price: 59 }], veg: true, moods: [], image: "1579751626657-72bc17010498", alt: "Pizza on a wooden table", description: "Sweet corn on a cheesy base." }),
  p({ id: "margherita-pizza", name: "Margherita Pizza", category: "pizza", price: 99, sizes: [{ label: "S", price: 99 }, { label: "M", price: 149 }, { label: "L", price: 199 }], veg: true, moods: ["cheesy"], image: "1593504049359-74330189a345", alt: "Close-up of cheese pizza", description: "Tomato sauce and plenty of mozzarella." }),
  p({ id: "capsicum-onion-pizza", name: "Capsicum & Onion Pizza", category: "pizza", price: 129, sizes: [{ label: "S", price: 129 }, { label: "M", price: 149 }, { label: "L", price: 210 }], veg: true, moods: [], image: "1565299624946-b28f40a0ae38", alt: "Pizza on a chopping board", description: "Capsicum and onion — the dependable duo." }),
  p({ id: "farm-valley-pizza", name: "Farm Valley Pizza", category: "pizza", price: 149, sizes: [{ label: "S", price: 149 }, { label: "M", price: 169 }, { label: "L", price: 199 }], veg: true, moods: ["starving"], image: "1613564834361-9436948817d1", alt: "Pizza on a wooden tray", description: "Loaded with farm-fresh veggies." }),
  p({ id: "cafe-special-paneer-pizza", name: "Café Special – Paneer Pizza", category: "pizza", price: 199, sizes: [{ label: "S", price: 199 }, { label: "M", price: 249 }, { label: "L", price: 289 }], veg: true, moods: ["starving", "cheesy"], image: "1769458313988-2cd932ab2777", alt: "Slice of pizza with melted cheese being lifted", description: "Our paneer special with an extra cheesy pull." }),
  p({ id: "paneer-tikka-pizza", name: "Paneer Tikka Pizza", category: "pizza", price: 209, sizes: [{ label: "S", price: 209 }, { label: "M", price: 269 }, { label: "L", price: 299 }], veg: true, moods: ["spicy"], image: "1769521140317-5c6dcd1266e7", alt: "Pizzas on a wooden table", description: "Tandoori-spiced paneer tikka on a cheesy base." }),
  p({ id: "chicken-tikka-pizza", name: "Chicken Tikka Pizza", category: "pizza", price: 249, sizes: [{ label: "S", price: 249 }, { label: "M", price: 299 }, { label: "L", price: 349 }], veg: false, moods: ["spicy", "starving"], image: "1628840042765-356cda07504e", alt: "Sliced pizza with meat toppings", description: "Smoky chicken tikka with onion and capsicum." }),
  // CHECK: "Café Special" pizza has no prices on the board.
  p({ id: "cafe-special-pizza", name: "Café Special Pizza", category: "pizza", price: null, priceLabel: "Ask at counter", veg: true, moods: [], image: "1776810250102-7459c4e0edc9", alt: "Slice of pizza with melted cheese", description: "The café's own special pizza." }),

  // ───────────── BEVERAGES ─────────────
  p({ id: "strawberry-shake", name: "Strawberry Shake", category: "beverages", price: 99, veg: true, moods: ["sweet"], image: "1579954115545-a95591f28bfc", alt: "Strawberry shake in a glass", description: "Thick, pink and dreamy." }),
  p({ id: "mango-shake", name: "Mango Shake", category: "beverages", price: 99, veg: true, moods: ["sweet", "refreshing"], image: "1623065422902-30a2d299bbe4", alt: "Mango smoothie next to a mango", description: "Sunshine in a glass." }),
  p({ id: "cold-coffee", name: "Cold Coffee", category: "beverages", price: 69, veg: true, moods: ["sweet", "refreshing"], image: "1461023058943-07fcbe16d735", alt: "Iced coffee in a glass", description: "Chilled, creamy and caffeinated." }),
  p({ id: "cafe-special-shake", name: "Café Special Shake", category: "beverages", price: 109, veg: true, moods: ["sweet"], image: "1775708838877-a3b8d7383c31", alt: "Milkshake topped with whipped cream", description: "Our special shake — ask what's in it." }),
  p({ id: "kitkat-shake", name: "Kit Kat Shake", category: "beverages", price: 99, veg: true, moods: ["sweet"], image: "1572490122747-3968b75cc699", alt: "Chocolate cookie frappe", description: "Chocolate, wafer crunch, big straw." }),
  p({ id: "lemon-ice-tea", name: "Lemon Ice Tea", category: "beverages", price: 99, veg: true, moods: ["refreshing"], image: "1556679343-c7306c1976bc", alt: "Glass of iced tea", description: "Chilled tea with a squeeze of lemon." }),
  p({ id: "watermelon-mojito", name: "Watermelon Mojito", category: "beverages", price: 99, veg: true, moods: ["refreshing"], image: "1683531658992-b78c311900a3", alt: "Watermelon drinks with straws", description: "Watermelon, mint and fizz." }),
  p({ id: "virgin-mojito", name: "Virgin Mojito", category: "beverages", price: 99, veg: true, moods: ["refreshing"], image: "1775717427643-2b0fc39a81f8", alt: "Mojito with mint and lime", description: "Lime, mint and soda over ice." }),
  p({ id: "coke", name: "Coke", category: "beverages", price: null, priceLabel: "MRP", veg: true, moods: [], image: "1554866585-cd94860890b7", alt: "Can of cola", description: "Chilled can, at printed MRP." }),
  p({ id: "water-bottle", name: "Water Bottle", category: "beverages", price: null, priceLabel: "MRP", veg: true, moods: [], image: "1523362628745-0c100150b504", alt: "Bottle of water", description: "Packaged drinking water, at printed MRP." }),

  // ───────────── SANDWICHES ─────────────
  p({ id: "grilled-cheese-sandwich", name: "Grilled Cheese Sandwich", category: "sandwiches", price: 79, veg: true, moods: ["cheesy"], image: "1528736235302-52922df5c122", alt: "Bread with cheese filling on a plate", description: "Golden toast, melted cheese." }),
  // CHECK: "Mexican Cottage" 149 and "Cheese" 159 read as two separate sandwiches.
  p({ id: "mexican-cottage-sandwich", name: "Mexican Cottage Sandwich", category: "sandwiches", price: 149, veg: true, moods: ["spicy"], image: "1528735602780-2552fd46c7af", alt: "Grilled sandwiches with dipping sauces", description: "Cottage cheese with Mexican-style spice." }),
  p({ id: "cheese-sandwich", name: "Cheese Sandwich", category: "sandwiches", price: 159, veg: true, moods: ["cheesy"], image: "1768966741319-0ab742d22eb8", alt: "Toasted cheese sandwich on a black plate", description: "Loaded with cheese, toasted to order." }),
  p({ id: "paneer-tikka-sandwich", name: "Paneer Tikka Sandwich", category: "sandwiches", price: 159, veg: true, moods: ["spicy"], image: "1778362561139-84fc85c97fe0", alt: "Sandwich with melted cheese and toppings", description: "Tandoori paneer tikka, grilled in." }),
  p({ id: "bbq-chicken-sandwich", name: "BBQ Chicken Sandwich", category: "sandwiches", price: 159, veg: false, moods: [], image: "1785960072642-e98ddac27218", alt: "Sandwich with sliced meat and greens", description: "Smoky barbecue chicken, pressed." }),
  p({ id: "chicken-tikka-sandwich", name: "Chicken Tikka Sandwich", category: "sandwiches", price: 169, veg: false, moods: ["spicy"], image: "1655279562015-047c3da9a271", alt: "Sandwich cut in half", description: "Spiced chicken tikka between toasted bread." }),
  p({ id: "mexican-chicken-cheese-sandwich", name: "Mexican Chicken Cheese Sandwich", category: "sandwiches", price: 169, veg: false, moods: ["cheesy", "starving"], image: "1766232333734-eb20a123723b", alt: "Hand holding a dripping cheese sandwich", description: "Chicken, cheese and Mexican spice." }),

  // ───────────── MAGGIE ─────────────
  p({ id: "plain-maggie", name: "Plain Maggie", category: "maggie", price: 49, veg: true, moods: [], image: "1684707878393-02606f779d7f", alt: "Bowl of noodles with a fork", description: "Just the way you made it at 2 a.m." }),
  p({ id: "veg-maggie", name: "Veg Maggie", category: "maggie", price: 69, veg: true, moods: [], image: "1628610688436-e635552020fc", alt: "Bowl of noodles", description: "Maggie with veggies tossed in." }),

  // ───────────── TEA & COFFEE ─────────────
  p({ id: "chai", name: "Chai", category: "tea-coffee", price: 20, veg: true, moods: [], image: "1762708156343-26472227daeb", alt: "Cup of chai with spices", description: "Kadak, sweet and steaming." }),
  p({ id: "ginger-elaichi-chai", name: "Ginger & Elaichi Chai", category: "tea-coffee", price: 30, veg: true, moods: [], image: "1561336526-2914f13ceb36", alt: "Mug of milky tea", description: "Chai with ginger and cardamom." }),
  p({ id: "coffee", name: "Coffee", category: "tea-coffee", price: 59, veg: true, moods: [], image: "1555251415-4716d9d0b8af", alt: "White mug of milky coffee", description: "Hot, milky and comforting." }),
  p({ id: "black-coffee", name: "Black Coffee", category: "tea-coffee", price: 49, veg: true, moods: [], image: "1785760329828-183a0b481be2", alt: "Mug of black coffee on a wooden table", description: "No milk, no nonsense." }),

  // ───────────── DESSERTS ─────────────
  p({ id: "chocolava-cake", name: "Chocolava Cake", category: "desserts", price: 99, veg: true, moods: ["sweet"], image: "1762631176731-42672d735b85", alt: "Molten chocolate lava cake", description: "Warm cake with a molten chocolate centre." }),
];

/* ═══════════════ SITE CONFIGURATION ═══════════════
   Fill in the real business details below. Anything left as null shows a
   clearly marked placeholder on the site — nothing here is invented. */
const site = {
  name: "Gossip Hub",
  tagline: "Good Food. Great Vibes. Better Conversations.",
  // Address, phone, hours, Instagram and map: the owner edits them in the admin panel ("Cafe info").
  // The built-in values are CAFE_DEFAULTS in api.js.
  /** Product ids for the Bestsellers collection. */
  popularPicks: ["cheesy-lover-burger", "chicken-tikka-pizza", "paneer-kurkure-momos", "classic-cheese-loaded-fries", "red-sauce-pasta-veg", "kitkat-shake", "chicken-tandoori-wrap", "chocolava-cake"],
  /** Photographs used outside the menu (files in images/photos). Stock photos, not the actual cafe. */
  photos: {
    gallery: [
      { id: "/photos/gossip-hub-interior.png", alt: "Inside Gossip Hub: colourful velvet chairs, a chalkboard wall and a neon sign reading \"So glad you're here\"", label: "So glad you're here" },
      { id: "1567880905822-56f8e06fe630", alt: "Coffee shop interior with a curved counter", label: "The counter" },
      { id: "1763689389824-dd2cea2e5772", alt: "Burger, fries and drinks on a tray", label: "Burger o'clock" },
      { id: "1790749870680-9f1918813d91", alt: "Friends talking over coffee at a wooden table", label: "Table talk" },
      { id: "1517701550927-30cf4ba1dba5", alt: "Glass of iced coffee", label: "Cold sips" },
      { id: "1511081692775-05d0f180a065", alt: "Cafe tables under hanging bulbs", label: "Golden hour" },
      { id: "1510972527921-ce03766a1cf1", alt: "Friends raising mugs and glasses", label: "Cheers to that" },
      { id: "1770739539412-d9e1021429cf", alt: "Cafe seating with warm lighting", label: "Cosy corners" },
      { id: "1769521140317-5c6dcd1266e7", alt: "Pizzas and a drink on a wooden table", label: "Pizza party" },
    ],
  },
};

/* ═══════════════ HELPERS ═══════════════ */
const productById = (id) => dishes.find((x) => x.id === id) || products.find((x) => x.id === id);
const productsIn = (c) => dishes.filter((x) => x.category === c);
const categoryName = (c) => (menuCats.find((x) => x.id === c) || categories.find((x) => x.id === c) || {}).name || c;

/* ═══════════════ LIVE MENU ═══════════════
   The Menu page shows the menu from the admin panel. `products` above is only the showcase on the
   home page: those dishes can be ordered only if the live menu has a dish with the same name. */
let dishes = [];
let menuCats = [];
let menuError = "";
const menuSubs = []; // called whenever the live menu arrives, changes or fails to load
const plain = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "");
/* Stock photos for live dishes, by dish name (files in images/photos). An image link added in the admin
   panel always wins. Dishes without a fitting photo show their first letter: never put a photo with
   meat on a veg dish. */
const MENU_PHOTOS = Object.fromEntries(Object.entries({
  "Ek Pyali Mohabbat Wali": "1561336526-2914f13ceb36",
  "Kulhad Wala Ishq": "1762708156343-26472227daeb",
  "Soft Drink": "1556679343-c7306c1976bc",
  "Sukoon Wali Coffee": "1555251415-4716d9d0b8af",
  "Aloo Tikki Burger": "1723575992108-ebd3194f8774",
  "Chicken Burger": "1763689389824-dd2cea2e5772",
  "Chicken Burger with Cheese": "1776260486895-a35357e2505b",
  "Chicken Grilled Burger": "1610440042657-612c34d95e9f",
  "Double Chicken Grilled Burger": "1568901346375-23c9450c58cd",
  "Egg Burger": "1541657267876-788b156193bc",
  "Chilly Garlic Noodles": "menu-spicy-noodles",
  "Schezwan Noodles": "menu-spicy-noodles",
  "Classic Hakka Noodles": "1684707878393-02606f779d7f",
  "Singapori Noodles": "1684707878393-02606f779d7f",
  "Spring Roll": "menu-spring-rolls",
  "Truffle Mushroom Chilli": "menu-mushrooms",
  "Crispy Chilli Potato": "1762303441992-ab59156602a4",
  "Crispy Honey Chilli Potato": "1762303441992-ab59156602a4",
  "Chicken Cutlet": "menu-chicken-cutlet",
  "Fish Finger with Tartar Sauce": "menu-fish-fingers",
  "Grilled Chicken with BBQ Sauce": "menu-grilled-chicken",
  "Grilled Fish with Lemon Butter Sauce": "menu-grilled-fish",
  "Broken Brownie Shake": "1775708838877-a3b8d7383c31",
  "Kitkat Candy Delight Shake": "1775708838877-a3b8d7383c31",
  "Chocolate Freak Shake": "1572490122747-3968b75cc699",
  "Dark Fantasy Shake": "1572490122747-3968b75cc699",
  "Oreo Cookies Shake": "1572490122747-3968b75cc699",
  "Cold Coffee Shake": "1517701550927-30cf4ba1dba5",
  "Mango Shake": "1623065422902-30a2d299bbe4",
  "Strawberry Shake": "1579954115545-a95591f28bfc",
  "Virgin Mojito": "1775717427643-2b0fc39a81f8",
  "Watermelon Fizz": "1683531658992-b78c311900a3",
  "Butter Garlic Chilli Momos": "1647999019630-dabe1a837693",
  "Chicken Fried Momos": "1625220194771-7ebdea0b70b9",
  "Veg Fried Momos": "1625220194771-7ebdea0b70b9",
  "Chicken Steamed Momos": "1694923450868-b432a8ee52aa",
  "Veg Steamed Momos": "1534422298391-e4f8c172dddb",
  "Pan Fried Momos Chilli Sauce": "1738608084602-f9543952188e",
  "Red Sauce Pasta": "1776810250123-119d15036790",
  "Cheese Grilled Sandwich": "1528736235302-52922df5c122",
  "Herb Cheese Mushroom Grilled Sandwich": "1528735602780-2552fd46c7af",
  "Paneer Tikka Grilled Sandwich": "1768966741319-0ab742d22eb8",
  "Vegetable Coleslaw Sandwich": "1655279562015-047c3da9a271",
  "Chicken Jungliee Sandwich": "1785960072642-e98ddac27218",
  "Chicken Tikka Grilled Sandwich": "1785960072741-a049c641f795",
  "Sweet Corn Soup": "menu-corn-soup",
  "Veg Hot & Sour Soup": "menu-vegetable-soup",
  "Veg Manchow Soup": "menu-vegetable-soup",
}).map(([name, id]) => [plain(name), id]));
const dishPhoto = (m) => m.image || MENU_PHOTOS[plain(m.name)] || "";
function applyMenu(list) {
  const seen = new Map();
  dishes = list.map((m) => {
    const id = plain(m.category);
    if (!seen.has(id)) seen.set(id, { id, name: m.category, blurb: (categories.find((c) => c.id === id) || {}).blurb || "" });
    return {
      id: m._id,
      live: m,
      name: m.name,
      category: id,
      description: m.description || "",
      price: Math.min(...m.variants.map((v) => v.price)),
      sizes: m.variants.map((v) => ({ label: v.label, price: v.price })),
      veg: m.foodType !== "nonveg",
      both: m.foodType === "both",
      available: m.available,
      image: dishPhoto(m),
      alt: m.name,
      moods: [],
    };
  });
  menuCats = [...seen.values()];
}
const liveMatch = (p) => (p.live ? p : dishes.find((d) => d.available && plain(d.name) === plain(p.name)));
const goToMenu = () => { location.href = PAGES.menu; };
const dietDot = (p, cls = "") => (p.both ? `<span class="inline-flex shrink-0 gap-1 ${cls}">${vegDot(true)}${vegDot(false)}</span>` : vegDot(p.veg, cls));
const MENU_CACHE = "gossiphub-menu";
function loadLiveMenu() {
  if (!window.GossipAPI) return;
  menuError = "";
  window.GossipAPI.getMenu().then((list) => {
    const text = JSON.stringify(list);
    let old = null;
    try { old = localStorage.getItem(MENU_CACHE); localStorage.setItem(MENU_CACHE, text); } catch {}
    if (dishes.length && old === text) return;
    applyMenu(list);
    if (!list.length) menuError = "The online menu is empty right now. Please check back soon.";
    menuSubs.forEach((f) => f());
  }).catch((err) => {
    if (dishes.length) return; // keep showing the remembered menu; checkout re-checks everything
    menuError = err.message;
    menuSubs.forEach((f) => f());
  });
}
try { applyMenu(JSON.parse(localStorage.getItem(MENU_CACHE)) || []); } catch { dishes = []; menuCats = []; }

/* Hearts: dishes saved to the customer's favourites. */
const favs = {
  ids: new Set(),
  paint(scope = document) {
    $$("[data-fav]", scope).forEach((b) => b.setAttribute("aria-pressed", String(favs.ids.has(b.dataset.fav))));
  },
  load() {
    const API = window.GossipAPI;
    if (API && API.isCustomer()) API.myFavourites().then((l) => { favs.ids = new Set(l.map((m) => m._id)); favs.paint(); }).catch(() => {});
  },
  async toggle(btn) {
    const API = window.GossipAPI;
    if (!API.isCustomer()) { location.href = "login.html?next=menu.html&msg=favourites"; return; }
    const id = btn.dataset.fav;
    const on = !favs.ids.has(id);
    btn.disabled = true;
    try {
      await (on ? API.addFavourite(id) : API.removeFavourite(id));
      on ? favs.ids.add(id) : favs.ids.delete(id);
      notify(on ? "Saved to your favourites" : "Removed from your favourites");
    } catch (err) { notify(err.message); }
    btn.disabled = false;
    favs.paint();
  },
};
const heartBtn = (p) => `<button type="button" data-fav="${escapeHtml(p.id)}" class="heart-btn" aria-pressed="${favs.ids.has(p.id)}" aria-label="Save ${escapeHtml(p.name)} to favourites"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5S3.5 15.6 3.5 9.3A4.8 4.8 0 0 1 12 6.3a4.8 4.8 0 0 1 8.5 3c0 6.3-8.5 11.2-8.5 11.2Z"/></svg></button>`;
/** Has a real price and is available, so it can go in the cart. */
const isOrderable = (x) => x.available && x.price !== null;

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const EASE_INOUT = "cubic-bezier(0.76, 0, 0.24, 1)";
const SPRING = "cubic-bezier(0.34, 1.56, 0.64, 1)";
const CREAM = "#FFF0DA";
const BURGUNDY = "#942D43";
const ESPRESSO = "#38231F";
const SAGE = "#DCDDBD";

const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = () => matchMedia("(hover: hover) and (pointer: fine)").matches;

/** Image path: ids starting with "/" are files in images/, anything else is a photo in images/photos. */
const img = (id) => (/^(https?:)?\/\//.test(id) || id.startsWith("data:") ? id : id.startsWith("/") ? "images" + id : `images/photos/${id}.webp`);
const rupee = (n) => "₹" + n.toLocaleString("en-IN");
const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/** Price text: "₹129", "from ₹99" for sized items, or the price label. */
function priceText(p, short = false) {
  if (p.price == null) return p.priceLabel || "—";
  if (p.sizes && p.sizes.length > 1) return `${short ? "" : "from "}${rupee(p.price)}`;
  return rupee(p.price);
}

/** Runs an animation unless the visitor prefers reduced motion. Returns the Animation (or null). */
function animate(el, frames, opts) {
  if (!el) return null;
  if (reducedMotion()) {
    const last = frames[frames.length - 1];
    if (opts && opts.fill && opts.fill !== "none") Object.assign(el.style, last);
    return null;
  }
  return el.animate(frames, opts);
}

/* Icons (Lucide, ISC licence) */
const ICONS = {"shopping-bag": "<path d=\"M16 10a4 4 0 0 1-8 0\"/><path d=\"M3.103 6.034h17.794\"/><path d=\"M3.4 5.467a2 2 0 0 0-.4 1.2V20a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6.667a2 2 0 0 0-.4-1.2l-2-2.667A2 2 0 0 0 17 2H7a2 2 0 0 0-1.6.8z\"/>", "arrow-right": "<path d=\"M5 12h14\"/><path d=\"m12 5 7 7-7 7\"/>", "arrow-left": "<path d=\"m12 19-7-7 7-7\"/><path d=\"M19 12H5\"/>", "arrow-up-right": "<path d=\"M7 7h10v10\"/><path d=\"M7 17 17 7\"/>", "minus": "<path d=\"M5 12h14\"/>", "plus": "<path d=\"M5 12h14\"/><path d=\"M12 5v14\"/>", "x": "<path d=\"M18 6 6 18\"/><path d=\"m6 6 12 12\"/>", "check": "<path d=\"M20 6 9 17l-5-5\"/>", "trash": "<path d=\"M10 11v6\"/><path d=\"M14 11v6\"/><path d=\"M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6\"/><path d=\"M3 6h18\"/><path d=\"M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2\"/>", "chevron-left": "<path d=\"m15 18-6-6 6-6\"/>", "chevron-right": "<path d=\"m9 18 6-6-6-6\"/>", "map-pin": "<path d=\"M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0\"/><circle cx=\"12\" cy=\"10\" r=\"3\"/>", "phone": "<path d=\"M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384\"/>", "clock": "<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 6v6l4 2\"/>", "search": "<circle cx=\"11\" cy=\"11\" r=\"8\"/><path d=\"m21 21-4.3-4.3\"/>", "rotate-ccw": "<path d=\"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8\"/><path d=\"M3 3v5h5\"/>"};
function icon(name, cls = "", sw = 2) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" class="${cls}" aria-hidden="true">${ICONS[name]}</svg>`;
}

/** Indian veg / non-veg marker. */
function vegDot(veg, cls = "") {
  const label = veg ? "Vegetarian" : "Non-vegetarian";
  return `<span title="${label}" aria-label="${label}" class="inline-grid h-4 w-4 shrink-0 place-items-center rounded-[3px] border-2 bg-white ${veg ? "border-green-700" : "border-red-700"} ${cls}"><span class="h-1.5 w-1.5 rounded-full ${veg ? "bg-green-700" : "bg-red-700"}"></span></span>`;
}

/** Responsive real photograph that fills its (positioned) parent. Falls back to the alt text if it fails. */
function photo(id, alt, cls = "", eager = false) {
  // Items from the live (database) menu may have no picture: show a branded placeholder instead.
  if (!id) return `<span role="img" aria-label="${escapeHtml(alt || "")}" class="photo-fallback absolute inset-0 ${cls}">${escapeHtml(String(alt || "").trim().charAt(0).toUpperCase())}</span>`;
  return `<img data-photo src="${img(id)}" alt="${escapeHtml(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" draggable="false" class="absolute inset-0 h-full w-full object-cover ${cls}" />`;
}
document.addEventListener(
  "error",
  (e) => {
    const el = e.target;
    if (!(el instanceof HTMLImageElement) || !el.hasAttribute("data-photo")) return;
    const ph = document.createElement("div");
    ph.setAttribute("role", "img");
    ph.setAttribute("aria-label", el.alt);
    ph.className = "absolute inset-0 grid place-items-center bg-peach/60 p-3 text-center text-sm text-espresso/70";
    ph.textContent = el.alt;
    el.replaceWith(ph);
  },
  true,
);

/** Locks page scroll while an overlay is open (counts nested overlays). */
const scrollLock = (() => {
  let n = 0;
  return {
    on() { if (n++ === 0) document.body.style.overflow = "hidden"; },
    off() { if (n > 0 && --n === 0) document.body.style.overflow = ""; },
  };
})();

/* ═══════════════ STORE (cart) ═══════════════ */
const store = (() => {
  const KEY = "gossiphub-cart-v1";
  let lines = [];
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) lines = JSON.parse(raw);
  } catch {}
  const subs = new Set();
  const emit = () => {
    try { localStorage.setItem(KEY, JSON.stringify(lines)); } catch {}
    subs.forEach((f) => f());
  };
  return {
    introDone: false,
    get lines() { return lines; },
    get count() { return lines.reduce((s, l) => s + l.qty, 0); },
    get subtotal() { return lines.reduce((s, l) => s + l.qty * l.unitPrice, 0); },
    subscribe(f) { subs.add(f); },
    add(line, qty) {
      const hit = lines.find((l) => l.key === line.key);
      lines = hit ? lines.map((l) => (l.key === line.key ? { ...l, qty: l.qty + qty } : l)) : [...lines, { ...line, qty }];
      emit();
    },
    setQty(key, qty) {
      lines = qty <= 0 ? lines.filter((l) => l.key !== key) : lines.map((l) => (l.key === key ? { ...l, qty } : l));
      emit();
    },
    /** Changes fields of one line (note, resolved menu item, fresh price…). */
    update(key, patch) { lines = lines.map((l) => (l.key === key ? { ...l, ...patch } : l)); emit(); },
    remove(key) { lines = lines.filter((l) => l.key !== key); emit(); },
    /** Puts several lines in at once (used by reorder). */
    replace(next) { lines = next.map((l) => ({ ...l })); emit(); },
    clear() { lines = []; emit(); },
  };
})();

/* The cart is shared with the ordering page (customer.js), so there is one cart on the whole site.
   Lines from the live menu carry menuItemId + variantLabel (what the backend needs) and an optional note. */
function addLiveItem(item, variant, opts = {}) {
  if (!item || !item.available || !variant) return false;
  const qty = Math.max(1, Math.min(20, opts.qty || 1));
  const key = `m:${item._id}:${variant.label}`;
  store.add({
    key,
    menuItemId: item._id,
    variantLabel: variant.label,
    name: item.name,
    image: dishPhoto(item),
    size: item.variants.length > 1 ? variant.label : undefined,
    unitPrice: variant.price,
    veg: item.foodType,
    note: opts.note || "",
  }, qty);
  if (opts.note !== undefined) store.update(key, { note: opts.note });
  if (opts.from) flyToCart(opts.from, dishPhoto(item) ? img(dishPhoto(item)) : "images/logo-the.png");
  notify(`${item.name}${item.variants.length > 1 ? ` (${variant.label})` : ""} added`);
  return true;
}
window.GossipCart = {
  get lines() { return store.lines; },
  get count() { return store.count; },
  get subtotal() { return store.subtotal; },
  subscribe: (f) => store.subscribe(f),
  setQty: (k, q) => store.setQty(k, Math.min(20, q)),
  update: (k, patch) => store.update(k, patch),
  remove: (k) => store.remove(k),
  replace: (lines) => store.replace(lines),
  clear: () => store.clear(),
  addLiveItem,
  open: () => cartDrawer.open(),
  close: () => cartDrawer.close(),
};

/** A copy of the dish flies from where it was added into the cart icon. */
function flyToCart(from, src) {
  if (!from || reducedMotion()) return;
  const target = [$("#cart-btn")].find((el) => el && el.getBoundingClientRect().width > 0);
  if (!target) return;
  const a = from.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  const size = Math.min(96, Math.max(48, a.width * 0.5));
  const ghost = document.createElement("img");
  ghost.src = src;
  ghost.alt = "";
  Object.assign(ghost.style, {
    position: "fixed", left: `${a.left + a.width / 2 - size / 2}px`, top: `${a.top + a.height / 2 - size / 2}px`,
    width: `${size}px`, height: `${size}px`, borderRadius: "999px", objectFit: "cover", zIndex: "9999",
    pointerEvents: "none", boxShadow: "0 12px 30px rgba(56,35,31,.35)", border: "3px solid #FFF0DA",
  });
  document.body.appendChild(ghost);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top + b.height / 2 - (a.top + a.height / 2);
  const anim = ghost.animate(
    [
      { transform: "translate(0,0) scale(1)", opacity: 1 },
      { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 80}px) scale(.8)`, opacity: 1, offset: 0.5 },
      { transform: `translate(${dx}px, ${dy}px) scale(.2)`, opacity: 0.4 },
    ],
    { duration: 750, easing: "cubic-bezier(.5,0,.3,1)" },
  );
  anim.onfinish = () => ghost.remove();
}

function addProduct(p, opts = {}) {
  const size = opts.size || (p.sizes && p.sizes.length ? p.sizes[0] : undefined);
  const unit = size ? size.price : p.price;
  if (unit == null || !p.available) return;
  if (p.live) return addLiveItem(p.live, p.live.variants.find((v) => v.label === size.label), { qty: opts.qty, from: opts.from });
  const qty = opts.qty || 1;
  const showSize = size && p.sizes.length > 1;
  store.add({ key: `${p.id}${size ? `__${size.label}` : ""}`, productId: p.id, name: p.name, image: p.image, size: showSize ? size.label : undefined, unitPrice: unit }, qty);
  const fromImg = opts.from && opts.from.querySelector ? opts.from.querySelector("img") : null;
  flyToCart(opts.from, fromImg ? fromImg.currentSrc || fromImg.src : img(p.image));
  notify(`${p.name}${showSize ? ` (${size.label})` : ""} added`);
}

function addCombo(combo, from) {
  store.add({ key: `combo__${combo.parts.map((p) => p.id).join("+")}`, productId: "combo", name: "Your Combo", image: combo.image, unitPrice: combo.total, parts: combo.parts.map((p) => p.name) }, 1);
  flyToCart(from, img(combo.image));
  notify("Your combo is in the cart");
}

/* ═══════════════ CART BUTTON + TOAST ═══════════════ */
const cartButton = {
  last: 0,
  init() {
    $("#cart-btn").addEventListener("click", () => cartDrawer.open());
    store.subscribe(() => this.render());
    this.render(true);
  },
  render(first = false) {
    const n = store.count;
    const btn = $("#cart-btn");
    btn.setAttribute("aria-label", `Open cart, ${n} item${n === 1 ? "" : "s"}`);
    const badge = $("#cart-badge");
    if (n > 0) {
      badge.textContent = n;
      const wasHidden = badge.hidden;
      badge.hidden = false;
      if (!first && (wasHidden || n !== this.last)) animate(badge, [{ transform: "scale(.4)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }], { duration: 380, easing: SPRING });
    } else badge.hidden = true;
    $("#mnav-cart-label").textContent = `View cart${n > 0 ? ` · ${n}` : ""}`;
    this.last = n;
  },
  bump() {
    animate($("#cart-bag"), [
      { transform: "translateY(0) scale(1)" },
      { transform: "translateY(-5px) scale(1.04)" },
      { transform: "translateY(0) scale(1.08)" },
      { transform: "translateY(-2px) scale(1.04)" },
      { transform: "translateY(0) scale(1)" },
    ], { duration: 550, easing: "ease-out" });
  },
};

const toast = (() => {
  let timer = null;
  let el = null;
  function hide() {
    if (!el) return;
    const old = el;
    el = null;
    const a = animate(old, [{ transform: "none", opacity: 1 }, { transform: "translateY(20px)", opacity: 0 }], { duration: 250, easing: "ease-in" });
    a ? (a.onfinish = () => old.remove()) : old.remove();
  }
  return {
    show(msg) {
      clearTimeout(timer);
      if (el) el.remove();
      el = document.createElement("button");
      el.type = "button";
      el.className = "pointer-events-auto flex items-center gap-2 rounded-full bg-espresso py-3 pl-3 pr-5 text-sm font-semibold text-cream shadow-2xl";
      el.innerHTML = `<span class="grid h-7 w-7 place-items-center rounded-full bg-terra text-espresso">${icon("check", "h-4 w-4")}</span>${escapeHtml(msg)} · <span class="underline underline-offset-2">View cart</span>`;
      el.addEventListener("click", () => cartDrawer.open());
      $("#toast-root").appendChild(el);
      animate(el, [{ transform: "translateY(-20px) scale(.9)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 400, easing: SPRING });
      timer = setTimeout(hide, 2200);
    },
  };
})();

function notify(msg) {
  toast.show(msg);
  cartButton.bump();
}

/* ═══════════════ CART DRAWER ═══════════════ */
const cartDrawer = (() => {
  const root = $("#cart-drawer");
  let isOpen = false;
  let lastFocus = null;

  function linesHtml() {
    return store.lines
      .map(
        (l) => `
      <li data-key="${escapeHtml(l.key)}" class="flex gap-3 rounded-[22px] bg-white p-3 shadow-sm">
        <span class="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-peach">${photo(l.image, "")}</span>
        <div class="flex min-w-0 flex-1 flex-col">
          <div class="flex items-start justify-between gap-2">
            <p class="font-bold leading-tight">${escapeHtml(l.name)}${l.size ? `<span class="ml-1 rounded-md bg-peach px-1.5 py-0.5 text-xs font-bold">${l.size}</span>` : ""}</p>
            <button data-act="remove" class="-m-2 grid h-9 w-9 shrink-0 place-items-center rounded-full text-espresso/50 transition hover:bg-cherry/10 hover:text-cherry" aria-label="Remove ${escapeHtml(l.name)}">${icon("trash", "h-4 w-4")}</button>
          </div>
          ${l.parts ? `<p class="mt-0.5 text-xs text-espresso/60">${escapeHtml(l.parts.join(" + "))}</p>` : ""}
          ${l.note ? `<p class="cart-note">“${escapeHtml(l.note)}”</p>` : ""}
          <div class="mt-auto flex items-center justify-between pt-2">
            <div class="flex h-9 items-center rounded-full bg-cream ring-1 ring-espresso/10">
              <button data-act="dec" class="grid h-9 w-9 place-items-center" aria-label="Decrease ${escapeHtml(l.name)}">${icon("minus", "h-3.5 w-3.5")}</button>
              <span class="w-6 text-center text-sm font-bold">${l.qty}</span>
              <button data-act="inc" class="grid h-9 w-9 place-items-center" aria-label="Increase ${escapeHtml(l.name)}">${icon("plus", "h-3.5 w-3.5")}</button>
            </div>
            <span class="price font-display text-lg text-cherry">${rupee(l.unitPrice * l.qty)}</span>
          </div>
        </div>
      </li>`,
      )
      .join("");
  }

  function bodyHtml() {
    const n = store.count;
    const head = `
      <header class="flex items-center justify-between border-b border-espresso/10 px-5 py-4 sm:px-6">
        <div>
          <h2 id="cart-title" class="font-display text-2xl uppercase">Your cart</h2>
          <p class="text-sm text-espresso/60">${n} item${n === 1 ? "" : "s"}</p>
        </div>
        <button data-act="close" class="grid h-11 w-11 place-items-center rounded-full bg-white ring-1 ring-espresso/10 transition hover:bg-espresso hover:text-cream" aria-label="Close cart">${icon("x", "h-5 w-5")}</button>
      </header>`;
    if (!store.lines.length)
      return `${head}
      <div class="flex flex-1 flex-col items-center justify-center p-8 text-center">
        <div class="cart-empty-icon grid h-24 w-24 place-items-center rounded-full bg-peach">${icon("shopping-bag", "h-10 w-10 text-cherry")}</div>
        <p class="mt-5 font-display text-2xl uppercase">Nothing to gossip about yet</p>
        <p class="mt-2 max-w-[28ch] text-espresso/60">Your cart is empty. Find something delicious on the menu.</p>
        <a href="menu.html" data-act="close" class="btn btn-primary mt-6">Browse the menu</a>
      </div>`;
    return `${head}
      <ul class="flex-1 space-y-3 overflow-y-auto px-5 py-4 sm:px-6">${linesHtml()}</ul>
      <footer class="border-t border-espresso/10 bg-white/60 px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4 sm:px-6">
        <dl class="space-y-1.5">
          <div class="flex justify-between text-espresso/70"><dt>Subtotal</dt><dd>${rupee(store.subtotal)}</dd></div>
          <div class="flex justify-between text-xl font-bold"><dt>Total</dt><dd class="price font-display text-cherry">${rupee(store.subtotal)}</dd></div>
        </dl>
        <a href="order.html#checkout" data-act="checkout" class="btn btn-primary btn-lg mt-4 w-full justify-between"><span>Checkout</span>${icon("arrow-right", "h-5 w-5")}</a>
        <p class="mt-2 text-center text-xs text-espresso/60">Dine-in, pre-order for pickup or hostel delivery.</p>
        <button data-act="clear" class="mt-3 w-full rounded-full py-2 text-sm font-semibold text-espresso/60 hover:text-cherry">Clear cart</button>
      </footer>`;
  }

  function render() {
    if (!isOpen) return;
    const aside = $("aside", root);
    const scroll = $("ul", aside);
    const top = scroll ? scroll.scrollTop : 0;
    aside.innerHTML = bodyHtml();
    const ul = $("ul", aside);
    if (ul) ul.scrollTop = top;
  }

  function onKey(e) {
    if (e.key === "Escape") close();
  }

  function open() {
    if (isOpen) return;
    isOpen = true;
    lastFocus = document.activeElement;
    root.innerHTML = `
      <div class="fixed inset-0 z-[90]" role="dialog" aria-modal="true" aria-labelledby="cart-title">
        <div data-act="close" class="cart-backdrop absolute inset-0 bg-espresso/60 backdrop-blur-sm"></div>
        <aside class="absolute inset-y-0 right-0 flex w-full flex-col bg-cream shadow-2xl sm:w-[440px] sm:rounded-l-[32px]"></aside>
      </div>`;
    render();
    const aside = $("aside", root);
    animate($(".cart-backdrop", root), [{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
    animate(aside, [{ transform: "translateX(100%)" }, { transform: "none" }], { duration: 520, easing: EASE });
    const empty = $(".cart-empty-icon", root);
    animate(empty, [{ transform: "scale(.6) rotate(-10deg)" }, { transform: "none" }], { duration: 500, easing: SPRING });
    scrollLock.on();
    setTimeout(() => { const b = $('[aria-label="Close cart"]', root); b && b.focus(); }, 50);
    window.addEventListener("keydown", onKey);
  }

  function close() {
    if (!isOpen) return;
    isOpen = false;
    window.removeEventListener("keydown", onKey);
    scrollLock.off();
    const wrap = root.firstElementChild;
    animate($(".cart-backdrop", root), [{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: "forwards" });
    const a = animate($("aside", root), [{ transform: "none" }, { transform: "translateX(100%)" }], { duration: 380, easing: "cubic-bezier(.4,0,1,1)", fill: "forwards" });
    const done = () => { if (!isOpen && wrap && wrap.parentNode) wrap.remove(); };
    a ? (a.onfinish = done) : done();
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  root.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-act]");
    if (!btn) return;
    const act = btn.dataset.act;
    const li = btn.closest("li[data-key]");
    const key = li && li.dataset.key;
    const line = key && store.lines.find((l) => l.key === key);
    if (act === "close") close();
    else if (act === "checkout" && document.body.dataset.page === "order") {
      // already on the ordering page: just close the drawer and jump to the checkout panel
      e.preventDefault();
      close();
      window.dispatchEvent(new CustomEvent("gossip:checkout"));
    }
    else if (act === "clear") store.clear();
    else if (act === "remove" && line) {
      const a = animate(li, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateX(60px)" }], { duration: 250, fill: "forwards" });
      a ? (a.onfinish = () => store.remove(key)) : store.remove(key);
    } else if (act === "dec" && line) store.setQty(key, line.qty - 1);
    else if (act === "inc" && line) store.setQty(key, line.qty + 1);
  });
  store.subscribe(render);
  return { open, close };
})();

/* ═══════════════ BOTTOM CART BAR (Zomato-style) ═══════════════
   A compact fixed bar that shows the item count + total and opens the cart drawer.
   It reads everything from `store`, so it updates on add / remove / quantity changes,
   and it is hidden whenever the cart is empty. Built here so every page gets it. */
const cartBar = (() => {
  let el = null;
  let visible = false;
  let outAnim = null;
  let lastCount = 0;
  let lastTotal = 0;

  function build() {
    el = document.createElement("div");
    el.id = "cart-bar";
    el.className = "cart-bar";
    el.hidden = true;
    el.setAttribute("role", "region");
    el.setAttribute("aria-label", "Cart summary");
    el.innerHTML = `
      <button type="button" class="cart-bar__btn" data-cart-bar>
        <span class="cart-bar__bag" aria-hidden="true">${icon("shopping-bag", "cart-bar__ico", 1.9)}</span>
        <span class="cart-bar__info">
          <span class="cart-bar__count" data-cb-count></span>
          <span class="cart-bar__total price" data-cb-total></span>
        </span>
        <span class="cart-bar__cta">View Cart${icon("chevron-right", "cart-bar__chev", 2.4)}</span>
      </button>`;
    el.querySelector("[data-cart-bar]").addEventListener("click", () => cartDrawer.open());
    document.body.appendChild(el);
  }

  function show() {
    if (outAnim) { outAnim.cancel(); outAnim = null; }
    if (visible) return;
    visible = true;
    el.hidden = false;
    document.body.classList.add("has-cart-bar");
    animate(el, [{ transform: "translateY(130%)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 480, easing: SPRING });
  }

  function hide() {
    if (!visible) return;
    visible = false;
    document.body.classList.remove("has-cart-bar");
    const a = reducedMotion()
      ? null
      : el.animate([{ transform: "none", opacity: 1 }, { transform: "translateY(130%)", opacity: 0 }], { duration: 280, easing: "cubic-bezier(.4,0,1,1)", fill: "forwards" });
    if (a) {
      outAnim = a;
      a.onfinish = () => { outAnim = null; if (!visible) el.hidden = true; };
    } else el.hidden = true;
  }

  function render() {
    const n = store.count;
    const total = store.subtotal;
    if (n <= 0) { hide(); lastCount = 0; lastTotal = 0; return; }
    const countEl = $("[data-cb-count]", el);
    const totalEl = $("[data-cb-total]", el);
    countEl.textContent = `${n} item${n === 1 ? "" : "s"}`;
    totalEl.textContent = rupee(total);
    $("[data-cart-bar]", el).setAttribute("aria-label", `View cart, ${n} item${n === 1 ? "" : "s"}, total ${rupee(total)}`);
    const wasVisible = visible;
    show();
    if (wasVisible && (n !== lastCount || total !== lastTotal)) {
      animate(totalEl, [{ transform: "translateY(6px)", opacity: 0.2 }, { transform: "none", opacity: 1 }], { duration: 320, easing: EASE });
    }
    lastCount = n;
    lastTotal = total;
  }

  return {
    init() {
      build();
      store.subscribe(render);
      render();
      // Slides away once the footer reaches it, so the footer needs no empty space underneath.
      const footer = $("#site-footer");
      if (footer && "IntersectionObserver" in window) {
        document.body.classList.add("cart-bar-yields");
        new IntersectionObserver(([e]) => el.classList.toggle("is-away", e.isIntersecting), { rootMargin: "0px 0px -72px 0px" }).observe(footer);
      }
    },
  };
})();

/* ═══════════════ PRODUCT PANEL (dish details) ═══════════════ */
const productPanel = (() => {
  const root = $("#product-panel");
  let p = null;
  let size;
  let qty = 1;
  let lastFocus = null;

  const unit = () => (size ? size.price : p ? p.price : null);

  function refresh() {
    const sized = p.sizes && p.sizes.length > 1;
    $("[data-pp-price]", root).textContent = unit() != null ? rupee(unit()) : priceText(p);
    if (sized) $$("[data-size]", root).forEach((lab) => {
      const on = lab.dataset.size === size.label;
      lab.className = `cursor-pointer rounded-2xl border-2 p-3 text-center transition ${on ? "border-cherry bg-cherry text-cream" : "border-espresso/15 bg-white hover:border-espresso/40"}`;
      $("input", lab).checked = on;
    });
    const q = $("[data-pp-qty]", root);
    if (q) {
      q.textContent = qty;
      $("[data-pp-total]", root).textContent = unit() != null ? rupee(unit() * qty) : "";
    }
  }

  function onKey(e) {
    if (e.key === "Escape") close();
  }

  function open(product) {
    if (p) close(true);
    p = product;
    size = p.sizes ? p.sizes[0] : undefined;
    qty = 1;
    lastFocus = document.activeElement;
    const sized = p.sizes && p.sizes.length > 1;
    root.innerHTML = `
      <div class="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-labelledby="pp-title">
        <div data-pp-close class="pp-backdrop absolute inset-0 bg-espresso/60 backdrop-blur-sm"></div>
        <div class="pp-sheet ${p.live && !p.image ? "pp-sheet--plain" : ""} relative grid max-h-[92svh] w-full max-w-4xl overflow-y-auto rounded-t-[32px] bg-cream shadow-2xl sm:rounded-[32px] md:grid-cols-2 md:overflow-hidden">
          <div data-pp-photo class="relative aspect-[4/3] bg-peach md:aspect-auto md:min-h-[480px]">
            <div class="pp-photo-in absolute inset-0">${photo(p.image, p.alt, "", true)}</div>
            <span class="absolute left-4 top-4 rounded-full bg-cream/95 px-3 py-1 text-xs font-semibold">${escapeHtml(categoryName(p.category))}</span>
            ${p.live ? `<span class="pp-heart">${heartBtn(p)}</span>` : ""}
          </div>
          <div class="flex flex-col p-6 md:overflow-y-auto md:p-8">
            <div class="pp-line flex items-start justify-between gap-4">
              <div class="flex items-start gap-2">
                ${dietDot(p, "mt-2")}
                <h3 id="pp-title" class="font-display text-[clamp(1.6rem,4vw,2.2rem)] uppercase leading-[1]">${escapeHtml(p.name)}</h3>
              </div>
              <button data-pp-close class="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white ring-1 ring-espresso/10 transition hover:bg-espresso hover:text-cream" aria-label="Close">${icon("x", "h-5 w-5")}</button>
            </div>
            <p class="pp-line mt-3 text-lg text-espresso/70">${escapeHtml(p.description)}</p>
            <p data-pp-price class="pp-line price mt-4 font-display text-3xl text-cherry"></p>
            ${
              sized
                ? `<fieldset class="pp-line mt-6">
                <legend class="mb-2 text-sm font-bold">Choose an option</legend>
                <div class="grid ${p.sizes.length === 3 ? "grid-cols-3" : "grid-cols-2"} gap-2">
                  ${p.sizes.map((s) => `<label data-size="${escapeHtml(s.label)}"><input type="radio" name="size" class="sr-only" /><span class="block font-bold">${escapeHtml(s.label)}</span><span class="text-sm font-semibold">₹${s.price}</span></label>`).join("")}
                </div>
              </fieldset>`
                : ""
            }
            ${
              isOrderable(p)
                ? `<div class="pp-line mt-auto pt-8">
                <div class="flex items-center gap-3">
                  <div class="flex h-14 items-center rounded-full bg-white ring-1 ring-espresso/10">
                    <button data-pp-dec class="grid h-14 w-12 place-items-center" aria-label="Decrease quantity">${icon("minus", "h-4 w-4")}</button>
                    <span data-pp-qty class="w-8 text-center text-lg font-bold" aria-live="polite">1</span>
                    <button data-pp-inc class="grid h-14 w-12 place-items-center" aria-label="Increase quantity">${icon("plus", "h-4 w-4")}</button>
                  </div>
                  <button data-pp-add class="btn btn-primary btn-lg flex-1 justify-between active:scale-95"><span>Add to cart</span><span data-pp-total></span></button>
                </div>
              </div>`
                : `<p class="pp-line mt-auto rounded-2xl bg-peach/50 p-4 pt-4 text-sm text-espresso/80">${!p.available ? "Sold out right now." : p.priceLabel === "MRP" ? "Sold at printed MRP — ask at the counter." : "Price not listed yet — ask at the counter."}</p>`
            }
          </div>
        </div>
      </div>`;
    refresh();
    animate($(".pp-backdrop", root), [{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
    animate($(".pp-sheet", root), [{ transform: "translateY(100%)", opacity: 0.5 }, { transform: "none", opacity: 1 }], { duration: 600, easing: EASE });
    animate($(".pp-photo-in", root), [{ transform: "scale(1.18) rotate(-2deg)", opacity: 0.4 }, { transform: "none", opacity: 1 }], { duration: 900, easing: EASE });
    $$(".pp-line", root).forEach((el, i) =>
      animate(el, [{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }], { duration: 550, delay: 140 + i * 70, easing: EASE, fill: "backwards" }),
    );
    scrollLock.on();
    setTimeout(() => { const b = $('[aria-label="Close"]', root); b && b.focus(); }, 50);
    window.addEventListener("keydown", onKey);
  }

  function close(instant = false) {
    if (!p) return;
    p = null;
    window.removeEventListener("keydown", onKey);
    scrollLock.off();
    const wrap = root.firstElementChild;
    if (instant) { wrap && wrap.remove(); return; }
    animate($(".pp-backdrop", root), [{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: "forwards" });
    const a = animate($(".pp-sheet", root), [{ transform: "none", opacity: 1 }, { transform: "translateY(100%)", opacity: 0 }], { duration: 400, easing: "cubic-bezier(.4,0,1,1)", fill: "forwards" });
    const done = () => { if (wrap && wrap.parentNode) wrap.remove(); };
    a ? (a.onfinish = done) : done();
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  root.addEventListener("click", (e) => {
    if (!p) return;
    const t = e.target;
    if (t.closest("[data-pp-close]")) return close();
    const heart = t.closest("[data-fav]");
    if (heart) return favs.toggle(heart);
    const lab = t.closest("[data-size]");
    if (lab) {
      size = p.sizes.find((s) => s.label === lab.dataset.size);
      e.preventDefault();
      return refresh();
    }
    if (t.closest("[data-pp-dec]")) { qty = Math.max(1, qty - 1); return refresh(); }
    if (t.closest("[data-pp-inc]")) { qty = Math.min(20, qty + 1); return refresh(); }
    if (t.closest("[data-pp-add]")) {
      addProduct(p, { size, qty, from: $("[data-pp-photo]", root) });
      close();
    }
  });
  return { open, close };
})();
/** Showcase dishes open their live twin; if the live menu has none, the visitor goes to the menu. */
const openProduct = (p) => { const d = liveMatch(p); d ? productPanel.open(d) : goToMenu(); };

/* ═══════════════ SCROLL REVEALS ═══════════════ */
/** Fade-and-rise once, when an element scrolls into view. Elements: [data-reveal] (y 28) and [data-fadeup] (y 32). */
function initReveals(scope = document) {
  const items = $$("[data-reveal]:not([data-revealed]), [data-fadeup]:not([data-revealed])", scope);
  if (!items.length) return;
  if (reducedMotion() || !("IntersectionObserver" in window)) return items.forEach((el) => el.setAttribute("data-revealed", ""));
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        e.target.setAttribute("data-revealed", "");
      }),
    { rootMargin: "0px 0px -10% 0px" },
  );
  items.forEach((el) => {
    el.style.setProperty("--rd", `${parseFloat(el.dataset.delay || 0)}s`);
    io.observe(el);
  });
}

/* ═══════════════ HEADER ═══════════════ */
/* Class sets swapped when the page scrolls (header shrinks into a floating pill). */
const NAV_FULL = "mt-0 h-[84px] max-w-[1320px] rounded-none pl-1 pr-1 sm:pl-2 sm:pr-2".split(" ");
const NAV_COMPACT = "mt-2 h-[62px] max-w-[1120px] rounded-full pl-4 pr-2 backdrop-blur-xl backdrop-saturate-150 sm:mt-3 sm:pl-5".split(" ");
const LOGO_FULL = "h-[62px] sm:h-[68px]".split(" ");
const LOGO_COMPACT = ["h-[46px]"];

const nav = (() => {
  const navEl = $("#main-nav");
  const logo = $("#nav-logo-img");
  const ul = $("#nav-links");
  const hoverPill = $("#nav-hover");
  const activeMark = $("#nav-active");
  const links = $$("#nav-links a[data-route-link]");
  let active = "home";
  let hovered = null;
  let scrolled = false;
  let compact = null;
  let markPlaced = false;

  function setCompact(c) {
    if (c === compact) return;
    compact = c;
    navEl.classList.remove(...(c ? NAV_FULL : NAV_COMPACT));
    navEl.classList.add(...(c ? NAV_COMPACT : NAV_FULL));
    logo.classList.remove(...(c ? LOGO_FULL : LOGO_COMPACT));
    logo.classList.add(...(c ? LOGO_COMPACT : LOGO_FULL));
    $("#site-header").classList.toggle("is-compact", c); // used by the compact-height CSS
    navEl.style.backgroundColor = c ? `${CREAM}c7` : "transparent";
    navEl.style.boxShadow = c ? `0 14px 36px -18px rgba(56,35,31,.45), inset 0 0 0 1px rgba(255,255,255,.6), 0 0 0 1px ${ESPRESSO}0f` : "none";
    // the links move while the bar resizes: keep the markers on them
    const t0 = performance.now();
    const follow = () => {
      place();
      if (performance.now() - t0 < 600) requestAnimationFrame(follow);
    };
    requestAnimationFrame(follow);
  }
  // header scrolls with the page: always the full bar, never the floating pill
  const update = () => setCompact(false);

  /* A link's position inside the markers' container. Summed through every offset parent, because
     while the header's links slide in (a transform on each <li>) the <li> becomes the offset parent. */
  function posOf(el) {
    const box = activeMark.offsetParent;
    let left = 0, top = 0;
    for (let n = el; n && n !== box; n = n.offsetParent) { left += n.offsetLeft; top += n.offsetTop; }
    return { left, top };
  }

  function place() {
    const a = links.find((l) => l.dataset.routeLink === active);
    activeMark.style.visibility = a ? "" : "hidden"; // pages without a nav link (login, account)
    if (a && ul.offsetParent !== null) {
      const p = posOf(a);
      const x = p.left + a.offsetWidth / 2 - 14;
      const y = p.top + a.offsetHeight - 1;
      activeMark.style.transform = `translate(${x}px, ${y}px)`;
      if (!markPlaced) {
        markPlaced = true;
        activeMark.style.transition = "none";
        requestAnimationFrame(() => (activeMark.style.transition = ""));
      }
    }
    const h = links.find((l) => l.dataset.routeLink === hovered);
    if (h) {
      const p = posOf(h);
      hoverPill.style.transform = `translate(${p.left}px, ${p.top}px)`;
      hoverPill.style.width = `${h.offsetWidth}px`;
      hoverPill.style.height = `${h.offsetHeight}px`;
    }
    hoverPill.style.opacity = h ? "1" : "0";
  }

  function paint() {
    links.forEach((a) => {
      const isActive = a.dataset.routeLink === active;
      const lit = hovered ? hovered === a.dataset.routeLink : isActive;
      a.style.color = isActive ? BURGUNDY : lit ? ESPRESSO : `${ESPRESSO}b3`;
      isActive ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
    });
    place();
  }

  function setHover(r) {
    const first = !hovered && r;
    hovered = r;
    if (first) {
      // appear in place, then glide between links
      hoverPill.style.transition = "opacity .2s";
      place();
      requestAnimationFrame(() => (hoverPill.style.transition = ""));
    }
    paint();
  }

  links.forEach((a) => {
    a.addEventListener("mouseenter", () => setHover(a.dataset.routeLink));
    a.addEventListener("focus", () => setHover(a.dataset.routeLink));
    a.addEventListener("blur", () => setHover(null));
  });
  ul.addEventListener("mouseleave", () => setHover(null));

  window.addEventListener("scroll", () => {
    const s = window.scrollY > 24;
    if (s !== scrolled) {
      scrolled = s;
      update();
    }
  }, { passive: true });
  window.addEventListener("resize", place);
  document.fonts && document.fonts.ready.then(place);

  return {
    init() {
      scrolled = window.scrollY > 24;
      update();
      paint();
    },
    setActive(r) {
      active = r;
      paint();
    },
    update,
  };
})();

/* ═══════════════ MOBILE MENU ═══════════════ */
const mobileNav = (() => {
  const el = $("#mobile-nav");
  const burger = $("#burger");
  const top = $(".burger-top", burger);
  const bot = $(".burger-bot", burger);
  let open = false;
  let anim = null;

  function paintBurger() {
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    burger.setAttribute("aria-expanded", String(open));
    top.style.transform = open ? "translateY(5px) rotate(45deg)" : "none";
    bot.style.transform = open ? "translateY(-5px) rotate(-45deg)" : "none";
    bot.style.width = open ? "20px" : "13px";
  }

  function setActive(r) {
    $$("a[data-route-link]", el).forEach((a) => {
      const on = a.dataset.routeLink === r;
      a.style.color = on ? BURGUNDY : ESPRESSO;
      on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
      $(".mnav-dot", a).style.display = on ? "" : "none";
      $(".mnav-arrow", a).style.display = on ? "none" : "";
    });
  }

  function show() {
    if (open) return;
    open = true;
    paintBurger();
    nav.update();
    scrollLock.on();
    if (anim) anim.cancel();
    el.hidden = false;
    anim = animate(el, [{ clipPath: "inset(0% 0% 100% 0% round 0 0 40px 40px)" }, { clipPath: "inset(0% 0% 0% 0% round 0 0 0px 0px)" }], { duration: 600, easing: EASE_INOUT });
    $$(".mnav-item", el).forEach((li, i) =>
      animate(li, [{ opacity: 0, transform: "translateY(24px)" }, { opacity: 1, transform: "none" }], { duration: 550, delay: 200 + i * 60, easing: EASE, fill: "backwards" }),
    );
    animate($(".mnav-foot", el), [{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: 550, fill: "backwards" });
  }

  function hide() {
    if (!open) return;
    open = false;
    paintBurger();
    nav.update();
    scrollLock.off();
    if (anim) anim.cancel();
    $$(".mnav-item", el).forEach((li) => animate(li, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(12px)" }], { duration: 150, fill: "forwards" }));
    anim = animate(el, [{ clipPath: "inset(0% 0% 0% 0% round 0 0 0px 0px)" }, { clipPath: "inset(0% 0% 100% 0% round 0 0 40px 40px)" }], { duration: 600, easing: EASE_INOUT });
    const done = () => {
      if (open) return;
      el.hidden = true;
      $$(".mnav-item", el).forEach((li) => li.getAnimations().forEach((a) => a.cancel()));
    };
    anim ? (anim.onfinish = done) : done();
  }

  burger.addEventListener("click", () => (open ? hide() : show()));
  $("#mnav-cart").addEventListener("click", () => {
    hide();
    cartDrawer.open();
  });
  window.addEventListener("keydown", (e) => e.key === "Escape" && hide());
  window.addEventListener("resize", () => window.innerWidth >= 768 && hide());
  paintBurger();
  return { isOpen: () => open, close: hide, setActive };
})();

/* ═══════════════ PAGES (index.html, about.html, menu.html, gallery.html, contact.html) ═══════════════
   Each page's <body data-page="…"> says which page it is. */
const PAGES = { home: "index.html", about: "about.html", menu: "menu.html", gallery: "gallery.html", contact: "contact.html", order: "order.html", account: "account.html", login: "login.html" };
const routeHooks = {}; // page → { enter() }

const router = (() => {
  const current = PAGES[document.body.dataset.page] ? document.body.dataset.page : "home";
  return {
    start() {
      // Old single-page links (index.html#/menu …) from bookmarks go to the new page file.
      const old = location.hash.replace(/^#\/?/, "").replace(/\/+$/, "").toLowerCase();
      if (PAGES[old] && old !== current) return location.replace(PAGES[old]);
      if (old === "" && location.hash) history.replaceState(null, "", location.pathname + location.search);
      nav.setActive(current);
      mobileNav.setActive(current);
      const page = $(`.route[data-route="${current}"]`);
      // Each page fades up into place.
      animate(page, [{ opacity: 0, transform: "translateY(18px)" }, { opacity: 1, transform: "none" }], { duration: 600, easing: EASE });
      const title = $(".page-hero-title", page);
      animate(title, [{ transform: "translateY(105%)" }, { transform: "none" }], { duration: 900, delay: 100, easing: EASE, fill: "backwards" });
      if (routeHooks[current] && routeHooks[current].enter) routeHooks[current].enter();
    },
    get current() { return current; },
  };
})();

/* Buttons that navigate: <button data-go="menu.html"> */
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-go]");
  if (b) location.href = b.dataset.go;
});

/* Magnetic buttons lean toward the pointer (fine pointers only). */
function initMagnetic() {
  $$("[data-magnetic]").forEach((b) => {
    let x = 0, y = 0, tx = 0, ty = 0, raf = 0;
    const tick = () => {
      x += (tx - x) * 0.18;
      y += (ty - y) * 0.18;
      b.style.translate = `${x.toFixed(2)}px ${y.toFixed(2)}px`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.05 ? requestAnimationFrame(tick) : 0;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
    b.addEventListener("pointermove", (e) => {
      if (!finePointer()) return;
      const r = b.getBoundingClientRect();
      tx = (e.clientX - r.left - r.width / 2) * 0.25;
      ty = (e.clientY - r.top - r.height / 2) * 0.35;
      kick();
    });
    b.addEventListener("pointerleave", () => { tx = 0; ty = 0; kick(); });
  });
}

/* ═══════════════ INTRO ═══════════════ */
/* Timeline (seconds) — the CSS animations in style.css use the same numbers. */
const T = { neon: 2.25, out: 3.35, done: 3.6 };

const intro = (() => {
  const SEEN = "gossiphub-intro-seen";
  const el = $("#gh-intro");
  let finished = false;
  const timers = [];
  let raf = 0;

  function markSeen() {
    try { sessionStorage.setItem(SEEN, "1"); } catch {}
  }

  function finish() {
    if (finished) return;
    finished = true;
    timers.forEach(clearTimeout);
    cancelAnimationFrame(raf);
    markSeen();
    document.documentElement.style.overflow = "";
    el.classList.add("is-leaving"); // curtains lift (style.css)
    setTimeout(() => el.remove(), reducedMotion() ? 0 : 1100);
    setIntroDone();
  }

  function start() {
    if (!el) { setIntroDone(); return; } // pages without the intro (ordering, account…)
    let seen = false;
    try { seen = sessionStorage.getItem(SEEN) === "1"; } catch {}
    if (seen || document.documentElement.classList.contains("intro-seen")) {
      el.remove();
      setIntroDone();
      return;
    }
    const rm = reducedMotion();
    if (rm) el.classList.add("intro-rm");
    el.classList.add("is-playing");
    document.documentElement.style.overflow = "hidden";
    const out = rm ? 0.9 : T.out;
    const done = rm ? 1.1 : T.done;

    // "spilling the tea… 0–100%" counter, eased like the original timeline
    const pct = $("#intro-pct");
    const bar = $("#intro-bar");
    const t0 = performance.now() + 150;
    const dur = (out - 0.15) * 1000;
    const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const tick = (now) => {
      const t = Math.min(1, Math.max(0, (now - t0) / dur));
      const v = ease(t) * 100;
      pct.textContent = `${Math.round(v)}%`;
      bar.style.transform = `scaleX(${v / 100})`;
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    // letters have landed: drop the clipping so the neon glow isn't cut off, then flicker
    timers.push(setTimeout(() => {
      $$(".intro-line", el).forEach((l) => l.classList.remove("overflow-hidden"));
      el.classList.add("is-landed");
    }, (rm ? 0.8 : T.neon) * 1000));
    timers.push(setTimeout(() => el.classList.add("is-out"), out * 1000));
    timers.push(setTimeout(finish, done * 1000));

    $("#intro-skip").addEventListener("click", finish);
    window.addEventListener("keydown", (e) => e.key === "Escape" && finish());
  }
  return { start };
})();

const introListeners = [];
function onIntroDone(f) {
  store.introDone ? f() : introListeners.push(f);
}
function setIntroDone() {
  if (store.introDone) return;
  store.introDone = true;
  // next frame, so the header/hero transitions start from their hidden state
  requestAnimationFrame(() => requestAnimationFrame(() => {
    document.documentElement.classList.add("intro-done");
    headerEntrance();
    introListeners.splice(0).forEach((f) => f());
  }));
}

/* Header drops in once the intro has finished: bar, logo, links, then the cart. */
function headerEntrance() {
  animate($("#site-header"), [{ opacity: 0, transform: "translateY(-24px)" }, { opacity: 1, transform: "none" }], { duration: 800, delay: 150, easing: EASE, fill: "backwards" });
  animate($(".nav-logo"), [{ opacity: 0, transform: "scale(.6) rotate(-8deg)" }, { opacity: 1, transform: "none" }], { duration: 700, delay: 300, easing: SPRING, fill: "backwards" });
  $$(".nav-link-item").forEach((li, i) =>
    animate(li, [{ opacity: 0, transform: "translateY(-12px)" }, { opacity: 1, transform: "none" }], { duration: 500, delay: 450 + i * 60, easing: EASE, fill: "backwards" }));
  animate($(".nav-right"), [{ opacity: 0, transform: "scale(.85)" }, { opacity: 1, transform: "none" }], { duration: 500, delay: 550, easing: EASE, fill: "backwards" });
}

/** Follows a moving target smoothly (a light spring), for pointer parallax. */
class Follow {
  constructor(k = 0.08) { this.v = 0; this.t = 0; this.k = k; }
  step() {
    this.v += (this.t - this.v) * this.k;
    if (Math.abs(this.t - this.v) < 0.0005) this.v = this.t;
    return this.v !== this.t;
  }
}

/* ═══════════════ HERO: FEATURED FOOD ═══════════════
   Real cut-outs (images/cutouts) popping out of a showcase card. */
const FEATURED = [
  {
    id: "cheesy-lover-burger", cutout: "images/cutouts/burger-cheesy.webp", label: "Cheesy Lover", accent: BURGUNDY,
    w: 62, bottom: 15, cx: 56,
    pieces: [
      { src: "images/cutouts/lettuce.webp", x: 18, y: 34, w: 13, r: -22, depth: 1 },
      { src: "images/cutouts/lettuce.webp", x: 88, y: 26, w: 11, r: 30, depth: 0.75, flip: true },
      { src: "images/cutouts/herb.webp", x: 92, y: 62, w: 7, r: 140, depth: 0.5 },
      { src: "images/cutouts/lettuce.webp", x: 34, y: 8, w: 6, r: 70, depth: 0.3, flip: true },
    ],
  },
  {
    id: "chicken-tikka-pizza", cutout: "images/cutouts/pizza.webp", label: "Chicken Tikka", accent: SAGE,
    w: 58, bottom: 14, cx: 56, pose: { rotateX: 52, rotateZ: -14 },
    pieces: [
      { src: "images/cutouts/rosemary.webp", x: 18, y: 30, w: 17, r: -26, depth: 1 },
      { src: "images/cutouts/herb.webp", x: 88, y: 24, w: 9, r: 20, depth: 0.8 },
      { src: "images/cutouts/herb.webp", x: 92, y: 64, w: 7, r: 150, depth: 0.5, flip: true },
      { src: "images/cutouts/rosemary.webp", x: 36, y: 8, w: 10, r: 30, depth: 0.3, flip: true },
    ],
  },
  {
    id: "strawberry-shake", cutout: "images/cutouts/strawberry-shake.webp", label: "Strawberry Shake", accent: ESPRESSO,
    w: 25, bottom: 13, cx: 56,
    pieces: [
      { src: "images/cutouts/strawberry.webp", x: 26, y: 34, w: 15, r: -20, depth: 1 },
      { src: "images/cutouts/strawberry.webp", x: 84, y: 30, w: 12, r: 28, depth: 0.8, flip: true },
      { src: "images/cutouts/strawberry.webp", x: 90, y: 66, w: 8, r: 70, depth: 0.5 },
      { src: "images/cutouts/strawberry.webp", x: 38, y: 6, w: 7, r: -50, depth: 0.3, flip: true },
    ],
  },
];
/** Featured dishes that exist (and are available) in the menu data. */
const featuredItems = () => FEATURED.map((f) => ({ f, p: productById(f.id) })).filter((x) => x.p && x.p.available);

const heroFood = $("#ff-stage") && (() => {
  const stage = $("#ff-stage");
  const items = featuredItems();
  const mx = new Follow(0.06);
  const my = new Follow(0.06);
  let sel = 0;
  let mounted = false;
  let raf = 0;
  let onSelect = () => {};

  const chipsHtml = () =>
    `<div role="tablist" aria-label="Featured dish" class="flex gap-3 lg:flex-col">${items
      .map(
        ({ f, p }, i) => `
      <button type="button" role="tab" data-ff-chip="${i}" aria-selected="${i === sel}" aria-label="Feature ${escapeHtml(p.name)}, ${priceText(p)}"
        class="ff-chip group relative grid h-14 w-14 shrink-0 place-items-center rounded-full bg-white sm:h-16 sm:w-16">
        <img src="${f.cutout}" alt="" draggable="false" class="pointer-events-none h-[82%] w-[82%] select-none object-contain transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110" style="filter:drop-shadow(0 4px 5px rgba(56,35,31,.35));${f.pose ? "transform:rotate(-14deg)" : ""}" />
      </button>`,
      )
      .join("")}</div>`;

  function paintChips() {
    $$("[data-ff-chip]", stage).forEach((b) => {
      const i = +b.dataset.ffChip;
      const on = i === sel;
      b.setAttribute("aria-selected", String(on));
      b.style.boxShadow = on ? `0 0 0 3px ${items[i].f.accent}, 0 12px 24px -12px ${ESPRESSO}aa` : `0 10px 22px -12px ${ESPRESSO}88, inset 0 0 0 1px ${ESPRESSO}10`;
    });
  }

  function pieceEl(it, i) {
    const blur = it.depth < 0.4 ? 1.6 : it.depth < 0.6 ? 0.6 : 0;
    const d = document.createElement("div");
    d.setAttribute("aria-hidden", "true");
    d.className = "ff-piece pointer-events-none absolute";
    d.dataset.depth = 20 + it.depth * 50;
    Object.assign(d.style, { left: `${it.x}%`, top: `${it.y}%`, width: `${it.w}%`, translate: "-50% -50%", zIndex: it.depth > 0.7 ? 6 : 2, transform: `rotate(${it.r}deg)` });
    d.innerHTML = `<div class="ff-layer"><div class="ff-float" style="--fdur:${4.2 + (i % 3) * 0.9}s;--fdel:${i * 0.4}s;--fy:${-10 - it.depth * 10}px;--fr:${i % 2 ? 10 : -10}deg;filter:drop-shadow(0 ${8 + it.depth * 14}px ${8 + it.depth * 10}px rgba(56,35,31,${(0.22 + it.depth * 0.14).toFixed(2)}))${blur ? ` blur(${blur}px)` : ""}"><img src="${it.src}" alt="" draggable="false" class="block h-auto w-full select-none" style="${it.flip ? "transform:scaleX(-1)" : ""}" /></div></div>`;
    const burst = { x: (56 - it.x) * 2.4, y: (50 - it.y) * 2.4 };
    d._burst = burst;
    d._r = it.r;
    return d;
  }

  function enterPieces(els) {
    els.forEach((d, i) =>
      animate(d, [
        { opacity: 0, transform: `translate(${d._burst.x}%, ${d._burst.y}%) scale(.2) rotate(${d._r - 80}deg)` },
        { opacity: 1, transform: `rotate(${d._r}deg)` },
      ], { duration: 1050, delay: 250 + i * 80, easing: EASE, fill: "backwards" }),
    );
  }

  function productEl(f, p) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "ff-product pointer-events-auto absolute";
    b.setAttribute("aria-label", `${p.name}, ${priceText(p)}`);
    Object.assign(b.style, { left: `${f.cx}%`, bottom: `${f.bottom}%`, width: `${f.w}%`, translate: "-50% 0", transformStyle: "preserve-3d" });
    const pose = f.pose ? `transform:rotateX(${f.pose.rotateX || 0}deg) rotateZ(${f.pose.rotateZ || 0}deg);` : "";
    b.innerHTML = `<span class="ff-enter block">
        <span aria-hidden="true" class="absolute -bottom-[6%] left-1/2 h-[14%] w-[78%] -translate-x-1/2 rounded-[50%] blur-xl" style="background-color:${ESPRESSO}99"></span>
        <span class="ff-bob relative block"><img src="${f.cutout}" alt="${escapeHtml(p.alt)}" draggable="false" class="block h-auto w-full select-none" style="filter:drop-shadow(0 30px 28px rgba(56,35,31,.4)) drop-shadow(0 8px 10px rgba(56,35,31,.25));${pose}" /></span>
      </span>`;
    b.addEventListener("click", () => openProduct(p));
    return b;
  }

  function tagHtml(f, p) {
    return `<span class="block whitespace-nowrap rounded-full bg-white px-4 py-2 text-sm font-bold shadow-lg sm:text-base" style="color:${ESPRESSO};transform:rotate(-3deg)">${escapeHtml(f.label)} <span style="color:${BURGUNDY}">${priceText(p, true)}</span></span>`;
  }

  function mount() {
    if (mounted || !items.length) return;
    mounted = true;
    const { f, p } = items[sel];
    stage.innerHTML = `
      <div class="ff-card absolute bottom-[5%] left-[3%] right-[3%] top-[30%] lg:left-[10%] lg:right-[4%] lg:top-[32%]">
        <div class="absolute inset-0 overflow-hidden rounded-[28px] sm:rounded-[36px]" style="background:linear-gradient(150deg, rgba(255,255,255,.78), rgba(255,250,242,.55) 50%, rgba(255,240,218,.7));box-shadow:0 50px 80px -40px ${ESPRESSO}88, 0 16px 34px -24px ${ESPRESSO}77, inset 0 1px 0 #fff, inset 0 0 0 1px rgba(255,255,255,.8);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)">
          <div aria-hidden="true" class="ff-blob absolute -bottom-[38%] right-[-12%] aspect-square w-[82%]">
            <svg viewBox="0 0 200 200" class="ff-blob-spin h-full w-full"><path class="ff-blob-path" d="M104 8c42 2 82 30 88 76s-16 92-60 106-96 2-118-38S-2 64 26 34 62 6 104 8Z" style="fill:${f.accent}" /></svg>
          </div>
          <div class="absolute left-[5%] top-1/2 hidden -translate-y-1/2 lg:block">${chipsHtml()}</div>
        </div>
      </div>
      <div class="ff-pieces"></div>
      <div class="ff-products pointer-events-none absolute inset-0 z-[4] [perspective:1200px]"></div>
      <div class="ff-tag absolute bottom-[1%] left-1/2 z-[7] -translate-x-1/2 lg:bottom-[2%] lg:left-[56%]">${tagHtml(f, p)}</div>
      <span class="ff-charm absolute right-[4%] top-[18%] z-[7] hidden rounded-[1.2em] px-4 py-2 font-serif text-lg italic shadow-xl sm:block lg:text-xl" style="background-color:${ESPRESSO};color:${CREAM};transform:rotate(-8deg)">spill the tea?</span>
      <div class="absolute -bottom-20 left-1/2 -translate-x-1/2 lg:hidden">${chipsHtml()}</div>`;
    paintChips();
    const pieces = f.pieces.map(pieceEl);
    $(".ff-pieces", stage).append(...pieces);
    const prod = productEl(f, p);
    $(".ff-products", stage).append(prod);

    animate($(".ff-card", stage), [{ opacity: 0, transform: "translateY(40px) scale(.96)" }, { opacity: 1, transform: "none" }], { duration: 1000, easing: EASE });
    enterPieces(pieces);
    animate($(".ff-enter", prod), [{ opacity: 0, transform: "translateY(80px) scale(.7) rotate(-16deg)" }, { opacity: 1, transform: "none" }], { duration: 1000, easing: EASE });
    animate($(".ff-charm", stage), [{ transform: "scale(0) rotate(-12deg)" }, { transform: "scale(1) rotate(-8deg)" }], { duration: 700, delay: 1100, easing: SPRING, fill: "backwards" });

    $$("[data-ff-chip]", stage).forEach((b) => b.addEventListener("click", () => select(+b.dataset.ffChip)));
    loop();
  }

  function unmount() {
    mounted = false;
    cancelAnimationFrame(raf);
    stage.innerHTML = "";
  }

  function select(i) {
    if (i === sel || !mounted) return;
    sel = i;
    const { f, p } = items[sel];
    paintChips();
    $(".ff-blob-path", stage).style.fill = f.accent;

    // ingredients burst out, the new ones fly in
    const box = $(".ff-pieces", stage);
    [...box.children].forEach((d) => {
      d.classList.add("is-leaving");
      const a = animate(d, [
        { opacity: 1, transform: `rotate(${d._r}deg)` },
        { opacity: 0, transform: `translate(${-d._burst.x * 0.6}%, ${-d._burst.y * 0.6}%) scale(.3) rotate(${d._r + 70}deg)` },
      ], { duration: 450, easing: "cubic-bezier(.4,0,1,1)", fill: "forwards" });
      a ? (a.onfinish = () => d.remove()) : d.remove();
    });
    const pieces = f.pieces.map(pieceEl);
    box.append(...pieces);
    enterPieces(pieces);

    // the dish swaps
    const holder = $(".ff-products", stage);
    [...holder.children].forEach((b) => {
      b.style.pointerEvents = "none";
      const a = animate($(".ff-enter", b), [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(-50px) scale(1.1) rotate(14deg)" }], { duration: 450, easing: "cubic-bezier(.4,0,1,1)", fill: "forwards" });
      a ? (a.onfinish = () => b.remove()) : b.remove();
    });
    const prod = productEl(f, p);
    holder.append(prod);
    animate($(".ff-enter", prod), [{ opacity: 0, transform: "translateY(80px) scale(.7) rotate(-16deg)" }, { opacity: 1, transform: "none" }], { duration: 1000, easing: EASE });

    // name tag: out, then in
    const tag = $(".ff-tag", stage);
    const out = animate(tag.firstElementChild, [{ opacity: 1, transform: "rotate(-3deg)" }, { opacity: 0, transform: "translateY(-10px) rotate(-3deg)" }], { duration: 400, easing: EASE, fill: "forwards" });
    const swap = () => {
      if (items[sel].f !== f) return;
      tag.innerHTML = tagHtml(f, p);
      animate(tag.firstElementChild, [{ opacity: 0, transform: "translateY(12px) rotate(-4deg)" }, { opacity: 1, transform: "rotate(-3deg)" }], { duration: 400, delay: 200, easing: EASE, fill: "backwards" });
    };
    out ? (out.onfinish = swap) : swap();
    onSelect(sel);
  }

  // Gentle 3D tilt + parallax follow the pointer.
  function loop() {
    cancelAnimationFrame(raf);
    const frame = () => {
      if (!mounted) return;
      mx.step();
      my.step();
      const card = $(".ff-card", stage);
      if (card) card.style.translate = `${(mx.v * -10).toFixed(2)}px ${(my.v * -10).toFixed(2)}px`;
      const blob = $(".ff-blob", stage);
      if (blob) blob.style.translate = `${(mx.v * -22).toFixed(2)}px ${(my.v * -22).toFixed(2)}px`;
      $$(".ff-piece", stage).forEach((d) => {
        const k = +d.dataset.depth;
        d.firstElementChild.style.translate = `${(mx.v * k).toFixed(2)}px ${(my.v * k).toFixed(2)}px`;
      });
      $$(".ff-product", stage).forEach((b) => (b.style.transform = `rotateX(${(my.v * -20).toFixed(2)}deg) rotateY(${(mx.v * 28).toFixed(2)}deg)`));
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
  }
  window.addEventListener("pointermove", (e) => {
    if (!mounted || !finePointer() || reducedMotion()) return;
    mx.t = e.clientX / window.innerWidth - 0.5;
    my.t = e.clientY / window.innerHeight - 0.5;
  });

  return {
    mount, unmount, select,
    get sel() { return sel; },
    items,
    set onSelect(f) { onSelect = f; },
  };
})();

/* ═══════════════ HERO ═══════════════ */
const hero = $("#home") && (() => {
  const section = $("#home");

  /* ── Colour that follows the featured dish ──
     Each dish brings its own background tint and a giant outlined word. */
  const THEMES = {
    "cheesy-lover-burger": { tint: "#F9DCD2", word: "Burger", ink: BURGUNDY },
    "chicken-tikka-pizza": { tint: "#E8EBC8", word: "Pizza", ink: "#8C8F55" },
    "strawberry-shake": { tint: "#F9D7E0", word: "Shake", ink: "#C2506B" },
  };
  const FALLBACK = { tint: CREAM, word: "Gossip", ink: BURGUNDY };
  const wordBox = $("#hero-word");
  let themeId = null;

  function applyTheme(withAnim) {
    const item = heroFood.items[heroFood.sel];
    const id = item ? item.p.id : null;
    if (id === themeId) return;
    themeId = id;
    const th = THEMES[id] || FALLBACK;
    section.style.setProperty("--hero-tint", th.tint);
    section.style.setProperty("--hero-ink", th.ink);
    const old = wordBox.firstElementChild;
    const next = document.createElement("span");
    next.textContent = th.word;
    if (!withAnim || !old) {
      wordBox.replaceChildren(next);
      return;
    }
    wordBox.append(next);
    animate(next, [{ opacity: 0, transform: "translateY(40%) skewY(6deg)" }, { opacity: 1, transform: "none" }], { duration: 800, delay: 120, easing: EASE, fill: "backwards" });
    const a = animate(old, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(-40%) skewY(-6deg)" }], { duration: 500, easing: EASE, fill: "forwards" });
    a ? (a.onfinish = () => old.remove()) : old.remove();
  }
  heroFood.onSelect = () => applyTheme(true);

  /* ── The dishes take turns until someone picks one ── */
  let autoTimer = 0;
  let userPicked = false;
  const stage = $("#ff-stage");
  stage.addEventListener("click", (e) => { if (e.target.closest("[data-ff-chip]")) userPicked = true; });
  function startAuto() {
    clearInterval(autoTimer);
    if (reducedMotion() || heroFood.items.length < 2) return;
    autoTimer = setInterval(() => {
      if (userPicked || document.hidden || router.current !== "home" || stage.matches(":hover")) return;
      heroFood.select((heroFood.sel + 1) % heroFood.items.length);
    }, 5500);
  }

  /* ── Headline letters hop when you touch them; a click sends a wave ── */
  const h1 = $("h1", section);
  $$(".split-word > span", h1).forEach((w) => {
    const text = w.textContent;
    w.textContent = "";
    for (const ch of text) {
      if (ch === "\u00a0") { w.append(ch); continue; }
      const l = document.createElement("span");
      l.className = "hero-l";
      l.textContent = ch;
      w.append(l);
    }
  });
  function hop(l, delay = 0) {
    if (l._hop && l._hop.playState !== "finished") return;
    const tilt = (Math.random() * 16 - 8).toFixed(1);
    l._hop = animate(l, [
      { transform: "none" },
      { transform: `translateY(-24%) rotate(${tilt}deg) scale(1.08)`, offset: 0.35 },
      { transform: "translateY(3%) scale(1.06, .9)", offset: 0.7 },
      { transform: "none" },
    ], { duration: 620, delay, easing: "ease-out" });
  }
  h1.addEventListener("pointerover", (e) => {
    const l = e.target.closest(".hero-l");
    if (l && e.pointerType !== "touch" && section.classList.contains("hero-settled")) hop(l);
  });
  h1.addEventListener("click", () => {
    if (section.classList.contains("hero-settled")) $$(".hero-l", h1).forEach((l, i) => hop(l, i * 35));
  });

  /* ── A soft glow in the dish's colour follows the pointer ── */
  const glow = $("#hero-glow");
  let gx = 0, gy = 0, tx = 0, ty = 0, glowRaf = 0;
  function glowStep() {
    gx += (tx - gx) * 0.12;
    gy += (ty - gy) * 0.12;
    glow.style.transform = `translate(${gx.toFixed(1)}px, ${gy.toFixed(1)}px)`;
    glowRaf = Math.abs(tx - gx) + Math.abs(ty - gy) > 0.5 ? requestAnimationFrame(glowStep) : 0;
  }
  section.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch" || reducedMotion()) return;
    const r = section.getBoundingClientRect();
    tx = e.clientX - r.left;
    ty = e.clientY - r.top;
    if (!glow.classList.contains("is-on")) { gx = tx; gy = ty; glow.classList.add("is-on"); }
    if (!glowRaf) glowRaf = requestAnimationFrame(glowStep);
  });
  section.addEventListener("pointerleave", () => glow.classList.remove("is-on"));

  let settleTimer = 0;
  return {
    /** Entering the home page: replay the entrance (once the intro is done). */
    enter() {
      onIntroDone(() => {
        if (router.current !== "home") return;
        section.classList.remove("hero-in", "hero-settled");
        void section.offsetWidth;
        section.classList.add("hero-in");
        clearTimeout(settleTimer);
        settleTimer = setTimeout(() => section.classList.add("hero-settled"), reducedMotion() ? 0 : 1700);
        heroFood.mount();
        applyTheme(false);
        startAuto();
      });
    },
    leave() {
      section.classList.remove("hero-in", "hero-settled");
      clearTimeout(settleTimer);
      clearInterval(autoTimer);
      heroFood.unmount();
    },
  };
})();

/* ═══════════════ CATEGORY MARQUEE ═══════════════ */
if ($("#marquee")) $("#marquee").innerHTML = [...categories, ...categories]
  .map((c) => `<span class="flex items-center gap-10 font-display text-3xl uppercase md:text-5xl">${escapeHtml(c.name)}<span class="inline-block h-4 w-4 rounded-full bg-terra md:h-5 md:w-5"></span></span>`)
  .join("");

/* ═══════════════ SIGNATURE SHOWCASE ═══════════════
   A main plate with the rest of the collection on a half-circle arc. */
const COLLECTIONS = [
  { key: "specials", label: "Specials", ids: ["cafe-special-chicken-burger", "cafe-special-paneer-pizza", "cafe-special-pasta", "cafe-special-spinach-corn-burger", "cafe-special-shake"] },
  { key: "bestsellers", label: "Bestsellers", ids: site.popularPicks.slice(0, 6) },
  { key: "sips", label: "Sips & Sweets", ids: ["kitkat-shake", "mango-shake", "cold-coffee", "watermelon-mojito", "virgin-mojito", "chocolava-cake"] },
];

const signature = $("#signature") && (() => {
  const section = $("#signature");
  const stage = $("#sig-stage");
  const info = $("#sig-info");
  const tabsEl = $("#sig-tabs");
  const addBtn = $("#sig-add");
  const resolve = (ids) => ids.map(productById).filter((p) => p && p.available);

  /* Stage geometry, in a 100 × 84 box (percent of width / height). */
  const VB_W = 100, VB_H = 84, CX = 50, CY = 52, R = 40;
  const THUMB = 15.5; // thumbnail diameter, % of width
  const MAIN = 45; // main plate diameter, % of width
  const MAIN_CY = 57;
  const slotPos = (k, n) => {
    // Spread n thumbnails over the upper arc, from 198° to 342°.
    const a0 = 198, a1 = 342;
    const deg = n === 1 ? 270 : a0 + ((a1 - a0) * k) / (n - 1);
    const t = (deg * Math.PI) / 180;
    return { left: ((CX + R * Math.cos(t)) / VB_W) * 100, top: ((CY + R * Math.sin(t)) / VB_H) * 100 };
  };

  let tab = COLLECTIONS[0].key;
  let order = resolve(COLLECTIONS[0].ids);
  let added = false;
  let addedTimer = null;
  let inView = false;
  const mx = new Follow(0.1);
  const my = new Follow(0.1);
  let raf = 0;

  /* ── tabs ── */
  tabsEl.innerHTML =
    COLLECTIONS.map((c) => `<button role="tab" data-tab="${c.key}" class="relative shrink-0 px-3 py-2 text-[13px] font-semibold transition-colors duration-300 sm:px-4">${escapeHtml(c.label)}</button>`).join("") +
    `<span aria-hidden="true" class="sig-tab-line pointer-events-none absolute bottom-0 left-0 h-[2px] rounded-full" style="background-color:${BURGUNDY}"></span>`;
  function paintTabs() {
    $$("[data-tab]", tabsEl).forEach((b) => {
      const on = b.dataset.tab === tab;
      b.setAttribute("aria-selected", String(on));
      b.style.color = on ? ESPRESSO : `${ESPRESSO}80`;
    });
    const on = $(`[data-tab="${tab}"]`, tabsEl);
    const pad = window.innerWidth >= 640 ? 16 : 12;
    const line = $(".sig-tab-line", tabsEl);
    line.style.width = `${on.offsetWidth - pad * 2}px`;
    line.style.transform = `translateX(${on.offsetLeft + pad}px)`;
  }
  tabsEl.addEventListener("click", (e) => {
    const b = e.target.closest("[data-tab]");
    if (!b || b.dataset.tab === tab) return;
    tab = b.dataset.tab;
    order = resolve(COLLECTIONS.find((c) => c.key === tab).ids);
    paintTabs();
    renderInfo(1);
    renderStage("tab");
    paintAdd();
  });
  window.addEventListener("resize", paintTabs);
  document.fonts && document.fonts.ready.then(paintTabs);

  /* ── stage ── */
  const discHtml = (p, sizes, dim = false) => `
    <span class="absolute inset-0 overflow-hidden rounded-full" style="background-color:${SAGE}">
      ${photo(p.image, "", `pointer-events-none select-none transition duration-500 group-hover:scale-110 ${dim ? "saturate-[.85]" : ""}`)}
      <span aria-hidden="true" class="absolute inset-0 rounded-full" style="background:radial-gradient(120% 90% at 28% 18%, rgba(255,255,255,.25), transparent 45%), radial-gradient(100% 100% at 50% 50%, transparent 64%, rgba(56,35,31,.28))"></span>
    </span>`;

  stage.innerHTML = `
    <svg aria-hidden="true" viewBox="0 0 ${VB_W} ${VB_H}" class="sig-arc absolute inset-0 h-full w-full overflow-visible">
      <defs>
        <linearGradient id="arc-fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#fff" />
          <stop offset="${(CY + 6) / VB_H}" stop-color="#fff" />
          <stop offset="${(CY + 16) / VB_H}" stop-color="#fff" stop-opacity="0" />
        </linearGradient>
        <mask id="arc-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="${VB_W}" height="${VB_H}"><rect width="${VB_W}" height="${VB_H}" fill="url(#arc-fade)" /></mask>
      </defs>
      <g mask="url(#arc-mask)">
        <circle cx="${CX}" cy="${CY}" r="${R}" fill="none" stroke="${ESPRESSO}" stroke-opacity="0.45" stroke-width="0.28" stroke-dasharray="2 1.6">
          <animateTransform attributeName="transform" type="rotate" from="0 ${CX} ${CY}" to="360 ${CX} ${CY}" dur="90s" repeatCount="indefinite" />
        </circle>
        <circle cx="${CX}" cy="${CY}" r="${R + 5.5}" fill="none" stroke="${BURGUNDY}" stroke-opacity="0.3" stroke-width="0.22" stroke-dasharray="0.3 2.6">
          <animateTransform attributeName="transform" type="rotate" from="360 ${CX} ${CY}" to="0 ${CX} ${CY}" dur="140s" repeatCount="indefinite" />
        </circle>
      </g>
    </svg>`;
  const arc = $(".sig-arc", stage);

  /** Where every visible dish is on screen (for the shared-element moves). */
  function measure(layer) {
    const m = {};
    if (!layer) return m;
    $$("[data-flip]", layer).forEach((el) => (m[el.dataset.flip] = el.getBoundingClientRect()));
    return m;
  }

  function buildLayer() {
    const p = order[0];
    const orbit = order.slice(1);
    const top = (MAIN_CY / VB_H) * 100 - ((MAIN / 2) * VB_W) / VB_H;
    const layer = document.createElement("div");
    layer.className = "sig-layer absolute inset-0";
    layer.innerHTML = `
      <div class="absolute" style="left:${50 - MAIN / 2}%;top:${top}%;width:${MAIN}%;aspect-ratio:1">
        <div class="sig-main-par h-full w-full [perspective:1100px]">
          <div aria-hidden="true" class="absolute inset-x-[10%] -bottom-[8%] h-[16%] rounded-[50%] blur-xl" style="background-color:${ESPRESSO}55"></div>
          <div class="sig-plate relative h-full w-full cursor-grab touch-pan-y rounded-full p-[3.4%] active:cursor-grabbing" style="background-color:${BURGUNDY};box-shadow:0 34px 60px -26px ${ESPRESSO}cc, 0 12px 26px -14px ${ESPRESSO}99, inset 0 2px 0 rgba(255,255,255,.18), inset 0 -8px 14px rgba(0,0,0,.25)">
            <div class="relative h-full w-full rounded-full p-[1.8%]" style="background-color:#fff">
              <div class="relative h-full w-full">
                <div data-flip="${p.id}" class="absolute inset-0">${discHtml(p)}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      ${orbit
        .map((it, k) => {
          const pos = slotPos(k, orbit.length);
          return `
        <div data-flip="${it.id}" class="sig-slot absolute z-[2]" style="left:${pos.left - THUMB / 2}%;top:${pos.top - ((THUMB / 2) * VB_W) / VB_H}%;width:${THUMB}%;aspect-ratio:1">
          <div class="sig-par h-full w-full" data-depth="${-10 - (k % 3) * 4}">
            <div class="sig-drift h-full w-full" style="--dd:${5 + (k % 3) * 0.8}s;--ddel:${k * 0.4}s">
              <button type="button" data-pick="${k}" aria-label="Show ${escapeHtml(it.name)}" class="sig-thumb group relative block h-full w-full rounded-full [perspective:500px]" style="box-shadow:0 0 0 3px #fff, 0 14px 26px -12px ${ESPRESSO}99">
                ${discHtml(it, "120px", true)}
                <span class="pointer-events-none absolute left-1/2 top-full z-10 mt-2 hidden -translate-x-1/2 translate-y-1 whitespace-nowrap rounded-full px-3 py-1 text-[11px] font-semibold opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 lg:block" style="background-color:${ESPRESSO};color:${CREAM}">${escapeHtml(it.name)}</span>
              </button>
            </div>
          </div>
        </div>`;
        })
        .join("")}`;
    initSwipe($(".sig-plate", layer));
    return layer;
  }

  /** Re-draws the stage. "move": dishes glide to their new places; "tab": the collection cross-fades. */
  function renderStage(mode) {
    const old = $(".sig-layer", stage);
    const before = mode === "move" ? measure(old) : {};
    const layer = buildLayer();
    stage.appendChild(layer);
    if (mode === "tab" && old) {
      old.style.pointerEvents = "none";
      const a = animate(old, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(.98)" }], { duration: 500, easing: EASE, fill: "forwards" });
      a ? (a.onfinish = () => old.remove()) : old.remove();
      animate(layer, [{ opacity: 0, transform: "scale(.96)" }, { opacity: 1, transform: "none" }], { duration: 500, easing: EASE });
    } else if (old) {
      old.remove();
      $$("[data-flip]", layer).forEach((el) => {
        const a = before[el.dataset.flip];
        if (!a) return;
        const b = el.getBoundingClientRect();
        if (!b.width) return;
        const s = a.width / b.width;
        animate(el, [
          { transformOrigin: "0 0", transform: `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${s})` },
          { transformOrigin: "0 0", transform: "none" },
        ], { duration: 900, easing: EASE });
      });
    }
    section.classList.toggle("sig-playing", inView);
  }

  stage.addEventListener("click", (e) => {
    const b = e.target.closest("[data-pick]");
    if (!b) return;
    const k = +b.dataset.pick;
    // Clicked thumbnail swaps places with the main dish.
    const next = [...order];
    [next[0], next[k + 1]] = [next[k + 1], next[0]];
    order = next;
    renderInfo(1);
    renderStage("move");
    paintAdd();
  });

  /** Next / previous: everyone shifts one place along the arc. */
  function step(d) {
    order = d > 0 ? [...order.slice(1), order[0]] : [order[order.length - 1], ...order.slice(0, -1)];
    renderInfo(d);
    renderStage("move");
    paintAdd();
  }
  $("#sig-prev").addEventListener("click", () => step(-1));
  $("#sig-next").addEventListener("click", () => step(1));
  section.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") step(1);
    if (e.key === "ArrowLeft") step(-1);
  });

  /** Swipe the plate left / right. */
  function initSwipe(plate) {
    let x0 = null, t0 = 0, dx = 0, id = null;
    plate.addEventListener("pointerdown", (e) => {
      x0 = e.clientX; t0 = performance.now(); dx = 0; id = e.pointerId;
      plate.setPointerCapture(id);
      plate.style.transition = "none";
    });
    plate.addEventListener("pointermove", (e) => {
      if (x0 == null || e.pointerId !== id) return;
      dx = e.clientX - x0;
      plate.style.translate = `${dx * 0.2}px 0`;
    });
    const end = () => {
      if (x0 == null) return;
      const v = (dx / Math.max(1, performance.now() - t0)) * 1000;
      x0 = null;
      plate.style.transition = "translate .5s cubic-bezier(.34,1.56,.64,1)";
      plate.style.translate = "0 0";
      if (dx < -50 || v < -400) step(1);
      else if (dx > 50 || v > 400) step(-1);
    };
    plate.addEventListener("pointerup", end);
    plate.addEventListener("pointercancel", end);
  }

  /* ── product information ── */
  function infoHtml(p) {
    const sized = !!p.sizes && p.sizes.length > 1;
    return `
      <p class="sig-price price flex items-baseline gap-2 font-display text-[clamp(2.5rem,7vw,4rem)] leading-none" style="color:${BURGUNDY}">
        ${sized ? `<span class="font-serif text-[0.36em] italic" style="color:${ESPRESSO}99">from</span>` : ""}${p.price != null ? rupee(p.price) : escapeHtml(p.priceLabel)}
      </p>
      <h3 class="sig-title mt-4 font-display text-[clamp(2rem,5vw,3.4rem)] uppercase leading-[0.95]" style="color:${ESPRESSO}">
        ${p.name.split(" ").map((w) => `<span class="mr-[0.22em] inline-block overflow-hidden pb-[0.06em] align-bottom"><span class="sig-word inline-block">${escapeHtml(w)}</span></span>`).join("")}
      </h3>
      <div class="sig-meta">
        <p class="mt-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em]" style="color:${ESPRESSO}80">${vegDot(p.veg)} ${escapeHtml(categoryName(p.category))}</p>
        <p class="mt-4 max-w-[34ch] font-serif text-lg italic leading-relaxed" style="color:${ESPRESSO}bf">&ldquo;${escapeHtml(p.description)}&rdquo;</p>
      </div>`;
  }
  let infoToken = 0;
  function renderInfo(dir) {
    const p = order[0];
    const token = ++infoToken;
    const draw = () => {
      if (token !== infoToken) return;
      info.innerHTML = infoHtml(p);
      animate($(".sig-price", info), [{ opacity: 0, transform: `translateY(${dir > 0 ? 26 : -26}px)` }, { opacity: 1, transform: "none" }], { duration: 500, easing: EASE });
      $$(".sig-word", info).forEach((w, i) => animate(w, [{ transform: "translateY(105%)" }, { transform: "none" }], { duration: 550, delay: 50 + i * 50, easing: EASE, fill: "backwards" }));
      animate($(".sig-meta", info), [{ opacity: 0, transform: "translateY(12px)" }, { opacity: 1, transform: "none" }], { duration: 500, delay: 150, easing: EASE, fill: "backwards" });
    };
    if (!info.firstElementChild || reducedMotion()) return draw();
    const outs = [
      animate($(".sig-price", info), [{ opacity: 1, transform: "none" }, { opacity: 0, transform: `translateY(${dir > 0 ? -20 : 20}px)` }], { duration: 300, easing: EASE, fill: "forwards" }),
      ...$$(".sig-word", info).map((w) => animate(w, [{ transform: "none" }, { transform: "translateY(-105%)" }], { duration: 300, easing: EASE, fill: "forwards" })),
      animate($(".sig-meta", info), [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(-8px)" }], { duration: 300, easing: EASE, fill: "forwards" }),
    ].filter(Boolean);
    Promise.all(outs.map((a) => a.finished.catch(() => {}))).then(draw);
  }

  /* ── add to cart ── */
  function paintAdd() {
    const p = order[0];
    const sized = ((liveMatch(p) || p).sizes || []).length > 1;
    addBtn.disabled = p.price == null;
    $("#sig-add-label").innerHTML = added
      ? `${icon("check", "h-5 w-5", 2.4)}Added to cart`
      : `${icon("shopping-bag", "h-5 w-5 transition-transform duration-300 group-hover:-rotate-12", 1.9)}${!liveMatch(p) ? "See the menu" : sized ? "Add to Cart · pick option" : "Add to Cart"}`;
  }
  function swapAddLabel() {
    const l = $("#sig-add-label");
    const a = animate(l, [{ transform: "none", opacity: 1 }, { transform: "translateY(-18px)", opacity: 0 }], { duration: 300, easing: EASE });
    const draw = () => {
      paintAdd();
      animate(l, [{ transform: "translateY(18px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 300, easing: EASE });
    };
    a ? (a.onfinish = draw) : draw();
  }
  menuSubs.push(() => { if (order[0]) paintAdd(); });
  addBtn.addEventListener("click", () => {
    const p = liveMatch(order[0]);
    if (!p) return goToMenu();
    if (p.sizes.length > 1) return openProduct(p);
    addProduct(p, { from: $(".sig-plate", stage) });
    added = true;
    swapAddLabel();
    clearTimeout(addedTimer);
    addedTimer = setTimeout(() => { added = false; swapAddLabel(); }, 1400);
  });

  /* ── pointer parallax + 3D tilt ── */
  section.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse" || reducedMotion()) return;
    const r = section.getBoundingClientRect();
    mx.t = ((e.clientX - r.left) / r.width) * 2 - 1;
    my.t = ((e.clientY - r.top) / r.height) * 2 - 1;
  });
  section.addEventListener("pointerleave", () => { mx.t = 0; my.t = 0; });
  function loop() {
    cancelAnimationFrame(raf);
    const frame = () => {
      if (!inView) return;
      mx.step();
      my.step();
      const layer = $(".sig-layer:last-child", stage);
      if (layer) {
        $(".sig-main-par", layer).style.translate = `${(mx.v * 8).toFixed(2)}px ${(my.v * 8).toFixed(2)}px`;
        $(".sig-plate", layer).style.transform = `rotateX(${(my.v * -9).toFixed(2)}deg) rotateY(${(mx.v * 12).toFixed(2)}deg)`;
        $$(".sig-par", layer).forEach((el) => {
          const k = +el.dataset.depth;
          el.style.translate = `${(mx.v * k).toFixed(2)}px ${(my.v * k).toFixed(2)}px`;
        });
      }
      arc.style.translate = `${(mx.v * -6).toFixed(2)}px ${(my.v * -6).toFixed(2)}px`;
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
  }

  /* ── in view: play the drift + arcs; first time: reveal ── */
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([e]) => {
      inView = e.isIntersecting;
      section.classList.toggle("sig-playing", inView);
      inView ? arc.unpauseAnimations() : arc.pauseAnimations();
      if (inView) loop();
    }, { rootMargin: "0px 0px -10% 0px" }).observe(section);
    const seenIo = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      section.classList.add("sig-seen");
      seenIo.disconnect();
    }, { rootMargin: "0px 0px -15% 0px" });
    seenIo.observe(section);
  } else section.classList.add("sig-seen", "sig-playing");

  if (order.length) {
    renderInfo(1);
    renderStage("tab");
    paintAdd();
    paintTabs();
  }
  return { paintTabs };
})();

routeHooks.home = {
  enter() {
    hero.enter();
    signature.paintTabs();
  },
  leave() {
    hero.leave();
  },
};

/* ═══════════════ LIVING MENU BOOK ═══════════════
   A dish = a photo printed flat on the page + a soft cut-out of the food that
   lifts up out of it (all CSS: see "Living menu book" in style.css). */
const FX = {
  "tea-coffee": "steam", maggie: "steam", momos: "steam", pasta: "steam",
  burgers: "stack", sandwiches: "stack", wraps: "stack",
  pizza: "pizza", beverages: "bubbles", desserts: "sparkle", sides: "sparkle",
};
/** Page effect for a live category, by its name. */
const fxFor = (id) => (/burger|sandwich|wrap/.test(id) ? "stack" : /pizza/.test(id) ? "pizza" : /shake|mocktail|beverage|juice/.test(id) ? "bubbles" : /momo|soup|chinese|pasta|maggi|tea|coffee/.test(id) ? "steam" : FX[id] || "sparkle");
const FX_SVG = {
  leaf: (c = "#6a9a3c") => `<svg viewBox="0 0 16 16"><path d="M2 14C2 6 7 2 14 2c0 7-4 12-12 12Z" fill="${c}"/><path d="M3 13 11 5" stroke="#38231F" stroke-opacity=".35" stroke-width="1"/></svg>`,
  tomato: `<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="7" fill="#d9483b"/><circle cx="8" cy="8" r="4.2" fill="#f07a62"/><circle cx="6.5" cy="7" r="1" fill="#ffd9b0"/><circle cx="9.5" cy="9" r="1" fill="#ffd9b0"/></svg>`,
  cheese: `<svg viewBox="0 0 16 16"><path d="M1 13 15 3v10Z" fill="#f2b53a"/><circle cx="11" cy="10" r="1.3" fill="#d9952a"/></svg>`,
  seed: `<svg viewBox="0 0 16 16"><ellipse cx="8" cy="8" rx="3" ry="5.5" fill="#fbe9c4" stroke="#38231F" stroke-opacity=".3"/></svg>`,
  pepperoni: `<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="7" fill="#a8322d"/><circle cx="5.5" cy="6" r="1.1" fill="#7a2020"/><circle cx="10" cy="9.5" r="1.1" fill="#7a2020"/></svg>`,
  olive: `<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="6" fill="none" stroke="#38231F" stroke-width="3.2"/></svg>`,
  spark: `<svg viewBox="0 0 16 16"><path d="M8 0c.6 4.6 2.8 6.9 8 8-5.2 1.1-7.4 3.4-8 8-.6-4.6-2.8-6.9-8-8 5.2-1.1 7.4-3.4 8-8Z" fill="currentColor"/></svg>`,
  wisp: `<svg viewBox="0 0 12 32" fill="none"><path d="M6 31C1 25 11 20 6 14S2 5 6 1" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`,
};

function effectsHtml(kind) {
  if (kind === "steam")
    return `<span class="dish-fx" aria-hidden="true">${[22, 46, 70].map((x, i) => `<span class="fx-steam" style="--x:${x}%;--d:${i * 0.8}s">${FX_SVG.wisp}</span>`).join("")}</span>`;
  if (kind === "bubbles")
    return `<span class="dish-fx" aria-hidden="true">${[[18, 6, 0, -4], [44, 9, 0.6, 5], [68, 5, 1.1, -6], [82, 7, 1.6, 3]]
      .map(([x, s, d, dx]) => `<span class="fx-bubble" style="--x:${x}%;--s:${s}px;--d:${d}s;--dx:${dx}px"></span>`).join("")}</span>`;
  if (kind === "sparkle")
    return `<span class="dish-fx" aria-hidden="true">${[[-12, 8, 11, 0], [92, -6, 9, 0.5], [96, 70, 12, 1], [-8, 78, 8, 1.4]]
      .map(([x, y, s, d], i) => `<span class="fx-spark ${i % 2 ? "text-cherry" : "text-terra"}" style="--x:${x}%;--y:${y}%;--s:${s}px;--d:${d}s">${FX_SVG.spark}</span>`).join("")}</span>`;
  const bits = kind === "stack"
    ? [FX_SVG.leaf(), FX_SVG.tomato, FX_SVG.cheese, FX_SVG.seed, FX_SVG.leaf("#86b84f")]
    : [FX_SVG.pepperoni, FX_SVG.leaf("#3f7d32"), FX_SVG.olive, FX_SVG.cheese, FX_SVG.pepperoni];
  return `<span class="dish-fx" aria-hidden="true">${bits
    .map((b, i) => `<span class="fx-bit" style="--x:${10 + i * 19}%;--d:${i * 0.32}s;--dx:${(i - 2) * 7}px;--rot:${(i % 2 ? 1 : -1) * (90 + i * 40)}deg">${b}</span>`)
    .join("")}</span>`;
}

function dishHtml(p, index = 0) {
  const kind = fxFor(p.category);
  // Effects only appear on hover / when added, so the pages stay clean.
  const ambient = false;
  return `<span class="dish" style="--i:${index}"${ambient ? " data-ambient" : ""}>
    <span class="dish-frame relative block overflow-hidden rounded-2xl bg-peach/60 h-[60px] w-[60px]">${photo(p.image, p.alt)}<span class="dish-glare" aria-hidden="true"></span></span>
    ${!p.image ? "" : `<span class="dish-lift" aria-hidden="true"><span class="dish-float"><span class="dish-hover"><span class="dish-pop"><span class="dish-cut">${photo(p.image, "")}</span></span>${effectsHtml(kind)}</span></span></span>`}
  </span>`;
}

function menuRowHtml(p, index = 0) {
  const sized = p.sizes && p.sizes.length > 1;
  return `<div class="menu-row group relative flex items-center gap-3 py-2">
    <button data-open="${p.id}" class="flex min-w-0 flex-1 items-center gap-3 text-left" aria-label="${escapeHtml(p.name)}, ${priceText(p)}. View details">
      ${dishHtml(p, index)}
      <span class="min-w-0 flex-1">
        <span class="flex items-start gap-1.5">${dietDot(p, "mt-[3px]")}<span class="font-bold leading-snug text-espresso text-[0.95rem]">${escapeHtml(p.name)}</span></span>
        <span class="mt-0.5 block text-espresso/60 line-clamp-1 text-[0.8rem]">${escapeHtml(p.description)}</span>
        ${sized ? `<span class="mt-1 flex flex-wrap gap-x-3 text-[0.82rem] font-semibold text-cherry">${p.sizes.map((s) => `<span><span class="text-espresso/50">${escapeHtml(s.label)}</span> ₹${s.price}</span>`).join("")}</span>` : ""}
      </span>
    </button>
    <div class="flex shrink-0 flex-col items-end gap-1">
      ${!sized ? `<span class="price font-display text-[1.05rem] text-cherry">${priceText(p)}</span>` : ""}
      <span class="menu-row__act">${heartBtn(p)}${!p.available ? '<span class="sold-out">Sold out</span>' : ""}${isOrderable(p) ? `<button data-add="${p.id}" aria-label="${sized ? `Choose an option for ${escapeHtml(p.name)}` : `Add ${escapeHtml(p.name)} to cart`}" class="add-btn relative grid h-9 w-9 place-items-center rounded-full text-cream transition-colors hover:bg-cherry bg-espresso">${icon("plus", "add-plus-icon h-4 w-4")}</button>` : ""}</span>
    </div>
  </div>`;
}

/** Dishes per page. `compact` (phones, one page at a time) puts one fewer dish on each page.
    With `fits(spec)`, each page instead takes as many dishes as fit (measured), up to a cap. */
function buildPages(compact = false, fits = null) {
  const FIRST = fits ? (compact ? 5 : 6) : compact ? 3 : 4;
  const REST = fits ? (compact ? 6 : 7) : compact ? 4 : 5;
  const pages = [{ kind: "cover" }, { kind: "index" }];
  const catStart = {};
  for (const cat of menuCats) {
    const items = productsIn(cat.id);
    catStart[cat.id] = pages.length;
    /** Most dishes from `at` that fit on one page (at least one). */
    const fitFrom = (at, pt) => {
      const max = pt === 0 ? FIRST : REST;
      let n = 1;
      while (n < max && at + n < items.length && fits({ kind: "items", cat, items: items.slice(at, at + n + 1), first: pt === 0, part: pt })) n++;
      return n;
    };
    // fill-to-fit: count the pages this category needs, then share the dishes evenly
    // between them (4 + 4 + 4 + 4 instead of 5 + 5 + 5 + 1)
    let need = 0;
    if (fits) for (let at = 0; at < items.length; need++) at += fitFrom(at, need);
    let i = 0, part = 0;
    while (i < items.length) {
      let n = part === 0 ? FIRST : REST;
      if (fits) n = Math.min(fitFrom(i, part), Math.ceil((items.length - i) / Math.max(1, need - part)));
      pages.push({ kind: "items", cat, items: items.slice(i, i + n), first: part === 0, part });
      i += n;
      part++;
    }
  }
  // cover + ... + back must give an even count for clean spreads
  if ((pages.length + 1) % 2 !== 0) pages.push({ kind: "note" });
  pages.push({ kind: "back" });
  return { pages, catStart };
}

function pageHtml(spec, number, catStart) {
  if (spec.kind === "cover") {
    let li = 0;
    const word = (w, cls) => `<span class="${cls}" aria-hidden="true">${[...w].map((c) => `<span class="bc-l" style="--li:${li++}">${c}</span>`).join("")}</span>`;
    return `<div class="book-cover"><h3 class="bc-title" aria-label="The Gossip Hub">${word("The", "bc-the")}${word("Gossip", "bc-main")}${word("Hub", "bc-main")}</h3></div>`;
  }
  if (spec.kind === "index")
    return `<div class="paper book-paper flex h-full flex-col p-7 md:p-9">
      <p class="font-serif text-lg italic text-cherry">Inside</p>
      <h3 class="font-display text-4xl uppercase text-espresso">Contents</h3>
      <ol class="mt-5 flex-1 space-y-0.5">
        ${menuCats.map((c) => `<li><button data-jump="${catStart[c.id]}" class="flex w-full items-baseline gap-2 rounded-lg px-2 py-1.5 text-left text-espresso transition hover:bg-peach/50"><span class="font-bold">${escapeHtml(c.name)}</span><span class="mx-1 flex-1 translate-y-[-3px] border-b-2 border-dotted border-espresso/25"></span><span class="font-display text-sm text-cherry">${catStart[c.id] + 1}</span></button></li>`).join("")}
      </ol>
      <p class="mt-3 flex items-center gap-4 text-xs text-espresso/60">
        <span class="flex items-center gap-1.5">${vegDot(true)} Veg</span>
        <span class="flex items-center gap-1.5">${vegDot(false)} Non-veg</span>
        <span>Prices in ₹</span>
      </p>
    </div>`;
  if (spec.kind === "items")
    return `<div class="paper book-paper flex h-full flex-col p-6 md:p-8">
      ${spec.first
        ? `<header class="mb-2 border-b-2 border-espresso pb-3"><h3 class="font-display text-[2.4rem] uppercase leading-none text-cherry">${escapeHtml(spec.cat.name)}</h3><p class="mt-1 font-serif text-base italic text-espresso/70">${escapeHtml(spec.cat.blurb)}</p></header>`
        : `<header class="mb-1 flex items-baseline justify-between border-b border-espresso/20 pb-2"><h3 class="font-display text-xl uppercase text-cherry">${escapeHtml(spec.cat.name)}</h3><span class="font-serif text-sm italic text-espresso/50">continued</span></header>`}
      <div class="flex-1 divide-y divide-espresso/10">${spec.items.map((p, i) => menuRowHtml(p, i)).join("")}</div>
      <footer class="mt-2 text-center font-display text-xs text-espresso/40">${number + 1}</footer>
    </div>`;
  if (spec.kind === "note")
    return `<div class="paper book-paper flex h-full flex-col items-center justify-center p-10 text-center">
      <p class="font-serif text-3xl italic text-espresso">Psst…</p>
      <p class="mt-3 max-w-[22ch] text-lg text-espresso/70">Can&apos;t decide? Ask us what everyone&apos;s ordering today.</p>
    </div>`;
  return `<div class="book-cover book-cover-back" aria-label="Back cover"></div>`;
}

const flipbook = $("#flipbook") && (() => {
  const root = $("#flipbook");
  let compact = null; // phones: fewer dishes per page
  let spread = false; // two pages side by side (wide screens)
  let pages = [];
  let catStart = {};
  let html = [];
  let pos = 0; // spread index (spread mode) or page index (single mode)
  let pageW = 480, pageH = 660;
  let turning = null;
  let shell, book, slotL, slotR, counter, hint;
  let findBox, findInput, findClear, results, resultsRow, findCount, priceSel;
  const find = { q: "", diet: "all", price: "any" }; // search + filters
  let pendingFind = null; // dish to highlight once the book lands on its page

  /* ── geometry ── */
  const spreadCount = () => pages.length / 2 + 1;
  const spreadPages = (s) => [s === 0 ? null : 2 * s - 1, 2 * s <= pages.length - 1 ? 2 * s : null];
  const pageOf = (s) => (spread ? (s === 0 ? 0 : 2 * s - 1) : s);
  const posOf = (page) => (spread ? (page === 0 ? 0 : Math.floor((page + 1) / 2)) : page);
  const lastPos = () => (spread ? spreadCount() - 1 : pages.length - 1);

  /* Off-screen page renderer, to measure a page's natural height at the real page width. */
  function probe(w) {
    const el = document.createElement("div");
    el.setAttribute("aria-hidden", "true");
    el.style.cssText = `position:absolute;left:0;top:0;width:${w}px;visibility:hidden;pointer-events:none;contain:layout style`;
    book.appendChild(el);
    return {
      height(markup) {
        el.innerHTML = markup;
        const paper = el.firstElementChild;
        paper.style.height = "auto";
        return Math.ceil(paper.getBoundingClientRect().height);
      },
      remove: () => el.remove(),
    };
  }

  /** (Re)paginates for the current page size: pages are filled with as many dishes as really fit
      (names, options and prices wrap differently, so a fixed count clipped dishes or left gaps). */
  let laidOut = "";
  function paginate() {
    const key = `${compact}|${Math.round(pageW)}|${Math.round(pageH)}`;
    if (key === laidOut) return;
    laidOut = key;
    {
      const pr = probe(pageW);
      const fakeStart = Object.fromEntries(menuCats.map((c) => [c.id, 99]));
      pageH = Math.max(pageH, pr.height(pageHtml({ kind: "index" }, 1, fakeStart))); // the contents page must fit too
      ({ pages, catStart } = buildPages(compact, (spec) => pr.height(pageHtml(spec, 99, fakeStart)) <= pageH));
      pr.remove();
    }
    html = pages.map((sp, i) => pageHtml(sp, i, catStart));
  }

  /** Safety net: the natural height of the tallest page (e.g. one very long dish on a tiny screen). */
  function tallestPage() {
    const pr = probe(pageW);
    let h = 0;
    pages.forEach((sp, i) => { if (sp.kind === "items" || sp.kind === "index") h = Math.max(h, pr.height(html[i])); });
    pr.remove();
    return h;
  }

  function measure() {
    const cw = root.clientWidth;
    spread = cw >= 600;
    const side = spread ? 64 : 0; // gutter for the vertical "THE GOSSIP HUB"
    pageW = Math.min(560, spread ? (cw - side * 2) / 2 : cw);
    // phones show one page at a time, so the page can be a little taller than the book shape
    pageH = compact
      ? Math.max(460, Math.min(700, pageW * 1.6)) // width only: phone URL bars resize the window on scroll
      : Math.max(420, Math.min(770, (pageW * 660) / 480));
    const before = laidOut;
    paginate();
    if (laidOut !== before) pageH = Math.max(pageH, tallestPage());
    else pageH = Math.max(pageH, tallestH);
    tallestH = pageH;
    book.style.width = `${spread ? pageW * 2 : pageW}px`;
    book.style.height = `${pageH}px`;
    book.classList.toggle("book-single", !spread);
    shell.classList.toggle("is-spread", spread);
    shell.style.setProperty("--bookw", `${spread ? pageW * 2 : pageW}px`);
    [slotL, slotR].forEach((s) => {
      s.style.width = `${pageW}px`;
      s.style.height = `${pageH}px`;
    });
    slotL.style.left = "0px";
    slotR.style.left = spread ? `${pageW}px` : "0px";
  }
  let tallestH = 0;

  function fill(slot, i) {
    slot.innerHTML = i == null ? "" : `<div class="h-full overflow-hidden">${html[i]}</div>`;
    slot.classList.toggle("is-empty", i == null);
    slot.classList.toggle("is-hard", i != null && (pages[i].kind === "cover" || pages[i].kind === "back"));
    markRows(slot);
    favs.paint(slot);
  }

  function show() {
    if (spread) {
      const [l, r] = spreadPages(pos);
      fill(slotL, l);
      fill(slotR, r);
      slotL.hidden = false;
    } else {
      fill(slotR, pos);
      slotL.hidden = true;
    }
    centreFor(pos);
    paintUi();
    if (pendingFind) highlight(pendingFind);
  }

  /** A closed book (cover or back) sits in the middle instead of on one half. */
  function centreFor(p) {
    const off = !spread ? 0 : p === 0 ? -pageW / 2 : p === lastPos() ? pageW / 2 : 0;
    book.style.translate = `${off}px 0`;
  }

  function paintUi() {
    const page = pageOf(pos);
    counter.textContent = `${page + 1} / ${pages.length}`;
  }

  /* ── turning a page ──
     A "leaf" (front + back face) rotates over the spine while the pages
     underneath already show where the turn is heading. */
  function begin(target) {
    if (turning || target === pos || target < 0 || target > lastPos()) return null;
    const fwd = target > pos;
    const leaf = document.createElement("div");
    leaf.className = "book-leaf";
    const face = (i, back) => `<div class="book-face${back ? " book-back" : ""}${i != null && (pages[i].kind === "cover" || pages[i].kind === "back") ? " is-hard" : ""}">${i == null ? "" : `<div class="h-full overflow-hidden">${html[i]}</div>`}<span class="book-shade"></span></div>`;
    let set;
    if (spread) {
      const [cl, cr] = spreadPages(pos);
      const [tl, tr] = spreadPages(target);
      if (fwd) {
        leaf.innerHTML = face(cr) + face(tl, true);
        Object.assign(leaf.style, { left: `${pageW}px`, width: `${pageW}px`, height: `${pageH}px`, transformOrigin: "0 50%" });
        fill(slotR, tr);
        set = (p) => (leaf.style.transform = `rotateY(${-180 * p}deg)`);
      } else {
        leaf.innerHTML = face(cl) + face(tr, true);
        Object.assign(leaf.style, { left: "0px", width: `${pageW}px`, height: `${pageH}px`, transformOrigin: "100% 50%" });
        fill(slotL, tl);
        set = (p) => (leaf.style.transform = `rotateY(${180 * p}deg)`);
      }
      turning = {
        fwd, target, leaf, set,
        restore() { fill(slotL, cl); fill(slotR, cr); },
      };
    } else {
      if (fwd) {
        leaf.innerHTML = face(pos) + face(null, true);
        fill(slotR, target);
        set = (p) => (leaf.style.transform = `rotateY(${-180 * p}deg)`);
      } else {
        leaf.innerHTML = face(target) + face(null, true);
        set = (p) => (leaf.style.transform = `rotateY(${-180 * (1 - p)}deg)`);
      }
      Object.assign(leaf.style, { left: "0px", width: `${pageW}px`, height: `${pageH}px`, transformOrigin: "0 50%" });
      const cur = pos;
      turning = { fwd, target, leaf, set, restore() { fill(slotR, cur); } };
    }
    turning.p = 0;
    turning.apply = (p) => {
      turning.p = p;
      set(p);
      leaf.style.setProperty("--shade", Math.sin(p * Math.PI).toFixed(3));
    };
    turning.apply(0);
    centreFor(target);
    book.appendChild(leaf);
    shell.classList.add("book-turning");
    return turning;
  }

  function settle(t, complete, ms = 850) {
    const from = t.p;
    const to = complete ? 1 : 0;
    const dur = reducedMotion() ? 0 : ms * Math.abs(to - from);
    const t0 = performance.now();
    const ease = (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
    const frame = (now) => {
      const k = dur ? Math.min(1, (now - t0) / dur) : 1;
      t.apply(from + (to - from) * ease(k));
      if (k < 1) return requestAnimationFrame(frame);
      t.leaf.remove();
      shell.classList.remove("book-turning");
      turning = null;
      if (complete) {
        pos = t.target;
        show();
      } else {
        t.restore();
        centreFor(pos);
      }
    };
    requestAnimationFrame(frame);
  }

  const flipTo = (target, ms) => {
    const t = begin(target);
    if (t) settle(t, true, ms);
  };
  const next = () => flipTo(pos + 1);
  const prev = () => flipTo(pos - 1);
  const jump = (page) => flipTo(posOf(page));

  /* ── drag a page (mouse) or swipe (touch) ── */
  function initDrag() {
    let start = null; // { x, y, t, dir }
    let t = null;
    let suppressClick = false;
    book.addEventListener("pointerdown", (e) => {
      if (turning || e.button > 0) return;
      start = { x: e.clientX, y: e.clientY, time: performance.now(), id: e.pointerId };
      suppressClick = false;
    });
    book.addEventListener("pointermove", (e) => {
      if (!start || e.pointerId !== start.id) return;
      const dx = e.clientX - start.x;
      const dy = e.clientY - start.y;
      if (!t) {
        if (Math.abs(dx) < 12 || Math.abs(dx) < Math.abs(dy)) return;
        t = begin(dx < 0 ? pos + 1 : pos - 1);
        if (!t) { start = null; return; }
        suppressClick = true;
        book.setPointerCapture(start.id);
      }
      const span = spread ? pageW * 2 : pageW;
      const p = Math.max(0, Math.min(1, (t.fwd ? -dx : dx) / span));
      t.apply(p);
    });
    const end = (e) => {
      if (!start) return;
      const s = start;
      start = null;
      if (!t) return;
      const cur = t;
      t = null;
      const v = (e.clientX - s.x) / Math.max(1, performance.now() - s.time); // px per ms
      const fast = cur.fwd ? v < -0.4 : v > 0.4;
      settle(cur, cur.p > (compact ? 0.08 : 0.25) || fast);
    };
    book.addEventListener("pointerup", end);
    book.addEventListener("pointercancel", end);
    book.addEventListener("click", (e) => {
      if (suppressClick) {
        e.stopPropagation();
        e.preventDefault();
        suppressClick = false;
      }
    }, true);
  }

  /* ── dish actions ── */
  function onClick(e) {
    const jumpBtn = e.target.closest("[data-jump]");
    if (jumpBtn) return jump(+jumpBtn.dataset.jump);
    const heart = e.target.closest("[data-fav]");
    if (heart) return favs.toggle(heart);
    const add = e.target.closest("[data-add]");
    if (add) {
      const p = productById(add.dataset.add);
      if (p.sizes && p.sizes.length > 1) return openProduct(p);
      const row = add.closest(".menu-row");
      addProduct(p, { from: row });
      add.classList.replace("bg-espresso", "bg-cherry");
      add.innerHTML = `<span class="add-pop grid place-items-center">${icon("check", "h-4 w-4", 3)}<span aria-hidden="true" class="add-ring"></span><span aria-hidden="true" class="add-plus">+1</span></span>`;
      const dish = $(".dish", row);
      dish.removeAttribute("data-hop");
      void dish.offsetWidth;
      dish.setAttribute("data-hop", "");
      clearTimeout(add._t);
      add._t = setTimeout(() => {
        add.classList.replace("bg-cherry", "bg-espresso");
        add.innerHTML = icon("plus", "add-plus-icon h-4 w-4");
        dish.removeAttribute("data-hop");
      }, 1100);
      return;
    }
    const open = e.target.closest("[data-open]");
    if (open) openProduct(productById(open.dataset.open));
  }

  /* ── search + filters ── */
  const filtering = () => !!(find.q || find.diet !== "all" || find.price !== "any");
  const catName = (id) => (menuCats.find((c) => c.id === id) || {}).name || "";
  function matches(x) {
    if (find.diet === "veg" && !x.veg) return false;
    if (find.diet === "nonveg" && x.veg && !x.both) return false;
    if (find.price !== "any") {
      if (x.price == null) return false;
      const [lo, hi] = find.price.split("-");
      if (x.price < +lo || (hi && x.price > +hi)) return false;
    }
    if (find.q) {
      const hay = `${x.name} ${x.description} ${catName(x.category)} ${(x.moods || []).join(" ")}`.toLowerCase();
      return find.q.split(/\s+/).every((w) => hay.includes(w));
    }
    return true;
  }
  /** Rows on the open pages that don't match the filters fade back. */
  function markRows(scope) {
    const on = filtering();
    $$(".menu-row", scope).forEach((row) => {
      const btn = $("[data-open]", row);
      row.classList.toggle("is-miss", on && !!btn && !matches(productById(btn.dataset.open)));
    });
  }
  function cardHtml(x, i) {
    const sized = x.sizes && x.sizes.length > 1;
    return `<div class="fb-card" style="--ci:${Math.min(i, 12)}">
      <button type="button" data-find="${x.id}" class="fb-card-main" aria-label="Show ${escapeHtml(x.name)} in the menu book">
        <span class="fb-card-img">${photo(x.image, x.alt)}</span>
        <span class="fb-card-body">
          <span class="fb-card-name">${dietDot(x, "mt-[2px]")}<span>${escapeHtml(x.name)}</span></span>
          <span class="fb-card-cat">${escapeHtml(catName(x.category))}</span>
        </span>
      </button>
      <div class="fb-card-foot">
        <span class="price text-cherry">${priceText(x)}</span>
        ${isOrderable(x) ? `<button type="button" data-find-add="${x.id}" class="fb-card-add" aria-label="${sized ? `Choose an option for ${escapeHtml(x.name)}` : `Add ${escapeHtml(x.name)} to cart`}">${icon("plus", "h-4 w-4")}</button>` : ""}
      </div>
    </div>`;
  }
  function paintFind() {
    const on = filtering();
    findClear.hidden = !find.q;
    $$("[data-diet]", findBox).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.diet === find.diet)));
    priceSel.value = find.price;
    priceSel.closest(".fb-price").classList.toggle("is-set", find.price !== "any");
    results.hidden = !on;
    markRows(book);
    paintUi();
    if (!on) return;
    const list = dishes.filter(matches);
    findCount.textContent = list.length
      ? `${list.length} ${list.length === 1 ? "dish" : "dishes"}`
      : "No dishes match";
    resultsRow.innerHTML = list.map(cardHtml).join("");
    resultsRow.scrollLeft = 0;
  }
  function highlight(id) {
    pendingFind = null;
    const btn = $(`.menu-row [data-open="${id}"]`, book);
    if (!btn) return;
    const row = btn.closest(".menu-row");
    row.classList.remove("is-found");
    void row.offsetWidth;
    row.classList.add("is-found");
    clearTimeout(row._found);
    row._found = setTimeout(() => row.classList.remove("is-found"), 2400);
  }
  function goToDish(id) {
    const page = pages.findIndex((sp) => sp.kind === "items" && sp.items.some((x) => x.id === id));
    if (page < 0 || turning) return;
    pendingFind = id;
    const r = shell.getBoundingClientRect();
    if (r.top < 0 || r.bottom > innerHeight) shell.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth", block: "center" });
    const target = posOf(page);
    if (target === pos) highlight(id);
    else flipTo(target);
  }
  function onFindClick(e) {
    const diet = e.target.closest("[data-diet]");
    if (diet) { find.diet = find.diet === diet.dataset.diet ? "all" : diet.dataset.diet; return paintFind(); }
    if (e.target.closest("[data-find-clear]")) { findInput.value = ""; find.q = ""; findInput.focus(); return paintFind(); }
    if (e.target.closest("[data-find-reset]")) {
      findInput.value = "";
      Object.assign(find, { q: "", diet: "all", price: "any" });
      return paintFind();
    }
    const add = e.target.closest("[data-find-add]");
    if (add) {
      const x = productById(add.dataset.findAdd);
      if (x.sizes && x.sizes.length > 1) return openProduct(x);
      addProduct(x, { from: add.closest(".fb-card") });
      add.classList.add("is-added");
      add.innerHTML = icon("check", "h-4 w-4", 3);
      clearTimeout(add._t);
      add._t = setTimeout(() => { add.classList.remove("is-added"); add.innerHTML = icon("plus", "h-4 w-4"); }, 1100);
      return;
    }
    const card = e.target.closest("[data-find]");
    if (card) goToDish(card.dataset.find);
  }

  /* ── build ── */
  function build() {
    const c = window.innerWidth < 768;
    const keepPage = pages.length ? pageOf(pos) : 0;
    if (c !== compact) {
      compact = c;
      hint.textContent = compact ? "Swipe to turn the page, or tap a dish for details." : "Drag a page corner, use the arrows, or tap a dish for details.";
    }
    measure();
    pos = Math.min(posOf(Math.min(keepPage, pages.length - 1)), lastPos());
    show();
  }

  function init() {
    root.innerHTML = `
      <div class="fb-find">
        <div class="fb-bar">
          <label class="fb-search">
            ${icon("search", "fb-search-icon")}
            <input type="search" autocomplete="off" spellcheck="false" placeholder="Search the menu" aria-label="Search the menu" />
            <button type="button" data-find-clear class="fb-search-clear" aria-label="Clear search" hidden>${icon("x", "h-4 w-4")}</button>
          </label>
          <div class="fb-controls">
            <div class="fb-diet" role="group" aria-label="Veg or non-veg">
              <button type="button" data-diet="veg" aria-pressed="false"><span class="fb-dot is-veg" aria-hidden="true"></span>Veg</button>
              <button type="button" data-diet="nonveg" aria-pressed="false"><span class="fb-dot" aria-hidden="true"></span>Non-veg</button>
            </div>
            <label class="fb-price">
              <span class="sr-only">Price</span>
              <select data-price-select>
                <option value="any">Any price</option>
                <option value="0-99">Under ₹100</option>
                <option value="100-199">₹100 – 199</option>
                <option value="200-">₹200 +</option>
              </select>
              ${icon("chevron-right", "fb-price-chev")}
            </label>
          </div>
        </div>
        <div class="fb-results" hidden>
          <div class="fb-results-head">
            <span data-find-count aria-live="polite"></span>
            <button type="button" data-find-reset>Clear</button>
          </div>
          <div class="fb-results-row no-scrollbar"></div>
        </div>
      </div>
      <div class="living-book relative">
        <p class="book-side" aria-hidden="true">The Gossip Hub</p>
        <div aria-hidden="true" class="absolute inset-x-[6%] bottom-[-18px] h-10 rounded-[50%] bg-black/40 blur-2xl"></div>
        <div class="book relative mx-auto">
          <div class="book-page book-left"></div>
          <div class="book-page book-right"></div>
        </div>
      </div>
      <div class="fb-nav">
        <button data-prev class="fb-nav-btn" aria-label="Previous page">${icon("chevron-left", "h-5 w-5")}</button>
        <span data-counter class="fb-counter" aria-live="polite"></span>
        <button data-next class="fb-nav-btn" aria-label="Next page">${icon("chevron-right", "h-5 w-5")}</button>
      </div>
      <p data-hint class="sr-only"></p>`;
    shell = $(".living-book", root);
    book = $(".book", root);
    slotL = $(".book-left", root);
    slotR = $(".book-right", root);
    counter = $("[data-counter]", root);
    hint = $("[data-hint]", root);
    findBox = $(".fb-find", root);
    findInput = $("input", findBox);
    findClear = $("[data-find-clear]", findBox);
    results = $(".fb-results", findBox);
    resultsRow = $(".fb-results-row", findBox);
    findCount = $("[data-find-count]", findBox);
    priceSel = $("[data-price-select]", findBox);
    priceSel.addEventListener("change", () => { find.price = priceSel.value; paintFind(); });
    // touching the book or the search stops the automatic opening
    ["pointerdown", "keydown"].forEach((t) => root.addEventListener(t, () => clearTimeout(openTimer)));
    findBox.addEventListener("click", onFindClick);
    findInput.addEventListener("input", () => {
      find.q = findInput.value.trim().toLowerCase();
      paintFind();
    });
    findInput.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && findInput.value) { findInput.value = ""; find.q = ""; paintFind(); }
      if (e.key === "Enter") { const first = $("[data-find]", resultsRow); if (first) goToDish(first.dataset.find); }
    });

    $("[data-prev]", root).addEventListener("click", prev);
    $("[data-next]", root).addEventListener("click", next);
    book.addEventListener("click", onClick);
    root.addEventListener("keydown", (e) => {
      if (e.target.closest("input, .fb-find")) return; // arrows belong to the search box there
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    });
    initDrag();

    // Desktop: dishes lean away from the cursor, their shadows toward it.
    let frame = 0;
    shell.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const { clientX, clientY } = e;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = shell.getBoundingClientRect();
        shell.style.setProperty("--mx", (((clientX - r.left) / r.width) * 2 - 1).toFixed(3));
        shell.style.setProperty("--my", (((clientY - r.top) / r.height) * 2 - 1).toFixed(3));
      });
    });
    shell.addEventListener("pointerleave", () => {
      cancelAnimationFrame(frame);
      shell.style.setProperty("--mx", "0");
      shell.style.setProperty("--my", "0");
    });
    // Pause every page animation while the book is scrolled out of view.
    if ("IntersectionObserver" in window)
      new IntersectionObserver(([e]) => shell.classList.toggle("book-idle", !e.isIntersecting), { rootMargin: "120px" }).observe(shell);

    let rt = 0;
    window.addEventListener("resize", () => {
      clearTimeout(rt);
      rt = setTimeout(() => router.current === "menu" && !turning && build(), 150);
    });
    // text wraps differently once the web fonts arrive: measure the page height again
    if (document.fonts) document.fonts.ready.then(() => { laidOut = ""; if (router.current === "menu" && !turning && pages.length) build(); });
  }

  let ready = false;
  let openTimer = 0;
  function playOpening() {
    clearTimeout(openTimer);
    pos = 0;
    show();
    shell.classList.remove("book-intro");
    void shell.offsetWidth;
    shell.classList.add("book-intro");
    onIntroDone(() => {
      openTimer = setTimeout(() => {
        if (router.current === "menu" && pos === 0 && !turning) flipTo(1, 1300);
      }, reducedMotion() ? 900 : 2100);
    });
  }
  /** Shown until the live menu is here (the server can need a minute to wake up). */
  function waiting() {
    root.innerHTML = `<div class="menu-wait" role="status">${menuError
      ? `<p>${escapeHtml(menuError)}</p><button type="button" class="btn btn-light" data-menu-retry>Try again</button>`
      : '<span class="spinner" aria-hidden="true"></span><p>Loading the menu…</p><p class="menu-wait__hint">The first time can take up to a minute.</p>'}</div>`;
  }
  root.addEventListener("click", (e) => {
    if (e.target.closest("[data-menu-retry]")) { loadLiveMenu(); waiting(); }
  });
  /** Prices, dishes or availability changed while the page is open. */
  function refreshBook() {
    if (router.current !== "menu") return;
    if (!ready || !dishes.length) return api.enter();
    if (turning) return setTimeout(refreshBook, 400);
    laidOut = "";
    tallestH = 0;
    build();
    paintFind();
  }
  menuSubs.push(refreshBook);
  const api = {
    enter() {
      if (!dishes.length) return waiting();
      if (!ready) {
        init();
        ready = true;
      }
      build();
      playOpening();
    },
  };
  return api;
})();

/* ═══════════════ ABOUT ═══════════════ */
const about = $("#about") && (() => {
  const section = $("#about");
  function paintStats() {
  const list = dishes.length ? dishes : products;
  const vegCount = list.filter((p) => p.veg).length;
  $("[data-stat='categories']").textContent = (menuCats.length ? menuCats : categories).length;
  $("#about-badges").innerHTML = [`${list.length} dishes & drinks`, `${vegCount} vegetarian picks`, "Veg & non-veg", "Shakes & mojitos", "Chai to cold coffee"]
    .map((t) => `<span class="rounded-full border border-sage bg-sage/40 px-4 py-2 text-sm font-semibold text-espresso/80">${escapeHtml(t)}</span>`)
    .join("");
  }
  paintStats();
  menuSubs.push(paintStats);

  const masks = $$("[data-mask]", section);
  const lines = $$("[data-about-line]", section);
  let scrollBound = false;

  // Photos open like a window and settle as you scroll past them.
  function onScroll() {
    if (router.current !== "about") return;
    const vh = window.innerHeight;
    masks.forEach((m) => {
      const r = m.getBoundingClientRect();
      const t = Math.max(0, Math.min(1, (vh - r.top) / (vh + r.height)));
      const im = $("img", m);
      if (im) im.style.transform = `scale(${(1.25 - 0.25 * t).toFixed(4)})`;
    });
  }

  function enter() {
    if (reducedMotion() || !("IntersectionObserver" in window)) return;
    masks.forEach((m, i) => {
      m.style.clipPath = "inset(100% 0% 0% 0% round 28px)";
      const io = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const a = m.animate([{ clipPath: "inset(100% 0% 0% 0% round 28px)" }, { clipPath: "inset(0% 0% 0% 0% round 28px)" }], { duration: 1300, delay: i * 150, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "forwards" });
        a.onfinish = () => { m.style.clipPath = ""; a.cancel(); };
      }, { rootMargin: "0px 0px -15% 0px" });
      io.observe(m);
    });
    lines.forEach((l) => (l.style.transform = "translateY(100%)"));
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      lines.forEach((l, i) => {
        const a = l.animate([{ transform: "translateY(100%)" }, { transform: "none" }], { duration: 1000, delay: i * 100, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "forwards" });
        a.onfinish = () => { l.style.transform = ""; a.cancel(); };
      });
    }, { rootMargin: "0px 0px -15% 0px" });
    io.observe($("[data-about-head]", section));
    if (!scrollBound) {
      scrollBound = true;
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll);
    }
    onScroll();
  }
  return { enter };
})();

/* ═══════════════ GALLERY ═══════════════ */
const gallery = $("#gallery-grid") && (() => {
  // Asymmetric spans for a 4-col (desktop) / 2-col (mobile) grid, chosen so the
  // 9 photos tile both grids completely (no half-empty last row).
  const spans = [
    "col-span-2 row-span-2",
    "col-span-1 row-span-1",
    "col-span-1 row-span-2",
    "col-span-1 row-span-1",
    "col-span-2 row-span-1 lg:col-span-1 lg:row-span-2",
    "col-span-1 row-span-1 lg:row-span-2",
    "col-span-1 row-span-1 lg:col-span-2",
    "col-span-2 row-span-2",
    "col-span-2 row-span-1",
  ];
  const grid = $("#gallery-grid");
  // Photos uploaded in the admin panel replace the built-in ones. The last list is remembered in this
  // browser, so returning visitors see the right photos at once instead of a swap.
  const CACHE = "gossiphub-gallery";
  let live = [];
  let entered = false;
  try { live = JSON.parse(localStorage.getItem(CACHE)) || []; } catch {}
  function draw() {
    const list = live.length ? live : site.photos.gallery;
    const full = list.length - (list.length % spans.length); // photos after the last full set are single tiles
    grid.innerHTML = list
    .map(
      (g, i) => `
    <figure data-clip style="--rd:${(i % 4) * 0.08}s" class="group relative overflow-hidden rounded-[28px] bg-peach ${i < full ? spans[i % spans.length] : "col-span-1 row-span-1"}" tabindex="0">
      ${photo(g.id, g.alt, "transition-transform duration-[1.2s] ease-[var(--ease-snap)] group-hover:scale-110")}
      ${g.label ? `<figcaption class="absolute bottom-3 left-3 translate-y-2 rounded-full bg-cream/95 px-3 py-1.5 text-sm font-semibold opacity-0 transition duration-500 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:opacity-100">${escapeHtml(g.label)}</figcaption>` : ""}
    </figure>`,
    )
    .join("");
  }
  draw();
  if (window.GossipAPI) window.GossipAPI.gallery().then((items) => {
    const next = items.map((g) => ({ id: g.optimizedUrl || g.imageUrl, alt: g.caption || "Photo from Gossip Hub", label: g.caption }));
    if (JSON.stringify(next) === JSON.stringify(live)) return;
    live = next;
    try { localStorage.setItem(CACHE, JSON.stringify(live)); } catch {}
    draw();
    if (entered) enter();
  }).catch(() => {}); // server unreachable: keep what is on screen

  function enter() {
    entered = true;
    const figs = $$("figure[data-clip]:not([data-revealed])", grid);
    if (reducedMotion() || !("IntersectionObserver" in window)) return figs.forEach((f) => f.setAttribute("data-revealed", ""));
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      e.target.setAttribute("data-revealed", "");
    }), { rootMargin: "0px 0px -8% 0px" });
    figs.forEach((f) => io.observe(f));
  }
  return { enter };
})();

/* ═══════════════ CONTACT + FOOTER ═══════════════ */
const INSTAGRAM = (cls) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${cls}" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="0.6" fill="currentColor"/></svg>`;

const MAIL = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="h-5 w-5" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>`;

(function contactAndFooter() {
  function paint(c) {
  const rows = [
    { ic: icon("map-pin", "h-5 w-5"), label: "Address", v: c.address },
    { ic: icon("phone", "h-5 w-5"), label: "Call us", v: c.phone },
    { ic: MAIL, label: "Email", v: c.email },
    { ic: icon("clock", "h-5 w-5"), label: "Opening hours", v: c.hours },
    { ic: INSTAGRAM("h-5 w-5"), label: "Instagram", v: c.instagramHandle },
  ].filter((r) => r.v || r.label !== "Email"); // email is optional; the others say "Coming soon" until filled in
  // Contact page only.
  if ($("#contact-rows")) $("#contact-rows").innerHTML = rows
    .map(({ ic, label, v }) => {
      let body = v ? `<span class="break-words">${escapeHtml(v)}</span>` : `<span class="font-serif italic opacity-50">Coming soon</span>`;
      if (label === "Email") body = `<a href="mailto:${escapeHtml(v)}" class="break-all hover:text-cherry">${escapeHtml(v)}</a>`;
      if (label === "Call us" && v) body = `<a href="tel:${escapeHtml(v.replace(/\s/g, ""))}" class="hover:text-cherry">${escapeHtml(v)}</a>`;
      if (label === "Instagram" && v && c.instagramUrl) body = `<a href="${escapeHtml(c.instagramUrl)}" target="_blank" rel="noreferrer" class="hover:text-cherry">${escapeHtml(v)}</a>`;
      return `<li class="flex items-start gap-4 rounded-[24px] bg-white p-5 shadow-sm">
        <span class="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-cherry text-cream">${ic}</span>
        <span><span class="block text-sm font-semibold text-espresso/60">${label}</span><span class="mt-0.5 block text-lg font-bold">${body}</span></span>
      </li>`;
    })
    .join("");

  if ($("#contact-map")) $("#contact-map").innerHTML =
    (c.mapEmbedUrl
      ? `<iframe title="Gossip Hub location on Google Maps" src="${escapeHtml(c.mapEmbedUrl)}" class="absolute inset-0 h-full w-full border-0" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>`
      : `<div class="absolute inset-0 flex flex-col items-center justify-center gap-3 p-8 text-center text-cream">
          <svg aria-hidden="true" viewBox="0 0 200 120" class="w-full max-w-sm opacity-30"><path d="M0 80 Q50 40 100 70 T200 50" stroke="#DCDDBD" stroke-width="2" fill="none"/><path d="M0 30 L200 100 M60 0 L90 120 M150 0 L130 120" stroke="#DCDDBD" stroke-width="1" fill="none"/></svg>
          ${icon("map-pin", "h-10 w-10 text-terra")}
          <p class="font-display text-xl uppercase">Map goes here</p>
          <p class="max-w-[32ch] text-sm text-cream/60">Add your Google Maps embed URL to <code class="rounded bg-cream/10 px-1">site.contact.mapEmbedUrl</code> in js/script.js.</p>
        </div>`) +
    (c.mapLink ? `<a href="${escapeHtml(c.mapLink)}" target="_blank" rel="noreferrer" class="btn btn-light absolute bottom-4 left-4">Get directions</a>` : "");

  const details = [
    { ic: icon("map-pin", "h-[17px] w-[17px]"), label: "Address", v: c.address, href: c.mapLink, external: true },
    { ic: icon("phone", "h-[17px] w-[17px]"), label: "Phone", v: c.phone, href: c.phone ? `tel:${c.phone.replace(/\s/g, "")}` : null, external: false },
    { ic: icon("clock", "h-[17px] w-[17px]"), label: "Opening hours", v: c.hours && c.hours.replace(/ ([ap]\.?m\b)/gi, "\u00a0$1").replace(/ ([–-]) /g, "\u00a0$1\u00a0"), href: null, external: false }, // keeps "11 AM – 11 PM" on one line
    { ic: INSTAGRAM("h-[17px] w-[17px]"), label: "Instagram", v: c.instagramHandle || (c.instagramUrl ? "Follow us" : null), href: c.instagramUrl, external: true },
  ];
  $("#footer-details").innerHTML = details
    .map(({ ic, label, v, href, external }) => {
      const body = `
        <span class="grid h-10 w-10 shrink-0 place-items-center rounded-full transition-colors duration-300 group-hover:bg-[#942D43]" style="box-shadow:inset 0 0 0 1px #FFF0DA33">${ic}</span>
        <span class="min-w-0">
          <span class="block text-[11px] font-bold uppercase tracking-[0.18em] opacity-50">${label}</span>
          ${v ? `<span class="block break-words font-semibold leading-snug">${escapeHtml(v)}</span>` : `<span class="block font-serif italic opacity-45">Coming soon</span>`}
        </span>`;
      const cls = "group flex items-center gap-4 rounded-2xl px-2 py-2 transition duration-300";
      return `<li>${v && href ? `<a href="${escapeHtml(href)}"${external ? ' target="_blank" rel="noreferrer"' : ""} class="${cls} hover:translate-x-1 hover:bg-white/[0.04]">${body}</a>` : `<div class="${cls}">${body}</div>`}</li>`;
    })
    .join("");
  }

  /* Draws the remembered details at once, then updates them if the owner has changed something. */
  const API = window.GossipAPI;
  const CACHE = "gossiphub-cafe";
  let cafe = null;
  try { cafe = JSON.parse(localStorage.getItem(CACHE)); } catch {}
  function paintAll() {
    paint(API ? API.cafeDetails(cafe) : {});
    const story = $("#about-story");
    if (story && cafe && Array.isArray(cafe.story) && cafe.story.length) story.innerHTML = cafe.story.map((p) => `<p>${escapeHtml(p)}</p>`).join("");
  }
  paintAll();
  if (API) API.cafe().then((doc) => {
    if (JSON.stringify(doc) === JSON.stringify(cafe)) return;
    cafe = doc;
    try { localStorage.setItem(CACHE, JSON.stringify(doc)); } catch {}
    paintAll();
  }).catch(() => {}); // server unreachable or nothing saved yet: keep what is on screen

  $("#year").textContent = new Date().getFullYear();

  // The footer opens out of a rounded card as it scrolls in.
  const footer = $("#site-footer");
  if (!reducedMotion() && "IntersectionObserver" in window) {
    footer.style.clipPath = "inset(6% 3% 0% 3% round 56px 56px 0px 0px)";
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      // The slim footer never scrolls far enough up to trigger the normal reveal, so show its content here.
      $$("[data-fadeup]", footer).forEach((el) => el.setAttribute("data-revealed", ""));
      const a = footer.animate([{ clipPath: "inset(6% 3% 0% 3% round 56px 56px 0px 0px)" }, { clipPath: "inset(0% 0% 0% 0% round 0px 0px 0px 0px)" }], { duration: 1100, easing: EASE, fill: "forwards" });
      a.onfinish = () => { footer.style.clipPath = ""; a.cancel(); };
    }, { rootMargin: "0px 0px -24px 0px" });
    io.observe(footer);
  }
})();

/* ═══════════════ COMBO BUILDER ═══════════════
   One main, one side, one drink. Kept off the menu page on request: remove the
   `hidden` attribute from <section id="combo"> in menu.html to show it again. */
const comboBuilder = $("#combo") && (() => {
  const root = $("#combo");
  const MAIN_CATS = ["burgers", "pizza", "momos", "pasta", "wraps", "sandwiches", "maggie"];
  const DRINK_CATS = ["beverages", "tea-coffee"];
  const STEPS = [
    { id: "main", label: "Main", hint: "Pick one main" },
    { id: "side", label: "Side", hint: "Pick one side" },
    { id: "drink", label: "Beverage", hint: "Pick one drink" },
  ];
  /** Combo uses the base (smallest-size) price for sized items like pizza. */
  const comboPrice = (p) => p.price || 0;
  let step = "main";
  let mainCat = "burgers";
  const pick = { main: null, side: null, drink: null };

  const options = () =>
    step === "main"
      ? products.filter((p) => p.category === mainCat && isOrderable(p))
      : step === "side"
        ? products.filter((p) => p.category === "sides" && isOrderable(p))
        : products.filter((p) => DRINK_CATS.includes(p.category) && isOrderable(p));
  const parts = () => [pick.main, pick.side, pick.drink].filter(Boolean);
  const total = () => parts().reduce((s, p) => s + comboPrice(p), 0);

  function summary(compact) {
    const n = parts().length;
    return `<div class="${compact ? "flex items-center gap-3" : ""}">
      ${compact ? `<div class="flex -space-x-3">${STEPS.map((s) => `<span class="relative h-11 w-11 overflow-hidden rounded-full border-2 border-cream bg-peach">${pick[s.id] ? photo(pick[s.id].image, "") : ""}</span>`).join("")}</div>` : ""}
      <div class="${compact ? "flex-1" : ""}">
        <p class="${compact ? "text-xs" : "text-sm"} text-cream/70">${n}/3 picked</p>
        <p class="price font-display ${compact ? "text-xl" : "text-4xl"}">${rupee(total())}</p>
      </div>
      <button data-combo-add ${n === 3 ? "" : "disabled"} class="btn btn-light ${compact ? "h-11 px-4 text-sm" : "btn-lg mt-5 w-full"}">${icon("plus", "h-4 w-4")} ${compact ? "Add combo" : "Add combo to cart"}</button>
    </div>`;
  }

  function render(changedGrid = true) {
    const posFor = (s) => (s === "main" ? "left-[22%] top-[22%] h-[56%] w-[56%]" : s === "side" ? "bottom-[2%] left-[0%] h-[36%] w-[36%]" : "right-[0%] top-[2%] h-[34%] w-[34%]");
    root.innerHTML = `
      <div class="wrap"><div class="relative">
        <div class="grid gap-8 lg:grid-cols-[1fr_380px] lg:items-start">
          <div>
            <div role="tablist" aria-label="Combo steps" class="grid grid-cols-3 gap-2 rounded-full bg-white p-1.5 shadow-sm ring-1 ring-espresso/10">
              ${STEPS.map((s, i) => {
                const on = step === s.id;
                return `<button role="tab" aria-selected="${on}" data-step="${s.id}" class="relative flex h-12 items-center justify-center gap-2 rounded-full text-sm font-bold sm:text-base ${on ? "text-cream" : "text-espresso/70"}">
                  ${on ? '<span class="absolute inset-0 rounded-full bg-espresso"></span>' : ""}
                  <span class="relative flex items-center gap-1.5">${pick[s.id] ? icon("check", `h-4 w-4 ${on ? "text-sage" : "text-cherry"}`) : `<span class="hidden sm:inline">${i + 1}.</span>`}${s.label}</span>
                </button>`;
              }).join("")}
            </div>
            ${step === "main" ? `<div class="no-scrollbar -mx-4 mt-5 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">${MAIN_CATS.map((c) => `<button data-cat="${c}" class="h-10 shrink-0 rounded-full px-4 text-sm font-semibold transition ${mainCat === c ? "bg-cherry text-cream" : "bg-white text-espresso ring-1 ring-espresso/10 hover:bg-peach/50"}">${escapeHtml(categoryName(c))}</button>`).join("")}</div>` : ""}
            <p class="mt-5 text-sm font-semibold text-espresso/60">${STEPS.find((s) => s.id === step).hint}</p>
            <div data-combo-grid class="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
              ${options().map((p) => {
                const on = pick[step] && pick[step].id === p.id;
                return `<button data-choose="${p.id}" aria-pressed="${!!on}" class="group relative overflow-hidden rounded-[20px] bg-white text-left shadow-sm transition hover:-translate-y-1 hover:shadow-lg ${on ? "ring-4 ring-cherry" : "ring-1 ring-espresso/10"}">
                  <span class="relative block aspect-[4/3] bg-peach/50">${photo(p.image, p.alt, "transition duration-500 group-hover:scale-105")}${on ? `<span class="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-cherry text-cream shadow">${icon("check", "h-4 w-4")}</span>` : ""}</span>
                  <span class="block p-3">
                    <span class="flex items-start gap-1.5 text-sm font-bold leading-tight">${vegDot(p.veg, "mt-0.5")}${escapeHtml(p.name)}</span>
                    <span class="price mt-1 block font-display text-cherry">${rupee(comboPrice(p))}${p.sizes && p.sizes.length > 1 ? '<span class="font-sans text-xs font-semibold text-espresso/50"> (S)</span>' : ""}</span>
                  </span>
                </button>`;
              }).join("")}
            </div>
          </div>

          <aside class="relative hidden rounded-[32px] bg-espresso p-6 text-cream lg:sticky lg:top-24 lg:block">
            <div data-confetti class="pointer-events-none absolute left-1/2 top-1/2 z-30"></div>
            <div data-plate class="relative mx-auto aspect-square w-full max-w-[300px]">
              <div class="absolute inset-[8%] rounded-full bg-cream/10 ring-1 ring-cream/20"></div>
              <div class="absolute inset-[18%] rounded-full border-2 border-dashed border-cream/20"></div>
              ${["main", "side", "drink"].map((s) => pick[s]
                ? `<div data-slot="${s}" class="absolute overflow-hidden rounded-full border-4 border-cream shadow-2xl ${posFor(s)}">${photo(pick[s].image, pick[s].alt)}</div>`
                : `<div class="absolute grid place-items-center rounded-full border-2 border-dashed border-cream/30 text-xs font-semibold text-cream/50 ${posFor(s)}">${STEPS.find((x) => x.id === s).label}</div>`).join("")}
            </div>
            <ul class="mt-6 space-y-2 text-sm">
              ${STEPS.map((s) => `<li class="flex items-baseline justify-between gap-3 border-b border-cream/10 pb-2"><span class="text-cream/60">${s.label}</span><span class="text-right font-semibold">${pick[s.id] ? `${escapeHtml(pick[s.id].name)} · ${rupee(comboPrice(pick[s.id]))}` : "—"}</span></li>`).join("")}
            </ul>
            <div class="mt-5">${summary(false)}</div>
            ${parts().length ? `<button data-combo-reset class="mt-3 inline-flex w-full items-center justify-center gap-2 text-sm text-cream/70 hover:text-cream">${icon("rotate-ccw", "h-4 w-4")} Start over</button>` : ""}
          </aside>
        </div>

        <div class="combo-sticky sticky bottom-3 z-30 mt-6 lg:hidden">
          <div data-bar class="relative rounded-[24px] bg-espresso p-3 pl-4 text-cream shadow-2xl">
            <div data-confetti class="pointer-events-none absolute left-1/2 top-1/2 z-30"></div>
            ${summary(true)}
            ${parts().length ? `<p class="mt-2 line-clamp-1 text-xs text-cream/70">${escapeHtml(parts().map((p) => p.name).join(" + "))}</p>` : ""}
          </div>
        </div>
      </div></div>`;
    if (changedGrid) animate($("[data-combo-grid]", root), [{ opacity: 0, transform: "translateX(20px)" }, { opacity: 1, transform: "none" }], { duration: 300 });
  }

  function confetti() {
    if (reducedMotion()) return;
    const colors = ["#942D43", "#DCDDBD", "#DCDDBD", "#38231F", "#FFFFFF"];
    $$("[data-confetti]", root).forEach((box) => {
      if (!box.offsetParent) return;
      for (let i = 0; i < 28; i++) {
        const s = 6 + Math.random() * 6;
        const x = (Math.random() - 0.5) * 360;
        const y = -120 - Math.random() * 200;
        const el = document.createElement("span");
        el.className = "absolute rounded-[2px]";
        Object.assign(el.style, { width: `${s}px`, height: `${s * 0.5}px`, background: colors[i % colors.length] });
        box.appendChild(el);
        el.animate([
          { transform: "translate(0,0) rotate(0)", opacity: 1 },
          { transform: `translate(${x / 2}px, ${y}px) rotate(${Math.random() * 270}deg)`, opacity: 1, offset: 0.5 },
          { transform: `translate(${x}px, ${y + 260}px) rotate(${Math.random() * 540}deg)`, opacity: 0 },
        ], { duration: 1400, easing: "ease-out" }).onfinish = () => el.remove();
      }
    });
  }

  root.addEventListener("click", (e) => {
    const t = e.target;
    const s = t.closest("[data-step]");
    if (s) { step = s.dataset.step; return render(); }
    const c = t.closest("[data-cat]");
    if (c) { mainCat = c.dataset.cat; return render(); }
    const ch = t.closest("[data-choose]");
    if (ch) {
      const p = productById(ch.dataset.choose);
      const nextStep = STEPS.find((x) => x.id !== step && !pick[x.id]);
      pick[step] = p;
      render(false);
      const slot = $(`[data-slot="${step}"]`, root);
      animate(slot, [{ transform: "translateY(60px) scale(0) rotate(-30deg)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 600, easing: SPRING });
      if (nextStep) setTimeout(() => { step = nextStep.id; render(); }, 250);
      return;
    }
    if (t.closest("[data-combo-add]")) {
      const all = parts();
      if (all.length !== 3) return;
      const plate = $("[data-plate]", root);
      const from = plate && plate.getBoundingClientRect().width > 0 ? plate : $("[data-bar]", root);
      addCombo({ parts: all, total: total(), image: pick.main.image }, from);
      confetti();
      return;
    }
    if (t.closest("[data-combo-reset]")) {
      pick.main = pick.side = pick.drink = null;
      step = "main";
      render();
    }
  });
  render(false);
})();

/* ═══════════════ START ═══════════════ */
routeHooks.about = { enter: () => about.enter() };
routeHooks.menu = { enter: () => flipbook.enter() };
routeHooks.gallery = { enter: () => gallery.enter() };

/* Header account button: shows the customer's initial once logged in. */
function paintAccount() {
  const b = $("#account-btn");
  if (!b || !window.GossipAPI) return;
  const c = window.GossipAPI.customer();
  const label = $("[data-account-initial]", b);
  b.setAttribute("aria-label", c ? `My account (${c.name})` : "Log in or create an account");
  b.title = c ? c.name : "Log in";
  b.href = c ? "account.html" : "login.html";
  label.textContent = c && c.name ? c.name.trim().charAt(0).toUpperCase() : "";
  b.classList.toggle("is-in", !!c);
  const m = $("#mnav-account");
  if (m) { m.href = b.href; $("span", m).textContent = c ? `My account · ${c.name.split(" ")[0]}` : "Log in / Sign up"; }
}
window.addEventListener("gossip:auth", paintAccount);
window.addEventListener("storage", paintAccount);
paintAccount();

cartButton.init();
cartBar.init();
nav.init();
initReveals();
initMagnetic();
router.start();
intro.start();
if (["home", "menu", "about"].includes(document.body.dataset.page)) loadLiveMenu();
if (document.body.dataset.page === "menu") favs.load();

})();


/* ═══════════════ GUEST NOTES / REVIEWS ═══════════════
   Front-end demo: visitor notes are stored in this browser's localStorage. */
(() => {
  const form = document.querySelector("#gh-review-form");
  const list = document.querySelector("#gh-review-list");
  if (!form || !list) return;
  const STORAGE_KEY = "gossip-hub-guest-notes";
  const nameInput = document.querySelector("#gh-review-name");
  const messageInput = document.querySelector("#gh-review-message");
  const status = document.querySelector("#gh-review-status");
  const stars = [...form.querySelectorAll(".gh-rating__star")];
  let rating = 5;
  const setRating = (value) => {
    rating = value;
    stars.forEach((star) => {
      const selected = Number(star.dataset.rating) <= rating;
      star.classList.toggle("is-selected", selected);
      star.setAttribute("aria-checked", String(Number(star.dataset.rating) === rating));
    });
  };
  stars.forEach((star) => star.addEventListener("click", () => setRating(Number(star.dataset.rating))));
  const safeRead = () => {
    try { const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); return Array.isArray(value) ? value : []; }
    catch { return []; }
  };
  const escapeText = (value) => String(value).replace(/[&<>"']/g, (char) => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[char]));
  const renderReview = (review, prepend = false) => {
    const card = document.createElement("article");
    card.className = "gh-review-card gh-review-card--visitor";
    const count = Math.max(1, Math.min(5, Number(review.rating) || 5));
    card.innerHTML = `<div class="gh-review-card__top"><span class="gh-review-stars" aria-label="${count} out of 5 stars">${"★".repeat(count)}${"☆".repeat(5-count)}</span><span class="gh-review-tag">Guest note</span></div><p class="gh-review-quote">“${escapeText(review.message)}”</p><p class="gh-review-author">${escapeText(review.name)} <span>· Guest</span></p>`;
    const previewNote = list.querySelector(".gh-review-preview-note");
    if (prepend) list.insertBefore(card, list.firstChild); else list.appendChild(card);
    if (previewNote) previewNote.hidden = true;
  };
  safeRead().slice(0, 8).reverse().forEach((review) => renderReview(review));
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = nameInput.value.trim();
    const message = messageInput.value.trim();
    if (!name || !message) return;
    const review = { name, message, rating, createdAt: Date.now() };
    const reviews = [review, ...safeRead()].slice(0, 20);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews)); }
    catch { status.textContent = "Your note could not be saved in this browser. Please try again."; return; }
    renderReview(review, true);
    form.reset(); setRating(5);
    status.textContent = "Thanks for sharing a little love with us!";
  });
})();


/* COFFEE CATCH MINI GAME */
(()=>{const arena=document.querySelector('#gh-game-arena'),button=document.querySelector('#gh-game-start'),overlay=document.querySelector('#gh-game-overlay'),player=document.querySelector('#gh-game-player'),scoreEl=document.querySelector('#gh-game-score'),timeEl=document.querySelector('#gh-game-time'),message=document.querySelector('#gh-game-message'),instructions=document.querySelector('#gh-game-instructions'),status=document.querySelector('#gh-game-status');if(!arena||!button||!player)return;let running=false,score=0,seconds=30,x=50,beans=[],raf=0,lastSpawn=0,lastFrame=0,endAt=0;const move=v=>{x=Math.max(6,Math.min(94,v));player.style.left=x+'%'};const stats=()=>{scoreEl.textContent=score;timeEl.textContent=seconds};const clear=()=>{beans.forEach(b=>b.el.remove());beans=[]};const finish=()=>{running=false;cancelAnimationFrame(raf);clear();overlay.hidden=false;message.textContent='Lovely catching! ☕';instructions.textContent=`You caught ${score} coffee bean${score===1?'':'s'}. Fancy another round?`;button.innerHTML='Play again <span aria-hidden="true">↗</span>';status.textContent=`Game over — your score is ${score}.`;window.dispatchEvent(new CustomEvent('gossip:game-over',{detail:{score}}))};const spawn=()=>{const el=document.createElement('span');el.className='gh-game__bean';const beanImg=document.createElement('img');beanImg.src='images/game/coffee-beans.png';beanImg.alt='';beanImg.draggable=false;el.appendChild(beanImg);const bx=5+Math.random()*90;el.style.left=bx+'%';arena.appendChild(el);beans.push({el,x:bx,y:-28,speed:95+Math.random()*75})};const loop=t=>{if(!running)return;const dt=Math.min((t-(lastFrame||t))/1000,.04);lastFrame=t;if(t-lastSpawn>650){spawn();lastSpawn=t}const height=arena.clientHeight,catchY=height-48;beans=beans.filter(b=>{b.y+=b.speed*dt;b.el.style.transform=`translateY(${b.y}px) rotate(${b.y*1.5}deg)`;if(b.y>catchY-22&&b.y<catchY+25&&Math.abs(b.x-x)<11){score++;stats();b.el.remove();return false}if(b.y>height){b.el.remove();return false}return true});const left=Math.max(0,Math.ceil((endAt-performance.now())/1000));if(left!==seconds){seconds=left;stats()}if(seconds<=0){finish();return}raf=requestAnimationFrame(loop)};const start=()=>{cancelAnimationFrame(raf);clear();score=0;seconds=30;move(50);stats();running=true;lastSpawn=0;lastFrame=0;endAt=performance.now()+30000;overlay.hidden=true;status.textContent='Catch as many as you can!';arena.focus({preventScroll:true});raf=requestAnimationFrame(loop)};const pointer=e=>{if(!running)return;const r=arena.getBoundingClientRect();move((e.clientX-r.left)/r.width*100)};button.addEventListener('click',start);arena.addEventListener('pointerdown',e=>{if(running){arena.setPointerCapture?.(e.pointerId);pointer(e)}});arena.addEventListener('pointermove',pointer);arena.addEventListener('keydown',e=>{if(!running)return;if(e.key==='ArrowLeft'||e.key.toLowerCase()==='a'){e.preventDefault();move(x-6)}else if(e.key==='ArrowRight'||e.key.toLowerCase()==='d'){e.preventDefault();move(x+6)}});stats()})();
