import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * IVA (19 % en Colombia).
 * - products.tax_rate_bps: tasa vigente por producto (puntos básicos; 1900 = 19 %).
 * - transactions.tax_rate_bps / tax_in_cents: foto del impuesto al momento de la compra.
 *   Si mañana cambia la tasa, las transacciones históricas conservan lo que realmente se cobró.
 *
 * Las transacciones previas a esta migración se cobraron sin IVA: quedan con 0.
 * Luego se retira el DEFAULT para que ninguna transacción nueva se guarde sin calcularlo.
 * El CHECK de total ata el desglose al cobro: la BD rechaza un total inconsistente.
 */
export class AddVat1764800000000 implements MigrationInterface {
  name = 'AddVat1764800000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE products
        ADD COLUMN tax_rate_bps integer NOT NULL DEFAULT 1900
            CHECK (tax_rate_bps BETWEEN 0 AND 10000)`);

    await queryRunner.query(`
      ALTER TABLE transactions
        ADD COLUMN tax_rate_bps integer NOT NULL DEFAULT 0 CHECK (tax_rate_bps BETWEEN 0 AND 10000),
        ADD COLUMN tax_in_cents bigint  NOT NULL DEFAULT 0 CHECK (tax_in_cents >= 0)`);
    await queryRunner.query(`
      ALTER TABLE transactions
        ALTER COLUMN tax_rate_bps DROP DEFAULT,
        ALTER COLUMN tax_in_cents DROP DEFAULT,
        ADD CONSTRAINT chk_transactions_total_breakdown CHECK (
          total_in_cents = product_amount_in_cents + tax_in_cents + base_fee_in_cents + delivery_fee_in_cents
        )`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE transactions
        DROP CONSTRAINT chk_transactions_total_breakdown,
        DROP COLUMN tax_in_cents,
        DROP COLUMN tax_rate_bps`);
    await queryRunner.query(`ALTER TABLE products DROP COLUMN tax_rate_bps`);
  }
}
