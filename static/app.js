const appEl = document.getElementById('app');
let token = localStorage.getItem('token') || '';

function authHeaders(extra = {}) {
  const h = { ...extra };
  if (token) h['Authorization'] = 'Bearer ' + token;
  return h;
}

async function api(path, options = {}) {
  const opts = { ...options };
  if (opts.body && !(opts.body instanceof FormData)) {
    opts.headers = { 'Content-Type': 'application/json', ...(opts.headers || {}) };
    opts.body = JSON.stringify(opts.body);
  }
  opts.headers = { ...(opts.headers || {}), ...authHeaders() };
  const res = await fetch(path, opts);
  if (res.status === 401) {
    token = '';
    localStorage.removeItem('token');
  }
  if (!res.ok) {
    let msg = 'Ошибка ' + res.status;
    try { const j = await res.json(); msg = j.detail || msg; } catch(e) {}
    throw new Error(msg);
  }
  if (res.status === 204) return null;
  return res.json();
}

function openModal(html) {
  document.getElementById('modal-body').innerHTML = html;
  document.getElementById('modal').classList.remove('hidden');
}
function closeModal() {
  document.getElementById('modal').classList.add('hidden');
}
window.closeModal = closeModal;

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

function formatDate(d) {
  if (!d) return '';
  return new Date(d).toLocaleString('ru-RU', { day:'2-digit', month:'2-digit', year:'numeric', hour:'2-digit', minute:'2-digit' });
}

// ---------- Views ----------
async function renderHome() {
  appEl.innerHTML = '<p>Загрузка...</p>';
  try {
    const [band, members] = await Promise.all([api('/band'), api('/members')]);
    appEl.innerHTML = `
      <section class="hero">
        ${band.logo_url ? `<img src="${esc(band.logo_url)}" style="max-height:120px;margin-bottom:15px;border-radius:8px">` : ''}
        <h1>${esc(band.name || 'Рок-группа')}</h1>
        <p>${esc(band.description || '')}</p>
        ${band.history ? `<p class="muted mt-20">${esc(band.history)}</p>` : ''}
      </section>
      <h2 class="section-title">Участники группы</h2>
      <div class="grid">
        ${members.map(m => `
          <div class="card">
            <img src="${esc(m.photo_url || 'https://via.placeholder.com/300x200?text=No+Photo')}" alt="${esc(m.name)}">
            <h3>${esc(m.name)}</h3>
            <p><b>${esc(m.role_in_band || '')}</b></p>
            <p>${esc(m.bio || '')}</p>
          </div>
        `).join('') || '<p class="muted">Участники ещё не добавлены.</p>'}
      </div>
    `;
  } catch (e) {
    appEl.innerHTML = `<p>Ошибка: ${esc(e.message)}</p>`;
  }
}

async function renderEvents() {
  appEl.innerHTML = '<p>Загрузка...</p>';
  try {
    const events = await api('/events/');
    const now = new Date();
    const upcoming = events.filter(e => new Date(e.date) >= now);
    const past = events.filter(e => new Date(e.date) < now);
    appEl.innerHTML = `
      <h2 class="section-title">Предстоящие концерты</h2>
      <div class="grid">
        ${upcoming.map(e => eventCard(e, true)).join('') || '<p class="muted">Ближайших концертов пока нет.</p>'}
      </div>
      <h2 class="section-title">Прошедшие концерты</h2>
      <div class="grid">
        ${past.map(e => eventCard(e, false)).join('') || '<p class="muted">Прошедших концертов нет.</p>'}
      </div>
    `;
  } catch (e) {
    appEl.innerHTML = `<p>Ошибка: ${esc(e.message)}</p>`;
  }
}

function eventCard(e, upcoming) {
  const left = e.tickets_total - e.tickets_sold;
  return `
    <div class="card">
      ${e.poster_url ? `<img src="${esc(e.poster_url)}" alt="${esc(e.title)}">` : ''}
      <h3>${esc(e.title)}</h3>
      <p>📅 ${formatDate(e.date)}</p>
      <p>📍 ${esc(e.venue || '')}${e.city ? ', ' + esc(e.city) : ''}</p>
      <p class="muted">${upcoming ? `Билетов осталось: ${left}` : 'Концерт завершён'}</p>
      ${upcoming && left > 0 ? `<button class="btn mt-20" onclick="showEventOrder(${e.id})">Купить билет (${e.ticket_price} ₽)</button>` : ''}
    </div>
  `;
}

