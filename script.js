// ---------------- Sidebar + State ----------------
const FACILITY_LIST = [
  { key: "library", label: "Library", icon: "fas fa-book" },
  { key: "islamiyyat", label: "Islamiyyat", icon: "fas fa-quran" },
  { key: "vocational", label: "Vocational Center", icon: "fas fa-tools" },
  { key: "ghusl", label: "Ghusl Room", icon: "fas fa-shower" },
  { key: "maleMosque", label: "Male Mosque", icon: "fas fa-mosque" },
  { key: "femaleMosque", label: "Female Mosque", icon: "fas fa-mosque" },
  { key: "maleRestroom", label: "Male Restroom", icon: "fas fa-restroom" },
  { key: "femaleRestroom", label: "Female Restroom", icon: "fas fa-restroom" },
  { key: "mosqueHouse", label: "Mosque Houses", icon: "fas fa-home" },
  { key: "salary", label: "Salary", icon: "fas fa-money-bill" },
  { key: "dutyRoster", label: "Duty Roster", icon: "fas fa-users" },
  { key: "gallery", label: "Gallery", icon: "fas fa-image" }
];

const DEFAULT_FACILITIES = {};
FACILITY_LIST.forEach(f => DEFAULT_FACILITIES[f.key] = []);

const STORAGE_KEY = "facilitiesData_v1";
let state = {
  facilities: JSON.parse(localStorage.getItem(STORAGE_KEY)) || DEFAULT_FACILITIES,
  active: "library",
  editingIndex: null
};
let chartInstance = null;

// ---------------- Sidebar ----------------
function renderSidebar() {
  const menu = document.getElementById("menu");
  menu.innerHTML = "";
  FACILITY_LIST.forEach(f => {
    const btn = document.createElement("button");
    btn.innerHTML = `<i class="${f.icon}"></i> ${f.label}`;
    if (f.key === state.active) btn.classList.add("active");
    btn.onclick = () => loadFacility(f.key, f.label, f.icon);
    menu.appendChild(btn);
  });
}

// ---------------- Facility Load ----------------
function loadFacility(key, label, icon) {
  state.active = key;
  renderSidebar();
  document.getElementById("facilityTitle").innerHTML = `<i class="${icon}"></i> ${label}`;
  const data = state.facilities[key];
  const content = document.getElementById("contentInner");
  content.innerHTML = "";

  if (key === "salary") renderSalaryTable(content, data);
  else if (key === "dutyRoster") renderDutyTable(content, data);
  else if (key === "gallery") renderGallery(content, data);
  else renderFacilityTable(content, data);

  drawChart(key, data);
}

// ---------------- Salary ----------------
function renderSalaryTable(container, data) {
  let html = `<table><thead>
    <tr><th>Name</th><th>Salary Due</th><th>Fuel</th><th>Deduction</th><th>This Payment</th><th>Actions</th></tr>
  </thead><tbody>`;
  data.forEach((row, i) => {
    html += `<tr>
      <td>${row.name}</td>
      <td>${row.salaryDue}</td>
      <td>${row.fuelCost}</td>
      <td>${row.deduction}</td>
      <td>${row.salaryDue + row.fuelCost - row.deduction}</td>
      <td>
        <button class="action-btn edit" onclick="editRecord(${i})">Edit</button>
        <button class="action-btn delete" onclick="deleteRecord(${i})">Delete</button>
      </td>
    </tr>`;
  });
  html += "</tbody></table>";
  container.innerHTML = html;
}

// ---------------- Generic Facility ----------------
function renderFacilityTable(container, data) {
  let html = `<table><thead>
    <tr><th>Name</th><th>Quantity</th><th>Actions</th></tr>
  </thead><tbody>`;
  data.forEach((row, i) => {
    html += `<tr>
      <td>${row.name}</td>
      <td>${row.qty}</td>
      <td>
        <button class="action-btn edit" onclick="editRecord(${i})">Edit</button>
        <button class="action-btn delete" onclick="deleteRecord(${i})">Delete</button>
      </td>
    </tr>`;
  });
  html += "</tbody></table>";
  container.innerHTML = html;
}

