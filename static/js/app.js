const API = "/api";

const ENTITY_CONFIG = {
  products: {
    title: "Products",
    columns: ["id", "name", "category", "supplier", "price", "stock"],
    fields: [
      { name: "name", label: "Product Name", type: "text" },
      { name: "category_id", label: "Category", type: "select", entity: "categories" },
      { name: "supplier_id", label: "Supplier", type: "select", entity: "suppliers" },
      { name: "price", label: "Price (Rp)", type: "number" },
      { name: "stock", label: "Stock", type: "number" },
    ],
  },
  categories: {
    title: "Categories",
    columns: ["id", "name"],
    fields: [{ name: "name", label: "Category Name", type: "text" }],
  },
  suppliers: {
    title: "Suppliers",
    columns: ["id", "name", "email"],
    fields: [
      { name: "name", label: "Supplier Name", type: "text" },
      { name: "email", label: "Email", type: "email" },
    ],
  },
};

const cache = { products: [], categories: [], suppliers: [] };
let currentEntity = "products";
let editingId = null;

const $ = (id) => document.getElementById(id);

async function api(path, options = {}) {
  const response = await fetch(`${API}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Request gagal");
  return data;
}

function toast(message) {
  const element = $("toast");
  element.textContent = message;
  element.classList.add("show");
  setTimeout(() => element.classList.remove("show"), 2500);
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[char]));
}

function relatedName(entity, id) {
  return cache[entity].find((item) => item.id === id)?.name ?? id;
}

function cellValue(entity, record, column) {
  if (entity === "products" && column === "category") return relatedName("categories", record.category_id);
  if (entity === "products" && column === "supplier") return relatedName("suppliers", record.supplier_id);
  return record[column] ?? "";
}

function tableHTML(entity, records, withActions = true) {
  if (!records.length) return '<div class="empty">Belum ada data.</div>';
  const columns = ENTITY_CONFIG[entity].columns;
  const head = columns.map((column) => `<th>${column}</th>`).join("");
  const rows = records.map((record) => {
    const cells = columns.map((column) => `<td>${escapeHTML(cellValue(entity, record, column))}</td>`).join("");
    const actions = withActions
      ? `<td><div class="actions"><button class="edit" onclick="openEdit(${record.id})">Edit</button><button class="delete" onclick="removeRecord(${record.id})">Delete</button></div></td>`
      : "";
    return `<tr>${cells}${actions}</tr>`;
  }).join("");
  return `<div class="table-wrap"><table><thead><tr>${head}${withActions ? "<th>Action</th>" : ""}</tr></thead><tbody>${rows}</tbody></table></div>`;
}

function renderDashboard() {
  $("totalProducts").textContent = cache.products.length;
  $("totalCategories").textContent = cache.categories.length;
  $("totalSuppliers").textContent = cache.suppliers.length;
  $("lowStock").textContent = cache.products.filter((product) => Number(product.stock) < 10).length;
  $("recentProducts").innerHTML = tableHTML("products", cache.products.slice(-5).reverse(), false);
}

function renderTable() {
  const query = $("searchInput").value.toLowerCase();
  const records = cache[currentEntity].filter((record) => JSON.stringify(record).toLowerCase().includes(query));
  $("tableContainer").innerHTML = tableHTML(currentEntity, records);
}

async function loadAll() {
  for (const entity of Object.keys(cache)) {
    cache[entity] = await api(`/${entity}`);
  }
  renderDashboard();
  renderTable();
}

function navigate(page) {
  document.querySelectorAll(".nav").forEach((button) => {
    button.classList.toggle("active", button.dataset.page === page);
  });
  $("pageTitle").textContent = page === "dashboard" ? "Dashboard" : ENTITY_CONFIG[page].title;
  $("dashboardPage").classList.toggle("hidden", page !== "dashboard");
  $("dataPage").classList.toggle("hidden", page === "dashboard");
  if (page === "dashboard") {
    renderDashboard();
    return;
  }
  currentEntity = page;
  $("tableTitle").textContent = ENTITY_CONFIG[page].title;
  renderTable();
}

function openDialog(record = null) {
  editingId = record ? record.id : null;
  $("dialogTitle").textContent = record ? `Edit ${ENTITY_CONFIG[currentEntity].title}` : `Add ${ENTITY_CONFIG[currentEntity].title}`;
  $("formFields").innerHTML = ENTITY_CONFIG[currentEntity].fields.map((field) => {
    if (field.type === "select") {
      const options = cache[field.entity].map((item) =>
        `<option value="${item.id}" ${record && Number(record[field.name]) === item.id ? "selected" : ""}>${escapeHTML(item.name)}</option>`
      ).join("");
      return `<label>${field.label}</label><select name="${field.name}" required>${options}</select>`;
    }
    const value = record ? escapeHTML(record[field.name] ?? "") : "";
    const extra = field.type === "number" ? 'min="0" step="any"' : "";
    return `<label>${field.label}</label><input name="${field.name}" type="${field.type}" ${extra} value="${value}" required>`;
  }).join("");
  $("recordDialog").showModal();
}

window.openEdit = (id) => {
  const record = cache[currentEntity].find((item) => item.id === id);
  if (record) openDialog(record);
};

window.removeRecord = async (id) => {
  if (!confirm("Hapus data ini?")) return;
  try {
    await api(`/${currentEntity}/${id}`, { method: "DELETE" });
    await loadAll();
    toast("Data berhasil dihapus");
  } catch (error) {
    toast(error.message);
  }
};

document.querySelectorAll(".nav").forEach((button) => {
  button.addEventListener("click", () => navigate(button.dataset.page));
});

$("searchInput").addEventListener("input", renderTable);
$("addBtn").addEventListener("click", () => openDialog());
$("closeDialog").addEventListener("click", () => $("recordDialog").close());
$("cancelDialog").addEventListener("click", () => $("recordDialog").close());

$("recordForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const payload = Object.fromEntries(new FormData(event.target).entries());
  try {
    await api(`/${currentEntity}${editingId ? `/${editingId}` : ""}`, {
      method: editingId ? "PUT" : "POST",
      body: JSON.stringify(payload),
    });
    $("recordDialog").close();
    event.target.reset();
    await loadAll();
    toast("Data berhasil disimpan");
  } catch (error) {
    toast(error.message);
  }
});

loadAll().catch((error) => toast(error.message));
