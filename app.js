const API_BASE_URL = "https://herbs-scarce-plank.ngrok-free.dev";
const requests = [
  { id: "talep-1", category: "Gıda", title: "Temel gıda kolisi", description: "Dört kişilik ailemiz için temel gıda ürünlerine ihtiyacımız var. Talebimiz yardım noktasında doğrulanmıştır.", district: "Fatih", city: "İstanbul", distance: 0.8, time: "12 dk önce", urgency: "Öncelikli", icon: "⌂" },
  { id: "talep-2", category: "Sağlık", title: "Diyabet ilacı desteği", description: "Düzenli kullanmam gereken ilacım için bu ay desteğe ihtiyacım var. İhtiyaç, sağlık destek noktasınca doğrulanmıştır.", district: "Şişli", city: "İstanbul", distance: 1.4, time: "38 dk önce", urgency: "Öncelikli", icon: "＋" },
  { id: "talep-3", category: "Eğitim", title: "Okul çantası ve kırtasiye", description: "Yeni eğitim dönemi için çanta, defter ve temel kırtasiye malzemeleri gerekiyor.", district: "Beşiktaş", city: "İstanbul", distance: 2.1, time: "1 saat önce", urgency: "Normal", icon: "▤" },
  { id: "talep-4", category: "Gıda", title: "Bebek maması", description: "Bebeğim için devam sütü ve yaşına uygun temel beslenme desteğine ihtiyacım var.", district: "Kadıköy", city: "İstanbul", distance: 3.6, time: "2 saat önce", urgency: "Öncelikli", icon: "⌂" },
  { id: "talep-5", category: "Giyim", title: "Çocuklar için kışlık mont", description: "İki okul çağındaki çocuğum için mevsime uygun kışlık mont desteği arıyoruz.", district: "Çankaya", city: "Ankara", distance: 2.7, time: "3 saat önce", urgency: "Normal", icon: "◇" },
  { id: "talep-6", category: "Sağlık", title: "Tansiyon aleti", description: "Evde düzenli ölçüm yapabilmemiz için çalışır durumda bir tansiyon aletine ihtiyacımız var.", district: "Karşıyaka", city: "İzmir", distance: 4.2, time: "5 saat önce", urgency: "Normal", icon: "＋" }
];

const categoryDetails = {
  Gıda: { icon: "⌂", className: "food" },
  Sağlık: { icon: "＋", className: "health" },
  Eğitim: { icon: "▤", className: "education" },
  Giyim: { icon: "◇", className: "clothing" }
};

let selectedCategory = "all";
let selectedCity = "all";
let selectedDistrict = "all";
let searchTerm = "";
let toastTimer;

function populateProvinceSelect(select) {
  const isRequired = select.required;
  const placeholder = isRequired ? "İl seçin" : "Tüm iller";
  const value = isRequired ? "" : "all";
  select.innerHTML = `<option value="${value}">${placeholder}</option>` +
    window.TURKIYE_PROVINCES.map((province) => `<option value="${province.name}">${province.name}</option>`).join("");
}

function populateDistrictSelect(select, city, placeholder, district = "all") {
  const province = window.TURKIYE_PROVINCES.find((item) => item.name === city);
  const districts = province ? province.districts : [];
  const isRequired = select.required;
  const placeholderValue = isRequired ? "" : "all";
  const placeholderText = province ? placeholder : "Önce il seçin";
  select.innerHTML = `<option value="${placeholderValue}">${placeholderText}</option>` +
    districts.map((name) => `<option value="${name}">${name}</option>`).join("");
  select.disabled = !province;
  select.value = districts.includes(district) ? district : placeholderValue;
}

function syncLocationFilters() {
  document.querySelector("#city-select").value = selectedCity;
  document.querySelector("#map-city-select").value = selectedCity;
  populateDistrictSelect(document.querySelector("#district-select"), selectedCity, "Tüm ilçeler", selectedDistrict);
  populateDistrictSelect(document.querySelector("#map-district-select"), selectedCity, "Tüm ilçeler", selectedDistrict);
}

function updateLocationFilter(city, district) {
  selectedCity = city;
  selectedDistrict = district;
  syncLocationFilters();
  renderRequests();
}

