const STORAGE_KEY = "personal-data-records";

const profileForm = document.getElementById("profile-form");
const searchForm = document.getElementById("search-form");
const searchResult = document.getElementById("search-result");
const savedList = document.getElementById("saved-list");
const resetButton = document.getElementById("reset-storage");

function getRecords() {
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? JSON.parse(raw) : [];
}

function saveRecords(records) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

function escapeHtml(value) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function normalize(value) {
  return value.trim().replaceAll("-", "").replaceAll(" ", "").toLowerCase();
}

function renderSavedList() {
  const records = getRecords();

  if (!records.length) {
    savedList.className = "saved-list empty";
    savedList.textContent = "저장된 개인정보가 없습니다.";
    return;
  }

  savedList.className = "saved-list";
  savedList.innerHTML = records
    .map(
      (record) => `
        <article class="saved-item">
          <h3>${escapeHtml(record.name)}</h3>
          <p class="data-row">연락처: ${escapeHtml(record.phone)}</p>
          <p class="data-row">이메일: ${escapeHtml(record.email)}</p>
          <p class="data-row">주소: ${escapeHtml(record.address)}</p>
          <p class="data-row">메모: ${escapeHtml(record.memo || "-")}</p>
        </article>
      `,
    )
    .join("");
}

function renderSearchResult(record) {
  if (!record) {
    searchResult.className = "result-card empty";
    searchResult.textContent = "일치하는 정보가 없습니다.";
    return;
  }

  searchResult.className = "result-card";
  searchResult.innerHTML = `
    <h3>${escapeHtml(record.name)}</h3>
    <p class="data-row">연락처: ${escapeHtml(record.phone)}</p>
    <p class="data-row">이메일: ${escapeHtml(record.email)}</p>
    <p class="data-row">주소: ${escapeHtml(record.address)}</p>
    <p class="data-row">메모: ${escapeHtml(record.memo || "-")}</p>
  `;
}

profileForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const formData = new FormData(profileForm);
  const record = {
    name: formData.get("name").toString().trim(),
    phone: formData.get("phone").toString().trim(),
    email: formData.get("email").toString().trim(),
    address: formData.get("address").toString().trim(),
    memo: formData.get("memo").toString().trim(),
  };

  const records = getRecords();
  const existingIndex = records.findIndex(
    (item) =>
      normalize(item.name) === normalize(record.name) &&
      normalize(item.phone) === normalize(record.phone),
  );

  if (existingIndex >= 0) {
    records[existingIndex] = record;
  } else {
    records.unshift(record);
  }

  saveRecords(records);
  renderSavedList();
  renderSearchResult(record);
  profileForm.reset();
});

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const formData = new FormData(searchForm);
  const searchName = formData.get("searchName").toString().trim();
  const searchPhone = formData.get("searchPhone").toString().trim();
  const records = getRecords();

  const result = records.find((item) => {
    const matchedName = searchName
      ? normalize(item.name).includes(normalize(searchName))
      : true;
    const matchedPhone = searchPhone
      ? normalize(item.phone).includes(normalize(searchPhone))
      : true;
    return matchedName && matchedPhone;
  });

  renderSearchResult(result);
});

resetButton.addEventListener("click", () => {
  localStorage.removeItem(STORAGE_KEY);
  renderSavedList();
  renderSearchResult(null);
});

renderSavedList();
