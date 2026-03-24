export type Category = 'auto' | 'real_estate' | 'electronics';

export type AutoParams = {
    brand?: string;
    model?: string;
    yearOfManufacture?: number;
    transmission?: 'automatic' | 'manual';
    mileage?: number;
    enginePower?: number;
};

export type RealEstateParams = {
    type?: 'flat' | 'house' | 'room';
    address?: string;
    area?: number;
    floor?: number;
};

export type ElectronicsParams = {
    type?: 'phone' | 'laptop' | 'misc';
    brand?: string;
    model?: string;
    condition?: 'new' | 'used';
    color?: string;
};

export type ItemParams = AutoParams | RealEstateParams | ElectronicsParams;

export type AdWithNeedsRevision = {
    id: string;
    category: Category;
    title: string;
    price: number;
    description?: string;
    createdAt: string;
    updatedAt?: string;
    params: ItemParams;
    image?: string;
    needsRevision: boolean;
};