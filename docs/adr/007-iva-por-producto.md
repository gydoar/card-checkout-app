# ADR 007 — IVA (19 %) por producto, congelado en cada transacción

**Contexto.** El cobro debe incluir el IVA colombiano (tarifa general del 19 %), mostrarse en el catálogo, en el detalle y en el resumen, guardarse en la base de datos y reportarse a la pasarela de pagos sin romper la trazabilidad existente (referencia, firma de integridad, conciliación por monto).

**Decisión.**
- **Precios antes de IVA.** `products.price_in_cents` sigue siendo el precio base; el impuesto se suma en el checkout. La tasa vive **por producto** en `products.tax_rate_bps` (puntos básicos, `1900` = 19 %), lo que permite productos exentos o con tarifa diferencial sin tocar código.
- **Un solo cálculo, en el dominio.** `unitTaxInCents` redondea el IVA de **una unidad** al centavo y el IVA de la orden es `IVA unitario × cantidad`. Así el valor que se ve en el catálogo (multiplicado por las unidades) coincide al centavo con el resumen y con el cobro, sin diferencias de redondeo.
- **El backend calcula; el frontend solo muestra.** La API de productos expone `taxRateBasisPoints`, `taxInCents` (por unidad) y `priceWithTaxInCents`. El total sigue sin aceptarse desde el cliente.
- **Foto del impuesto en la transacción.** `transactions.tax_rate_bps` y `transactions.tax_in_cents` guardan lo que realmente se cobró: si la tasa cambia mañana, el historial no se altera. Un `CHECK` en la BD exige `total = producto + IVA + tarifa base + envío`.
- **Pasarela.** `amount_in_cents` (y por lo tanto la firma de integridad) es el **total con IVA**; además se envía `taxes: [{ type: "VAT", amount_in_cents }]` para que el impuesto quede discriminado del lado de la pasarela. Con IVA 0 no se envía la lista. La validación de monto al liquidar (polling / webhook) no cambia: compara contra el total con IVA.
- **Migración `AddVat`.** Las transacciones anteriores quedan con IVA 0 (así se cobraron); después se retira el `DEFAULT` para que ninguna transacción nueva se guarde sin calcularlo.

**Consecuencias.**
- ✅ El impuesto queda trazable de punta a punta: catálogo → resumen → BD → pasarela → página de estado.
- ✅ Cubierto por pruebas de dominio (redondeo, exentos), adaptador (lista `taxes`), persistencia (CHECKs reales en Postgres), API y UI.
- ⚠️ Las tarifas de servicio (base y envío) no llevan IVA en esta versión; si se requiere, basta con extender `calculateCheckoutAmounts`.
