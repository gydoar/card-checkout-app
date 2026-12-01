# Registro de decisiones de arquitectura (ADR)

Cada ADR documenta una decisión relevante: el contexto, lo que se decidió y sus consecuencias.

| # | Decisión | Estado |
|---|----------|--------|
| [001](001-hexagonal-y-rop.md) | Arquitectura hexagonal + Railway Oriented Programming | Aceptada |
| [002](002-tokenizacion-en-el-navegador.md) | La tarjeta se tokeniza en el navegador (el PAN nunca llega al backend) | Aceptada |
| [003](003-reserva-atomica-de-stock.md) | Reserva atómica de stock al crear la transacción | Aceptada |
| [004](004-idempotencia-polling-y-webhook.md) | Idempotencia + polling + webhook para el estado del pago | Aceptada |
| [005](005-aws-serverless-mismo-dominio.md) | AWS serverless con SPA y API bajo el mismo dominio | Aceptada |
| [006](006-digitalocean-app-platform.md) | Despliegue activo en DigitalOcean App Platform (AWS CDK como alternativa) | Aceptada |
| [007](007-iva-por-producto.md) | IVA 19 % por producto, congelado en cada transacción y reportado a la pasarela | Aceptada |
