import axios from "axios";
import { supabase } from "./supabase";

const API_URL = import.meta.env.VITE_API_URL;

async function authHeaders() {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session?.access_token) {
    throw new Error("Not authenticated - please log in again");
  }
  return { Authorization: "Bearer " + session.access_token };
}

async function apiCall(method, endpoint, data) {
  const headers = await authHeaders();
  const url = API_URL + endpoint;

  if (method === "get") {
    return (await axios.get(url, { headers })).data;
  }
  if (method === "post") {
    return (await axios.post(url, data, { headers })).data;
  }
  if (method === "delete") {
    return (await axios.delete(url, { headers })).data;
  }
  if (method === "put") {
    return (await axios.put(url, data, { headers })).data;
  }
}

export const getPets = () => apiCall("get", "/pets");
export const addPet = (pet) => apiCall("post", "/pets", pet);
export const setActivePet = (petId) =>
  apiCall("post", "/pets/set-active", { petId });
export const updatePet = (petId, data) =>
  apiCall("put", "/pets/" + petId, data);
export const deletePet = (petId) => apiCall("delete", "/pets/" + petId);
export const scanProduct = (barcode, petId) =>
  apiCall("post", "/scan", { barcode, petId, save: true });
export const getHistory = () => apiCall("get", "/history");
export const getScanHistory = getHistory;
export const getScan = (scanId) => apiCall("get", "/history/" + scanId);
export const deleteScan = (scanId) => apiCall("delete", "/history/" + scanId);
export const clearHistory = () => apiCall("delete", "/history");
