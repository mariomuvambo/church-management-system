import api from "./http";

export const getEventDashboard =
  async () => {

    const response =
      await api.get(
        "/events/dashboard/"
      );

    return response.data;
};