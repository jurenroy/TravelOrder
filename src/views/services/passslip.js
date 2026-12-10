import { API_BASE_URL } from "@/config";
import axios from "axios";

const API = `${API_BASE_URL}/passslip`;

export default {
  /*
    |--------------------------------------------------------------------------
    | Dashboard
    |--------------------------------------------------------------------------
    */

  dashboard() {
    return axios.get(`${API}/dashboard`);
  },

  today() {
    return axios.get(`${API}/today`);
  },

  /*
    |--------------------------------------------------------------------------
    | History
    |--------------------------------------------------------------------------
    */

  history(params = {}) {
    return axios.get(`${API}/history`, {
      params,
    });
  },

  /*
    |--------------------------------------------------------------------------
    | Students
    |--------------------------------------------------------------------------
    */

  students() {
    return axios.get("/api/students");
  },

  /*
    |--------------------------------------------------------------------------
    | Pass Slip CRUD
    |--------------------------------------------------------------------------
    */

  create(data) {
    return axios.post(API, data);
  },

  update(id, data) {
    return axios.put(`${API}/${id}`, data);
  },

  delete(id) {
    return axios.delete(`${API}/${id}`);
  },

  get(id) {
    return axios.get(`${API}/${id}`);
  },

  /*
    |--------------------------------------------------------------------------
    | Approval
    |--------------------------------------------------------------------------
    */
  recommend(id) {
    return axios.post(`${API}/${id}/recommend`);
  },

  approve(id) {
    return axios.post(`${API}/${id}/approve`);
  },

  reject(id) {
    return axios.post(`${API}/${id}/reject`);
  },

  /*
    |--------------------------------------------------------------------------
    | QR Code
    |--------------------------------------------------------------------------
    */

  generateQR(id) {
    return axios.get(`${API}/${id}/qrcode`);
  },

  /*
    |--------------------------------------------------------------------------
    | Scanner
    |--------------------------------------------------------------------------
    */

  scan(token) {
    return axios.post(`${API}/scan`, {
      token,
    });
  },
  generateQRCode(data) {
    return QRCode.toDataURL(JSON.stringify(data));
  },
};
