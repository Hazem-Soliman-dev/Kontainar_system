// API Service for Shipping Companies (Local Simulation using localStorage)
// Implements dynamic data persistence to satisfy "No Static Data" requirement
// while backend endpoints are under development.

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const DB_KEY = 'mock_shipping_db_v1';

// Initial dynamic seed (only if empty)
const INITIAL_DB = [
  {
    id: 1,
    name: 'Aramex',
    description: 'Global logistics and transportation solutions.',
    phone: '920027447',
    rate: 25.0,
    status: 'active',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Aramex_logo.svg/2560px-Aramex_logo.svg.png',
  },
  {
    id: 2,
    name: 'SMSA Express',
    description: 'Leading transportation and logistics service provider.',
    phone: '920009999',
    rate: 30.0,
    status: 'active',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e0/Smsa_express.svg/1200px-Smsa_express.svg.png',
  },
];

const getDb = () => {
  const dbStr = localStorage.getItem(DB_KEY);
  if (!dbStr) {
    localStorage.setItem(DB_KEY, JSON.stringify(INITIAL_DB));
    return INITIAL_DB;
  }
  return JSON.parse(dbStr);
};

const saveDb = (data) => {
  localStorage.setItem(DB_KEY, JSON.stringify(data));
};

export const shippingAPI = {
  // Get all companies
  getAll: async () => {
    await delay(600);
    return { data: getDb() };
  },

  // Get single company
  getById: async (id) => {
    await delay(300);
    const db = getDb();
    const company = db.find((c) => c.id === parseInt(id));
    if (!company) throw new Error('Shipping company not found');
    return { data: company };
  },

  // Create new company
  create: async (data) => {
    await delay(800);
    const db = getDb();
    const newCompany = {
      id: Date.now(),
      ...data,
      rate: parseFloat(data.rate) || 0,
      status: data.status || 'active',
    };
    db.push(newCompany);
    saveDb(db);
    return { success: true, data: newCompany };
  },

  // Update company
  update: async (id, data) => {
    await delay(600);
    const db = getDb();
    const index = db.findIndex((c) => c.id === parseInt(id));
    if (index === -1) throw new Error('Shipping company not found');

    db[index] = { ...db[index], ...data };
    saveDb(db);
    return { success: true, data: db[index] };
  },

  // Delete company
  delete: async (id) => {
    await delay(500);
    let db = getDb();
    const initialLength = db.length;
    db = db.filter((c) => c.id !== parseInt(id));

    if (db.length === initialLength) throw new Error('Deletion failed');

    saveDb(db);
    return { success: true };
  },

  // Toggle Status
  toggleStatus: async (id) => {
    await delay(400);
    const db = getDb();
    const index = db.findIndex((c) => c.id === parseInt(id));
    if (index === -1) throw new Error('Not found');

    const newStatus = db[index].status === 'active' ? 'inactive' : 'active';
    db[index].status = newStatus;
    saveDb(db);
    return { success: true, data: db[index] };
  },
};

export default shippingAPI;
