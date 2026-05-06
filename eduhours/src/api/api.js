// src/api/api.js — Client API centralisé

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

function getToken() {
  return localStorage.getItem('eduhours_token');
}

async function request(method, path, body = null) {
  const token   = getToken();
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const opts = { method, headers };
  if (body) opts.body = JSON.stringify(body);

  const res  = await fetch(`${BASE_URL}${path}`, opts);
  const data = await res.json();

  if (!res.ok) throw new Error(data.error || `Erreur ${res.status}`);
  return data;
}

const get   = (path)       => request('GET',    path);
const post  = (path, body) => request('POST',   path, body);
const put   = (path, body) => request('PUT',    path, body);
const patch = (path, body) => request('PATCH',  path, body);
const del   = (path)       => request('DELETE', path);

// ── AUTH ──────────────────────────────────────────────────────
export const authAPI = {
  // Accepte login (identifiant) OU email
  login: (identifiant, mot_de_passe) => post('/auth/login', {
    email: identifiant,
    login: identifiant,
    mot_de_passe,
  }),
  me: () => get('/auth/me'),
};

// ── ENSEIGNANTS ───────────────────────────────────────────────
export const enseignantsAPI = {
  getAll:    ()         => get('/enseignants'),
  getOne:    (id)       => get(`/enseignants/${id}`),
  create:    (data)     => post('/enseignants', data),
  update:    (id, data) => put(`/enseignants/${id}`, data),
  remove:    (id)       => del(`/enseignants/${id}`),
  getClasses:(id)       => get(`/enseignants/${id}/classes`),
};

// ── MATIÈRES ─────────────────────────────────────────────────
export const matieresAPI = {
  getAll:  ()         => get('/matieres'),
  create:  (data)     => post('/matieres', data),
  update:  (id, data) => put(`/matieres/${id}`, data),
  remove:  (id)       => del(`/matieres/${id}`),
};

// ── HEURES ───────────────────────────────────────────────────
export const heuresAPI = {
  getAll:    (filters = {}) => {
    const params = new URLSearchParams(filters).toString();
    return get(`/heures${params ? '?' + params : ''}`);
  },
  create:    (data)   => post('/heures', data),
  remove:    (id)     => del(`/heures/${id}`),
  // Contestation par l'enseignant
  contester: (id, motif) => patch(`/heures/${id}/contester`, { motif }),
  // Validation de la contestation par admin/rh
  valider:   (id)     => patch(`/heures/${id}/valider`, {}),
};

// ── PAIEMENT ─────────────────────────────────────────────────
export const paiementAPI = {
  get: (annee_id = 1) => get(`/paiement?annee_id=${annee_id}`),
};

// ── LOGS ─────────────────────────────────────────────────────
export const logsAPI = {
  getAll: (page = 1, limit = 20) => get(`/logs?page=${page}&limit=${limit}`),
};

// ── ANNÉES ───────────────────────────────────────────────────
export const anneesAPI = {
  getAll:    () => get('/annees'),
  getActive: () => get('/annees/active'),
};
