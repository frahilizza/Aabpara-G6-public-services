// Aabpara Web GIS front end (Leaflet)
const API = '/api';
const HOME = { center: [33.7075, 73.0822], zoom: 16 };

const COLORS = {
  'Postal Service': '#d64545',
  'Identity Services': '#2f6fd1',
  'Law Enforcement': '#1b2a6b',
  'Revenue': '#8a4fbf',
  'Immigration': '#0f8a8a',
  'Utility Services': '#e08a00',
  'Municipal Services': '#0b5d3b',
  'Social Welfare': '#c2477c',
  'Education Administration': '#5b7f1d',
  'Health Services': '#e0457b',
  'District Administration': '#6b4a2b',
  'Emergency Services': '#e5321b',
  'Financial Services': '#2a9d4b',
  'Housing Services': '#7a7a7a'
};
const colorOf = c => COLORS[c] || '#444';

// ---- Map + basemaps ----
const map = L.map('map', { zoomControl: false }).setView(HOME.center, HOME.zoom);
L.control.zoom({ position: 'topright' }).addTo(map);

const osm = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19, attribution: '&copy; OpenStreetMap contributors'
}).addTo(map);
const light = L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
  maxZoom: 19, attribution: '&copy; OpenStreetMap, &copy; CARTO'
});
const satellite = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
  maxZoom: 19, attribution: 'Tiles &copy; Esri'
});

const officesLayer = L.layerGroup().addTo(map);
const nearbyLayer = L.layerGroup().addTo(map);

L.control.layers(
  { 'Street map': osm, 'Light map': light, 'Satellite': satellite },
  { 'Government offices': officesLayer, 'Nearby search': nearbyLayer },
  { position: 'topright' }
).addTo(map);
L.control.scale({ metric: true, imperial: false }).addTo(map);

// Home (reset view) button
const Home = L.Control.extend({
  options: { position: 'topright' },
  onAdd() {
    const div = L.DomUtil.create('div', 'leaflet-bar');
    div.innerHTML = '<a href="#" class="home-btn" title="Reset view" role="button" aria-label="Reset view">⌂</a>';
    L.DomEvent.on(div, 'click', e => { L.DomEvent.preventDefault(e); map.setView(HOME.center, HOME.zoom); });
    return div;
  }
});
map.addControl(new Home());

// Legend
const legend = L.control({ position: 'bottomright' });
legend.onAdd = () => {
  const div = L.DomUtil.create('div', 'legend');
  div.innerHTML = '<h4>Categories</h4>' +
    Object.entries(COLORS).map(([k, c]) => `<div><i style="background:${c}"></i>${k}</div>`).join('');
  return div;
};
legend.addTo(map);

// ---- Popups ----
function popupHTML(p, extra = '') {
  return `<div class="pop">
    <h3>${p.name}</h3>
    <span class="tag" style="background:${colorOf(p.category)}">${p.category}</span>
    <table>
      <tr><td>Address</td><td>${p.address || '-'}</td></tr>
      <tr><td>Timings</td><td>${p.timings || '-'}</td></tr>
      <tr><td>Phone</td><td>${p.phone || '-'}</td></tr>
      <tr><td>Services</td><td>${p.services || '-'}</td></tr>
      ${extra}
    </table>
  </div>`;
}

// ---- Load + draw ----
const listEl = document.getElementById('list');
const statusEl = document.getElementById('status');
const searchEl = document.getElementById('search');
const categoryEl = document.getElementById('category');
let markers = {};

async function loadCategories() {
  const res = await fetch(`${API}/categories`);
  const cats = await res.json();
  cats.forEach(c => {
    const opt = document.createElement('option');
    opt.value = c.category;
    opt.textContent = `${c.category} (${c.count})`;
    categoryEl.appendChild(opt);
  });
}

async function loadOffices() {
  const params = new URLSearchParams();
  if (categoryEl.value !== 'All') params.set('category', categoryEl.value);
  if (searchEl.value.trim()) params.set('search', searchEl.value.trim());

  try {
    const res = await fetch(`${API}/offices?${params}`);
    if (!res.ok) throw new Error();
    const geo = await res.json();
    draw(geo.features);
  } catch {
    statusEl.textContent = 'Could not load offices. Check that the server and database are running.';
  }
}

function draw(features) {
  officesLayer.clearLayers();
  listEl.innerHTML = '';
  markers = {};

  features.forEach(f => {
    const p = f.properties;
    const [lng, lat] = f.geometry.coordinates;
    const m = L.circleMarker([lat, lng], {
      radius: 9, color: '#fff', weight: 2, bubblingMouseEvents: false,
      fillColor: colorOf(p.category), fillOpacity: 0.95
    }).bindPopup(popupHTML(p)).bindTooltip(p.name, { direction: 'top', offset: [0, -8] });
    m.addTo(officesLayer);
    markers[p.id] = m;

    const li = document.createElement('li');
    li.innerHTML = `<button data-id="${p.id}">
        <span class="dot" style="background:${colorOf(p.category)}"></span>
        <span><strong>${p.name}</strong><span class="cat">${p.category}</span></span>
      </button>`;
    li.querySelector('button').addEventListener('click', () => focusOffice(p.id));
    listEl.appendChild(li);
  });

  statusEl.textContent = features.length
    ? `Showing ${features.length} office${features.length > 1 ? 's' : ''}`
    : 'No offices match. Try a different word or choose "All categories".';

  if (features.length) map.fitBounds(officesLayer.getLayers().map(l => l.getLatLng()), { padding: [40, 40], maxZoom: 17 });
}

function focusOffice(id) {
  const m = markers[id];
  if (!m) return;
  map.setView(m.getLatLng(), 18);
  m.openPopup();
  document.querySelectorAll('.list button').forEach(b => b.classList.toggle('active', b.dataset.id == id));
}

// ---- Nearby search (PostGIS ST_DWithin) ----
map.on('click', async e => {
  const { lat, lng } = e.latlng;
  const radius = 300;
  nearbyLayer.clearLayers();
  L.circle([lat, lng], { radius, color: '#c98a12', weight: 2, fillOpacity: 0.08, dashArray: '6 4', interactive: false }).addTo(nearbyLayer);

  try {
    const res = await fetch(`${API}/nearby?lat=${lat}&lng=${lng}&radius=${radius}`);
    const geo = await res.json();
    const items = geo.features.map(f => `<li>${f.properties.name} <small>(${f.properties.distance_m} m)</small></li>`).join('');
    L.popup().setLatLng(e.latlng).setContent(
      `<div class="pop"><h3>Within ${radius} m</h3>${
        geo.features.length ? `<ol style="padding-left:18px;margin:4px 0;font-size:.82rem">${items}</ol>` : '<p>No offices within this distance.</p>'
      }</div>`
    ).openOn(map);
  } catch {
    L.popup().setLatLng(e.latlng).setContent('Nearby search failed.').openOn(map);
  }
});

// ---- Events ----
let t;
searchEl.addEventListener('input', () => { clearTimeout(t); t = setTimeout(loadOffices, 300); });
categoryEl.addEventListener('change', loadOffices);

loadCategories().then(loadOffices);
