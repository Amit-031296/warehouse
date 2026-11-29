import {BASE_URL} from '../resources/APIEndpoints'


function makeBasicHeader(username, password) {
  const encoded = btoa(`${username}:${password}`);
  return { Authorization: `Basic ${encoded}` };
}

async function handleResponse(response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    // Extract DRF field errors or detail message
    const message =
      data.detail ||
      Object.entries(data)
        .map(([field, errs]) => `${field}: ${Array.isArray(errs) ? errs.join(", ") : errs}`)
        .join(" | ") ||
      "Warehouse API request failed";
    throw new Error(message);
  }
  return data;
}

export const warehouseApi = {
  
  getFloorState: (username, password) => fetch(`${BASE_URL}/api/warehouse/`,
    {method: "GET",
    headers: { "Content-Type": "application/json", ...makeBasicHeader(username, password)}}
  ).then(handleResponse),

  loadPallet: (payload,username, password) =>
    fetch(`${BASE_URL}/api/warehouse/load/`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...makeBasicHeader(username, password)},
      body: JSON.stringify(payload),
    }).then(handleResponse),

  unloadPallet: (payload, username, password) =>
    fetch(`${BASE_URL}/api/warehouse/unload/`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...makeBasicHeader(username, password)},
      body: JSON.stringify(payload),
    }).then(handleResponse),

  resetWarehouse: (username, password) =>
    fetch(`${BASE_URL}/api/warehouse/reset/`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...makeBasicHeader(username, password)},
    }).then(handleResponse),
};

export const usersApi = {
  list: (username, password) =>
    fetch(`${BASE_URL}/api/warehouse/users/`, {method: "GET",
    headers: { "Content-Type": "application/json", ...makeBasicHeader(username, password)}}).then(handleResponse),

  create: (payload, username, password) =>
    fetch(`${BASE_URL}/api/warehouse/users/`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...makeBasicHeader(username, password)},
      body: JSON.stringify(payload),
    }).then(handleResponse),

  update: (id, payload, username, password) =>
    fetch(`${BASE_URL}/api/warehouse/users/${id}/`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", ...makeBasicHeader(username, password) },
      body: JSON.stringify(payload),
    }).then(handleResponse),

  remove: (id, username, password) =>
    fetch(`${BASE_URL}/api/warehouse/users/${id}/`, {
      method: "DELETE",
      headers: {...makeBasicHeader(username, password)},
    }).then(async (res) => {
      if (!res.ok) return handleResponse(res);
      return true;
    }),
};