// ---------------- Duty Roster ----------------
function renderDutyTable(container, data) {
  let html = `<table><thead>
    <tr>
      <th>S/N</th>
      <th>Name</th>
      <th>Role</th>
      <th>Working Day</th>
      <th>Time In</th>
      <th>Time Out</th>
      <th>Phone</th>
      <th>Actions</th>
    </tr>
  </thead><tbody>`;
  data.forEach((row, i) => {
    html += `<tr>
      <td>${i + 1}</td>
      <td>${row.name}</td>
      <td>${row.role}</td>
      <td>${row.day}</td>
      <td>${row.timeIn}</td>
      <td>${row.timeOut}</td>
      <td>${row.phone}</td>
      <td>
        <button class="action-btn edit" onclick="editRecord(${i})">Edit</button>
        <button class="action-btn delete" onclick="deleteRecord(${i})">Delete</button>
      </td>
    </tr>`;
  });
  html += "</tbody></table>";
  container.innerHTML = html;
}


// ---------------- Gallery ----------------
function renderGallery(container, data) {
  let html = `<div class="gallery-grid">`;
  data.forEach((row, i) => {
    html += `<div class="gallery-item">
      <img src="${row.image}" alt="${row.title}">
      <p>${row.title}</p>
      <button class="action-btn edit" onclick="editRecord(${i})">Edit</button>
      <button class="action-btn delete" onclick="deleteRecord(${i})">Delete</button>
    </div>`;
  });
  html += "</div>";
  container.innerHTML = html;
}

// ---------------- Add/Edit/Delete ----------------
document.getElementById("addBtn").onclick = () => {
  state.editingIndex = null;
  openModal();
};

function editRecord(index) {
  state.editingIndex = index;
  openModal(state.facilities[state.active][index]);
}

function deleteRecord(index) {
  if (!confirm("Delete this record?")) return;
  state.facilities[state.active].splice(index, 1);
  saveData();
  loadFacility(state.active, FACILITY_LIST.find(f=>f.key===state.active).label,
               FACILITY_LIST.find(f=>f.key===state.active).icon);
}

// ---------------- Modal Handling ----------------
function openModal(data={}) {
  if (state.active === "salary") {
    document.getElementById("salaryName").value = data.name || "";
    document.getElementById("salaryDue").value = data.salaryDue || "";
    document.getElementById("fuelCost").value = data.fuelCost || "";
    document.getElementById("deduction").value = data.deduction || "";
    document.getElementById("salaryModal").classList.add("open");
  } else if (state.active === "dutyRoster") {
  document.getElementById("dutyName").value = data.name || "";
  document.getElementById("dutyRole").value = data.role || "";
  document.getElementById("dutyDay").value = data.day || "";
  document.getElementById("dutyTimeIn").value = data.timeIn || "";
  document.getElementById("dutyTimeOut").value = data.timeOut || "";
  document.getElementById("dutyPhone").value = data.phone || "";
  document.getElementById("dutyModal").classList.add("open");
}
 else if (state.active === "gallery") {
    document.getElementById("galleryTitle").value = data.title || "";
    document.getElementById("galleryImage").value = data.image || "";
    document.getElementById("galleryModal").classList.add("open");
  } else {
    document.getElementById("facilityName").value = data.name || "";
    document.getElementById("facilityQty").value = data.qty || "";
    document.getElementById("facilityModal").classList.add("open");
  }
}

// Save buttons
document.getElementById("saveSalaryBtn").onclick = () => {
  const rec = {
    name: document.getElementById("salaryName").value,
    salaryDue: +document.getElementById("salaryDue").value,
    fuelCost: +document.getElementById("fuelCost").value,
    deduction: +document.getElementById("deduction").value
  };
  saveRecord(rec);
  document.getElementById("salaryModal").classList.remove("open");
};
document.getElementById("saveFacilityBtn").onclick = () => {
  const rec = {
    name: document.getElementById("facilityName").value,
    qty: +document.getElementById("facilityQty").value
  };
  saveRecord(rec);
  document.getElementById("facilityModal").classList.remove("open");
};
document.getElementById("saveDutyBtn").onclick = () => {
  const rec = {
    name: document.getElementById("dutyName").value,
    role: document.getElementById("dutyRole").value,
    day: document.getElementById("dutyDay").value,
    timeIn: document.getElementById("dutyTimeIn").value,
    timeOut: document.getElementById("dutyTimeOut").value,
    phone: document.getElementById("dutyPhone").value
  };
  saveRecord(rec);
  document.getElementById("dutyModal").classList.remove("open");
};