function renderProvinceOptions() {
  document.querySelectorAll("#city-select, #map-city-select, #request-form [name='city']").forEach(populateProvinceSelect);
}

function requestCard(request, detailed = false) {
  const category = categoryDetails[request.category];
  return `
    <article class="request-card">
      <span class="request-category-icon ${category.className}" aria-hidden="true">${category.icon}</span>
      <div class="request-main">
        <strong>${request.title}</strong>
        <div class="request-meta">
          <span>${request.district}, ${request.city}</span><span>· ${request.distance} km</span><span>· ${request.time}</span>
          <span class="verified">✓ Doğrulandı</span>
        </div>
      </div>
      <div class="request-side">
        <span class="urgency ${request.urgency === "Normal" ? "normal" : ""}">${request.urgency}</span>
        <button class="support-link" data-request-id="${request.id}">${detailed ? "Detayları gör" : "Destek ol"} <span aria-hidden="true">→</span></button>
      </div>
    </article>`;
}

function visibleRequests() {
  return requests.filter((request) => {
    const matchesCategory = selectedCategory === "all" || request.category === selectedCategory;
    const matchesCity = selectedCity === "all" || request.city === selectedCity;
    const matchesDistrict = selectedDistrict === "all" || request.district === selectedDistrict;
    const content = `${request.title} ${request.category} ${request.district} ${request.city}`.toLocaleLowerCase("tr-TR");
    return matchesCategory && matchesCity && matchesDistrict && content.includes(searchTerm.toLocaleLowerCase("tr-TR"));
  });
}

function renderRequests() {
  const visible = visibleRequests();
  document.querySelector("#request-list").innerHTML = visible.slice(0, 4).map((request) => requestCard(request)).join("");
  document.querySelector("#empty-state").hidden = visible.length > 0;
  document.querySelector("#all-request-list").innerHTML = visible.map((request) => requestCard(request, true)).join("");
  document.querySelector("#all-empty-state").hidden = visible.length > 0;
  document.querySelector("#nav-count").textContent = String(requests.length);
  document.querySelectorAll(".filter-chip").forEach((chip) => {
    chip.classList.toggle("is-selected", chip.dataset.category === selectedCategory);
    chip.setAttribute("aria-pressed", String(chip.dataset.category === selectedCategory));
  });
}

function showView(view) {
  const sectionNames = { overview: "Genel bakış", requests: "Yardım talepleri", map: "Harita & noktalar", impact: "Etki raporu" };
  if (!sectionNames[view]) return;
  document.querySelectorAll(".view-panel").forEach((panel) => panel.classList.remove("is-visible"));
  document.querySelector(`#${view}-view`).classList.add("is-visible");
  document.querySelectorAll(".nav-link").forEach((link) => link.classList.toggle("is-active", link.dataset.view === view));
  document.querySelector("#current-section").textContent = sectionNames[view];
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function openModal(content) {
  document.querySelector("#modal-content").innerHTML = content;
  document.querySelector("#modal-backdrop").hidden = false;
  document.querySelector(".modal-close").focus();
  document.body.style.overflow = "hidden";
}

function closeModal() {
  document.querySelector("#modal-backdrop").hidden = true;
  document.body.style.overflow = "";
}

function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 3200);
}

function openRequestForm() {
  openModal(`
    <div class="modal-kicker">YARDIM NOKTASI · GÜVENLİ BAŞVURU</div>
    <h2 id="modal-title">Bir destek talebi oluştur</h2>
    <p class="modal-intro">İhtiyacını en yakın doğrulanmış noktaya iletelim. Başvurun görevli tarafından gizlilikle değerlendirilir.</p>
    <form class="modal-form" id="request-form">
      <label class="form-field">Hangi konuda desteğe ihtiyacın var?
        <select name="category" required><option value="">Kategori seç</option><option>Gıda</option><option>Sağlık</option><option>Eğitim</option><option>Giyim</option><option>Diğer</option></select>
      </label>
      <label class="form-field">İhtiyacını kısaca anlat
        <textarea name="details" maxlength="250" placeholder="Örneğin: ailem için temel gıda kolisi..." required></textarea>
      </label>
      <label class="form-field">İl
        <select name="city" required><option value="">İl seçin</option></select>
      </label>
      <label class="form-field">İlçe
        <select name="district" required disabled><option value="">Önce il seçin</option></select>
      </label>
      <p class="form-footnote">Talebin yardım noktasında görevli tarafından doğrulanır. İletişim bilgilerin gönüllülerle paylaşılmaz.</p>
      <button class="button button-primary modal-submit" type="submit">Talebi güvenle ilet <span aria-hidden="true">→</span></button>
    </form>`);
  renderProvinceOptions();
  const districtSelect = document.querySelector("#request-form [name='district']");
  populateDistrictSelect(districtSelect, "", "İlçe seçin");
}

