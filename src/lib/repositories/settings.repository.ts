import { createClient } from '@/lib/supabase/client'

export interface PlatformFeatures {
  pos_enabled: boolean
  sales_history_enabled: boolean
  inventory_enabled: boolean
  reports_enabled: boolean
  bulk_upload_enabled: boolean
}

export const DEFAULT_FEATURES: PlatformFeatures = {
  pos_enabled: true,
  sales_history_enabled: true,
  inventory_enabled: true,
  reports_enabled: true,
  bulk_upload_enabled: false,
}

export class SettingsRepository {
  private static getClient() {
    return createClient()
  }

  static async get(key: string): Promise<boolean | string | null> {
    const supabase = this.getClient()
    const { data, error } = await supabase
      .from('platform_settings')
      .select('value')
      .eq('key', key)
      .single()
    if (error || !data) return null
    return data.value
  }

  static async set(key: string, value: boolean | string): Promise<void> {
    const supabase = this.getClient()
    await supabase
      .from('platform_settings')
      .upsert({ key, value, updated_at: new Date().toISOString() })
  }

  static async getAllFeatures(): Promise<PlatformFeatures> {
    const supabase = this.getClient()
    const { data } = await supabase.from('platform_settings').select('key, value')
    if (!data) return DEFAULT_FEATURES
    const map: Record<string, boolean> = {}
    data.forEach(row => { map[row.key] = row.value === true || row.value === 'true' })
    return {
      pos_enabled: map.pos_enabled ?? DEFAULT_FEATURES.pos_enabled,
      sales_history_enabled: map.sales_history_enabled ?? DEFAULT_FEATURES.sales_history_enabled,
      inventory_enabled: map.inventory_enabled ?? DEFAULT_FEATURES.inventory_enabled,
      reports_enabled: map.reports_enabled ?? DEFAULT_FEATURES.reports_enabled,
      bulk_upload_enabled: map.bulk_upload_enabled ?? DEFAULT_FEATURES.bulk_upload_enabled,
    }
  }

  static async isBulkUploadEnabled(): Promise<boolean> {
    const val = await this.get('bulk_upload_enabled')
    return val === true
  }
}
