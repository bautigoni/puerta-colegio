# Audios pregrabados

Estos archivos MP3 son mensajes pregrabados generados con voz neural en español de Argentina.

Para usar voces reales del colegio:

1. Grabar o exportar cada frase como `.mp3` o `.wav`.
2. Reemplazar los archivos de esta carpeta manteniendo los mismos nombres.
3. Si se cambian los nombres, actualizar `shared/src/index.ts` en `PRESET_MESSAGES`.
4. Reiniciar el servidor.

Archivos esperados:

- `espere-un-momento.mp3`
- `ya-avisamos-al-personal.mp3`
- `dirijase-a-recepcion.mp3`
- `ingresaremos-en-breve.mp3`

El Portal Receptor usa voz sintetizada como fallback si un archivo falta o el navegador bloquea la reproducción.