async function showEventOrder(id) {
  try {
    const e = await api('/events/' + id);
    openModal(`
      <h2>${esc(e.title)}</h2>
      <p class="muted">${formatDate(e.date)} · ${esc(e.venue || '')}${e.city ? ', ' + esc(e.city) : ''}</p>
      <p class="mt-20">${esc(e.description || '')}</p>
      <p class="mt-20"><b>Цена: ${e.ticket_price} ₽</b></p>
      <form id="order-form" class="mt-20">
        <div class="form-group"><label>Имя и фамилия</label><input name="customer_name" required></div>
        <div class="form-group"><label>Email</label><input name="email" type="email" required></div>
        <div class="form-group"><label>Телефон</label><input name="phone"></div>
        <div class="form-group"><label>Количество билетов</label><input name="quantity" type="number" min="1" value="1" required></div>
        <button type="submit" class="btn">Оформить заказ</button>
      </form>
    `);
    document.getElementById('order-form').onsubmit = async (ev) => {
      ev.preventDefault();
      const fd = new FormData(ev.target);
      try {
        await api('/orders/', {
          method: 'POST',
          body: {
            event_id: e.id,
            customer_name: fd.get('customer_name'),
            email: fd.get('email'),
            phone: fd.get('phone'),
            quantity: Number(fd.get('quantity'))
          }
        });
        closeModal();
        alert('Заказ оформлен! Мы свяжемся с вами по email.');
      } catch (err) { alert('Ошибка: ' + err.message); }
    };
  } catch (err) { alert('Ошибка: ' + err.message); }
}
window.showEventOrder = showEventOrder;

async function renderNews() {
  appEl.innerHTML = '<p>Загрузка...</p>';
  try {
    const news = await api('/news/');
    appEl.innerHTML = `
      <h2 class="section-title">Новости</h2>
      <div class="grid">
        ${news.map(n => `
          <div class="card" onclick="showNews(${n.id})" style="cursor:pointer">
            ${n.image_url ? `<img src="${esc(n.image_url)}" alt="${esc(n.title)}">` : ''}
            <h3>${esc(n.title)}</h3>
            <p class="muted">${formatDate(n.created_at)}</p>
            <p>${esc((n.content || '').slice(0, 120))}...</p>
          </div>
        `).join('') || '<p class="muted">Новостей пока нет.</p>'}
      </div>
    `;
  } catch (e) { appEl.innerHTML = `<p>Ошибка: ${esc(e.message)}</p>`; }
}

async function showNews(id) {
  try {
    const n = await api('/news/' + id);
    openModal(`
      ${n.image_url ? `<img src="${esc(n.image_url)}" style="width:100%;border-radius:8px;margin-bottom:15px">` : ''}
      <h2>${esc(n.title)}</h2>
      <p class="muted">${formatDate(n.created_at)}</p>
      <p class="mt-20" style="white-space:pre-wrap">${esc(n.content || '')}</p>
    `);
  } catch (err) { alert(err.message); }
}
window.showNews = showNews;

let mediaFilter = '';
async function renderMedia(filter = '') {
  mediaFilter = filter;
  appEl.innerHTML = '<p>Загрузка...</p>';
  try {
    const list = await api('/media/' + (filter ? '?type=' + filter : ''));
    appEl.innerHTML = `
      <h2 class="section-title">Медиа</h2>
      <div class="tabs">
        <div class="tab ${!filter?'active':''}" onclick="renderMedia('')">Все</div>
        <div class="tab ${filter==='photo'?'active':''}" onclick="renderMedia('photo')">Фото</div>
        <div class="tab ${filter==='audio'?'active':''}" onclick="renderMedia('audio')">Аудио</div>
        <div class="tab ${filter==='video'?'active':''}" onclick="renderMedia('video')">Видео</div>
      </div>
      <div class="grid">
        ${list.map(m => mediaCard(m)).join('') || '<p class="muted">Медиа пока нет.</p>'}
      </div>
    `;
  } catch (e) { appEl.innerHTML = `<p>Ошибка: ${esc(e.message)}</p>`; }
}
window.renderMedia = renderMedia;

