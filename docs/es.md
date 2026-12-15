# tl Lausanne

Próximas salidas de metro y bus tl en Lausana.

## Instalación

1. En Gladys, abra **Integraciones** y luego la tienda de integraciones externas.
2. Busque **tl Lausanne** y pulse **Instalar**.
3. Espere a que arranque el contenedor: la integración aparece en la lista.

## Configuración

Abra la pestaña **Configuración** e indique la **parada** a seguir (por defecto `Lausanne, gare`). Opcionalmente ajuste el umbral «salida inminente», el umbral de retraso y el intervalo de actualización (mínimo un minuto). **Probar la parada** comprueba el nombre. No hace falta cuenta ni clave de API: los datos vienen de la API gratuita [transport.opendata.ch](https://transport.opendata.ch), así que la integración necesita Internet (nube) y solo cubre Suiza.

## Uso

La integración crea un dispositivo, **tl departures**: minutos hasta la próxima y la segunda salida, retraso, y línea y destino de la próxima. Añádalo a sus paneles o úselo en escenas. Se sigue una sola parada; el dispositivo sigue siendo el mismo si la cambia.

## Escenas y paneles

- Disparadores: **Salida inminente** (`departure_soon`) y **Salida retrasada** (`departure_delayed`), una vez por salida, con línea, destino, minutos y retraso como variables. Se puede filtrar por línea.
- Acción: **Actualizar salidas** lee las salidas ahora y devuelve el número, los minutos, la línea y el destino de la próxima. Nunca activa un disparador.
- Widget: **Próximas salidas** lista las próximas salidas con retrasos y un botón de actualizar.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad Gladys](https://community.gladysassistant.com) o abra un issue en el [repositorio de GitHub](https://github.com/gboulvin/gladys-tl-lausanne/issues).
