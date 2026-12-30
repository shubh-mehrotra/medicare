export type PharmacyStatus = 'active' | 'inactive'
export type PaymentMethod = 'cash' | 'upi' | 'card'
export type SaleStatus = 'completed' | 'cancelled' | 'refunded'
export type UserRole = 'platform_admin' | 'pharmacy_owner' | 'pharmacist' | 'staff'

export interface Pharmacy {
  id: string
  slug: string
  name: string
  owner_name: string
  phone: string
  email: string
  address: string
  city: string
  district: string
  state: string
  pincode: string
  drug_licence_number: string
  licence_type: string
  licence_validity: string
  pharmacist_name: string
  pharmacist_reg_number: string
  pharmacist_qualification: string
  status: PharmacyStatus
  logo_url?: string
  website_theme?: string
  business_hours?: BusinessHours
  about?: string
  features?: PharmacyFeatures
  created_at: string
  updated_at: string
}

export interface PharmacyFeatures {
  pos: boolean
  sales: boolean
  inventory: boolean
  reports: boolean
  bulk_upload: boolean
}

export const DEFAULT_PHARMACY_FEATURES: PharmacyFeatures = {
  pos: true,
  sales: true,
  inventory: true,
  reports: true,
  bulk_upload: false,
}

export interface BusinessHours {
  monday: DayHours
  tuesday: DayHours
  wednesday: DayHours
  thursday: DayHours
  friday: DayHours
  saturday: DayHours
  sunday: DayHours
}

export interface DayHours {
  open: boolean
  from: string
  to: string
}

export type ProductCategory =
  | 'Tablets'
  | 'Capsules'
  | 'Syrups'
  | 'Injections'
  | 'Personal Care'
  | 'Baby Care'
  | 'Healthcare Devices'
  | 'Supplements'
  | 'Drops'
  | 'Creams & Ointments'
  | 'Other'

export interface Product {
  id: string
  pharmacy_id: string
  name: string
  generic_name?: string
  brand?: string
  manufacturer?: string
  category: ProductCategory
  description?: string
  mrp: number
  selling_price: number
  stock_quantity: number
  unit: string
  barcode?: string
  hsn_code?: string
  gst_percent?: number
  image_url?: string
  status: 'active' | 'inactive'
  slug: string
  created_at: string
  updated_at: string
}

export interface InventoryMovement {
  id: string
  pharmacy_id: string
  product_id: string
  product_name: string
  type: 'add' | 'reduce' | 'adjustment' | 'sale'
  quantity: number
  previous_quantity: number
  new_quantity: number
  note?: string
  batch_number?: string
  expiry_date?: string
  purchase_price?: number
  created_at: string
  created_by?: string
}

export interface SaleItem {
  product_id: string
  product_name: string
  generic_name?: string
  unit: string
  quantity: number
  mrp: number
  selling_price: number
  discount_percent: number
  gst_percent: number
  line_total: number
}

export interface Sale {
  id: string
  pharmacy_id: string
  invoice_number: string
  customer_name?: string
  customer_phone?: string
  items: SaleItem[]
  subtotal: number
  discount_amount: number
  gst_amount: number
  total: number
  payment_method: PaymentMethod
  status: SaleStatus
  notes?: string
  created_at: string
  updated_at: string
}

export interface DashboardStats {
  today_sales: number
  today_bills: number
  total_products: number
  low_stock_count: number
  out_of_stock_count: number
  this_week_sales: number
  this_month_sales: number
}

export interface ChartDataPoint {
  date: string
  sales: number
  bills: number
}
