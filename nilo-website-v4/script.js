// =====================================================
// NILO — script.js (used by every page)
//
//  0. Languages (English, French, Arabic)
//  1. Navbar and footer (written once here, shown on every page)
//  2. Bubbles in the background
//  3. Animated page titles
//  4. Cart (saved in localStorage)
//  5. Contact form
//  6. Reviews (home page)
//  7. Flavour switcher (Flavours page)
//  8. Food pairing (Food page)
//  9. Video filter (Watch page)
// 10. Order calculator (Shop page)
// =====================================================


// ----- 0. LANGUAGES -----
// The chosen language is saved in localStorage ("en", "fr" or "ar").
// t("English text") gives back the text in the chosen language, from translations.js.

let lang = "en";
try {
  lang = localStorage.getItem("niloLang") || "en";
} catch (e) {}

function t(text, values) {
  let result = text;
  let row = translations[text];
  if (lang !== "en" && row && row[lang]) {
    result = row[lang];
  }
  // fill in {n}, {name}... with real values
  if (values) {
    for (let key in values) {
      result = result.split("{" + key + "}").join(values[key]);
    }
  }
  return result;
}

// Prices like "864 EGP" or "36 EGP per can"
function translatePrice(text) {
  if (lang === "en") return text;
  let match = text.match(/^([\d,]+) EGP( per can)?$/);
  if (!match) return null;
  if (lang === "fr") return match[1] + " EGP" + (match[2] ? " la canette" : "");
  return match[1] + " جنيه" + (match[2] ? " للعلبة" : "");
}

// Go through every text on the page and translate it
function translatePage() {
  document.documentElement.lang = lang;
  document.documentElement.dir = (lang === "ar") ? "rtl" : "ltr";   // Arabic reads right to left
  if (lang === "en") return;

  let walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    let text = node.nodeValue.trim();
    if (!text) continue;
    let translated = translations[text] ? t(text) : translatePrice(text);
    if (translated) node.nodeValue = node.nodeValue.replace(text, translated);
  }
  for (let field of document.querySelectorAll("[placeholder]")) {
    field.placeholder = t(field.placeholder);
  }
  if (lang === "ar") {
    for (let el of document.querySelectorAll(".tot, #cart-total")) el.dir = "rtl";
  }
}


// ----- 1. NAVBAR AND FOOTER -----
// Each page has <body data-page="..."> so we know which link to highlight.

// The 7 standard pages + Flavours are in the navbar. Food and Watch are in the footer.
const pages = [
  ["index", "Home"], ["products", "Flavours"], ["shop", "Shop"], ["about", "About"],
  ["blog", "Blog"], ["faq", "FAQ"], ["contact", "Contact"], ["privacy", "Privacy"]
];
const currentPage = document.body.dataset.page;

let navLinks = "";
for (let p of pages) {
  let file = p[0];
  let name = p[1];
  if (file === currentPage) {
    navLinks += '<a href="' + file + '.html" class="on">' + t(name) + '</a>';
  } else {
    navLinks += '<a href="' + file + '.html">' + t(name) + '</a>';
  }
}

document.getElementById("nav").innerHTML =
  '<a href="index.html" class="logo">NILO</a>' +
  '<nav>' + navLinks +
    '<a href="shop.html#cart" class="pill cart">' + t("Cart") + ' (<span class="cc">0</span>)</a>' +
    '<span class="langs">' +
      '<button data-lang="en" lang="en">EN</button>' +
      '<button data-lang="fr" lang="fr">FR</button>' +
      '<button data-lang="ar" lang="ar">عربي</button>' +
    '</span>' +
  '</nav>';

// Highlight the language in use
for (let b of document.querySelectorAll("[data-lang]")) {
  b.setAttribute("aria-pressed", b.dataset.lang === lang);
}

