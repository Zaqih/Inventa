export function validateTransaction({ type, quantity, selected }) {
  if (!selected) return 'Pilih barang terlebih dahulu.'
  const qty = Number(quantity)
  const minimum = type === 'opname' ? 0 : 1
  if (!Number.isInteger(qty) || qty < minimum) {
    return minimum === 0 ? 'Jumlah harus bilangan bulat minimal 0.' : 'Jumlah harus bilangan bulat minimal 1.'
  }
  if (type === 'out' && qty > selected.stock_current) {
    return `Jumlah keluar melebihi stok tersedia (stok: ${selected.stock_current}).`
  }
  return null
}