function openRequestDetails(id) {
  const request = requests.find((item) => item.id === id);
  if (!request) return;
  const category = categoryDetails[request.category];
  openModal(`
    <div class="modal-kicker">DOĞRULANMIŞ YARDIM TALEBİ</div>
    <div class="detail-heading"><span class="request-category-icon ${category.className}" aria-hidden="true">${category.icon}</span><div><h2 id="modal-title">${request.title}</h2><span class="detail-meta">${request.category} · ${request.time}</span></div></div>
    <p class="detail-description">${request.description}</p>
    <div class="detail-facts"><div class="detail-fact"><span>Yardım noktası</span><strong>${request.district}, ${request.city}</strong></div><div class="detail-fact"><span>Yakınlık</span><strong>${request.distance} km uzağında</strong></div><div class="detail-fact"><span>Öncelik</span><strong>${request.urgency}</strong></div><div class="detail-fact"><span>Güven durumu</span><strong>✓ Görevli doğruladı</strong></div></div>
    <p class="form-footnote">Desteği, talebin bağlı olduğu resmi yardım noktasına ulaştırabilirsin. İhtiyaç sahibinin kişisel bilgileri paylaşılmaz.</p>
    <button class="button button-primary modal-submit" data-action="confirm-support" data-request-id="${request.id}">Bu talebe destek ol <span aria-hidden="true">→</span></button>`);
}

document.addEventListener("click", (event) => {
  const target = event.target.closest("button");
  if (!target) return;
  if (target.dataset.view) {
    showView(target.dataset.view);
    return;
  }
  if (target.dataset.category) {
    selectedCategory = target.dataset.category;
    renderProvinceOptions();
    syncLocationFilters();
    renderRequests();
    return;
  }
  if (target.dataset.requestId) {
    openRequestDetails(target.dataset.requestId);
    return;
  }
  if (target.dataset.action === "browse") {
    showView("requests");
    return;
  }
  if (target.dataset.action === "open-request") {
    openRequestForm();
    return;
  }
  if (target.dataset.action === "close-modal") {
    closeModal();
    return;
  }
  if (target.dataset.action === "confirm-support") {
    closeModal();
    showToast("Desteğin için teşekkürler! Yardım noktasıyla güvenle eşleşmek üzeresin.");
  }
});

document.querySelector("#modal-backdrop").addEventListener("click", (event) => {
  if (event.target.id === "modal-backdrop") closeModal();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !document.querySelector("#modal-backdrop").hidden) closeModal();
});

document.addEventListener("submit", (event) => {
  if (event.target.id !== "request-form") return;
  event.preventDefault();
  closeModal();
  showToast("Talebin alındı. En yakın yardım noktasında doğrulanınca eşleştireceğiz.");
});

document.querySelector("#city-select").addEventListener("change", (event) => {
  updateLocationFilter(event.target.value, "all");
});

document.querySelector("#map-city-select").addEventListener("change", (event) => {
  updateLocationFilter(event.target.value, "all");
});

document.querySelector("#district-select").addEventListener("change", (event) => {
  updateLocationFilter(selectedCity, event.target.value);
});

document.querySelector("#map-district-select").addEventListener("change", (event) => {
  updateLocationFilter(selectedCity, event.target.value);
});

document.addEventListener("change", (event) => {
  if (event.target.matches("#request-form [name='city']")) {
    populateDistrictSelect(document.querySelector("#request-form [name='district']"), event.target.value, "İlçe seçin");
  }
});

document.querySelector("#request-search").addEventListener("input", (event) => {
  searchTerm = event.target.value.trim();
  renderRequests();
});

renderRequests();
