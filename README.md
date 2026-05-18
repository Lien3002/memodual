# 🧠 MemoDual

> **MemoDual** es una plataforma educativa y de productividad de última generación que fusiona la flexibilidad cognitiva de los **mapas mentales orgánicos** con el poder científico de la **repetición espaciada (Spaced Repetition)** y la **Inteligencia Artificial**. 

Diseñado con una estética *Premium Dark Mode* moderna y fluida, MemoDual optimiza tu retención de información y acelera la comprensión de conceptos complejos, permitiéndote estudiar de forma más inteligente y estructurada.

---

## 🚀 Características Destacadas

### 1. 🎨 Lienzo de Mapas Mentales Orgánicos
* **Interactividad Fluida:** Desarrollado sobre `@xyflow/react` (React Flow 12) para un control de canvas de alto rendimiento.
* **Renderizado Orgánico:** Conexiones fluidas mediante curvas de Bézier dinámicas y personalizadas que emulan conexiones neuronales.
* **Nodos Especializados:** Nodos centralizados y de ramificación personalizados que permiten agregar texto, imágenes y grabaciones de voz.

### 2. 🤖 Copiloto de Estudio con IA (Google Gemini)
* **Expansión de Ideas:** Genera automáticamente sub-ramas estructuradas para cualquier concepto con un solo clic.
* **Resúmenes Automáticos:** La IA sintetiza información extensa de tus nodos para crear resúmenes de estudio concisos.
* **Generación de Flashcards:** Convierte de forma inteligente tus mapas mentales en cuestionarios activos listos para estudiar.

### 3. 📅 Repetición Espaciada Científica (Algoritmo SM-2)
* **Optimización de Memoria:** Implementa el algoritmo adaptativo **SuperMemo-2 (SM-2)**.
* **Cálculo de Repasos:** Registra el nivel de dificultad y calcula dinámicamente el próximo intervalo de repaso óptimo (1 día, 6 días, etc.) en base a tus respuestas.
* **Progreso de Aprendizaje:** Grados de calidad del 0 al 5 para entrenar activamente tu memoria a largo plazo.

### 4. 📋 Panel Kanban & Centro de Control
* **Gestión Visual:** Tablero estilo Kanban interactivo y de doble columna elegante para organizar tus mapas mentales y tareas de estudio.
* **Soporte Multimedia:** Carga de múltiples imágenes por nodo, carruseles de previsualización y un visor de pantalla completa (*Lightbox*) optimizado.
* **Búsqueda Avanzada:** Filtrado instantáneo de nodos clave por título, contenido o etiquetas.

### 5. 👤 Modo Invitado (Guest Mode — Offline First)
* **Prueba Sin Cuentas:** Explora el 100% de la funcionalidad de la plataforma al instante sin necesidad de registrarte o autenticarte.
* **Persistencia Local:** Sincronización transparente con un servicio de almacenamiento local (`localStorageService`) que imita las operaciones CRUD de Firebase en tu navegador.
* **Migración Sencilla:** Diseñado para permitir la sincronización posterior cuando el usuario decida crear una cuenta en la nube.

### 6. 💎 Diseño & Micro-Animaciones Premium
* **Estética Glassmorphic:** Interfaz oscura y elegante construida con **TailwindCSS v4**, con sutiles transparencias, bordes luminiscentes y degradados fluidos.
* **Movimientos Dinámicos:** Micro-interacciones interactivas impulsadas por `framer-motion` que hacen que el mapa mental se sienta vivo y reactivo.

---

## 🛠️ Stack Tecnológico

