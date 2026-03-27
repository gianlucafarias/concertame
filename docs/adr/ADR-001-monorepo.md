# ADR-001: Monorepo

- Estado: Aceptado
- Fecha: 2026-03-06

## Contexto

ConcertaMe necesita construir varias superficies conectadas desde el inicio: mobile, web pública, panel profesional, admin, API y workers. El equipo esperado en el corto plazo es compacto y con sesgo full-stack.

## Decisión

Se adopta un monorepo con apps y paquetes separados, manteniendo despliegues independientes por superficie.

## Consecuencias

- se simplifica compartir contratos, tipos y librerías internas
- los cambios transversales pueden hacerse de forma atómica
- el onboarding técnico se reduce
- será necesario imponer fronteras internas claras para evitar acoplamiento excesivo

## Alternativas descartadas

- polyrepo temprano, por aumentar fricción de coordinación sin evidencia de necesidad organizativa
- un único proyecto sin separación por apps, por favorecer desorden estructural
