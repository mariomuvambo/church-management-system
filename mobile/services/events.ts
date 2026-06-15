import api from "./http";

export const getEvents = async () => {
  const response = await api.get(
    "/events/"
  );

  return response.data;
};

export const getEvent = async (
  id: number
) => {
  const response = await api.get(
    `/events/${id}/`
  );

  return response.data;
};

export const searchEvents = async (
  search: string
) => {
  const response = await api.get(
    `/events/?search=${search}`
  );

  return response.data;
};