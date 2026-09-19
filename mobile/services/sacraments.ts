import api from "./http";

export type SacramentType =
  | "BAPTISM"
  | "COMMUNION"
  | "CONFIRMATION"
  | "MARRIAGE";

export type Sacrament = {
  id: number;
  member: number;
  member_name: string;
  sacrament_type: SacramentType;
  date: string;
  celebrant: string;
  book: string | null;
  page: string | null;
  number: string | null;
  observations: string | null;
  created_at: string;
};

export const getSacraments = async () => {
  const response = await api.get(
    "/sacraments/"
  );

  return response.data;
};

export const getSacrament = async (
  id: number
) => {
  const response = await api.get(
    `/sacraments/${id}/`
  );

  return response.data;
};

export const createSacrament = async (
  data: {
    member: number;
    sacrament_type: SacramentType;
    date: string;
    celebrant: string;
    book?: string;
    page?: string;
    number?: string;
    observations?: string;
  }
) => {
  const response = await api.post(
    "/sacraments/",
    data
  );

  return response.data;
};

export const updateSacrament = async (
  id: number,
  data: {
    member?: number;
    sacrament_type?: SacramentType;
    date?: string;
    celebrant?: string;
    book?: string;
    page?: string;
    number?: string;
    observations?: string;
  }
) => {
  const response = await api.patch(
    `/sacraments/${id}/`,
    data
  );

  return response.data;
};

export const deleteSacrament = async (
  id: number
) => {
  const response = await api.delete(
    `/sacraments/${id}/`
  );

  return response.data;
};