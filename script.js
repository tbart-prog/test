const OWNER_USERNAME = "DavidK";
const OWNER_PASSWORD = "DavidKeimel15";
const STORAGE_KEY = "greenEdgeSiteData_v1";

const defaults = {
  companyName: "Green Edge Lawn Care",
  heroTitle: "Professional Landscaping With A Personal Touch",
  heroSubtitle:
    "Reliable mowing, edging, cleanups, and seasonal landscaping for homes and businesses.",
  aboutText:
    "Green Edge Lawn Care is a local landscaping company focused on clean, healthy lawns and reliable service. We treat each property like it is our own.",
  services: [
    "Weekly lawn mowing and edging",
    "Seasonal cleanups",
    "Mulching and flowerbed maintenance",
    "Shrub trimming and hedge shaping",
    "Residential and commercial lawn care"
  ],
  gallery: [
    "https://images.unsplash.com/photo-1438109382753-8368e7e1e7cf?auto=format&fit=crop&w=1200&q=70",
    "https://images.unsplash.com/photo-1598514982205-5d126abf1783?auto=format&fit=crop&w=1200&q=70",
    "https://images.unsplash.com/photo-1589923188900-85dae523342b?auto=format&fit=crop&w=1200&q=70"
  ]
};

let siteData = loadData();
let isLoggedIn = false;

function loadData() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return structuredClone(defaults);
  try {
    return { ...structuredClone(defaults), ...JSON.parse(raw) };
  } catch {
    return structuredClone(defaults);
  }
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(siteData));
}

function renderPublicSite() {
  document.getElementById("companyName").textContent = siteData.companyName;
  document.getElementById("heroTitle").textContent = siteData.heroTitle;
  document.getElementById("heroSubtitle").textContent = siteData.heroSubtitle;
  document.getElementById("aboutText").textContent = siteData.aboutText;

  const servicesList = document.getElementById("servicesList");
  servicesList.innerHTML = "";
  siteData.services.forEach((service) => {
    const li = document.createElement("li");
    li.textContent = service;
    servicesList.appendChild(li);
  });

  const gallery = document.getElementById("gallery");
  gallery.innerHTML = "";
  siteData.gallery.forEach((src) => {
    const img = document.createElement("img");
    img.src = src;
    img.alt = "Green Edge Lawn Care project photo";
    gallery.appendChild(img);
  });

  document.getElementById("year").textContent = new Date().getFullYear();
}

function renderAdminFields() {
  document.getElementById("editCompanyName").value = siteData.companyName;
  document.getElementById("editHeroTitle").value = siteData.heroTitle;
  document.getElementById("editHeroSubtitle").value = siteData.heroSubtitle;
  document.getElementById("editAboutText").value = siteData.aboutText;
  document.getElementById("editServices").value = siteData.services.join("\n");
  renderAdminGallery();
}

function renderAdminGallery() {
  const adminList = document.getElementById("galleryAdminList");
  adminList.innerHTML = "";

  siteData.gallery.forEach((src, index) => {
    const row = document.createElement("div");
    row.className = "admin-gallery-item";

    const thumb = document.createElement("img");
    thumb.src = src;
    thumb.alt = `Gallery image ${index + 1}`;

    const span = document.createElement("span");
    span.textContent = `Image ${index + 1}`;

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.textContent = "Remove";
    removeBtn.addEventListener("click", () => {
      siteData.gallery.splice(index, 1);
      saveData();
      renderPublicSite();
      renderAdminGallery();
    });

    row.append(thumb, span, removeBtn);
    adminList.appendChild(row);
  });
}

function setLoginState(loggedIn) {
  isLoggedIn = loggedIn;
  document.getElementById("loginCard").classList.toggle("hidden", loggedIn);
  document.getElementById("adminPanel").classList.toggle("hidden", !loggedIn);
  if (loggedIn) renderAdminFields();
}

document.getElementById("loginForm").addEventListener("submit", (e) => {
  e.preventDefault();

  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value;
  const status = document.getElementById("loginStatus");

  if (username === OWNER_USERNAME && password === OWNER_PASSWORD) {
    setLoginState(true);
    status.textContent = "Login successful.";
    status.style.color = "#166534";
  } else {
    status.textContent = "Invalid username or password.";
    status.style.color = "#b42318";
  }
});

document.getElementById("logoutBtn").addEventListener("click", () => {
  setLoginState(false);
  document.getElementById("loginStatus").textContent = "Logged out.";
});

document.getElementById("saveBtn").addEventListener("click", () => {
  siteData.companyName = document.getElementById("editCompanyName").value.trim() || defaults.companyName;
  siteData.heroTitle = document.getElementById("editHeroTitle").value.trim() || defaults.heroTitle;
  siteData.heroSubtitle =
    document.getElementById("editHeroSubtitle").value.trim() || defaults.heroSubtitle;
  siteData.aboutText = document.getElementById("editAboutText").value.trim() || defaults.aboutText;
  siteData.services = document
    .getElementById("editServices")
    .value.split("\n")
    .map((s) => s.trim())
    .filter(Boolean);

  saveData();
  renderPublicSite();

  const saveStatus = document.getElementById("saveStatus");
  saveStatus.textContent = "Changes saved.";
  saveStatus.style.color = "#166534";
});

document.getElementById("addImageUrlBtn").addEventListener("click", () => {
  const urlInput = document.getElementById("imageUrl");
  const value = urlInput.value.trim();
  if (!value) return;
  siteData.gallery.push(value);
  saveData();
  renderPublicSite();
  renderAdminGallery();
  urlInput.value = "";
});

document.getElementById("addImageUploadBtn").addEventListener("click", () => {
  const fileInput = document.getElementById("imageUpload");
  const file = fileInput.files?.[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    const result = reader.result;
    if (typeof result === "string") {
      siteData.gallery.push(result);
      saveData();
      renderPublicSite();
      renderAdminGallery();
      fileInput.value = "";
    }
  };
  reader.readAsDataURL(file);
});

renderPublicSite();
setLoginState(false);
