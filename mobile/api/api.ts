import axios from "axios";

export const api = axios.create({
  baseURL: "http://YOUR-IP:8000/api",
});