function mediaCard(m) {
  let preview = '';
  if (m.type === 'photo') preview = `<img src="${esc(m.file_url)}">`;
  else if (m.type === 'audio') preview = `<audio controls src="${esc(m.file_url)}" style="width:100%"></audio>`;
  else if (m.type === 'video') preview = `<video controls src="${esc(m.file_url)}" style="width:100%;border-radius:6px"></video>`;
  return `
    <div class="card">
      ${preview}
      <h3>${esc(m.title || 'Без названия')}</h3>
      <p class="muted">${m.type} · ${formatDate(m.uploaded_at)}</p>
      <a class="btn btn-sm mt-20" href="${esc(m.file_url)}" download>Скачать</a>
    </div>
  `;
}

// ---------- Admin ----------
async function renderAdmin(section = '') {
  if (!token) {
    appEl.innerHTML = `
      <h2 class="section-title">Вход для администратора</h2>
      <form id="login-form" class="admin-panel" style="max-width:400px">
        <div class="form-group"><label>Email</label><input name="email" type="email" value="admin@example.com" required></div>
        <div class="form-group"><label>Пароль</label><input name="password" type="password" value="admin123" required></div>
        <button class="btn" type="submit">Войти</button>
      </form>
    `;
    document.getElementById('login-form').onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      try {
        const res = await api('/auth/login', {
          method: 'POST',
          body: { email: fd.get('email'), password: fd.get('password') }
        });
        token = res.access_token;
        localStorage.setItem('token', token);
        renderAdmin('band');
      } catch (err) { alert('Ошибка входа: ' + err.message); }
    };
    return;
  }

  const sections = [
    ['band', 'О группе'],
    ['members', 'Участники'],
    ['news', 'Новости'],
    ['events', 'Мероприятия'],
    ['orders', 'Заказы'],
    ['media', 'Медиа']
  ];
  if (!section) section = 'band';

  appEl.innerHTML = `
    <div class="flex-between">
      <h2 class="section-title">Админ-панель</h2>
      <button class="btn btn-secondary btn-sm" onclick="logout()">Выйти</button>
    </div>
    <div class="tabs">
      ${sections.map(([k, label]) => `<div class="tab ${k===section?'active':''}" onclick="renderAdmin('${k}')">${label}</div>`).join('')}
    </div>
    <div id="admin-content">Загрузка...</div>
  `;
  const content = document.getElementById('admin-content');
  try {
    if (section === 'band') content.innerHTML = await adminBand();
    if (section === 'members') content.innerHTML = await adminMembers();
    if (section === 'news') content.innerHTML = await adminNews();
    if (section === 'events') content.innerHTML = await adminEvents();
    if (section === 'orders') content.innerHTML = await adminOrders();
    if (section === 'media') content.innerHTML = await adminMedia();
  } catch (e) {
    content.innerHTML = `<p>Ошибка: ${esc(e.message)}</p>`;
  }
}
window.renderAdmin = renderAdmin;

function logout() {
  token = '';
  localStorage.removeItem('token');
  renderAdmin();
}
window.logout = logout;

async function adminBand() {
  const b = await api('/band');
  return `
    <div class="admin-panel">
      <form id="band-form">
        <div class="form-group"><label>Название группы</label><input name="name" value="${esc(b.name)}" required></div>
        <div class="form-group"><label>Описание</label><textarea name="description">${esc(b.description)}</textarea></div>
        <div class="form-group"><label>История</label><textarea name="history">${esc(b.history)}</textarea></div>
        <div class="form-group"><label>Ссылка на логотип</label><input name="logo_url" value="${esc(b.logo_url)}"></div>
        <button class="btn" type="submit">Сохранить</button>
      </form>
    </div>
  `;
}

async function adminMembers() {
  const list = await api('/members');
  setTimeout(() => {
    const form = document.getElementById('member-form');
    if (form) form.onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const id = fd.get('id');
      const body = {
        name: fd.get('name'),
        role_in_band: fd.get('role_in_band'),
        bio: fd.get('bio'),
        photo_url: fd.get('photo_url')
      };
      try {
        if (id) await api('/members/' + id, { method: 'PUT', body });
        else await api('/members', { method: 'POST', body });
        renderAdmin('members');
      } catch (err) { alert(err.message); }
    };
  }, 0);
  return `
    <div class="admin-panel">
      <h3>Добавить участника</h3>
      <form id="member-form">
        <input type="hidden" name="id">
        <div class="form-group"><label>Имя</label><input name="name" required></div>
        <div class="form-group"><label>Роль (гитара, вокал...)</label><input name="role_in_band"></div>
        <div class="form-group"><label>Био</label><textarea name="bio"></textarea></div>
        <div class="form-group"><label>Фото URL</label><input name="photo_url"></div>
        <button class="btn" type="submit">Сохранить</button>
      </form>
    </div>
    <div class="admin-panel">
      ${list.map(m => `
        <div class="admin-row">
          <div><b>${esc(m.name)}</b> — ${esc(m.role_in_band)}</div>
          <div>
            <button class="btn btn-sm btn-secondary" onclick="editMember(${m.id}, '${esc(m.name)}', '${esc(m.role_in_band)}', '${esc(m.bio)}', '${esc(m.photo_url)}')">✎</button>
            <button class="btn btn-sm btn-danger" onclick="delMember(${m.id})">✕</button>
          </div>
        </div>
      `).join('') || '<p class="muted">Участников нет</p>'}
    </div>
  `;
}

