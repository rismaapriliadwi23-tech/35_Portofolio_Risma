// ===== STORAGE KEYS =====
const DATA_KEY = 'risma_portfolio_data';
const AUTH_KEY = 'risma_admin_auth';
const CREDS_KEY = 'risma_admin_creds';

// ===== DEFAULT DATA =====
const DEFAULT_DATA = {
  profile: {
    name: "Risma Aprilia Dwi Riswanda",
    title: "Creative Designer & Digital Artist",
    bio: "Halo! Saya Risma, seorang kreator visual yang passionate dalam desain grafis, fotografi, dan UI/UX.",
    email: "risma.april@example.com",
    phone: "+62 812-3456-7890",
    location: "Indonesia",
    avatar: "",
    social: [
      { icon: "Instagram", url: "#" },
      { icon: "LinkedIn", url: "#" },
      { icon: "GitHub", url: "#" },
      { icon: "Twitter", url: "#" }
    ]
  },
  skills: [
    { name: "UI/UX Design", level: 95 },
    { name: "Photography", level: 88 },
    { name: "Graphic Design", level: 92 },
    { name: "Video Editing", level: 80 },
    { name: "Branding", level: 85 }
  ],
  portfolio: [],
  stats: [
    { label: "Projects", value: "120+" },
    { label: "Clients", value: "45+" },
    { label: "Awards", value: "12" },
    { label: "Experience", value: "5+ Years" }
  ]
};

function getData() {
  const stored = localStorage.getItem(DATA_KEY);
  if (stored) {
    try { return JSON.parse(stored); } catch(e) {}
  }
  localStorage.setItem(DATA_KEY, JSON.stringify(DEFAULT_DATA));
  return DEFAULT_DATA;
}

function saveData(data) {
  try {
    localStorage.setItem(DATA_KEY, JSON.stringify(data));
    return true;
  } catch(e) {
    alert('Storage penuh! Hapus beberapa gambar atau gunakan Export data.');
    return false;
  }
}

function getCreds() {
  const stored = localStorage.getItem(CREDS_KEY);
  if (stored) return JSON.parse(stored);
  const def = { username: 'admin', password: 'admin123' };
  localStorage.setItem(CREDS_KEY, JSON.stringify(def));
  return def;
}

// ===== TOAST =====
function toast(msg, type = 'success') {
  const t = document.getElementById('toast');
  if (!t) return alert(msg);
  t.textContent = msg;
  t.style.borderColor = type === 'error' ? 'var(--danger)' : 'var(--accent)';
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3000);
}

// ===== IMAGE COMPRESS =====
function compressImage(file, maxWidth = 800, quality = 0.7) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let w = img.width, h = img.height;
        if (w > maxWidth) { h = (maxWidth / w) * h; w = maxWidth; }
        canvas.width = w; canvas.height = h;
        canvas.getContext('2d').drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// ===== LOGIN PAGE =====
if (document.getElementById('loginForm')) {
  if (sessionStorage.getItem(AUTH_KEY) === 'true') {
    window.location.href = 'dashboard.html';
  }

  document.getElementById('loginForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const u = document.getElementById('username').value;
    const p = document.getElementById('password').value;
    const creds = getCreds();
    const alertBox = document.getElementById('alertBox');

    if (u === creds.username && p === creds.password) {
      sessionStorage.setItem(AUTH_KEY, 'true');
      window.location.href = 'dashboard.html';
    } else {
      alertBox.innerHTML = '<div class="alert error">Username atau password salah!</div>';
    }
  });
}

// ===== DASHBOARD =====
if (document.getElementById('contentArea')) {
  if (sessionStorage.getItem(AUTH_KEY) !== 'true') {
    window.location.href = 'admin.html';
  }

  const params = new URLSearchParams(window.location.search);
  const currentTab = params.get('tab') || 'profile';

  document.querySelectorAll('.sidebar-nav a[data-tab]').forEach(a => {
    if (a.dataset.tab === currentTab) a.classList.add('active');
    else a.classList.remove('active');
  });

  document.getElementById('logoutBtn').addEventListener('click', (e) => {
    e.preventDefault();
    sessionStorage.removeItem(AUTH_KEY);
    window.location.href = 'admin.html';
  });

  const titles = {
    profile: 'Profile Management',
    skills: 'Skills Management',
    portfolio: 'Portfolio Management',
    stats: 'Stats Management',
    settings: 'Settings'
  };
  document.getElementById('pageTitle').textContent = titles[currentTab] || 'Dashboard';

  renderTab(currentTab);
}

