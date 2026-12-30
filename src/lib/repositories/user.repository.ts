import { createClient } from '@/lib/supabase/client'

export type UserRole = 'platform_admin' | 'pharmacy_owner' | 'pharmacist' | 'staff'

export interface AppUser {
  id: string
  role: UserRole
  pharmacy_id: string | null
  name: string | null
  email: string | null
  created_at: string
}

export class UserRepository {
  private static getClient() {
    return createClient()
  }

  static async getById(id: string): Promise<AppUser | null> {
    const supabase = this.getClient()
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', id)
      .single()
    if (error) return null
    return data
  }

  static async getByPharmacy(pharmacyId: string): Promise<AppUser[]> {
    const supabase = this.getClient()
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('pharmacy_id', pharmacyId)
      .order('created_at')
    if (error) return []
    return data ?? []
  }

  static async create(user: Omit<AppUser, 'created_at'>): Promise<AppUser> {
    const supabase = this.getClient()
    const { data, error } = await supabase
      .from('users')
      .insert(user)
      .select()
      .single()
    if (error) throw error
    return data
  }

  static async update(id: string, updates: Partial<AppUser>): Promise<void> {
    const supabase = this.getClient()
    const { error } = await supabase
      .from('users')
      .update(updates)
      .eq('id', id)
    if (error) throw error
  }

  static async delete(id: string): Promise<void> {
    const supabase = this.getClient()
    const { error } = await supabase
      .from('users')
      .delete()
      .eq('id', id)
    if (error) throw error
  }

  static async getCurrentUser(): Promise<AppUser | null> {
    const supabase = this.getClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return null
    return this.getById(user.id)
  }
}
