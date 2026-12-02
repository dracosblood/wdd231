let d = new Date();
document.getElementById("year").innerHTML = `&copy; ${d.getFullYear()}  &#10070; Darwin J. Tovar &#10070; Venezuela`;
document.getElementById("lastModified").textContent = "Last Modification: " + document.lastModified;

document.querySelector("#hamburger").addEventListener("click", function() {
    const nav = document.querySelector(".nav-home");
    nav.classList.toggle("show");
    if (nav.classList.contains("show")) {
        document.getElementById("hamburger").textContent = "X";
    }
    else {
        document.getElementById("hamburger").textContent = "☰";
    }
});

const DATA_URL = "./data/store.json";
const LAST_VIEWED_KEY = "totalzc_last_viewed_device";

let allDevices = [];
let currentCategory = "all";

function getInitialCategoryFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const categoryParam = params.get("category");
  const validCategories = ["all", "phone", "tablet", "laptop"];

  if (categoryParam && validCategories.includes(categoryParam.toLowerCase())) {
    return categoryParam.toLowerCase();
  }
  return "all";
}

function setActiveFilterButton(category) {
  const buttons = document.querySelectorAll(".filter-btn");
  buttons.forEach((btn) => {
    const isMatch = btn.dataset.category === category;
    btn.classList.toggle("active", isMatch);
    btn.setAttribute("aria-pressed", String(isMatch));
  });
}

function openDeviceModal(device) {
  const modal = document.querySelector("#device-modal");
  const modalBody = document.querySelector("#modal-body");
  if (!modal || !modalBody || !device) return;

  localStorage.setItem(LAST_VIEWED_KEY, device.name);

  const imageSrc = device.image && device.image.trim() !== ""
    ? device.image
    : "images/placeholder-device.webp";

  const specs = device.specs || {};
  const specsList = Object.entries(specs)
    .map(([key, value]) => {
      const label = key.replace(/_/g, " ").toUpperCase();
      return `<li><strong>${label}:</strong> ${value}</li>`;
    })
    .join("");

  modalBody.innerHTML = `
    <div class="modal-header-grid">
      <img src="${imageSrc}" alt="${device.name}">
      <div>
        <span class="hero-badge">${device.category} · ${device.condition}</span>
        <h3>${device.name}</h3>
        <p>${device.description}</p>
        <p class="product-price">${device.currency || "USD"} $${Number(device.price).toFixed(2)}</p>
        <small>In stock: ${device.stock} units</small>
      </div>
    </div>
    <h4>Technical Specifications</h4>
    <ul class="modal-specs">${specsList}</ul>
  `;

  modal.showModal();
}

function setupModalEvents() {
  const modal = document.querySelector("#device-modal");
  const closeBtn = document.querySelector("#close-modal");
  if (!modal) return;

  if (closeBtn) {
    closeBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      modal.close();
    });
  }

  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      modal.close();
    }
  });
}

function renderDevices(devices) {
  const container = document.querySelector("#store-container");
  if (!container) return;

  container.innerHTML = "";

  if (!devices.length) {
    container.innerHTML = `<p class="empty-message">No devices found in this category.</p>`;
    return;
  }

  devices.forEach((device) => {
    const card = document.createElement("article");
    card.classList.add("product-card");

    const imageSrc = device.image && device.image.trim() !== ""
      ? device.image
      : "images/placeholder-device.webp";

    const formattedPrice = `${device.currency || "USD"} $${Number(device.price).toFixed(2)}`;

    card.innerHTML = `
      <div class="product-media">
        <img src="${imageSrc}" alt="${device.name}" loading="lazy">
      </div>
      <div class="product-body">
        <span class="product-category">${device.category}</span>
        <h3>${device.name}</h3>
        <p>${device.description}</p>
      </div>
      <div class="product-footer">
        <span class="product-price">${formattedPrice}</span>
        <button type="button" class="btn-secondary btn-details">View details</button>
      </div>
    `;

    card.querySelector(".btn-details").addEventListener("click", () => {
      openDeviceModal(device);
    });

    container.appendChild(card);
  });
}

function applyCategoryFilter(category) {
  currentCategory = category;
  setActiveFilterButton(category);

  const filtered = category === "all"
    ? allDevices
    : allDevices.filter((device) => device.category === category);

  renderDevices(filtered);
}

function setupFilterEvents() {
  const buttons = document.querySelectorAll(".filter-btn");
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const selectedCategory = btn.dataset.category || "all";
      applyCategoryFilter(selectedCategory);
    });
  });
}

async function initStore() {
  setupModalEvents();
  setupFilterEvents();

  const container = document.querySelector("#store-container");

  try {
    const response = await fetch(DATA_URL);
    if (!response.ok) {
      throw new Error(`Failed to fetch ${DATA_URL} (status ${response.status})`);
    }

    const data = await response.json();
    allDevices = Array.isArray(data.devices) ? data.devices : [];

    const initialCategory = getInitialCategoryFromUrl();
    applyCategoryFilter(initialCategory);
  } catch (error) {
    console.error("Store initialization error:", error);
    if (container) {
      container.innerHTML = `
        <p class="error-message">
          Unable to load store catalog. Please verify data/store.json.
        </p>
      `;
    }
  }
}

document.addEventListener("DOMContentLoaded", initStore);