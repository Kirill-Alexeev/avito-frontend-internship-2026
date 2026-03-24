export type Category = 'auto' | 'real_estate' | 'electronics'

export interface AutoItemParams {
    brand?: string
    model?: string
    yearOfManufacture?: number
    transmission?: 'automatic' | 'manual'
    mileage?: number
    enginePower?: number
}

export interface RealEstateItemParams {
    type?: 'flat' | 'house' | 'room'
    address?: string
    area?: number
    floor?: number
}

export interface ElectronicsItemParams {
    type?: 'phone' | 'laptop' | 'misc'
    brand?: string
    model?: string
    condition?: 'new' | 'used'
    color?: string
}

export interface Ad {
    id: string
    category: Category
    title: string
    description?: string
    price: number
    params: AutoItemParams | RealEstateItemParams | ElectronicsItemParams
    createdAt: string
    needsRevision: boolean
}

export interface AdsListResponse {
    items: Ad[]
    total: number
}