document.getElementById("ft").innerHTML =
  '<div class="f-top">' +
    '<div class="f-brand"><a href="index.html" class="logo">NILO</a>' +
      '<p>Prebiotic soda made in Egypt. Cans for you, cartons and pallets for supermarkets and suppliers.</p>' +
      '<a class="btn alt" href="contact.html">Get a wholesale quote</a></div>' +
    '<div><h2>Shop</h2><a href="products.html">Flavours</a><a href="shop.html#wholesale">Wholesale packs</a>' +
      '<a href="shop.html#retail">Single cans</a><a href="shop.html#cart">Your cart</a></div>' +
    '<div><h2>NILO</h2><a href="about.html">About</a><a href="food.html">Food deserves NILO</a>' +
      '<a href="watch.html">Watch</a><a href="blog.html">Blog</a><a href="faq.html">FAQ</a><a href="privacy.html">Privacy</a></div>' +
    '<div><h2>Say hello</h2><a href="contact.html">hello@nilo.eg</a><a href="contact.html">@nilo.soda</a><a href="contact.html">Cairo, Egypt</a></div>' +
  '</div>' +
  '<div class="f-mark" aria-hidden="true">NILO</div>' +
  '<div class="f-bot"><span>© 2026 NILO. All rights reserved.</span><span>0 added sugar · Prebiotic · Made in Egypt</span></div>';


translatePage();


// ----- 2. BUBBLES -----
// We create 10 little circles. The CSS animation "rise" moves them up.

let bubbleBox = document.createElement("div");
bubbleBox.className = "bubbles";
for (let i = 0; i < 10; i++) {
  let bubble = document.createElement("span");
  let size = 6 + Math.random() * 26;                       // random size
  bubble.style.width = size + "px";
  bubble.style.height = size + "px";
  bubble.style.left = Math.random() * 100 + "%";           // random place
  bubble.style.animationDuration = 16 + Math.random() * 14 + "s";   // random speed
  bubble.style.animationDelay = -Math.random() * 20 + "s";        // start at different times
  bubbleBox.appendChild(bubble);
}
document.body.appendChild(bubbleBox);


// ----- 3. ANIMATED TITLES -----
// Every word of the page's main title gets its own <span>,
// and each span starts its animation a little later than the one before.

let title = document.querySelector("main h1, .reviews h2");
if (title) {
  let lines = title.innerHTML.split("<br>");      // keep line breaks
  let delay = 0;
  let newLines = [];
  for (let line of lines) {
    let words = line.trim().split(" ");
    let wrapped = [];
    for (let word of words) {
      wrapped.push('<span class="word" style="animation-delay:' + delay + 's">' + word + '</span>');
      delay = delay + 0.12;
    }
    newLines.push(wrapped.join(" "));
  }
  title.innerHTML = newLines.join("<br>");
}


// ----- 4. CART -----
// The cart is a list like [{name: "Mango can", price: 45, qty: 2}]
// saved in the browser as JSON text.

function getCart() {
  try {
    return JSON.parse(localStorage.getItem("niloCart")) || [];
  } catch (e) {
    return [];
  }
}

function saveCart(cart) {
  try {
    localStorage.setItem("niloCart", JSON.stringify(cart));
  } catch (e) {}
}

// Add a product. The button carries the name and price: data-name="..." data-price="..."
function addToCart(button) {
  let cart = getCart();
  let name = button.dataset.name;
  let price = Number(button.dataset.price);

  let item = cart.find(function (p) { return p.name === name; });
  if (item) {
    item.qty = item.qty + 1;
  } else {
    cart.push({ name: name, price: price, qty: 1 });
  }
  saveCart(cart);
  showCart();

  // Feedback on the button
  let oldText = button.textContent;
  button.textContent = t("Added ✓");
  setTimeout(function () { button.textContent = oldText; }, 1000);
}

// The + and − buttons in the cart
function changeQty(name, amount) {
  let cart = getCart();
  let item = cart.find(function (p) { return p.name === name; });
  if (!item) return;
  item.qty = item.qty + amount;
  cart = cart.filter(function (p) { return p.qty > 0; });   // remove if 0
  saveCart(cart);
  showCart();
}

// Update the navbar number and (on the Shop page) the cart list
function showCart() {
  let cart = getCart();

  let count = 0;
  for (let item of cart) count = count + item.qty;
  for (let el of document.querySelectorAll(".cc")) el.textContent = count;

  let box = document.getElementById("cart-items");
  if (!box) return;                 // not on the Shop page

  if (cart.length === 0) {
    box.innerHTML = "<p>" + t("Your cart is empty. Pick a carton or pallet above.") + "</p>";
  } else {
    let html = "";
    for (let item of cart) {
      html += '<div class="row">' +
                '<span>' + itemName(item.name) + '</span>' +
                '<span class="qty">' +
                  '<button data-name="' + item.name + '" data-amount="-1">−</button>' + item.qty +
                  '<button data-name="' + item.name + '" data-amount="1">+</button>' +
                '</span>' +
                '<b>' + translatePriceOrSame((item.price * item.qty).toLocaleString() + ' EGP') + '</b>' +
              '</div>';
    }
    box.innerHTML = html;
  }

  let total = 0;
  for (let item of cart) total = total + item.price * item.qty;
  document.getElementById("cart-total").textContent = total.toLocaleString();
}

