
// ShopEase - E-Commerce Capstone Project

// HTML Elements
const productGrid = document.getElementById("productGrid");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const sortFilter = document.getElementById("sortFilter");

const cartCount = document.getElementById("cartCount");
const cartItems = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");

const addProductBtn = document.getElementById("addProductBtn");
const productName = document.getElementById("productName");
const productPrice = document.getElementById("productPrice");
const productCategory = document.getElementById("productCategory");
const formMessage = document.getElementById("formMessage");

const loginModal = document.getElementById("loginModal");
const loginBtn = document.getElementById("loginBtn");
const logoutBtn = document.getElementById("logoutBtn");
const loginForm = document.getElementById("loginForm");
const username = document.getElementById("username");
const userStatus = document.getElementById("userStatus");
const loginMessage = document.getElementById("loginMessage");

// Sample Products
const defaultProducts = [
  { id: 1, name: "Wireless Headphones", price: 59.99, category: "electronics" },
  { id: 2, name: "Smart Watch", price: 89.99, category: "electronics" },
  { id: 3, name: "Casual T-Shirt", price: 19.99, category: "fashion" },
  { id: 4, name: "Running Shoes", price: 49.99, category: "fashion" },
  { id: 5, name: "Table Lamp", price: 29.99, category: "home" },
  { id: 6, name: "Coffee Maker", price: 39.99, category: "home" }
];

// Persistent Application State
let products = JSON.parse(localStorage.getItem("products")) || defaultProducts;
let cart = JSON.parse(localStorage.getItem("cart")) || [];
let currentUser = localStorage.getItem("currentUser") || "";

let editingProductId = null;

// Save Data
function saveData() {
  localStorage.setItem("products", JSON.stringify(products));
  localStorage.setItem("cart", JSON.stringify(cart));
}

// Create a safe text element
function createTextElement(tag, text, className) {
  const element = document.createElement(tag);
  element.textContent = text;

  if (className) {
    element.className = className;
  }

  return element;
}

// Display Products
function displayProducts() {
  productGrid.replaceChildren();

  const searchTerm = searchInput.value.toLowerCase();
  const selectedCategory = categoryFilter.value;
  const sorting = sortFilter.value;

  let filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm);
    const matchesCategory =
      selectedCategory === "all" ||
      product.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  if (sorting === "low") {
    filteredProducts.sort((a, b) => a.price - b.price);
  }

  if (sorting === "high") {
    filteredProducts.sort((a, b) => b.price - a.price);
  }

  if (filteredProducts.length === 0) {
    productGrid.append(
      createTextElement("p", "No products found.")
    );
    return;
  }

  filteredProducts.forEach(product => {
    const card = document.createElement("article");
    card.className = "product-card";

    card.append(
      createTextElement("h3", product.name),
      createTextElement("p", `$${product.price.toFixed(2)}`, "price"),
      createTextElement("p", product.category, "category")
    );

    const actions = document.createElement("div");
    actions.className = "product-actions";

    const addButton = createTextElement("button", "Add to Cart");
    addButton.addEventListener("click", () => addToCart(product.id));

    const editButton = createTextElement("button", "Edit", "edit-btn");
    editButton.addEventListener("click", () => editProduct(product.id));

    const deleteButton = createTextElement("button", "Delete", "delete-btn");
    deleteButton.addEventListener("click", () => deleteProduct(product.id));

    actions.append(addButton, editButton, deleteButton);
    card.append(actions);

    productGrid.append(card);
  });
}

// Add Product to Cart
function addToCart(productId) {
  cart.push(productId);
  saveData();
  displayCart();
}

// Display Cart
function displayCart() {
  cartItems.replaceChildren();

  let total = 0;

  cart.forEach((productId, index) => {
    const product = products.find(item => item.id === productId);

    if (!product) return;

    total += product.price;

    const item = document.createElement("div");
    item.className = "cart-item";

    item.append(
      createTextElement("span", product.name),
      createTextElement("strong", `$${product.price.toFixed(2)}`)
    );

    const removeButton = createTextElement("button", "Remove", "delete-btn");

    removeButton.addEventListener("click", () => {
      cart.splice(index, 1);
      saveData();
      displayCart();
    });

    item.append(removeButton);
    cartItems.append(item);
  });

  cartCount.textContent = cart.length;
  cartTotal.textContent = total.toFixed(2);
}

// Add New Product
addProductBtn.addEventListener("click", () => {
  const name = productName.value.trim();
  const price = Number(productPrice.value);
  const category = productCategory.value;

  if (!name || !Number.isFinite(price) || price <= 0) {
    formMessage.textContent = "Enter a valid product name and price.";
    return;
  }

  if (editingProductId !== null) {
    const product = products.find(item => item.id === editingProductId);

    if (product) {
      product.name = name;
      product.price = price;
      product.category = category;
    }

    editingProductId = null;
    addProductBtn.textContent = "Add Product";
    formMessage.textContent = "Product updated successfully!";
  } else {
    products.push({
      id: Date.now(),
      name,
      price,
      category
    });

    formMessage.textContent = "Product added successfully!";
  }

  productName.value = "";
  productPrice.value = "";

  saveData();
  displayProducts();
  displayCart();
});

// Edit Product
function editProduct(productId) {
  const product = products.find(item => item.id === productId);

  if (!product) return;

  productName.value = product.name;
  productPrice.value = product.price;
  productCategory.value = product.category;

  editingProductId = productId;
  addProductBtn.textContent = "Update Product";

  formMessage.textContent = "Edit the details and click Update Product.";
}

// Delete Product
function deleteProduct(productId) {
  products = products.filter(item => item.id !== productId);

  cart = cart.filter(id => id !== productId);

  saveData();
  displayProducts();
  displayCart();

  formMessage.textContent = "Product deleted successfully!";
}

// Search, Category and Sorting
searchInput.addEventListener("input", displayProducts);
categoryFilter.addEventListener("change", displayProducts);
sortFilter.addEventListener("change", displayProducts);

// Login Modal
loginBtn.addEventListener("click", () => {
  loginModal.hidden = false;
});

document.getElementById("closeModal").addEventListener("click", () => {
  loginModal.hidden = true;
});

loginForm.addEventListener("submit", event => {
  event.preventDefault();

  const name = username.value.trim();

  if (!name) {
    loginMessage.textContent = "Please enter your name.";
    return;
  }

  currentUser = name;
  localStorage.setItem("currentUser", currentUser);

  updateAuthentication();
  loginModal.hidden = true;
  loginForm.reset();
});

// Logout
logoutBtn.addEventListener("click", () => {
  currentUser = "";
  localStorage.removeItem("currentUser");
  updateAuthentication();
});

// Update Login Display
function updateAuthentication() {
  if (currentUser) {
    userStatus.textContent = `Welcome, ${currentUser}`;
    loginBtn.hidden = true;
    logoutBtn.hidden = false;
  } else {
    userStatus.textContent = "Guest";
    loginBtn.hidden = false;
    logoutBtn.hidden = true;
  }
}

// Clear Cart
document.getElementById("clearCartBtn").addEventListener("click", () => {
  cart = [];
  saveData();
  displayCart();
});

// Initialize Application
function initializeApp() {
  saveData();
  updateAuthentication();
  displayProducts();
  displayCart();
}

initializeApp();