function editMember(id, name, role, bio, photo) {
  const f = document.getElementById('member-form');
  f.id.value = id; f.name.value = name; f.role_in_band.value = role; f.bio.value = bio; f.photo_url.value = photo;
  window.scrollTo(0, 0);
}
window.editMember = editMember;
async function delMember(id) {
  if (!confirm('Удалить участника?')) return;
  await api('/members/' + id, { method: 'DELETE' });
  renderAdmin('members');
}
window.delMember = delMember;

async function adminNews() {
  const list = await api('/news/');
  setTimeout(() => {
    const form = document.getElementById('news-form');
    if (form) form.onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const id = fd.get('id');
      const body = { title: fd.get('title'), content: fd.get('content'), image_url: fd.get('image_url') };
      try {
        if (id) await api('/news/' + id, { method: 'PUT', body });
        else await api('/news/', { method: 'POST', body });
        renderAdmin('news');
      } catch (err) { alert(err.message); }
    };
  }, 0);
  return `
    <div class="admin-panel">
      <h3>Добавить новость</h3>
      <form id="news-form">
        <input type="hidden" name="id">
        <div class="form-group"><label>Заголовок</label><input name="title" required></div>
        <div class="form-group"><label>Текст</label><textarea name="content"></textarea></div>
        <div class="form-group"><label>Картинка URL</label><input name="image_url"></div>
        <button class="btn" type="submit">Сохранить</button>
      </form>
    </div>
    <div class="admin-panel">
      ${list.map(n => `
        <div class="admin-row">
          <div><b>${esc(n.title)}</b><br><span class="muted">${formatDate(n.created_at)}</span></div>
          <div>
            <button class="btn btn-sm btn-secondary" onclick="editNews(${n.id}, '${esc(n.title)}', '${esc(n.content).replace(/\n/g,' ')}', '${esc(n.image_url)}')">✎</button>
            <button class="btn btn-sm btn-danger" onclick="delNews(${n.id})">✕</button>
          </div>
        </div>
      `).join('') || '<p class="muted">Новостей нет</p>'}
    </div>
  `;
}
function editNews(id, title, content, img) {
  const f = document.getElementById('news-form');
  f.id.value = id; f.title.value = title; f.content.value = content; f.image_url.value = img;
  window.scrollTo(0,0);
}
window.editNews = editNews;
async function delNews(id) {
  if (!confirm('Удалить новость?')) return;
  await api('/news/' + id, { method: 'DELETE' });
  renderAdmin('news');
}
window.delNews = delNews;