// Cart item names in the chosen language
function itemName(name) {
  let custom = name.match(/^Custom order \((\d+) cartons\)$/);
  if (custom) return t("Custom order ({c} cartons)", { c: custom[1] });
  return t(name);
}
function translatePriceOrSame(text) {
  return translatePrice(text) || text;
}

// Checkout (demo: no payment)
function checkout() {
  let message = document.getElementById("cart-msg");
  if (getCart().length === 0) {
    message.textContent = t("Add a pack to your cart first.");
    return;
  }
  saveCart([]);
  showCart();
  message.textContent = t("Order request received (demo). We will call you to confirm delivery and send an invoice.");
}


// ----- 5. CONTACT FORM: sends the message to NILO's email with Formspree -----
// The form's action="https://formspree.io/f/..." is the address that receives it.
// Each field needs a name="..." so it shows up in the email.

async function send(event) {
  event.preventDefault();                 // stay on the page
  let form = event.target;
  let message = document.getElementById("form-msg");
  message.textContent = t("Sending...");

  try {
    let answer = await fetch(form.action, {
      method: "POST",
      body: new FormData(form),           // all the fields of the form
      headers: { Accept: "application/json" }
    });
    if (answer.ok) {
      form.reset();
      message.textContent = t("Thank you! Your message was sent. We will reply within one working day.");
    } else {
      message.textContent = t("Something went wrong. Please try again.");
    }
  } catch (error) {
    message.textContent = t("Could not send right now. Check your internet and try again.");
  }
}


// ----- 6. REVIEWS (home page) -----
// Sample reviews for the project, plus the ones visitors post (saved in localStorage).

const sampleReviews = [
  { name: "Mariam, Zamalek", stars: 5, text: "Tastes like the karkadeh I grew up with, but lighter. The fizz is perfect." },
  { name: "Omar, New Cairo", stars: 5, text: "The mango is dangerously good. It is the only soda in my fridge now." },
  { name: "Karim, shop owner in Giza", stars: 5, text: "Easy to order by the carton and customers keep asking for the guava." }
];

function getMyReviews() {
  try {
    return JSON.parse(localStorage.getItem("niloReviews")) || [];
  } catch (e) {
    return [];
  }
}

// Stop people from typing HTML into a review
function clean(text) {
  return String(text).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; });
}

function showReviews() {
  let grid = document.getElementById("rv-grid");
  if (!grid) return;                // not on the home page

  let all = getMyReviews().concat(sampleReviews);
  let html = "";
  let totalStars = 0;
  for (let r of all) {
    totalStars = totalStars + r.stars;
    html += '<div class="rcard">' +
              '<div class="st">' + "★".repeat(r.stars) + "☆".repeat(5 - r.stars) + '</div>' +
              '<p>' + clean(t(r.text)) + '</p>' +
              '<b>' + clean(t(r.name)) + '</b>' +
            '</div>';
  }
  grid.innerHTML = html;

  let average = totalStars / all.length;
  document.getElementById("rv-avg").innerHTML = average.toFixed(1) + "<small>" + t("average from {n} reviews", { n: all.length }) + "</small>";
}

let rating = 5;
function setStars(n) {
  rating = n;
  let buttons = document.querySelectorAll(".stars button");
  buttons.forEach(function (b, i) { b.classList.toggle("on", i < n); });
}

function addReview(event) {
  event.preventDefault();
  let form = event.target;
  let mine = getMyReviews();
  mine.unshift({ name: form.name.value.trim(), stars: rating, text: form.text.value.trim() });
  try { localStorage.setItem("niloReviews", JSON.stringify(mine)); } catch (e) {}
  form.reset();
  setStars(5);
  showReviews();
  document.getElementById("rv-msg").textContent = t("Thank you for your review!");
}


// ----- 7. FLAVOUR SWITCHER (Flavours page) -----
// "taste" = [sweet, tart, fizz], each out of 5
// "food" = nutrition per 330 ml can (sample values): calories, carbs, fruit sugar, fibre (grams)

