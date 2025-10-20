# Detector de Somnolencia

Un sitio web moderno y responsivo que utiliza inteligencia artificial para detectar somnolencia en tiempo real usando Teachable Machine y TensorFlow.js.

## Características

- 🎥 **Detección en tiempo real** usando la cámara del dispositivo
- 🤖 **IA integrada** con modelo de Teachable Machine
- 🔊 **Alarma sonora** automática cuando se detecta somnolencia
- 📱 **Diseño responsivo** para móviles y escritorio
- ♿ **Accesibilidad** optimizada para lectores de pantalla
- ⚡ **Rendimiento optimizado** con carga rápida

## Requisitos del Sistema

- Navegador moderno con soporte para:
  - WebRTC (acceso a cámara)
  - Web Audio API
  - TensorFlow.js
  - ES6+ JavaScript

## Instalación y Uso

1. **Clonar o descargar** los archivos del proyecto
2. **Abrir** `index.html` en un navegador web moderno
3. **Permitir acceso** a la cámara cuando se solicite
4. **Hacer clic** en "Iniciar Detección" para comenzar

## Estructura del Proyecto

```
├── index.html          # Estructura HTML principal
├── styles.css          # Estilos CSS responsivos
├── script.js           # Lógica JavaScript y IA
└── README.md           # Documentación
```

## Funcionalidades Técnicas

### Detección de Somnolencia
- Utiliza un modelo de Teachable Machine entrenado
- Procesa frames de video en tiempo real
- Clasifica entre estados "Despierto" y "Dormido"
- Umbral de confianza configurable (70% por defecto)

### Sistema de Alarma
- Genera sonidos de alarma usando Web Audio API
- Se activa automáticamente al detectar somnolencia
- Se detiene cuando el usuario vuelve a estar despierto
- Incluye botón de prueba de alarma

### Interfaz de Usuario
- Indicador visual con colores intuitivos
- Barra de confianza en tiempo real
- Controles de inicio/parada
- Información educativa sobre el funcionamiento

### Optimizaciones de Rendimiento
- Procesamiento asíncrono de imágenes
- Limpieza automática de memoria (tensores)
- Pausa automática cuando la página no está visible
- Observador de rendimiento integrado

### Accesibilidad
- Navegación por teclado completa
- Anuncios para lectores de pantalla
- Soporte para modo de alto contraste
- Reducción de animaciones para usuarios sensibles

## Personalización

### Cambiar Umbral de Confianza
```javascript
// En script.js, línea ~15
this.confidenceThreshold = 0.7; // Cambiar a 0.5 para ser más sensible
```

### Modificar Colores
```css
/* En styles.css, variables CSS */
:root {
    --primary-color: #667eea;    /* Color principal */
    --success-color: #4ade80;    /* Verde para "despierto" */
    --danger-color: #f87171;     /* Rojo para "dormido" */
}
```

### Cambiar Modelo de IA
```javascript
// En script.js, método loadModel()
const modelUrl = 'TU_URL_DEL_MODELO_AQUI/';
```

## Solución de Problemas

### Error de Cámara
- Verificar permisos de cámara en el navegador
- Asegurar que no hay otras aplicaciones usando la cámara
- Probar en modo HTTPS (requerido para WebRTC)

### Error de Modelo
- Verificar conexión a internet
- Comprobar que la URL del modelo es correcta
- Revisar la consola del navegador para errores específicos

### Rendimiento Lento
- Cerrar otras pestañas del navegador
- Reducir la resolución de video si es necesario
- Verificar que el dispositivo tiene suficiente memoria

## Compatibilidad

### Navegadores Soportados
- ✅ Chrome 80+
- ✅ Firefox 75+
- ✅ Safari 13+
- ✅ Edge 80+

### Dispositivos
- ✅ Escritorio (Windows, macOS, Linux)
- ✅ Móviles (iOS, Android)
- ✅ Tablets

## Seguridad y Privacidad

- **Sin almacenamiento**: No se guardan imágenes o datos personales
- **Procesamiento local**: Todo el análisis se realiza en el dispositivo
- **Sin servidor**: No se envían datos a servidores externos
- **Cámara local**: Solo se accede a la cámara del usuario

## Contribuciones

Para contribuir al proyecto:
1. Fork del repositorio
2. Crear rama para nueva funcionalidad
3. Realizar cambios y pruebas
4. Enviar pull request

## Licencia

Este proyecto está bajo la Licencia MIT. Ver archivo LICENSE para más detalles.

## Soporte

Para reportar problemas o solicitar funcionalidades:
- Crear issue en el repositorio
- Incluir información del navegador y sistema operativo
- Describir pasos para reproducir el problema

---

**Nota de Seguridad**: Este detector es una herramienta de asistencia. No debe ser la única medida de seguridad al conducir o realizar actividades que requieran atención constante.
