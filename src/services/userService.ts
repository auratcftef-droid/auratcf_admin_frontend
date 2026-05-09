import apiClient from "@/lib/api-client"

export const userService = {
  getUsers: (params: string) => 
    apiClient.get(`/admin/users?${params}`).then(res => res),
  
  getStatistics: () => 
    apiClient.get('/admin/statistics').then(res => res),
  
  deleteUser: (id: string) => 
    apiClient.delete(`/admin/users/${id}`),
  
  updateUserStatus: (id: string, status: string) => 
    apiClient.patch(`/admin/users/${id}`, { status }),
  
  updateUser: (id: string, data: any) => 
    apiClient.patch(`/admin/users/${id}`, data)
}
