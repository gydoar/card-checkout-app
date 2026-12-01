/**
 * Desglose del cobro que se muestra en el resumen y se envía a la pasarela.
 * Todo en centavos (enteros). El total SIEMPRE se calcula en el servidor:
 * nunca se confía en un monto enviado por el cliente.
 */
export interface CheckoutAmounts {
  /** Subtotal de producto ANTES de IVA (precio unitario × cantidad) */
  readonly productAmountInCents: number;
  /** Tasa de IVA aplicada, en puntos básicos (1900 = 19 %). Se guarda como foto del momento de la compra. */
  readonly taxRateBasisPoints: number;
  /** IVA del producto: se suma al total y se reporta a la pasarela como impuesto (VAT) */
  readonly taxInCents: number;
  readonly baseFeeInCents: number;
  readonly deliveryFeeInCents: number;
  readonly totalInCents: number;
}

export interface FeeSchedule {
  readonly baseFeeInCents: number;
  readonly deliveryFeeInCents: number;
}

/** Tarifa general de IVA en Colombia (Estatuto Tributario, art. 468) */
export const COLOMBIA_VAT_RATE_BASIS_POINTS = 1900;

const BASIS_POINTS = 10_000;

/**
 * IVA de UNA unidad, redondeado al centavo. El impuesto de la orden se obtiene
 * multiplicando este valor por la cantidad: así el IVA que ve el usuario en el
 * catálogo (× unidades) coincide siempre con el del resumen y el cobro.
 */
export const unitTaxInCents = (unitPriceInCents: number, taxRateBasisPoints: number): number =>
  Math.round((unitPriceInCents * taxRateBasisPoints) / BASIS_POINTS);

export const calculateCheckoutAmounts = (
  unitPriceInCents: number,
  quantity: number,
  taxRateBasisPoints: number,
  fees: FeeSchedule,
): CheckoutAmounts => {
  const productAmountInCents = unitPriceInCents * quantity;
  const taxInCents = unitTaxInCents(unitPriceInCents, taxRateBasisPoints) * quantity;
  return {
    productAmountInCents,
    taxRateBasisPoints,
    taxInCents,
    baseFeeInCents: fees.baseFeeInCents,
    deliveryFeeInCents: fees.deliveryFeeInCents,
    totalInCents: productAmountInCents + taxInCents + fees.baseFeeInCents + fees.deliveryFeeInCents,
  };
};
