import { createClient } from '@/lib/supabase/client'
import type { Sale, SaleStatus } from '@/types'

export class SalesRepository {
  private static getClient() {
    return createClient()
  }

  static async getByPharmacy(pharmacyId: string): Promise<Sale[]> {
    const supabase = this.getClient()
    const { data, error } = await supabase
      .from('sales')
      .select('*')
      .eq('pharmacy_id', pharmacyId)
      .order('created_at', { ascending: false })
    if (error) throw error
    return data ?? []
  }

  static async getById(id: string): Promise<Sale | null> {
    const supabase = this.getClient()
    const { data, error } = await supabase
      .from('sales')
      .select('*')
      .eq('id', id)
      .single()
    if (error) return null
    return data
  }

  static async getByInvoiceNumber(invoiceNumber: string): Promise<Sale | null> {
    const supabase = this.getClient()
    const { data, error } = await supabase
      .from('sales')
      .select('*')
      .eq('invoice_number', invoiceNumber)
      .single()
    if (error) return null
    return data
  }

  static async create(sale: Omit<Sale, 'id' | 'created_at' | 'updated_at'>): Promise<Sale> {
    const supabase = this.getClient()
    const { data, error } = await supabase
      .from('sales')
      .insert(sale)
      .select()
      .single()
    if (error) throw error
    return data
  }

  static async updateStatus(id: string, status: SaleStatus): Promise<void> {
    const supabase = this.getClient()
    const { error } = await supabase
      .from('sales')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', id)
    if (error) throw error
  }

  static async getByDateRange(pharmacyId: string, from: Date, to: Date): Promise<Sale[]> {
    const supabase = this.getClient()
    const { data, error } = await supabase
      .from('sales')
      .select('*')
      .eq('pharmacy_id', pharmacyId)
      .gte('created_at', from.toISOString())
      .lte('created_at', to.toISOString())
      .order('created_at', { ascending: false })
    if (error) throw error
    return data ?? []
  }
}