const flavours = {
  "karkadeh": { name: "Karkadeh", tag: "Hibiscus, ice cold.", colour: "#ff4f7b", taste: [2, 5, 4],
    food: { kcal: 25, carbs: 9, sugar: 3, fibre: 6 },
    text: "Our first flavour. Deep ruby colour and the tart, floral bite of the hibiscus drink you know from every Egyptian street corner, now with a clean sparkle and no added sugar." },
  "mango": { name: "Mango", tag: "Summer in a can.", colour: "#ffb703", taste: [4, 2, 4],
    food: { kcal: 35, carbs: 12, sugar: 5, fibre: 6 },
    text: "Ripe, smooth mango with a soft sweetness that comes from real fruit and stevia. Rounder and gentler than karkadeh, and the one most people pick first." },
  "lemon-mint": { name: "Lemon Mint", tag: "Fresh and sparkling.", colour: "#2ec4a6", taste: [2, 4, 5],
    food: { kcal: 20, carbs: 8, sugar: 2, fibre: 6 },
    text: "Sharp lemon with a cool wave of fresh mint. It is the lightest, most refreshing flavour in the range and the fizziest." },
  "guava": { name: "Guava", tag: "Sweet and very Egyptian.", colour: "#b5d334", taste: [4, 1, 3],
    food: { kcal: 30, carbs: 11, sugar: 4, fibre: 6 },
    text: "The aroma of a fresh guava juice stand in a can. Sweet, floral and fruity, with the softest fizz of the four." }
};

function pickFlavour(key) {
  let f = flavours[key];
  if (!f || !document.getElementById("stage")) return;

  // The title slides in again each time you switch flavour
  document.getElementById("fn").innerHTML = '<span class="word">' + t(f.name) + '</span>';
  document.getElementById("fg").textContent = t(f.tag);
  document.getElementById("fd").textContent = t(f.text);

  // Nutrition table (the macros)
  let g = lang === "ar" ? " جم" : " g";
  let rows = [
    ["Calories", f.food.kcal + " " + t("kcal")],
    ["Carbs", f.food.carbs + g],
    ["Fruit sugar", f.food.sugar + g],
    ["Added sugar", "0" + g],
    ["Prebiotic fibre", f.food.fibre + g],
    ["Protein", "0" + g],
    ["Fat", "0" + g]
  ];
  let table = "<h2>" + t("Nutrition per 330 ml can") + "</h2><dl>";
  for (let r of rows) table += "<div><dt>" + t(r[0]) + "</dt><dd>" + r[1] + "</dd></div>";
  table += "</dl><p class=\"note\">" + t("Sample values for this student project.") + "</p>";
  document.getElementById("macros").innerHTML = table;

  let can = document.getElementById("bigcan");
  can.src = "img/" + key + ".webp";
  can.alt = "NILO " + f.name + " can";
  can.classList.remove("pop");
  void can.offsetWidth;                 // restart the "pop" animation
  can.classList.add("pop");

  document.getElementById("stage").style.setProperty("--g", f.colour);   // glow colour
  for (let i = 0; i < 3; i++) {
    document.getElementById("m" + i).style.setProperty("--v", f.taste[i] * 20 + "%");   // taste bars
  }

  let addButton = document.getElementById("fadd");
  addButton.dataset.name = f.name + " can";
  addButton.textContent = t("Add a can, 45 EGP");

  document.querySelectorAll(".picker button").forEach(function (b) {
    b.setAttribute("aria-pressed", b.dataset.f === key);
  });
}


// ----- 8. FOOD PAIRING (Food page) -----

const meals = {
  "koshary":  { dish: "Koshary", can: "karkadeh", name: "Karkadeh", c: "k", why: "The tart hibiscus cuts through the rich tomato sauce and crispy fried onions." },
  "fatteh":   { dish: "Fatteh", can: "lemon-mint", name: "Lemon Mint", c: "l", why: "Lemon and mint lighten a heavy, garlicky, buttery meal." },
  "shawarma": { dish: "Shawarma", can: "mango", name: "Mango", c: "m", why: "Sweet mango balances the spice and the garlic sauce." },
  "taameya":  { dish: "Ta'ameya sandwich", can: "guava", name: "Guava", c: "g", why: "Soft, fruity guava next to crunchy, herby falafel." },
  "grill":    { dish: "Grilled meat", can: "karkadeh", name: "Karkadeh", c: "k", why: "Hibiscus is the classic partner for smoky, fatty grilled meat." },
  "fish":     { dish: "Fried fish", can: "lemon-mint", name: "Lemon Mint", c: "l", why: "A sharp lemon fizz does the job of a squeeze of lemon." }
};

