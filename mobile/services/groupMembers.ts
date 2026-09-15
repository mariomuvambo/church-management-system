import api from "./http";

export const getGroupMembers = async (
  groupId: number
) => {
  const response = await api.get(
    `/groups/members/?group=${groupId}`
  );

  return response.data;
};

export const createGroupMember = async (
  data: {
    group: number;
    member: number;
    leadership?: boolean;
  }
) => {
  const response = await api.post(
    "/groups/members/",
    data
  );

  return response.data;
};

export const updateGroupMember = async (
  id: number,
  data: {
    leadership?: boolean;
  }
) => {
  const response = await api.patch(
    `/groups/members/${id}/`,
    data
  );

  return response.data;
};

export const deleteGroupMember = async (
  id: number
) => {
  const response = await api.delete(
    `/groups/members/${id}/`
  );

  return response.data;
};