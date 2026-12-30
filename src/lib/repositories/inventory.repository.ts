import { createClient } from '@/lib/supabase/client'
import type { InventoryMovement } from '@/types'

export class InventoryRepository {
  private static getClient() {
    return createClient()
  }

  static async getMovements(pharmacyId: string): Promise<InventoryMovement[]> {
    const supabase = this.getClient()
    const { data, error } = await supabase
      .from('inventory_movements')
      .select('*')
      .eq('pharmacy_id', pharmacyId)
      .order('created_at', { ascending: false })
    if (error) throw error
    return data ?? []
  }

  static async getMovementsByProduct(productId: string): Promise<InventoryMovement[]> {
    const supabase = this.getClient()
    const { data, error } = await supabase
      .from('inventory_movements')
      .select('*')
      .eq('product_id', productId)
      .order('created_at', { ascending: false })
    if (error) throw error
    return data ?? []
  }

  static async recordMovement(movement: Omit<InventoryMovement, 'id' | 'created_at'>): Promise<InventoryMovement> {
    const supabase = this.getClient()
    const { data, error } = await supabase
      .from('inventory_movements')
      .insert(movement)
      .select()
      .single()
    if (error) throw error
    return data
  }
}
