import type { LeadRecord } from '@types'
import type { Lead } from './leads-list'

const BUSINESS_COLUMNS = [
  'name',
  'category',
  'website',
  'social',
  'phone',
  'email',
  'address',
  'mapUrl'
] as const

const cell = (value = '') => {
  // Spreadsheets run cells that start like a formula. Plain phone numbers such as "+57 300…" are safe.
  const isFormula = /^[=@\t\r]/.test(value) || (/^[+-]/.test(value) && !/^[+-][\d\s();.-]*$/.test(value))
  return `"${(isFormula ? `'${value}` : value).replace(/"/g, '""')}"`
}

const TRACKING_COLUMNS = ['status', 'notes', 'price', 'contactedOn', 'followUpOn'] as const

const COLUMNS = ['priority', 'score', 'reason', ...BUSINESS_COLUMNS, ...TRACKING_COLUMNS]

export const exportCsv = (leads: Lead[], fileName: string, records: Record<string, LeadRecord>) => {
  const rows = leads.map(({ business, score }) =>
    [
      score?.priority,
      score && String(score.total),
      score?.reasons.join('; '),
      ...BUSINESS_COLUMNS.map(column => business[column]),
      ...TRACKING_COLUMNS.map(column => String(records[business.id]?.[column] ?? ''))
    ]
      .map(value => cell(value))
      .join(',')
  )
  // The leading BOM makes Excel read accents correctly
  const blob = new Blob([`\uFEFF${[COLUMNS.join(','), ...rows].join('\r\n')}`], {
    type: 'text/csv;charset=utf-8'
  })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `${fileName.replace(/[^\p{L}\p{N}]+/gu, '-').toLowerCase()}.csv`
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
