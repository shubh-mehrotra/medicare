import { createClient } from '@/lib/supabase/client'
import { createAdminClient } from '@/lib/supabase/server'
import type { Pharmacy } from '@/types'

export class PharmacyRepository {
  private static getClient() {
    return createClient()
  }

  static async getAll(): Promise<Pharmacy[]> {
    const supabase = this.getClient()
    const { data, error } = await supabase
      .from('pharmacies')
      .select('*')
      .order('created_at', { ascending: false })
    if (error) throw error
    return data ?? []
  }

  static async getBySlug(slug: string): Promise<Pharmacy | null> {
    const supabase = this.getClient()
    const { data, error } = await supabase
      .from('pharmacies')
      .select('*')
      .eq('slug', slug)
      .single()
    if (error) return null
    return data
  }

  static async getById(id: string): Promise<Pharmacy | null> {
    const supabase = this.getClient()
    const { data, error } = await supabase
      .from('pharmacies')
      .select('*')
      .eq('id', id)
      .single()
    if (error) return null
    return data
  }

  static async create(pharmacy: Omit<Pharmacy, 'id' | 'created_at' | 'updated_at'>): Promise<Pharmacy> {
    const supabase = this.getClient()
    const { data, error } = await supabase
      .from('pharmacies')
      .insert(pharmacy)
      .select()
      .single()
    if (error) throw error
    return data
  }

  static async update(id: string, updates: Partial<Pharmacy>): Promise<Pharmacy> {
    const supabase = this.getClient()
    const { data, error } = await supabase
      .from('pharmacies')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    return data
  }

  static async updateStatus(id: string, status: 'active' | 'inactive'): Promise<void> {
    const supabase = this.getClient()
    const { error } = await supabase
      .from('pharmacies')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', id)
    if (error) throw error
  }
}
