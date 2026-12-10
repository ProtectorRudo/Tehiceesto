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

## Prueba WhatsApp privada (infraestructura experimental)

El módulo `src/huella-lab-preview.mjs` incorpora una prueba en el piloto existente Whapi. No se cambia el generador normal, horario, cron, historial, ni los slots programados. Solo el número único del operador, en modo test, dentro del período autorizado, con perfil activo y consentimiento vigente, puede iniciar esta prueba. Requiere dos hijos con edad válida. No se amplía el permiso a invitados ni a producción general.

- `PRUEBA HUELLA`: solicita una sola generación semanal con el perfil actual y envía únicamente las dos misiones COMPRENDER, completas e identificadas como muestra privada. Se usa A, B o C en orden aleatorio oculto. El operador decide si solicita otra muestra cuando finaliza la anterior.
- Tope de tres generaciones por revisión del laboratorio (seis misiones evaluables), sin reintentos pagos automáticos. Un fallo consume el intento. El evento y la reserva son durables; los webhooks duplicados no deben provocar otra llamada. Si cambian perfil o historial, detener la comparación, no mezclar condiciones. Una reserva interrumpida queda detenida para revisión.
- `PRUEBA HUELLA RESULTADO`: revela la correspondencia A/B/C únicamente una vez terminados los tres intentos. Anotar las cuatro respuestas antes de solicitarla.
- Se registra solo metadatos de la prueba y uso de tokens en un campo independiente; la cola de salida conserva las muestras como cualquier mensaje de servicio. No se marcan experiencias realizadas ni se modifica el historial editorial normal.
- No se garantiza que una misión segura sea excelente; se conserva la fuente para distinguir una reserva editorial de una salida de IA. La prueba se apoya en los límites y validaciones actuales y no sustituye una evaluación humana de seguridad.

Esta modalidad emparejada reduce de seis a tres llamadas la comparación inicial de dos hijos; no reemplaza los diez perfiles sintéticos del experimento completo. La habilitación de la infraestructura de prueba en el piloto no equivale a publicar el motor creativo B/C en el calendario. Antes de habilitar, verificar pruebas técnicas, límites y autorización del operador. Los mensajes de prueba son respuestas a su solicitud, no envíos programados.

## Pendientes

- Ejecutar la prueba privada con el operador y obtener evaluaciones humanas ciegas; confirmar entrega real.
- Revisar las referencias (especialmente infancia temprana) y ampliar variedad con evidencia de uso real.
- Comparar las métricas, costos y tiempos; decidir si se desarrolla el candidato ganador para el calendario.
- Completar la prueba sintética de diez perfiles con presupuesto autorizado antes de cualquier cambio del motor creativo habitual.