async function adminEvents() {
  const list = await api('/events/');
  setTimeout(() => {
    const form = document.getElementById('event-form');
    if (form) form.onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const id = fd.get('id');
      const body = {
        title: fd.get('title'),
        description: fd.get('description'),
        date: new Date(fd.get('date')).toISOString(),
        venue: fd.get('venue'),
        city: fd.get('city'),
        poster_url: fd.get('poster_url'),
        ticket_price: Number(fd.get('ticket_price')),
        tickets_total: Number(fd.get('tickets_total'))
      };
      try {
        if (id) await api('/events/' + id, { method: 'PUT', body });
        else await api('/events/', { method: 'POST', body });
        renderAdmin('events');
      } catch (err) { alert(err.message); }
    };
  }, 0);
  return `
    <div class="admin-panel">
      <h3>Добавить мероприятие</h3>
      <form id="event-form">
        <input type="hidden" name="id">
        <div class="form-group"><label>Название</label><input name="title" required></div>
        <div class="form-group"><label>Описание</label><textarea name="description"></textarea></div>
        <div class="form-group"><label>Дата и время</label><input name="date" type="datetime-local" required></div>
        <div class="form-group"><label>Площадка</label><input name="venue"></div>
        <div class="form-group"><label>Город</label><input name="city"></div>
        <div class="form-group"><label>Постер URL</label><input name="poster_url"></div>
        <div class="form-group"><label>Цена билета</label><input name="ticket_price" type="number" value="1000"></div>
        <div class="form-group"><label>Всего билетов</label><input name="tickets_total" type="number" value="100"></div>
        <button class="btn" type="submit">Сохранить</button>
      </form>
    </div>
    <div class="admin-panel">
      ${list.map(e => `
        <div class="admin-row">
          <div><b>${esc(e.title)}</b><br><span class="muted">${formatDate(e.date)} · продано ${e.tickets_sold}/${e.tickets_total}</span></div>
          <div>
            <button class="btn btn-sm btn-danger" onclick="delEvent(${e.id})">✕</button>
          </div>
        </div>
      `).join('') || '<p class="muted">Мероприятий нет</p>'}
    </div>
  `;
}
async function delEvent(id) {
  if (!confirm('Удалить мероприятие?')) return;
  await api('/events/' + id, { method: 'DELETE' });
  renderAdmin('events');
}
window.delEvent = delEvent;

async function adminOrders() {
  const list = await api('/orders/');
  setTimeout(() => {
    document.querySelectorAll('.order-status').forEach(sel => {
      sel.onchange = async () => {
        await api(`/orders/${sel.dataset.id}/status?status=${encodeURIComponent(sel.value)}`, { method: 'PATCH' });
      };
    });
  }, 0);
  return `
    <div class="admin-panel">
      ${list.map(o => `
        <div class="admin-row">
          <div>
            <b>#${o.id}</b> — ${esc(o.customer_name)} (${esc(o.email)})<br>
            <span class="muted">Мероприятие ID ${o.event_id} · ${o.quantity} шт. · ${o.total} ₽ · ${formatDate(o.created_at)}</span>
          </div>
          <select class="order-status" data-id="${o.id}">
            <option value="new" ${o.status==='new'?'selected':''}>Новый</option>
            <option value="paid" ${o.status==='paid'?'selected':''}>Оплачен</option>
            <option value="cancelled" ${o.status==='cancelled'?'selected':''}>Отменён</option>
          </select>
        </div>
      `).join('') || '<p class="muted">Заказов нет</p>'}
    </div>
  `;
}

async function adminMedia() {
  const list = await api('/media/');
  setTimeout(() => {
    const form = document.getElementById('media-form');
    if (form) form.onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      try {
        await api('/media/', { method: 'POST', body: fd });
        renderAdmin('media');
      } catch (err) { alert(err.message); }
    };
  }, 0);
  return `
    <div class="admin-panel">
      <h3>Загрузить медиа</h3>
      <form id="media-form">
        <div class="form-group"><label>Тип</label>
          <select name="type"><option value="photo">Фото</option><option value="audio">Аудио</option><option value="video">Видео</option></select>
        </div>
        <div class="form-group"><label>Название</label><input name="title"></div>
        <div class="form-group"><label>Файл</label><input name="file" type="file" required></div>
        <button class="btn" type="submit">Загрузить</button>
      </form>
    </div>
    <div class="admin-panel">
      ${list.map(m => `
        <div class="admin-row">
          <div><b>${esc(m.title || 'Без названия')}</b> <span class="muted">(${m.type})</span></div>
          <button class="btn btn-sm btn-danger" onclick="delMedia(${m.id})">✕</button>
        </div>
      `).join('') || '<p class="muted">Медиа нет</p>'}
    </div>
  `;
}
async function delMedia(id) {
  if (!confirm('Удалить файл?')) return;
  await api('/media/' + id, { method: 'DELETE' });
  renderAdmin('media');
}
window.delMedia = delMedia;

// ---------- Router ----------
function router() {
  const hash = location.hash || '#/';
  if (hash === '#/' || hash === '') renderHome();
  else if (hash === '#/events') renderEvents();
  else if (hash === '#/news') renderNews();
  else if (hash === '#/media') renderMedia('');
  else if (hash.startsWith('#/admin')) renderAdmin();
  else renderHome();
}
window.addEventListener('hashchange', router);
router();
