export function getDiscount(pricing) {
  const discount = pricing?.discount
  return Number(discount?.amount) > 0 ? discount : null
}
