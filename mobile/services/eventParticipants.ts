import api from "./http";

export const getEventParticipants = async (
  eventId?: number
) => {
  const url = eventId
    ? `/events/participants/?event=${eventId}`
    : "/events/participants/";

  const response = await api.get(url);

  return response.data;
};

export const createEventParticipant = async (
  data: {
    event: number;
    member: number;
    attended?: boolean;
    notes?: string;
  }
) => {
  const response = await api.post(
    "/events/participants/",
    data
  );

  return response.data;
};

export const updateEventParticipant = async (
  id: number,
  data: any
) => {
  const response = await api.patch(
    `/events/participants/${id}/`,
    data
  );

  return response.data;
};

export const deleteEventParticipant = async (
  id: number
) => {
  const response = await api.delete(
    `/events/participants/${id}/`
  );

  return response.data;
};
