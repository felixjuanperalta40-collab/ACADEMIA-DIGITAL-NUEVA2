# Academia Digital — configuración y publicación

## Qué incluye
- Sitio web adaptable a teléfono y computadora.
- 10 cursos precargados con 100 páginas didácticas cada uno (1.000 páginas en total), organizadas en 10 módulos por curso.
- Esquemas ilustrados en las lecciones y narración de texto en español mediante la voz del navegador (no requiere audios descargados).
- Búsqueda de cursos, aula de lecciones, precios y formulario de comprobante.
- Contenido educativo estático en `app.js`: no se guarda en la base de datos.
- Esquema SQL inicial para registrar comprobantes en Supabase.

## Publicar gratis en GitHub Pages
1. Crea un repositorio público llamado `academia-digital` en GitHub.
2. Sube todos los archivos y carpetas de este ZIP a la raíz del repositorio.
3. En GitHub abre **Settings → Pages**.
4. En **Build and deployment**, elige **Deploy from a branch**.
5. Selecciona `main` y `/ (root)`, guarda.
6. Espera la publicación. GitHub mostrará la dirección del sitio.

## Pagos: configuración necesaria
Los importes incluidos son $3 de inscripción y $3.50 mensualidad. La cuenta bancaria o billetera NO está configurada: debe añadirse una vez que el administrador confirme los datos oficiales y el texto que se mostrará a los alumnos.

El formulario de comprobante requiere configurar Supabase:
1. Abre el proyecto Supabase.
2. En SQL Editor ejecuta `supabase/schema.sql`.
3. Copia la URL del proyecto y la clave pública anon/publishable.
4. Pégalas en `config.js`.
5. Antes de recibir pagos reales, implementa una Edge Function con validación, límite de envíos y políticas RLS/Storage seguras. El SQL incluido crea la tabla y bucket privados, pero deliberadamente NO abre una política pública de inserción.

## Privacidad y validación
- Un comprobante en foto no demuestra por sí solo que el pago llegó. El administrador debe cotejar monto, fecha, referencia y movimiento bancario y luego aprobar o rechazar.
- Nunca pongas la clave `service_role` en `config.js`, HTML o JavaScript del navegador.
- No es posible ocultar de forma segura un número de WhatsApp si el navegador tiene que abrir directamente un enlace `wa.me`: el número aparece en el enlace/código. Para mantenerlo oculto, usa una bandeja de mensajes privada dentro de Supabase con una Edge Function, o una integración oficial de WhatsApp Business API en servidor.
- La pantalla de acceso y el panel de administración todavía necesitan autenticación y backend antes de manejar datos reales.
- No se emiten certificados automáticamente en esta versión. La evaluación de ejemplo es educativa; la emisión requiere validar identidad, avance, aprobación y pagos.

## Próxima fase recomendada
Conectar autenticación de alumnos, panel privado del administrador, revisión de comprobantes, control de mensualidades, seguimiento real de progreso y emisión de certificados verificables. Mantener el contenido de cursos en archivos del repositorio.


## Certificados con QR
La página incluye un generador de vista previa imprimible. El QR de demostración codifica los datos de la muestra y marca el estado como pendiente de validación. **No es todavía un sistema de verificación pública**: para emitir certificados auténticos, la siguiente fase debe guardar cada certificado aprobado en Supabase y hacer que el QR abra una página que consulte ese registro. No entregues la vista previa como certificado oficial.

## Contenido ampliado y audio
Cada curso contiene 100 páginas organizadas en 10 módulos. Cada página incluye objetivo, explicación, ejemplo guiado, actividad, repaso y un esquema ilustrado. El botón «Escuchar lección» utiliza la función de síntesis de voz del navegador; la voz disponible depende del teléfono/navegador y requiere que el dispositivo permita audio.
