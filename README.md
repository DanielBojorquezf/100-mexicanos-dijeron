# 100 Mexicanos Dijeron 🎮

Juego interactivo estilo "Family Feud" para presentaciones en pantalla completa.

## 🚀 Cómo Usar

1. Abre `index.html` en tu navegador (recomendado: Chrome o Firefox)
2. Presiona F11 para modo pantalla completa
3. ¡Usa los controles de teclado para jugar!

## ⌨️ Controles de Teclado

### Controles Principales
| Tecla | Función |
|-------|---------|
| **ESPACIO** | Iniciar ronda / Mostrar pregunta (reproduce sonido de inicio) |
| **1-5** | Revelar respuestas 1 a 5 (reproduce sonido de respuesta correcta) |
| **X** | Agregar un strike / equis (reproduce sonido de error) |
| **A** | Reproducir sonido ambiguo (para pedir aclaración) |
| **V** | Reproducir sonido de victoria/ganar |
| **L** | Reproducir sonido de rifa/sorteo |

### Gestión de Puntos
| Tecla | Función |
|-------|---------|
| **Q** | Dar puntos de la ronda al Equipo 1 |
| **W** | Dar puntos de la ronda al Equipo 2 |

### Navegación y Control
| Tecla | Función |
|-------|---------|
| **N** | Siguiente ronda (Next) |
| **C** | Cambiar de equipo manualmente |
| **Z** | Quitar un strike (Undo) |
| **H** | Ocultar/Mostrar pregunta (Hide) |
| **R** | Reiniciar juego completo (Reset) |

## 🎯 Reglas del Juego

### Estructura de Rondas
- **Rondas 1-5**: Puntos normales (x1)
- **Rondas 6-7**: Puntos dobles (x2)
- **Ronda 8**: Puntos triples (x3)

### Mecánica de Juego
1. Presiona **ESPACIO** para iniciar la ronda y mostrar la pregunta
2. Los equipos van contestando - presiona **1-5** para revelar respuestas correctas
3. Si contestan mal, presiona **X** para agregar un strike
4. Con 3 strikes, cambia automáticamente al otro equipo en modo ROBO
5. En modo ROBO, el otro equipo tiene UNA oportunidad de contestar
6. Presiona **Q** o **W** para dar los puntos al equipo ganador
7. Presiona **N** para avanzar a la siguiente ronda

### Sistema de Strikes
- Cada respuesta incorrecta = 1 strike (X)
- 3 strikes = cambio de equipo en modo ROBO
- En modo ROBO, el equipo contrario puede robar todos los puntos de la ronda
- Si el equipo en ROBO falla, no ganan los puntos (los puntos se pierden)

### Puntuación
- Los puntos de cada respuesta se multiplican según la ronda
- Los puntos se acumulan en el centro hasta que se asignen a un equipo
- Presiona **Q** para dar puntos al Equipo 1
- Presiona **W** para dar puntos al Equipo 2

## 📝 Configurar Preguntas y Respuestas

Edita el archivo `game.jsx` y busca la sección `gameData`. Cada ronda tiene este formato:

```javascript
{
    round: 1,                    // Número de ronda
    multiplier: 1,               // Multiplicador (1 = normal, 2 = doble, 3 = triple)
    question: "Tu pregunta aquí",
    answers: [
        { text: "Respuesta 1", points: 45 },  // La más popular
        { text: "Respuesta 2", points: 30 },
        { text: "Respuesta 3", points: 15 },
        { text: "Respuesta 4", points: 7 },
        { text: "Respuesta 5", points: 3 }    // La menos popular
    ]
}
```

### Ejemplo de Ronda Completa:
```javascript
{
    round: 1,
    multiplier: 1,
    question: "¿Qué le pones a los tacos?",
    answers: [
        { text: "Salsa", points: 45 },
        { text: "Limón", points: 28 },
        { text: "Cilantro", points: 15 },
        { text: "Cebolla", points: 9 },
        { text: "Aguacate", points: 3 }
    ]
}
```

## 🔊 Agregar Sonidos

Para agregar los sonidos al juego:

1. Crea una carpeta llamada `sounds` en el mismo directorio
2. Agrega los siguientes archivos de audio:
   - `intro.mp3` - Sonido de inicio de ronda (ESPACIO)
   - `correct.mp3` - Sonido de respuesta correcta (1-5)
   - `wrong.mp3` - Sonido de strike/error (X)
   - `ambiguous.mp3` - Sonido para pedir aclaración (A)

3. Descomenta y modifica la función `playSound` en `game.jsx`:

```javascript
const playSound = (type) => {
    if (audioRefs.current[type]) {
        audioRefs.current[type].play();
    }
};

// Y en el componente, agrega:
useEffect(() => {
    audioRefs.current.intro = new Audio('./sounds/intro.mp3');
    audioRefs.current.correct = new Audio('./sounds/correct.mp3');
    audioRefs.current.wrong = new Audio('./sounds/wrong.mp3');
    audioRefs.current.ambiguous = new Audio('./sounds/ambiguous.mp3');
}, []);
```

## 🎨 Características Visuales

- **Pantalla completa estilo TV**: Diseño inspirado en el programa original
- **Animaciones**: 
  - Parpadeo del equipo activo
  - Animación de revelación de respuestas
  - Efecto de shake en los strikes
  - Indicador de ROBO parpadeante
- **Contador de puntos**: 
  - Puntos de ronda en el centro (arriba)
  - Puntuación de cada equipo a los lados
  - Indicador visual del equipo activo

## 🛠️ Solución de Problemas

### El juego no se ve bien
- Asegúrate de estar en modo pantalla completa (F11)
- Recarga la página (Ctrl+R o Cmd+R)

### Los sonidos no funcionan
- Verifica que los archivos estén en la carpeta `sounds`
- Verifica que los nombres de archivo sean correctos
- Algunos navegadores requieren interacción del usuario antes de reproducir audio

### Las teclas no funcionan
- Asegúrate de que el foco esté en la página (haz clic en ella)
- No tengas la consola del desarrollador abierta

## 📱 Compatibilidad

- ✅ Chrome (Recomendado)
- ✅ Firefox
- ✅ Edge
- ✅ Safari
- ⚠️ Requiere JavaScript habilitado

## 🎮 Flujo de Juego Recomendado

1. Presiona **R** al inicio para asegurar que todo esté limpio
2. Presiona **ESPACIO** para comenzar cada ronda
3. Ve revelando respuestas con **1-5** según los equipos contesten
4. Usa **X** para strikes cuando fallen
5. Cuando acumulen 3 strikes, automáticamente cambia a modo ROBO
6. Después del ROBO, asigna puntos con **Q** o **W**
7. Avanza con **N** a la siguiente ronda
8. Repite hasta terminar las 8 rondas

## 💡 Consejos

- Usa **H** para ocultar la pregunta si quieres crear suspenso
- Usa **A** cuando una respuesta esté cerca pero necesite más especificidad
- Usa **Z** si te equivocaste al poner un strike
- Usa **C** si necesitas cambiar de equipo manualmente
- Los puntos se multiplican automáticamente según la ronda

---

¡Diviértete jugando 100 Mexicanos Dijeron! 🎉

