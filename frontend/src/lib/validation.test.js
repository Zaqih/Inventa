import { describe, expect, it } from 'vitest'
import { validateTransaction } from './validation'

const item = { stock_current: 5 }

describe('validateTransaction', () => {
  it('requires an item to be selected', () => {
    expect(validateTransaction({ type: 'out', quantity: 1, selected: undefined })).toBe('Pilih barang terlebih dahulu.')
  })

  it('rejects zero quantity', () => {
    expect(validateTransaction({ type: 'in', quantity: 0, selected: item })).toBe('Jumlah harus bilangan bulat minimal 1.')
  })

  it('rejects fractional quantity', () => {
    expect(validateTransaction({ type: 'in', quantity: 1.5, selected: item })).toBe('Jumlah harus bilangan bulat minimal 1.')
  })

  it('allows out quantity equal to stock', () => {
    expect(validateTransaction({ type: 'out', quantity: 5, selected: item })).toBeNull()
  })

  it('rejects out quantity one above stock with stock in message', () => {
    expect(validateTransaction({ type: 'out', quantity: 6, selected: item })).toBe(
      'Jumlah keluar melebihi stok tersedia (stok: 5).',
    )
  })

  it('does not apply stock limit to incoming goods', () => {
    expect(validateTransaction({ type: 'in', quantity: 100, selected: item })).toBeNull()
  })

  it('allows opname to set stock to zero', () => {
    expect(validateTransaction({ type: 'opname', quantity: 0, selected: item })).toBeNull()
  })

  it('rejects negative opname quantity', () => {
    expect(validateTransaction({ type: 'opname', quantity: -1, selected: item })).toBe('Jumlah harus bilangan bulat minimal 0.')
  })
})
