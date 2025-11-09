/* App Mi Diario - versión web con localStorage
   Funcionalidades:
   - Login simple (contraseña 1234)
   - Crear / Editar / Eliminar entradas
   - Filtrar por fecha
   - Stickers (emoji)
   - Configuración: música, tamaño de letra, fondo animado
   - Guardado en localStorage
*/

const LS_KEY = 'miDiario_entradas_v1';
const LS_USER = 'miDiario_user';

const $ = sel => document.querySelector(sel);

// Screens & elements
const loginScreen = $('#login-screen');
const mainScreen = $('#main-screen');
const btnLogin = $('#btn-login');
const usernameInput = $('#username');
const passwordInput = $('#password');
const btnLogout = $('#btn-logout');

const btnNew = $('#btn-new');
const entriesList = $('#entries-list');
const editor = $('#editor');
const editorTitle = $('#editor-title');
const entryTitle = $('#entry-title');
const entryBody = $('#entry-body');
const btnSave = $('#btn-save');
const btnCancel = $('#btn-cancel');
const btnDelete = $('#btn-delete');
const saveTime = $('#save-time');
const filterDate = $('#filter-date');
const btnClearFilter = $('#btn-clear-filter');

const btnSettings = $('#btn-settings');
const settingsPanel = $('#settings');
const btnCloseSettings = $('#btn-close-settings');
const bgMusic = $('#bg-music');
const fontSize = $('#font-size');
const toggleBg = $('#toggle-bg');

// In-memory state
let entries = []; // {id, title, body, createdAt, updatedAt}
let editingId = null;

// --- Utilidades ---
function uid(){ return Date.now().toString(36) + Math.random().toString(36).slice(2,8); }
function nowISO(){ return new Date().toISOString(); }
function formatDate(iso){
  const d = new Date(iso);
  return d.toLocaleString();
}

// --- Persistencia ---
function loadEntries(){
  const raw = localStorage.getItem(LS_KEY);
  entries = raw ? JSON.parse(raw) : [];
}
function saveEntries(){
  localStorage.setItem(LS_KEY, JSON.stringify(entries));
}

// --- UI Render ---
function renderList(){
  const filtro = filterDate.value;
  entriesList.innerHTML = '';
  const list = entries.slice().sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt));
  const filtered = filtro ? list.filter(e => e.createdAt.slice(0,10) === filtro) : list;

  if(filtered.length === 0){
    entriesList.innerHTML = `<p class="small">No hay entradas. Pulsa "Nueva entrada" para crear una.</p>`;
    return;
  }

  for(const e of filtered){
    const li = document.createElement('li');
    li.className = 'entry-item';
    li.dataset.id = e.id;
    li.innerHTML = `
      <h4>${e.title || 'Sin título'}</h4>
      <p>${(e.body.length>180)? e.body.slice(0,180)+'…' : e.body.replace(/\n/g, '<br>')}</p>
      <div class="entry-meta">${formatDate(e.updatedAt)}</div>
    `;
    li.addEventListener('click', ()=> openEditor(e.id));
    entriesList.appendChild(li);
  }
}

function openEditor(id=null){
  editingId = id;
  editor.classList.remove('hidden');
  settingsPanel.classList.add('hidden');
  if(id){
    const e = entries.find(x => x.id === id);
    editorTitle.textContent = 'Editar entrada';
    entryTitle.value = e.title;
    entryBody.value = e.body;
    btnDelete.classList.remove('hidden');
    saveTime.textContent = formatDate(e.updatedAt);
  } else {
    editorTitle.textContent = 'Nueva entrada';
    entryTitle.value = '';
    entryBody.value = '';
    btnDelete.classList.add('hidden');
    saveTime.textContent = formatDate(nowISO());
  }
  entryBody.focus();
}

function closeEditor(){
  editingId = null;
  editor.classList.add('hidden');
  entryTitle.value = '';
  entryBody.value = '';
}

function showSettings(){
  settingsPanel.classList.remove('hidden');
  editor.classList.add('hidden');
}

function logout(){
  localStorage.removeItem(LS_USER);
  mainScreen.classList.add('hidden');
  loginScreen.classList.remove('hidden');
}

// --- Events ---
btnLogin.addEventListener('click', ()=>{
  const pwd = passwordInput.value.trim();
  // Contraseña fija 1234
  if(pwd === '1234'){
    localStorage.setItem(LS_USER, usernameInput.value || 'usuario');
    loginScreen.classList.add('hidden');
    mainScreen.classList.remove('hidden');
    loadEntries();
    renderList();
  } else {
    alert('Contraseña incorrecta. Usa 1234.');
  }
});

btnLogout.addEventListener('click', logout);

btnNew.addEventListener('click', ()=> openEditor(null));

btnCancel.addEventListener('click', (e)=>{
  e.preventDefault();
  closeEditor();
});

btnSave.addEventListener('click', (e)=>{
  e.preventDefault();
  const title = entryTitle.value.trim();
  const body = entryBody.value.trim();
  if(!body){
    alert('La entrada está vacía.');
    return;
  }
  if(editingId){
    const idx = entries.findIndex(x => x.id === editingId);
    if(idx>=0){
      entries[idx].title = title;
      entries[idx].body = body;
      entries[idx].updatedAt = nowISO();
    }
  } else {
    const newEntry = {
      id: uid(),
      title, body,
      createdAt: nowISO(),
      updatedAt: nowISO()
    };
    entries.push(newEntry);
  }
  saveEntries();
  renderList();
  closeEditor();
});

btnDelete.addEventListener('click', (e)=>{
  e.preventDefault();
  if(!editingId) return;
  if(confirm('¿Eliminar esta entrada?')){
    entries = entries.filter(x => x.id !== editingId);
    saveEntries();
    renderList();
    closeEditor();
  }
});

entriesList.addEventListener('click', (ev)=>{
  // handled by each li click
});

filterDate.addEventListener('change', ()=> renderList());
btnClearFilter.addEventListener('click', ()=>{
  filterDate.value = '';
  renderList();
});

btnSettings.addEventListener('click', showSettings);
btnCloseSettings.addEventListener('click', ()=> settingsPanel.classList.add('hidden'));

// Stickers
document.querySelectorAll('.sticker').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    entryBody.value += ' ' + btn.textContent + ' ';
    entryBody.focus();
  });
});

// Font size setting
fontSize.addEventListener('change', ()=>{
  document.documentElement.style.fontSize = fontSize.value + 'px';
});

// Toggle background
toggleBg.addEventListener('change', ()=>{
  const stars = document.getElementById('stars');
  const tw = document.getElementById('twinkling');
  if(toggleBg.checked){
    stars.style.display = 'block';
    tw.style.display = 'block';
  } else {
    stars.style.display = 'none';
    tw.style.display = 'none';
  }
});

// On load: if user already logged in
window.addEventListener('load', ()=>{
  const user = localStorage.getItem(LS_USER);
  if(user){
    loginScreen.classList.add('hidden');
    mainScreen.classList.remove('hidden');
    loadEntries();
    renderList();
  }
  // set default font
  document.documentElement.style.fontSize = fontSize.value + 'px';
});
