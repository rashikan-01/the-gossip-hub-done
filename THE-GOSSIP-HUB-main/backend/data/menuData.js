// Menu data from the cafe's printed menu. Check every name and price once with the cafe before going live.
// foodType: "veg" | "nonveg" | "both"  (use "both" when the item has a Veg and a Non-Veg price)

const one = (price) => [{ label: "Regular", price }];
const vegNonveg = (veg, nonveg) => [
  { label: "Veg", price: veg },
  { label: "Non-Veg", price: nonveg },
];
const dryGravy = (dry, gravy) => [
  { label: "Dry", price: dry },
  { label: "Gravy", price: gravy },
];
const shake = (price, withIceCream) => [
  { label: "Regular", price },
  { label: "With Ice Cream", price: withIceCream },
];
const item = (name, category, foodType, variants, description) => ({
  name,
  category,
  foodType,
  variants,
  ...(description ? { description } : {}),
});

const menu = [
  // Beverage (Mineral water is sold at MRP, add it from the owner side)
  item("Ek Pyali Mohabbat Wali", "Beverage", "veg", one(25)),
  item("Kulhad Wala Ishq", "Beverage", "veg", one(30)),
  item("Sukoon Wali Coffee", "Beverage", "veg", one(40)),
  item("Soft Drink", "Beverage", "veg", one(40)),

  // Mocktail & Shakes
  item("Watermelon Fizz", "Mocktail & Shakes", "veg", one(99)),
  item("Masala Lemonade", "Mocktail & Shakes", "veg", one(99)),
  item("Lychee Desire", "Mocktail & Shakes", "veg", one(99)),
  item("Blue Heaven", "Mocktail & Shakes", "veg", one(99)),
  item("Virgin Mojito", "Mocktail & Shakes", "veg", one(99)),
  item("Choice of Juice", "Mocktail & Shakes", "veg", one(99)),
  item("Broken Brownie Shake", "Mocktail & Shakes", "veg", shake(119, 139)),
  item("Chocolate Freak Shake", "Mocktail & Shakes", "veg", shake(99, 129)),
  item("Kitkat Candy Delight Shake", "Mocktail & Shakes", "veg", shake(99, 129)),
  item("Dark Fantasy Shake", "Mocktail & Shakes", "veg", shake(99, 129)),
  item("Oreo Cookies Shake", "Mocktail & Shakes", "veg", shake(99, 129)),
  item("Cold Coffee Shake", "Mocktail & Shakes", "veg", shake(99, 129)),
  item("Strawberry Shake", "Mocktail & Shakes", "veg", shake(99, 129)),
  item("Pineapple Shake", "Mocktail & Shakes", "veg", shake(99, 129)),
  item("Mango Shake", "Mocktail & Shakes", "veg", shake(99, 129)),

  // Corns
  item("Plain Sweet Corn", "Corns", "veg", one(79)),
  item("Magic Masala Corn", "Corns", "veg", one(89)),
  item("Peri Peri Corn", "Corns", "veg", one(99)),
  item("Chilli & Oregano Corn", "Corns", "veg", one(99)),
  item("Cheese Sweet Corn", "Corns", "veg", one(109)),
  item("BBQ Sweet Corn", "Corns", "veg", one(119)),

  // Sizzler
  item("Crispy Assorted Veg in Schezwan Sauce", "Sizzler", "veg", one(229), "Sizzler with choice of rice and noodles"),
  item("Veg Sizzler", "Sizzler", "veg", one(319), "Veg Noodles, Veg Fried Rice, Chilli Paneer, Spring Roll"),
  item("Non Veg Sizzler", "Sizzler", "nonveg", one(379), "Chilli Chicken, Chicken Fried Rice, Chicken Noodles, Chicken Spring Roll"),

  // Chinese
  item("Spring Roll", "Chinese", "both", vegNonveg(119, 139)),
  item("Crispy Chilli Potato", "Chinese", "veg", one(129)),
  item("Crispy Honey Chilli Potato", "Chinese", "veg", one(139)),
  item("Manchurian", "Chinese", "veg", dryGravy(159, 189)),
  item("Classic Chilly Paneer", "Chinese", "veg", dryGravy(169, 189)),
  item("Paneer Hot Garlic", "Chinese", "veg", dryGravy(169, 189)),
  item("Truffle Mushroom Chilli", "Chinese", "veg", dryGravy(169, 189)),
  item("Classic Hakka Noodles", "Chinese", "both", vegNonveg(119, 149)),
  item("Chilly Garlic Noodles", "Chinese", "both", vegNonveg(119, 149)),
  item("Singapori Noodles", "Chinese", "both", vegNonveg(119, 149)),
  item("Schezwan Noodles", "Chinese", "both", vegNonveg(119, 149)),
  item("Corn Salt & Pepper", "Chinese", "veg", one(129)),
  item("Crispy Baby Corn", "Chinese", "veg", one(169)),
  item("Chilli Baby Corn", "Chinese", "veg", one(179)),
  item("Fried Rice", "Chinese", "both", vegNonveg(139, 169)),
  item("Egg Fried Rice", "Chinese", "nonveg", one(159)),
  item("Paneer Mushroom Fried Rice", "Chinese", "veg", one(169)),
  item("Dragon Fire Paneer Fried Rice", "Chinese", "veg", one(179)),

  // Burgers
  item("Aloo Tikki Burger", "Burgers", "veg", one(70)),
  item("Veg Burger", "Burgers", "veg", one(75)),
  item("Veg Burger with Cheese", "Burgers", "veg", one(85)),
  item("Veg Grilled Burger", "Burgers", "veg", one(90)),
  item("Double Veg Grilled Burger", "Burgers", "veg", one(105)),
  item("Best Cheese Burger in Town (Veg)", "Burgers", "veg", one(135)),
  item("Egg Burger", "Burgers", "nonveg", one(80)),
  item("Chicken Burger", "Burgers", "nonveg", one(85)),
  item("Chicken Burger with Cheese", "Burgers", "nonveg", one(95)),
  item("Chicken Grilled Burger", "Burgers", "nonveg", one(105)),
  item("Double Chicken Grilled Burger", "Burgers", "nonveg", one(125)),

  // Pasta (the printed menu shows only Red Sauce clearly, add the rest from the owner side)
  item("Red Sauce Pasta", "Pasta", "veg", one(119)),

  // Soups
  item("Veg Manchow Soup", "Soups", "veg", one(90)),
  item("Veg Hot & Sour Soup", "Soups", "veg", one(90)),
  item("Sweet Corn Soup", "Soups", "veg", one(90)),
  item("Chicken Manchow Soup", "Soups", "nonveg", one(110)),
  item("Chicken Hot & Sour Soup", "Soups", "nonveg", one(110)),
  item("Chicken Peking Soup", "Soups", "nonveg", one(110)),

  // Sandwiches
  item("Vegetable Coleslaw Sandwich", "Sandwiches", "veg", one(99)),
  item("Cheese Grilled Sandwich", "Sandwiches", "veg", one(119)),
  item("Herb Cheese Mushroom Grilled Sandwich", "Sandwiches", "veg", one(129)),
  item("Paneer Tikka Grilled Sandwich", "Sandwiches", "veg", one(139)),
  item("Chicken Tikka Grilled Sandwich", "Sandwiches", "nonveg", one(149)),
  item("Chicken Jungliee Sandwich", "Sandwiches", "nonveg", one(159)),

  // Momos
  item("Veg Steamed Momos", "Momos", "veg", one(85)),
  item("Chicken Steamed Momos", "Momos", "nonveg", one(105)),
  item("Veg Fried Momos", "Momos", "veg", one(100)),
  item("Chicken Fried Momos", "Momos", "nonveg", one(120)),
  item("Butter Garlic Chilli Momos", "Momos", "both", vegNonveg(169, 199)),
  item("Pan Fried Momos Chilli Sauce", "Momos", "both", vegNonveg(179, 199)),

  // Continental Special
  item("Grilled Fish with Lemon Butter Sauce", "Continental Special", "nonveg", one(219)),
  item("Grilled Chicken with BBQ Sauce", "Continental Special", "nonveg", one(199)),
  item("Fish Finger with Tartar Sauce", "Continental Special", "nonveg", one(189)),
  item("Chicken Cutlet", "Continental Special", "nonveg", one(169)),
  item("Fish Cutlet", "Continental Special", "nonveg", one(199)),
  item("Veg Cutlet", "Continental Special", "veg", one(129)),

  // Dilemma Special (surprise dishes, ask the cafe what is in each one and set foodType properly)
  item("Kuch Nahi", "Dilemma Special", "veg", one(119)),
  item("Kuch Bhi", "Dilemma Special", "veg", one(139)),
  item("As Your Wish", "Dilemma Special", "veg", one(169)),
  item("Nahi Tum Bolo", "Dilemma Special", "veg", one(189)),
  item("Nahi Nahi Tum Bolo", "Dilemma Special", "veg", one(229)),
  item("Jo Tumhe Aacha Lage", "Dilemma Special", "veg", one(379)),
];

module.exports = menu;
