# Verdulería Terán — actualización 12 (09/12/2026)

Se conserva el diseño, las ilustraciones y la configuración original de Supabase.

## Publicar sin perder datos
1. Conserva el ZIP original como respaldo.
2. Descomprime la actualización. Sube los archivos modificados a la raíz del repositorio existente, en la rama main; no crees una carpeta dentro del repositorio. Usa Add file > Upload files > Commit changes. No borres otros archivos.
3. Comprueba el resultado de GitHub Pages en https://divialtuve-png.github.io/Verduleria-Teran-/?v=12 y el panel en https://divialtuve-png.github.io/Verduleria-Teran-/admin.html?v=12.
4. No reinstales la base de datos. No ejecutes el antiguo esquema ni borres tablas. La configuración existente usa una clave publicable; no se necesita una clave privada.

## Cambios
- Administración: usa fecha e id reales de pedidos, verifica rol admin y que una actualización afecte una fila, interpreta correctamente el estado pendiente.
- Catálogo: consulta productos activos y no permite pedidos con precios ficticios de respaldo; reintento si falla la conexión; búsqueda sin acentos.
- Pedido: consulta precios vigentes antes de guardar, registra cantidad de artículos, evita doble envío simultáneo y vacía carrito al guardar con éxito. La validación del precio es del navegador, no del servidor.
- Cuenta: recuperación de contraseña muestra el formulario correcto; historial local nuevo separado por usuario (pedidos antiguos sin identificador quedan como historial invitado).
- PWA: actualización de service worker sin limpiar cachés de otros proyectos.
- schema.sql: diagnóstico de solo lectura, sustituye esquema obsoleto con permisos demasiado amplios.

## Pruebas y pendientes
Pruebas con navegador Chromium y Supabase simulado: catálogo, búsqueda, carrito, cálculo del delivery, pedido, recuperación de contraseña (formulario), Canasta Inteligente y panel admin. Verificación de sintaxis JavaScript. No se realizaron escrituras a la base de datos real en esta etapa. Falta publicar y probar autenticación real, correo de recuperación, registro y consulta de pedidos reales, WhatsApp en celular y GitHub Pages. Los pagos son selección de método, no cobro electrónico. Pendiente validación de importes y permisos de creación de pedidos en servidor, sincronización de tablas paralelas y protección de contraseñas comprometidas.
