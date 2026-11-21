export function validateTransaction({ type, quantity, selected }) {
  if (!selected) return 'Pilih barang terlebih dahulu.'
  const qty = Number(quantity)
  if (!Number.isInteger(qty) || qty < 1) return 'Jumlah harus bilangan bulat minimal 1.'
  if (type === 'out' && qty > selected.stock_current) {
    return `Jumlah keluar melebihi stok tersedia (stok: ${selected.stock_current}).`
  }
  return null
}
