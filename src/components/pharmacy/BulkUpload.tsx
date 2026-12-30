'use client'
import { useState, useRef } from 'react'
import { Upload, Download, X, CheckCircle, AlertCircle, FileText, RefreshCw } from 'lucide-react'
import { Modal } from '@/components/ui/modal'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ProductRepository } from '@/lib/repositories/product.repository'
import { generateSlug } from '@/lib/utils/format'
import type { Product, ProductCategory } from '@/types'

const VALID_CATEGORIES: ProductCategory[] = ['Tablets','Capsules','Syrups','Injections','Personal Care','Baby Care','Healthcare Devices','Supplements','Drops','Creams & Ointments','Other']

interface ParsedRow {
  name: string
  generic_name: string
  brand: string
  manufacturer: string
  category: ProductCategory
  mrp: number
  selling_price: number
  stock_quantity: number
  unit: string
  gst_percent: number
  image_url: string
  error?: string
}

function parseCSV(text: string): ParsedRow[] {
  const lines = text.trim().split('\n').filter(Boolean)
  if (lines.length < 2) return []
  const headers = lines[0].split(',').map(h => h.trim().toLowerCase().replace(/\s+/g, '_'))
  return lines.slice(1).map((line) => {
    // Handle commas inside quoted fields
    const values: string[] = []
    let current = '', inQuotes = false
    for (const ch of line) {
      if (ch === '"') inQuotes = !inQuotes
      else if (ch === ',' && !inQuotes) { values.push(current.trim()); current = '' }
      else current += ch
    }
    values.push(current.trim())

    const row: Record<string, string> = {}
    headers.forEach((h, i) => { row[h] = values[i] || '' })

    const mrp = parseFloat(row.mrp) || 0
    const selling_price = parseFloat(row.selling_price) || mrp
    const category = VALID_CATEGORIES.includes(row.category as ProductCategory) ? row.category as ProductCategory : 'Other'

    const parsed: ParsedRow = {
      name: row.name || row.product_name || '',
      generic_name: row.generic_name || '',
      brand: row.brand || '',
      manufacturer: row.manufacturer || '',
      category,
      mrp,
      selling_price,
      stock_quantity: parseInt(row.stock_quantity || row.stock || '0') || 0,
      unit: row.unit || 'strip',
      gst_percent: parseFloat(row.gst_percent || row.gst || '0') || 0,
      image_url: (row.image_url || '').trim().replace(/^["']|["']$/g, ''),
    }

    if (!parsed.name) parsed.error = 'Product name is required'
    else if (mrp <= 0) parsed.error = 'MRP must be greater than 0'

    return parsed
  })
}

const TEMPLATE_CSV = `name,generic_name,brand,manufacturer,category,mrp,selling_price,stock_quantity,unit,gst_percent,image_url
Paracetamol 500mg,Paracetamol,Calpol,GSK,Tablets,25,22,100,strip,5,
Amoxicillin 250mg,Amoxicillin,Mox,Cipla,Capsules,85,80,50,strip,12,
Cough Syrup 100ml,Dextromethorphan,Benadryl,J&J,Syrups,120,110,30,bottle,12,`

export function BulkUpload({ pharmacyId, onSuccess }: { pharmacyId: string; onSuccess: (products: Product[]) => void }) {
  const [open, setOpen] = useState(false)
  const [rows, setRows] = useState<ParsedRow[]>([])
  const [importing, setImporting] = useState(false)
  const [result, setResult] = useState<{ inserted: number; updated: number; failed: number } | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      setRows(parseCSV(ev.target?.result as string))
      setResult(null)
    }
    reader.readAsText(file)
  }

  const downloadTemplate = () => {
    const blob = new Blob([TEMPLATE_CSV], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = 'medistore_products_template.csv'; a.click()
    URL.revokeObjectURL(url)
  }

  const validRows = rows.filter(r => !r.error)
  const invalidRows = rows.filter(r => r.error)

  const importAll = async () => {
    if (!validRows.length) return
    setImporting(true)

    // Fetch existing products once — match by slug (derived from name, normalised)
    const existing = await ProductRepository.getByPharmacy(pharmacyId)
    const existingBySlug = new Map(existing.map(p => [p.slug, p]))
    const existingByName = new Map(existing.map(p => [p.name.toLowerCase().trim(), p]))

    let inserted = 0, updated = 0, failed = 0
    const upserted: Product[] = []

    for (const row of validRows) {
      try {
        const slug = generateSlug(row.name)
        const match = existingBySlug.get(slug) || existingByName.get(row.name.toLowerCase().trim())
        const payload = {
          pharmacy_id: pharmacyId,
          name: row.name,
          generic_name: row.generic_name,
          brand: row.brand,
          manufacturer: row.manufacturer,
          category: row.category,
          description: '',
          mrp: row.mrp,
          selling_price: row.selling_price,
          stock_quantity: row.stock_quantity,
          unit: row.unit,
          gst_percent: row.gst_percent,
          image_url: row.image_url || undefined,
          status: 'active' as const,
          slug,
        }

        if (match) {
          // UPDATE — only overwrite image_url if provided in CSV
          const updatePayload: Partial<typeof payload> = { ...payload }
          if (!row.image_url) delete updatePayload.image_url
          const updated_product = await ProductRepository.update(match.id, updatePayload)
          upserted.push(updated_product)
          updated++
        } else {
          // INSERT
          const created = await ProductRepository.create(payload)
          upserted.push(created)
          inserted++
        }
      } catch { failed++ }
    }

    setResult({ inserted, updated, failed })
    setImporting(false)
    if (upserted.length) onSuccess(upserted)
  }

  const reset = () => { setRows([]); setResult(null); if (fileRef.current) fileRef.current.value = '' }

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        <Upload className="h-4 w-4" />Bulk Upload
      </Button>

      <Modal open={open} onClose={() => { setOpen(false); reset() }} title="Bulk Upload Products" size="xl">
        <div className="space-y-4">
          <div className="rounded-xl bg-blue-50 border border-blue-100 p-4 text-sm text-blue-800">
            <p className="font-medium mb-1">How it works</p>
            <ol className="list-decimal list-inside space-y-0.5 text-xs text-blue-700">
              <li>Download the CSV template (now includes <strong>image_url</strong> column)</li>
              <li>Fill in products — leave <strong>image_url</strong> blank for auto category image</li>
              <li>If a product name already exists → it gets <strong>updated</strong></li>
              <li>If product name is new → it gets <strong>inserted</strong></li>
            </ol>
          </div>

          <div className="flex items-center gap-3">
            <button onClick={downloadTemplate} className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50">
              <Download className="h-3.5 w-3.5" />Download Template
            </button>
            <label className="flex items-center gap-2 rounded-lg bg-teal-600 px-3 py-2 text-xs font-medium text-white hover:bg-teal-700 cursor-pointer">
              <FileText className="h-3.5 w-3.5" />Choose CSV File
              <input ref={fileRef} type="file" accept=".csv" className="hidden" onChange={handleFile} />
            </label>
            {rows.length > 0 && (
              <button onClick={reset} className="text-xs text-slate-400 hover:text-slate-600 flex items-center gap-1">
                <X className="h-3.5 w-3.5" />Clear
              </button>
            )}
          </div>

          {result && (
            <div className="flex flex-wrap gap-3">
              {result.inserted > 0 && <div className="flex items-center gap-2 text-sm text-emerald-600 font-medium"><CheckCircle className="h-4 w-4" />{result.inserted} inserted</div>}
              {result.updated > 0 && <div className="flex items-center gap-2 text-sm text-blue-600 font-medium"><RefreshCw className="h-4 w-4" />{result.updated} updated</div>}
              {result.failed > 0 && <div className="flex items-center gap-2 text-sm text-red-600 font-medium"><AlertCircle className="h-4 w-4" />{result.failed} failed</div>}
            </div>
          )}

          {rows.length > 0 && (
            <>
              <div className="flex items-center gap-2 text-sm">
                <span className="text-slate-600">{rows.length} rows found</span>
                {validRows.length > 0 && <Badge variant="success">{validRows.length} valid</Badge>}
                {invalidRows.length > 0 && <Badge variant="danger">{invalidRows.length} invalid</Badge>}
              </div>
              <div className="max-h-72 overflow-y-auto rounded-xl border border-slate-100">
                <table className="w-full text-xs">
                  <thead className="bg-slate-50 sticky top-0">
                    <tr>
                      <th className="text-left px-3 py-2 font-medium text-slate-500">Name</th>
                      <th className="text-left px-3 py-2 font-medium text-slate-500 hidden md:table-cell">Category</th>
                      <th className="text-right px-3 py-2 font-medium text-slate-500">MRP</th>
                      <th className="text-right px-3 py-2 font-medium text-slate-500">Price</th>
                      <th className="text-left px-3 py-2 font-medium text-slate-500">Image</th>
                      <th className="px-3 py-2" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {rows.map((row, i) => (
                      <tr key={i} className={row.error ? 'bg-red-50' : ''}>
                        <td className="px-3 py-2">
                          <p className="font-medium text-slate-900">{row.name || '—'}</p>
                          {row.generic_name && <p className="text-slate-400">{row.generic_name}</p>}
                        </td>
                        <td className="px-3 py-2 hidden md:table-cell text-slate-600">{row.category}</td>
                        <td className="px-3 py-2 text-right text-slate-600">₹{row.mrp}</td>
                        <td className="px-3 py-2 text-right text-slate-600">₹{row.selling_price}</td>
                        <td className="px-3 py-2">
                          {row.image_url
                            ? <img src={row.image_url} alt="" className="h-8 w-8 rounded object-cover" onError={e => { (e.target as HTMLImageElement).style.display='none' }} />
                            : <span className="text-slate-400 text-xs">Auto</span>}
                        </td>
                        <td className="px-3 py-2">
                          {row.error
                            ? <span className="text-red-500">{row.error}</span>
                            : <CheckCircle className="h-3.5 w-3.5 text-emerald-500 ml-auto" />}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {!result && (
                <div className="flex justify-end gap-3 pt-2">
                  <Button variant="outline" onClick={() => { setOpen(false); reset() }}>Cancel</Button>
                  <Button loading={importing} disabled={!validRows.length} onClick={importAll}>
                    Import {validRows.length} Products
                  </Button>
                </div>
              )}
              {result && (
                <div className="flex justify-end gap-3">
                  <Button variant="outline" onClick={reset}>Upload Another</Button>
                  <Button onClick={() => { setOpen(false); reset() }}>Done</Button>
                </div>
              )}
            </>
          )}
        </div>
      </Modal>
    </>
  )
}
