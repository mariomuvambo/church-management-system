import api from "./http";

export const getEvents = async () => {
  const response = await api.get("/events/");
  return response.data;
};

export const getEvent = async (id: number) => {
  const response = await api.get(`/events/${id}/`);
  return response.data;
};

export const searchEvents = async (search: string) => {
  const response = await api.get(`/events/?search=${search}`);
  return response.data;
};

export const createEvent = async (data: any) => {
  const response = await api.post("/events/", data);
  return response.data;
};

export const updateEvent = async (
  id: number,
  data: any
) => {
  const response = await api.put(
    `/events/${id}/`,
    data
  );

  return response.data;
};

export const deleteEvent = async (id: number) => {
  const response = await api.delete(
    `/events/${id}/`
  );

  return response.data;
};