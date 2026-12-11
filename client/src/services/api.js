/**
 * Centralized API Service using native Fetch API with robust error handling
 * Criteria 4: Use Fetch API
 * Criteria 5: Make sure Error Handling
 */

const BASE_URL = ''; // Vite proxy to http://localhost:5000 in dev

async function request(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`;
  const defaultHeaders = {
    'Content-Type': 'application/json',
  };

  const config = {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  };

  try {
    const response = await fetch(url, config);
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const errorMsg = data.message || `Request failed with status ${response.status}`;
      throw new Error(errorMsg);
    }

    return data;
  } catch (error) {
    console.error(`Fetch API Error [${options.method || 'GET'} ${endpoint}]:`, error.message);
    throw error;
  }
}

export const api = {
  // Auth & Multi-Owner / Tenant Registrations
  login: (credentials) => request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials)
  }),
  registerOwner: (ownerData) => request('/api/auth/register-owner', {
    method: 'POST',
    body: JSON.stringify(ownerData)
  }),
  registerTenant: (tenantData) => request('/api/auth/register-tenant', {
    method: 'POST',
    body: JSON.stringify(tenantData)
  }),
  getUnassignedTenants: (pgId) => {
    const query = pgId ? `?pgId=${pgId}` : '';
    return request(`/api/auth/unassigned-tenants${query}`);
  },
  assignRoom: (assignData) => request('/api/auth/assign-room', {
    method: 'POST',
    body: JSON.stringify(assignData)
  }),

  // Health
  getHealth: () => request('/api/health'),

  // Rooms
  getRooms: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/api/rooms${query ? `?${query}` : ''}`);
  },
  createRoom: (roomData) => request('/api/rooms', {
    method: 'POST',
    body: JSON.stringify(roomData)
  }),
  updateRoom: (id, roomData) => request(`/api/rooms/${id}`, {
    method: 'PUT',
    body: JSON.stringify(roomData)
  }),

  // Tenants
  getTenants: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/api/tenants${query ? `?${query}` : ''}`);
  },
  getTenantById: (id) => request(`/api/tenants/${id}`),
  createTenant: (tenantData) => request('/api/tenants', {
    method: 'POST',
    body: JSON.stringify(tenantData)
  }),
  updateTenant: (id, tenantData) => request(`/api/tenants/${id}`, {
    method: 'PUT',
    body: JSON.stringify(tenantData)
  }),
  recordVacation: (id, vacationData) => request(`/api/tenants/${id}/vacation`, {
    method: 'POST',
    body: JSON.stringify(vacationData)
  }),
  recordMoveOut: (id, moveOutData) => request(`/api/tenants/${id}/move-out`, {
    method: 'POST',
    body: JSON.stringify(moveOutData)
  }),
  deleteTenant: (id) => request(`/api/tenants/${id}`, {
    method: 'DELETE'
  }),

  // Bills
  getBills: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/api/bills${query ? `?${query}` : ''}`);
  },
  getBillById: (id) => request(`/api/bills/${id}`),
  previewBill: (billData) => request('/api/bills/preview', {
    method: 'POST',
    body: JSON.stringify(billData)
  }),
  generateBill: (billData) => request('/api/bills/generate', {
    method: 'POST',
    body: JSON.stringify(billData)
  }),
  updateTenantPaymentStatus: (billId, updateData) => request(`/api/bills/${billId}/tenant-status`, {
    method: 'PUT',
    body: JSON.stringify(updateData)
  }),

  // Payments
  getPayments: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/api/payments${query ? `?${query}` : ''}`);
  },
  submitPaymentProof: (proofData) => request('/api/payments/submit', {
    method: 'POST',
    body: JSON.stringify(proofData)
  }),
  verifyPaymentProof: (id, verifyData) => request(`/api/payments/${id}/verify`, {
    method: 'PUT',
    body: JSON.stringify(verifyData)
  }),

  // Queries & Overcharging Disputes
  getQueries: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/api/queries${query ? `?${query}` : ''}`);
  },
  submitQuery: (queryData) => request('/api/queries', {
    method: 'POST',
    body: JSON.stringify(queryData)
  }),
  resolveQuery: (id, resolveData) => request(`/api/queries/${id}/resolve`, {
    method: 'PUT',
    body: JSON.stringify(resolveData)
  }),

  // Settings
  getSettings: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/api/settings${query ? `?${query}` : ''}`);
  },
  updateSettings: (settingsData) => request('/api/settings', {
    method: 'PUT',
    body: JSON.stringify(settingsData)
  }),
};
