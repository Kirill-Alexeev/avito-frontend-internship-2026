import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080'

export const apiClient = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
})

export const adsApi = {
    getAll: (params?: {
        q?: string
        limit?: number
        skip?: number
        needsRevision?: boolean
        categories?: string
        sortColumn?: string
        sortDirection?: 'asc' | 'desc'
    }) => apiClient.get('/items', { params }),

    getById: (id: string) => apiClient.get(`/items/${id}`),

    update: (id: string, data: any) => apiClient.put(`/items/${id}`, data),
}