function showMeal(key) {
  let m = meals[key];
  if (!m || !document.getElementById("res")) return;

  document.getElementById("rt").textContent = t("{dish} goes with {name}", { dish: t(m.dish), name: t(m.name) });
  document.getElementById("rw").textContent = t(m.why);
  document.getElementById("rl").href = "products.html#" + m.can;
  document.getElementById("res").className = "result " + m.c;
  document.getElementById("rcan").innerHTML = '<img class="pimg" src="img/' + m.can + '.webp" alt="NILO ' + m.name + ' can">';

  document.querySelectorAll(".chips button[data-d]").forEach(function (b) {
    b.setAttribute("aria-pressed", b.dataset.d === key);
  });
}


// ----- 9. VIDEO FILTER (Watch page) -----

function filterVideos(button) {
  let type = button.dataset.v;           // "all", "Influencers" or "Events"
  document.querySelectorAll("[data-v]").forEach(function (b) {
    b.setAttribute("aria-pressed", b === button);
  });
  document.querySelectorAll(".vc").forEach(function (card) {
    card.hidden = (type !== "all" && card.dataset.c !== type);
  });
}

function playVideo(button) {
  button.innerHTML = '<span class="soon-t">' + t("Video coming soon") + '</span>';
}


// ----- 10. ORDER CALCULATOR (Shop page) -----
// Round up to full cartons of 24, then the price per can depends on the size.

function calculate() {
  let input = document.getElementById("calc-n");
  if (!input) return;

  let wanted = Math.max(1, Number(input.value) || 1);
  let cartons = Math.ceil(wanted / 24);
  let cans = cartons * 24;

  let pricePerCan = 36;                    // carton price
  if (cans >= 240) pricePerCan = 33;       // shelf pack
  if (cans >= 1200) pricePerCan = 30;      // half pallet
  if (cans >= 2400) pricePerCan = 27;      // full pallet

  let total = cans * pricePerCan;
  document.getElementById("calc-out").innerHTML = "<b>" +
    t("{c} cartons ({n} cans) at {p} EGP per can = {t} EGP",
      { c: cartons, n: cans.toLocaleString(), p: pricePerCan, t: total.toLocaleString() }) + "</b>";

  let button = document.getElementById("calc-add");
  button.dataset.name = "Custom order (" + cartons + " cartons)";
  button.dataset.price = total;
}


// ----- ONE CLICK LISTENER FOR THE WHOLE SITE -----
// We check what was clicked and call the right function.

document.addEventListener("click", function (event) {
  let el = event.target;

  let add = el.closest(".add");
  if (add) addToCart(add);

  let qty = el.closest(".qty button");
  if (qty) changeQty(qty.dataset.name, Number(qty.dataset.amount));

  let star = el.closest(".stars button");
  if (star) setStars(Number(star.dataset.n));

  let flavour = el.closest("[data-f]");
  if (flavour) {
    pickFlavour(flavour.dataset.f);
    if (flavour.classList.contains("try")) window.scrollTo({ top: 0, behavior: "smooth" });
  }

  let meal = el.closest("[data-d]");
  if (meal) showMeal(meal.dataset.d);

  let filter = el.closest("[data-v]");
  if (filter) filterVideos(filter);

  let video = el.closest(".vp");
  if (video) playVideo(video);

  // Language buttons: save the choice and reload the page in that language
  let langButton = el.closest("[data-lang]");
  if (langButton) {
    try { localStorage.setItem("niloLang", langButton.dataset.lang); } catch (e) {}
    location.reload();
  }
});


// ----- RUN WHEN A PAGE OPENS -----

showCart();

if (document.getElementById("rv-grid")) {
  setStars(5);
  showReviews();
}

if (document.getElementById("stage")) {
  let start = location.hash.replace("#", "");
  pickFlavour(flavours[start] ? start : "karkadeh");
}

if (document.getElementById("res")) showMeal("koshary");

// Shop page: one nutrition line under each single can
for (let line of document.querySelectorAll(".mini-macros")) {
  let f = flavours[line.dataset.flavour];
  let g = lang === "ar" ? " جم " : " g ";
  line.textContent = f.food.kcal + " " + t("kcal") + " · 0" + g + t("added sugar") + " · " + f.food.fibre + g + t("fibre");
}

let calcInput = document.getElementById("calc-n");
if (calcInput) {
  calcInput.addEventListener("input", calculate);
  calculate();
}
