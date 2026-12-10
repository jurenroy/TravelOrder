import axios from "axios";

const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://202.137.117.84:8004/api",
  headers: { Accept: "application/json" },
  timeout: 15000,
});

export const api = {
  getDivisions: () => http.get("/divisions"),
  getReservations: (status = "all") =>
    http.get("/reservations", { params: { status } }),
  getReservation: (id) => http.get(`/reservations/${id}`),
  trackReservation: (code) =>
    http.get(`/reservations/track/${encodeURIComponent(code)}`),
  checkConflict: (schedule, excludeId = null) =>
    http.post("/reservations/check-conflict", {
      schedule,
      exclude_id: excludeId,
    }),
  createReservation: (payload) => http.post("/reservations", payload),
  updateStatus: (id, payload) =>
    http.patch(`/reservations/${id}/status`, payload),
  getCalendar: (year, month) =>
    http.get("/reservations/calendar", { params: { year, month } }),
  pdfUrl: (id) => `${http.defaults.baseURL}/reservations/${id}/pdf`,
};

export default http;
