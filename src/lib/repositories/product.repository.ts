import { createClient } from '@/lib/supabase/client'
import type { Product } from '@/types'

export class ProductRepository {
  private static getClient() {
    return createClient()
  }

  static async getByPharmacy(pharmacyId: string): Promise<Product[]> {
    const supabase = this.getClient()
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('pharmacy_id', pharmacyId)
      .order('name')
    if (error) throw error
    return data ?? []
  }

  static async getBySlug(pharmacyId: string, slug: string): Promise<Product | null> {
    const supabase = this.getClient()
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('pharmacy_id', pharmacyId)
      .eq('slug', slug)
      .single()
    if (error) return null
    return data
  }

  static async getById(id: string): Promise<Product | null> {
    const supabase = this.getClient()
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .single()
    if (error) return null
    return data
  }

  static async create(product: Omit<Product, 'id' | 'created_at' | 'updated_at'>): Promise<Product> {
    const supabase = this.getClient()
    const { data, error } = await supabase
      .from('products')
      .insert(product)
      .select()
      .single()
    if (error) throw error
    return data
  }

  static async update(id: string, updates: Partial<Product>): Promise<Product> {
    const supabase = this.getClient()
    const { data, error } = await supabase
      .from('products')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    return data
  }

  static async delete(id: string): Promise<void> {
    const supabase = this.getClient()
    const { error } = await supabase.from('products').delete().eq('id', id)
    if (error) throw error
  }

  static async updateStock(id: string, newQuantity: number): Promise<void> {
    const supabase = this.getClient()
    const { error } = await supabase
      .from('products')
      .update({ stock_quantity: newQuantity, updated_at: new Date().toISOString() })
      .eq('id', id)
    if (error) throw error
  }

  static async search(pharmacyId: string, query: string): Promise<Product[]> {
    const supabase = this.getClient()
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('pharmacy_id', pharmacyId)
      .or(`name.ilike.%${query}%,generic_name.ilike.%${query}%,brand.ilike.%${query}%`)
      .order('name')
    if (error) throw error
    return data ?? []
  }
}
