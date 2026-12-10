# Laboratorio editorial HUELLA — 2026-12-10

**Estado: experimental. No se despliega ni modifica el calendario.** Base #144.
La hipótesis es que una buena idea previa a la redacción puede mejorar la experiencia.
No se considera aprobada por una nota de la IA ni por las pruebas de código.

## Archivos

- `editorial-references.json`: 30 experiencias redactadas como referencias humanas propuestas, cinco por grupo etario. Son borradores por validar, no testimonios ni material aprobado para entrega automática.
- `compare.mjs`: tres métodos comparables, diez perfiles sintéticos, evaluación humana ciega.
- `../tests/huella-editorial-lab.test.mjs`: pruebas sin red, con transporte simulado.

## Diseño de la prueba

A = flujo actual #144 sin alterar sus instrucciones.
B = mismo modelo, esquema, límites y validación, con cinco conceptos internamente comparados antes de redactar.
C = B más referencias de la etapa correspondiente, sin copiar textos ni inventar datos.

Se obtiene una misión objetivo de cada semana generada para cada perfil. El piloto de dos perfiles requiere seis llamadas (seis misiones evaluables); la comparación completa de diez perfiles requiere 30 llamadas (30 misiones evaluables). No se evalúan todas las salidas semanales como si fueran muestras independientes. Todos los métodos usan el mismo perfil, semana de prueba, categoría y controles. El orden de generación y los identificadores de lectura se aleatorizan. No hay evaluación independiente de conceptos intermedios: B/C solicitan selección dentro de la misma llamada, a verificar con resultados reales. Si no alcanza, se ensayará una selección separada, previo presupuesto.

El script no accede a la base, WhatsApp, cron, perfiles reales ni credenciales de Render. No envía nombres reales o identificadores personales. Respeta store=false del generador. No hace llamadas por defecto. No reintenta; errores y misiones faltantes cuentan en el denominador. La fuente de respaldo queda en la clave privada para distinguir una mejora del modelo de una selección de reserva. La calificación de seguridad y adecuación por adultos no reemplaza la revisión profesional cuando corresponda.

## Ejecución

Desde la carpeta whatsapp-backend, Node 22+:

    node lab/compare.mjs
    node --test tests/huella-editorial-lab.test.mjs

El primer comando muestra el plan sin red. Los tests usan respuestas simuladas.

Solo en un entorno seguro autorizado, con OPENAI_API_KEY ya configurada como secreto, precio/modelo comprobados y presupuesto aceptado:

    node lab/compare.mjs --live --cases 2 --max-calls 6 --out ./lab-run-pilot

Para la prueba completa, usar --cases 10 --max-calls 30 y un directorio nuevo. No ejecutar automáticamente al instalar, probar o desplegar. El tope es de llamadas, no de dólares: cada solicitud conserva max_output_tokens=12000; medir uso real (incluido razonamiento cuando se informe) y costo con la tarifa vigente. No subir archivos generados al repositorio. Las salidas tienen permisos privados.

Entregar únicamente blind.json y ratings.template.json a evaluadores. No compartir key.private.json hasta cerrar las notas. Para cada misión responder las cuatro preguntas del proyecto con booleanos y marcar seguridad y edad apropiada. Probar con más de un adulto, idealmente padres de la etapa correspondiente; cada evaluador mantiene su propia hoja. Sin presionarlos a pagar ni revelar qué método creó cada muestra.

    node lab/compare.mjs --score ./lab-run-pilot/key.private.json ./lab-run-pilot/ratings.template.json

Completar todas las notas antes de puntuar; una misión no generada permanece como fracaso. Metas propuestas: 100% seguridad/edad observadas, al menos 90% entusiasmo, al menos 80% cuatro respuestas afirmativas. Los porcentajes de dos casos son orientativos y no autorizan despliegue. Exigir comparación completa, una mejora material sobre A, costos/latencia aceptables y revisión humana. Preferencia de pago declarada no equivale a conversión real.

## Prueba WhatsApp posterior

No modificar deliveryTime ni cron para hacer una demo. El preview existente está restringido a Evolution; no debe invocarse como si funcionara con Whapi. Diseñar una orden privada e inequívoca, disponible solo para el operador autorizado con consentimiento activo, idempotencia y límite explícito. Una misión de muestra por mensaje, encabezado PRUEBA PRIVADA, sin historial de misiones reales, sin marcar sentSlots, sin sustituir ni reenviar contenido habitual. Usar la cola de salida existente con clave de prueba aislada y confirmar aceptación del proveedor; no interpretar aceptación como lectura. No habilitar este flujo hasta evaluar el laboratorio y probar aislamiento, autorización, reintento e intercalado. Ningún control editorial de la prueba bloqueará las misiones normales; las condiciones de seguridad continúan vigentes.

## Pendientes

- Correr la prueba real de generación con presupuesto explícito y obtener valoraciones ciegas.
- Revisar las referencias (especialmente infancia temprana) y ampliar la variedad con evidencia de uso real.
- Comparar métricas y decidir si se desarrolla el candidato ganador para producción.
- Implementar y verificar la vista previa Whapi independiente. No hubo envíos ni cambios de horario desde este laboratorio.
