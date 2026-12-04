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
const FEATURED_LIMIT = 6;

function shuffleArray(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickRandomFeatured(devices, limit = FEATURED_LIMIT) {
  if (!Array.isArray(devices) || devices.length === 0) return [];

  const categories = ["phone", "tablet", "laptop"];
  const selected = [];
  const usedIds = new Set();

 
  categories.forEach((category) => {
    const matching = devices.filter(
      (item) => item.category === category && !usedIds.has(item.id)
    );
    if (matching.length > 0 && selected.length < limit) {
      const choice = matching[Math.floor(Math.random() * matching.length)];
      selected.push(choice);
      usedIds.add(choice.id);
    }
  });

 
  const remaining = shuffleArray(devices.filter((item) => !usedIds.has(item.id)));
  while (selected.length < limit && remaining.length > 0) {
    selected.push(remaining.pop());
  }

  return shuffleArray(selected);
}

function renderFeaturedCards(devices) {
  const container = document.querySelector("#featured-container");
  if (!container) return;

  container.innerHTML = "";

  if (devices.length === 0) {
    container.innerHTML = `<p class="empty-message">No devices available at the moment.</p>`;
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

async function initHome() {
    trackVisitInStorage();
    setupModalEvents();
    const container = document.querySelector("#featured-container");
    const refreshBtn = document.querySelector("#refresh-featured");

    try {
        const response = await fetch(DATA_URL);
        if (!response.ok) {
        throw new Error(`Failed to fetch ${DATA_URL} (status ${response.status})`);
        }

        const data = await response.json();
        const allDevices = Array.isArray(data.devices) ? data.devices : [];

        const updateFeatured = () => {
        const featured = pickRandomFeatured(allDevices, FEATURED_LIMIT);
        renderFeaturedCards(featured);
        };

        updateFeatured();

        if (refreshBtn) {
        refreshBtn.addEventListener("click", updateFeatured);
        }
    } catch (error) {
        console.error("Home initialization error:", error);
        if (container) {
        container.innerHTML = `
            <p class="error-message">
            Unable to load featured devices. Please check store.json.
            </p>
        `;
        }
    }
}

document.addEventListener("DOMContentLoaded", initHome);

function openDeviceModal(device) {
  const modal = document.querySelector("#device-modal");
  const modalBody = document.querySelector("#modal-body");
  if (!modal || !modalBody || !device) return;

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
        <small>Available in store: ${device.stock} units</small>
      </div>
    </div>
    <h4>Technical Specifications</h4>
    <ul class="modal-specs">${specsList}</ul>
    <div class="modal-actions">
      <a href="store.html?category=${encodeURIComponent(device.category)}" class="btn-primary">See more in the store</a>
    </div>
  `;
    localStorage.setItem(LAST_VIEWED_KEY, device.name);
  modal.showModal();
}

function setupModalEvents() {
  const modal = document.querySelector("#device-modal");
  const closeBtn = document.querySelector("#close-modal");
  if (!modal) return;

  if (closeBtn) {
    closeBtn.addEventListener("click", () => modal.close());
  }

 
  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      modal.close();
    }
  });
}

const LAST_VISIT_KEY = "totalzc_last_visit";
const VISIT_COUNT_KEY = "totalzc_visit_count";
const LAST_VIEWED_KEY = "totalzc_last_viewed_device";

function trackVisitInStorage() {
    const visitEl = document.querySelector("#visit-info");
    const now = Date.now();
    const previousVisit = Number(localStorage.getItem(LAST_VISIT_KEY));
    const visitCount = Number(localStorage.getItem(VISIT_COUNT_KEY) || "0") + 1;

    localStorage.setItem(VISIT_COUNT_KEY, String(visitCount));
    localStorage.setItem(LAST_VISIT_KEY, String(now));
    

    if (!visitEl) return;

    if (!previousVisit) {
        visitEl.textContent = "Welcome to Inversiones Total ZC! This is your first visit.";
        return;
    }

    const diffMs = now - previousVisit;
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));


    let timeAgo = "just a moment ago";
    if (diffDays >= 1) {
        timeAgo = `${diffDays} ${diffDays === 1 ? "day" : "days"} ago`;
    } else if (diffHours >= 1) {
        timeAgo = `${diffHours} ${diffHours === 1 ? "hour" : "hours"} ago`;
    }
    const lastViewed = localStorage.getItem(LAST_VIEWED_KEY);
    const viewedText = lastViewed ? ` · Last viewed: ${lastViewed}` : "";

    visitEl.textContent = `Welcome back! Last visit: ${timeAgo} · Visits: ${visitCount}${viewedText}`;
    

}

//funtion for the form feeback//
const feedbackForm = document.querySelector(".feedback-form");
const timestampInput = document.querySelector("#timestamp");

if (feedbackForm && timestampInput) {
  feedbackForm.addEventListener("submit", () => {
    timestampInput.value = new Date().toLocaleString();
  });
}

const summaryContainer = document.querySelector("#thanks-summary");

function saveFeedbackToStorage(entry) {
  const existing = JSON.parse(localStorage.getItem("zcFeedbackList")) || [];
  existing.push(entry);
  localStorage.setItem("zcFeedbackList", JSON.stringify(existing));
  return existing.length;
}

function renderConfirmation() {
  if (!summaryContainer) return;

  const params = new URLSearchParams(window.location.search);
  const fullName = params.get("fullName")?.trim() || "";
  const email = params.get("email")?.trim() || "";
  const phone = params.get("phone")?.trim() || "Not provided";
  const deviceCategory = params.get("deviceCategory")?.trim() || "Not specified";
  const rating = params.get("rating")?.trim() || "Not specified";
  const comments = params.get("comments")?.trim() || "";
  const timestamp = params.get("timestamp")?.trim() || new Date().toLocaleString();

  if (!fullName && !email && !comments) {
    summaryContainer.innerHTML = `
      <p>No feedback parameters were found in the URL. Please submit the form from the Feedback page first.</p>
    `;
    return;
  }

  const entry = {
    fullName,
    email,
    phone,
    deviceCategory,
    rating,
    comments,
    timestamp
  };

  const totalSaved = saveFeedbackToStorage(entry);

  summaryContainer.innerHTML = `
    <div class="confirmation-box">
      <h2>Submission Summary</h2>
      <p><strong>Name:</strong> ${fullName}</p>
      <p><strong>Email:</strong> ${email}</p>
      <p><strong>Phone:</strong> ${phone}</p>
      <p><strong>Category:</strong> ${deviceCategory}</p>
      <p><strong>Rating:</strong> ${rating}</p>
      <p><strong>Comments:</strong> ${comments}</p>
      <p><strong>Submitted:</strong> ${timestamp}</p>
      <p class="storage-note">Your Feedback is sent! (Total feedback entries: ${totalSaved}).</p>
    </div>
  `;
}

renderConfirmation();