* **Core Framework:** [Next.js 16.2 (App Router)](https://nextjs.org/) & React 19
* **Mind Map Engine:** [@xyflow/react (React Flow 12)](https://reactflow.dev/)
* **Database & Auth:** [Firebase v12](https://firebase.google.com/) (Firestore para almacenamiento en la nube y Firebase Auth)
* **Artificial Intelligence:** [@google/generative-ai (Gemini Pro)](https://ai.google.dev/)
* **State Management:** [Zustand v5](https://github.com/pmndrs/zustand) (Almacenamiento reactivo del canvas y autenticación)
* **Styling & Motion:** [TailwindCSS v4](https://tailwindcss.com/) & [Framer Motion v12](https://www.framer.com/motion/)
* **Notifications:** [React Hot Toast](https://react-hot-toast.com/)

---

## 📂 Estructura del Proyecto

La estructura del código sigue las mejores prácticas de Next.js y modularidad limpia:

```bash
memodual/
├── src/
│   ├── app/                      # Rutas de Next.js (Dashboard, Editor, APIs)
│   │   ├── api/                  # Endpoints (Generación IA, Procesamiento de repaso)
│   │   ├── dashboard/            # Tablero Kanban y vistas de usuario
│   │   │   └── map/[id]/         # Editor visual de lienzo interactivo (Canvas)
│   │   ├── globals.css           # Estilos globales y variables de Tailwind v4
│   │   └── page.tsx              # Página de login principal y Guest Mode
│   ├── components/               # Componentes UI reutilizables y modulares
│   │   ├── ai/                   # Modales y utilidades de Gemini AI
│   │   ├── audio/                # Grabador y reproductor de notas de voz
│   │   ├── canvas/               # Nodos custom, Toolbar y Lienzo de React Flow
│   │   └── providers/            # Proveedores globales (Auth Context)
│   ├── lib/                      # Configuración de Firebase y utilidades core
│   ├── services/                 # Capas de datos (Firestore & LocalStorage)
│   ├── store/                    # Estados compartidos de Zustand (Canvas & Auth)
│   └── types/                    # Definición de interfaces TypeScript
├── functions/                    # Firebase Cloud Functions (Backend serverless)
├── public/                       # Activos estáticos, vectores y recursos
└── package.json                  # Scripts y dependencias del proyecto
```

---

## ⚙️ Configuración y Variables de Entorno

Para ejecutar MemoDual localmente, debes crear un archivo llamado `.env.local` en la raíz del proyecto con las credenciales de Firebase y Google Gemini API:

```env
# Variables de entorno - Firebase
NEXT_PUBLIC_FIREBASE_API_KEY=tu_firebase_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=tu_proyecto.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=tu_proyecto_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=tu_proyecto.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=tu_messaging_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=tu_app_id
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=tu_measurement_id

# Google Gemini API
GEMINI_API_KEY=tu_gemini_api_key
```

---

## 🚀 Guía de Instalación y Ejecución

Sigue estos sencillos pasos para levantar el entorno de desarrollo local:

1. **Clona el repositorio:**
   ```bash
   git clone https://github.com/Lien3002/memodual.git
   cd memodual
   ```

2. **Instala las dependencias:**
   ```bash
   npm install
   ```

3. **Inicia el servidor de desarrollo:**
   ```bash
   npm run dev
   ```

4. **Abre tu navegador:**
   Navega a [http://localhost:3000](http://localhost:3000) para ver tu aplicación en funcionamiento.

---

## 📊 Metodología de Repetición Espaciada (SM-2)

MemoDual implementa científicamente el algoritmo **SM-2** para calcular las fechas de repaso. Cuando estudias una flashcard asociada a un nodo, calificas tu nivel de recuerdo en una escala del **0 al 5**:

* **5 (Perfecto):** Recordación instantánea y completa.
* **4 (Correcto):** Recordación exitosa tras un breve esfuerzo.
* **3 (Apenas):** Recordación correcta pero con dificultad considerable.
* **2 (Incorrecto):** Respuesta incorrecta, pero el concepto se siente familiar al revelarlo.
* **1 (Malo):** Respuesta incorrecta, apenas recuerdas haber visto el concepto.
* **0 (Olvido Total):** Sin memoria alguna del concepto.

### Algoritmo de Cálculo:
* Si la calidad de respuesta es **menor a 3**, el intervalo de repaso se reinicia a **1 día** (`interval = 1`) para reforzar el concepto de inmediato.
* Si es exitosa (calidad $\ge$ 3), el intervalo se expande exponencialmente:
  * Primer repaso: 1 día.
  * Segundo repaso: 6 días.
  * Siguientes repasos: $Intervalo(n) = Intervalo(n-1) \times EF$ (Factor de Facilidad).
* El **Factor de Facilidad (EF)** se ajusta en cada respuesta para adaptarse a tu ritmo natural de aprendizaje, reduciéndose en conceptos difíciles y aumentando en los sencillos.

---

## 🔒 Licencia y Seguridad

* **Push Protection Activo:** Las credenciales del Firebase Admin SDK (`*firebase-adminsdk*.json`) y otros archivos de configuración sensible están resguardados bajo reglas estrictas de `.gitignore` para prevenir fugas accidentales de secretos en repositorios públicos.
* **Desarrollado para:** Fines educativos e investigación de metodologías de aprendizaje de alto rendimiento.