// ---------------- Gallery Save ----------------
document.getElementById("saveGalleryBtn").onclick = () => {
  const title = document.getElementById("galleryTitle").value;
  const fileInput = document.getElementById("galleryImage");
  const file = fileInput.files[0];

  if (!title || !file) {
    alert("Please provide a title and an image");
    return;
  }

  const reader = new FileReader();
  reader.onload = function(e) {
    state.facilities.gallery.push({
      title,
      image: e.target.result // base64 string of the image
    });

    document.getElementById("galleryModal").classList.remove("open");
    renderGallery(document.getElementById("contentInner"), state.facilities.gallery);
    saveState();
  };
  reader.readAsDataURL(file); // convert file to base64 string
};

function saveRecord(rec) {
  if (state.editingIndex != null) {
    state.facilities[state.active][state.editingIndex] = rec;
  } else {
    state.facilities[state.active].push(rec);
  }
  saveData();
  loadFacility(state.active, FACILITY_LIST.find(f=>f.key===state.active).label,
               FACILITY_LIST.find(f=>f.key===state.active).icon);
}

// ---------------- Save/Load ----------------
function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.facilities));
}

document.getElementById("saveBtn").onclick = () => {
  saveData();
  alert("Saved successfully!");
};

// ---------------- Print ----------------
document.getElementById("printBtn").onclick = () => {
  const contentClone = document.getElementById("contentInner").cloneNode(true);
  // remove all action buttons
  contentClone.querySelectorAll(".action-btn").forEach(btn => btn.remove());

  const w = window.open("", "", "width=800,height=600");
  w.document.write("<html><head><title>Print</title></head><body>");
  w.document.write(contentClone.innerHTML);
  w.document.write("</body></html>");
  w.document.close();
  w.print();
};

document.getElementById("printAllBtn").onclick = () => {
  const w = window.open("", "", "width=800,height=600");
  w.document.write("<html><head><title>Print All</title></head><body>");

  FACILITY_LIST.forEach(f => {
    if (f.key === "gallery") return; // skip gallery

    w.document.write(`<h2>${f.label}</h2>`);
    let tempContainer = document.createElement("div");

    if (f.key === "salary") renderSalaryTable(tempContainer, state.facilities[f.key]);
    else if (f.key === "dutyRoster") renderDutyTable(tempContainer, state.facilities[f.key]);
    else renderFacilityTable(tempContainer, state.facilities[f.key]);

    // remove buttons from cloned output
    tempContainer.querySelectorAll(".action-btn").forEach(btn => btn.remove());

    w.document.write(tempContainer.innerHTML);
  });

  w.document.write("</body></html>");
  w.document.close();
  w.print();
};

// ---------------- Share Excel ----------------
document.getElementById("shareExcelBtn").onclick = () => {
  const ws = XLSX.utils.json_to_sheet(state.facilities[state.active]);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, state.active);
  XLSX.writeFile(wb, `${state.active}.xlsx`);
};

// ---------------- Charts ----------------
function drawChart(key, data) {
  // ❌ Do not draw chart for gallery
  if (key === "gallery") return;

  const ctxId = "chartCanvas";
  let canvas = document.getElementById(ctxId);
  if (!canvas) {
    canvas = document.createElement("canvas");
    canvas.id = ctxId;
    document.getElementById("contentInner").appendChild(canvas);
  }
  if (chartInstance) chartInstance.destroy();

  if (key === "salary") {
    chartInstance = new Chart(canvas, {
      type: "pie",
      data: {
        labels: data.map(r => r.name),
        datasets: [{ data: data.map(r => r.salaryDue + r.fuelCost - r.deduction) }]
      }
    });
  } else {
    chartInstance = new Chart(canvas, {
      type: "bar",
      data: {
        labels: data.map(r => r.name),
        datasets: [{ data: data.map(r => r.qty || 1) }]
      }
    });
  }
}


// ---------------- Sidebar toggle (mobile) ----------------
document.getElementById("toggleSidebarBtn").addEventListener("click", () => {
  document.getElementById("sidebar").classList.toggle("open");
});

// ---------------- Init ----------------
document.addEventListener("DOMContentLoaded", () => {
  renderSidebar();
  loadFacility("library", "Library", "fas fa-book");
});

// ---------------- Cancel Buttons ----------------
document.querySelectorAll(".cancelBtn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".modal").forEach(m => m.classList.remove("open"));
  });
});
