import axios from "axios";

const cleanBaseUrl = (value) => value.replace(/\/+$/, "");

const AUTH_API = cleanBaseUrl(import.meta.env.VITE_AUTH_BASE_URL || "/authservice");
const METRICS_API = cleanBaseUrl(import.meta.env.VITE_METRICS_BASE_URL || "/metrics");
const METRICS_API_IS_GATEWAY_ROOT = /\/gateway$/i.test(METRICS_API);
const METRICS_API_IS_GATEWAY_METRICS = /\/gateway\/metrics$/i.test(METRICS_API);

const metricsUrl = (springPath, gatewayPath) => {
  if (METRICS_API_IS_GATEWAY_ROOT) {
    return `${METRICS_API}${gatewayPath}`;
  }

  if (METRICS_API_IS_GATEWAY_METRICS) {
    return `${METRICS_API}${gatewayPath.replace(/^\/metrics/, "")}`;
  }

  return `${METRICS_API}${springPath}`;
};

export const getApiErrorMessage = (err, fallback) => {
  const detail = err.response?.data?.detail ?? err.response?.data;

  if (typeof detail === "string") {
    return detail;
  }

  if (detail?.message) {
    return detail.message;
  }

  return fallback;
};

export const signin = (user) => axios.post(`${AUTH_API}/signin`, user);
export const signup = (user) => axios.post(`${AUTH_API}/signup`, user);

export const getUsers = () => axios.get(`${AUTH_API}/users`);
export const updateUser = (id, user) => axios.put(`${AUTH_API}/users/update/${id}`, user);
export const deleteUser = (id) => axios.delete(`${AUTH_API}/users/delete/${id}`);

export const getMetrics = () => axios.get(metricsUrl("/list", "/metrics"));
export const addMetric = (metric) => axios.post(metricsUrl("/add", "/metrics/add"), metric);
export const updateMetric = (id, metric) => axios.put(metricsUrl(`/update/${id}`, `/metrics/update/${id}`), metric);
export const deleteMetric = (id) => axios.delete(metricsUrl(`/delete/${id}`, `/metrics/delete/${id}`));
export const filterByType = (type) => axios.get(metricsUrl(`/type/${type}`, `/metrics/type/${type}`));