// ===== TAB RENDER =====
function renderTab(tab) {
  const data = getData();
  const area = document.getElementById('contentArea');

  if (tab === 'profile') {
    const p = data.profile;
    area.innerHTML = `
      <section class="admin-card glass-card">
        <h2>Informasi Profil</h2>
        <form id="profileForm">
          <div class="form-row">
            <div class="form-group"><label>Nama Lengkap</label><input type="text" name="name" value="${escapeHtml(p.name)}" required></div>
            <div class="form-group"><label>Jabatan/Title</label><input type="text" name="title" value="${escapeHtml(p.title)}" required></div>
          </div>
          <div class="form-group"><label>Bio</label><textarea name="bio" rows="4">${escapeHtml(p.bio)}</textarea></div>
          <div class="form-row">
            <div class="form-group"><label>Email</label><input type="email" name="email" value="${escapeHtml(p.email)}"></div>
            <div class="form-group"><label>Telepon</label><input type="text" name="phone" value="${escapeHtml(p.phone)}"></div>
            <div class="form-group"><label>Lokasi</label><input type="text" name="location" value="${escapeHtml(p.location)}"></div>
          </div>
          <div class="form-group">
            <label>Foto Profil</label>
            <div class="upload-area">
              <img id="avatarPreview" src="${p.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(p.name)}&size=150&background=c084fc&color=fff`}" onerror="this.src='https://ui-avatars.com/api/?name=R&size=150&background=c084fc&color=fff'">
              <input type="file" id="avatarFile" accept="image/*">
              <small>Klik untuk upload (otomatis di-compress)</small>
            </div>
          </div>
          <h3 style="margin: 1.5rem 0 1rem;">Social Media</h3>
          <div id="socialList">
            ${p.social.map((s, i) => `
              <div class="form-row" style="margin-bottom: 0.8rem;">
                <input type="text" name="social_icon_${i}" value="${escapeHtml(s.icon)}" placeholder="Nama (Instagram, dll)">
                <input type="text" name="social_url_${i}" value="${escapeHtml(s.url)}" placeholder="URL">
              </div>
            `).join('')}
          </div>
          <button type="submit" class="btn btn-primary">💾 Simpan Perubahan</button>
        </form>
      </section>
    `;

    document.getElementById('avatarFile').addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const compressed = await compressImage(file, 600, 0.7);
      document.getElementById('avatarPreview').src = compressed;
      document.getElementById('avatarPreview').dataset.compressed = compressed;
    });

    document.getElementById('profileForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const newData = getData();
      newData.profile.name = fd.get('name');
      newData.profile.title = fd.get('title');
      newData.profile.bio = fd.get('bio');
      newData.profile.email = fd.get('email');
      newData.profile.phone = fd.get('phone');
      newData.profile.location = fd.get('location');
      
      const preview = document.getElementById('avatarPreview');
      if (preview.dataset.compressed) {
        newData.profile.avatar = preview.dataset.compressed;
      }

      const social = [];
      for (let i = 0; i < 10; i++) {
        const icon = fd.get(`social_icon_${i}`);
        const url = fd.get(`social_url_${i}`);
        if (icon && url) social.push({ icon, url });
      }
      newData.profile.social = social;

      if (saveData(newData)) toast('Profil berhasil disimpan!');
    });
  }

  else if (tab === 'skills') {
    area.innerHTML = `
      <section class="admin-card glass-card">
        <div class="card-header">
          <h2>Daftar Skills</h2>
          <button class="btn btn-primary" onclick="openSkillModal()">+ Tambah Skill</button>
        </div>
        <table class="admin-table">
          <thead><tr><th>Nama Skill</th><th>Level (%)</th><th>Aksi</th></tr></thead>
          <tbody>
            ${data.skills.map((s, i) => `
              <tr>
                <td>${escapeHtml(s.name)}</td>
                <td><div class="mini-bar"><div style="width:${s.level}%"></div></div> ${s.level}%</td>
                <td>
                  <button class="btn-sm edit" onclick="openSkillModal(${i})">Edit</button>
                  <button class="btn-sm delete" onclick="deleteSkill(${i})">Hapus</button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </section>
    `;
  }

  else if (tab === 'portfolio') {
    area.innerHTML = `
      <section class="admin-card glass-card">
        <div class="card-header">
          <h2>Galeri Portfolio</h2>
          <button class="btn btn-primary" onclick="openPortfolioModal()">+ Upload Karya</button>
        </div>
        <div class="portfolio-admin-grid">
          ${data.portfolio.length === 0 ? '<p style="color:var(--text-dim);grid-column:1/-1;text-align:center;padding:2rem;">Belum ada karya. Klik tombol di atas untuk upload.</p>' : ''}
          ${data.portfolio.map((item, i) => `
            <div class="portfolio-admin-item glass">
              <img src="${item.image}" onerror="this.src='https://picsum.photos/seed/fb/300/200'">
              <div class="portfolio-admin-info">
                <strong>${escapeHtml(item.title)}</strong>
                <small>${escapeHtml(item.category)}</small>
              </div>
              <div class="portfolio-admin-actions">
                <button class="btn-sm edit" onclick="openPortfolioModal(${i})">Edit</button>
                <button class="btn-sm delete" onclick="deletePortfolio(${i})">Hapus</button>
              </div>
            </div>
          `).join('')}
        </div>
      </section>
    `;
  }

  else if (tab === 'stats') {
    area.innerHTML = `
      <section class="admin-card glass-card">
        <div class="card-header">
          <h2>Statistik</h2>
          <button class="btn btn-primary" onclick="openStatModal()">+ Tambah Stat</button>
        </div>
        <table class="admin-table">
          <thead><tr><th>Label</th><th>Value</th><th>Aksi</th></tr></thead>
          <tbody>
            ${data.stats.map((s, i) => `
              <tr>
                <td>${escapeHtml(s.label)}</td>
                <td><strong>${escapeHtml(s.value)}</strong></td>
                <td>
                  <button class="btn-sm edit" onclick="openStatModal(${i})">Edit</button>
                  <button class="btn-sm delete" onclick="deleteStat(${i})">Hapus</button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </section>
    `;
  }

  else if (tab === 'settings') {
    const creds = getCreds();
    area.innerHTML = `
      <section class="admin-card glass-card">
        <h2>Ubah Kredensial Admin</h2>
        <form id="credsForm">
          <div class="form-row">
            <div class="form-group"><label>Username Baru</label><input type="text" name="username" value="${escapeHtml(creds.username)}" required></div>
            <div class="form-group"><label>Password Baru</label><input type="text" name="password" value="${escapeHtml(creds.password)}" required></div>
          </div>
          <button type="submit" class="btn btn-primary">💾 Simpan</button>
        </form>
      </section>

      <section class="admin-card glass-card">
        <h2>Backup & Restore Data</h2>
        <p style="color:var(--text-dim);margin-bottom:1rem;">Data disimpan di browser (localStorage). Export untuk backup, Import untuk restore.</p>
        <div style="display:flex;gap:1rem;flex-wrap:wrap;">
          <button class="btn btn-primary" onclick="exportData()">📥 Export Data (JSON)</button>
          <label class="btn btn-ghost" style="cursor:pointer;">
            📤 Import Data
            <input type="file" accept=".json" style="display:none;" onchange="importData(event)">
          </label>
          <button class="btn btn-danger" onclick="resetData()">🗑️ Reset Semua Data</button>
        </div>
      </section>

      <section class="admin-card glass-card">
        <h2>Info Storage</h2>
        <p style="color:var(--text-dim);">
          Ukuran data saat ini: <strong style="color:var(--accent);">${(new Blob([localStorage.getItem(DATA_KEY)]).size / 1024).toFixed(2)} KB</strong><br>
          Batas localStorage: ~5-10 MB per browser<br>
          <small>Tip: Gambar otomatis di-compress saat upload untuk menghemat storage.</small>
        </p>
      </section>
    `;

    document.getElementById('credsForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      localStorage.setItem(CREDS_KEY, JSON.stringify({
        username: fd.get('username'),
        password: fd.get('password')
      }));
      toast('Kredensial berhasil diubah!');
    });
  }
}

// ===== MODAL =====
const modal = document.getElementById('modal');
function openModal(title, html) {
  document.getElementById('modalTitle').textContent = title;
  document.getElementById('modalBody').innerHTML = html;
  if (modal) modal.classList.add('show');
}
function closeModal() { if (modal) modal.classList.remove('show'); }
if (modal) modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

// ===== SKILLS CRUD =====
window.openSkillModal = function(index = null) {
  const data = getData();
  const skill = index !== null ? data.skills[index] : { name: '', level: 80 };
  openModal(index !== null ? 'Edit Skill' : 'Tambah Skill', `
    <form id="skillForm">
      <div class="form-group"><label>Nama Skill</label><input type="text" name="name" value="${escapeHtml(skill.name)}" required></div>
      <div class="form-group"><label>Level (0-100)</label><input type="number" name="level" min="0" max="100" value="${skill.level}" required></div>
      <button type="submit" class="btn btn-primary btn-block">💾 Simpan</button>
    </form>
  `);
  document.getElementById('skillForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const newData = getData();
    const obj = { name: fd.get('name'), level: parseInt(fd.get('level')) };
    if (index !== null) newData.skills[index] = obj;
    else newData.skills.push(obj);
    if (saveData(newData)) { toast('Skill disimpan!'); closeModal(); setTimeout(() => renderTab('skills'), 500); }
  });
};

window.deleteSkill = function(i) {
  if (!confirm('Hapus skill ini?')) return;
  const newData = getData();
  newData.skills.splice(i, 1);
  if (saveData(newData)) { toast('Skill dihapus!'); renderTab('skills'); }
};

// ===== PORTFOLIO CRUD =====
window.openPortfolioModal = function(index = null) {
  const data = getData();
  const item = index !== null ? data.portfolio[index] : { title: '', category: '', description: '', image: '' };
  openModal(index !== null ? 'Edit Karya' : 'Upload Karya Baru', `
    <form id="portfolioForm">
      <div class="form-group"><label>Judul</label><input type="text" name="title" value="${escapeHtml(item.title)}" required></div>
      <div class="form-group"><label>Kategori</label><input type="text" name="category" value="${escapeHtml(item.category)}" required placeholder="Contoh: UI/UX, Branding, Photography"></div>
      <div class="form-group"><label>Deskripsi</label><textarea name="description" rows="3">${escapeHtml(item.description || '')}</textarea></div>
      <div class="form-group">
        <label>Gambar ${index !== null ? '(kosongkan jika tidak diubah)' : '(wajib)'}</label>
        <div class="upload-area">
          <img id="portfolioPreview" src="${item.image || ''}" style="${item.image ? '' : 'display:none'}">
          <div id="portfolioPlaceholder" style="${item.image ? 'display:none' : 'padding:2rem;color:var(--text-dim)'}">📷 Klik untuk upload</div>
          <input type="file" id="portfolioFile" accept="image/*">
          <small>Format: JPG/PNG, max 5MB, otomatis di-compress</small>
        </div>
      </div>
      <button type="submit" class="btn btn-primary btn-block">💾 Simpan</button>
    </form>
  `);

  let compressedImg = item.image || '';

  document.getElementById('portfolioFile').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { alert('Ukuran file terlalu besar (max 5MB)'); return; }
    const compressed = await compressImage(file, 1000, 0.75);
    compressedImg = compressed;
    document.getElementById('portfolioPreview').src = compressed;
    document.getElementById('portfolioPreview').style.display = 'block';
    document.getElementById('portfolioPlaceholder').style.display = 'none';
  });

  document.getElementById('portfolioForm').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!compressedImg) { alert('Gambar wajib diupload!'); return; }
    const fd = new FormData(e.target);
    const newData = getData();
    const obj = {
      id: index !== null ? newData.portfolio[index].id : Date.now(),
      title: fd.get('title'),
      category: fd.get('category'),
      description: fd.get('description'),
      image: compressedImg
    };
    if (index !== null) newData.portfolio[index] = obj;
    else newData.portfolio.push(obj);
    if (saveData(newData)) { toast('Portfolio disimpan!'); closeModal(); setTimeout(() => renderTab('portfolio'), 500); }
  });
};

window.deletePortfolio = function(i) {
  if (!confirm('Hapus karya ini?')) return;
  const newData = getData();
  newData.portfolio.splice(i, 1);
  if (saveData(newData)) { toast('Portfolio dihapus!'); renderTab('portfolio'); }
};

// ===== STATS CRUD =====
window.openStatModal = function(index = null) {
  const data = getData();
  const stat = index !== null ? data.stats[index] : { label: '', value: '' };
  openModal(index !== null ? 'Edit Stat' : 'Tambah Stat', `
    <form id="statForm">
      <div class="form-group"><label>Label</label><input type="text" name="label" value="${escapeHtml(stat.label)}" required placeholder="Contoh: Projects"></div>
      <div class="form-group"><label>Value</label><input type="text" name="value" value="${escapeHtml(stat.value)}" required placeholder="Contoh: 120+"></div>
      <button type="submit" class="btn btn-primary btn-block">💾 Simpan</button>
    </form>
  `);
  document.getElementById('statForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const newData = getData();
    const obj = { label: fd.get('label'), value: fd.get('value') };
    if (index !== null) newData.stats[index] = obj;
    else newData.stats.push(obj);
    if (saveData(newData)) { toast('Stat disimpan!'); closeModal(); setTimeout(() => renderTab('stats'), 500); }
  });
};

window.deleteStat = function(i) {
  if (!confirm('Hapus stat ini?')) return;
  const newData = getData();
  newData.stats.splice(i, 1);
  if (saveData(newData)) { toast('Stat dihapus!'); renderTab('stats'); }
};

// ===== EXPORT / IMPORT / RESET =====
window.exportData = function() {
  const data = getData();
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `risma-portfolio-backup-${new Date().toISOString().slice(0,10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
  toast('Data berhasil di-export!');
};

window.importData = function(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const data = JSON.parse(e.target.result);
      if (!data.profile || !data.skills || !data.portfolio || !data.stats) {
        throw new Error('Format tidak valid');
      }
      if (confirm('Import akan menimpa data saat ini. Lanjutkan?')) {
        saveData(data);
        toast('Data berhasil di-import!');
        setTimeout(() => location.reload(), 1000);
      }
    } catch(err) {
      alert('File tidak valid: ' + err.message);
    }
  };
  reader.readAsText(file);
};

window.resetData = function() {
  if (!confirm('PERINGATAN: Semua data akan dihapus permanen! Lanjutkan?')) return;
  if (!confirm('Yakin? Ini tidak bisa dibatalkan!')) return;
  localStorage.removeItem(DATA_KEY);
  toast('Data direset!');
  setTimeout(() => location.reload(), 1000);
};

// ===== UTILS =====
function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// ==============================
// DARK & LIGHT MODE
// ==============================

const themeToggle = document.getElementById("themeToggle");

// Ambil tema yang tersimpan
const savedTheme = localStorage.getItem("risma_theme");

// Atur tema saat halaman dibuka
if (savedTheme === "light") {
    document.body.classList.add("light-mode");
    themeToggle.textContent = "🌙";
} else {
    document.body.classList.remove("light-mode");
    themeToggle.textContent = "☀️";
}

// Fungsi pergantian tema
themeToggle.addEventListener("click", function () {

    document.body.classList.toggle("light-mode");

    if (document.body.classList.contains("light-mode")) {
        themeToggle.textContent = "🌙";
        localStorage.setItem("risma_theme", "light");
    } else {
        themeToggle.textContent = "☀️";
        localStorage.setItem("risma_theme", "dark");
    }

});

// Tombol Ganti Bahasa
const langBtn = document.getElementById('lang-toggle');
let currentLang = 'id';

langBtn.addEventListener('click', () => {
  currentLang = currentLang === 'id' ? 'en' : 'id';
  langBtn.textContent = currentLang === 'id' ? 'EN' : 'ID';

  document.querySelectorAll('[data-en]').forEach(el => {
    el.textContent = el.getAttribute(`data-${currentLang}`);
  });
});
