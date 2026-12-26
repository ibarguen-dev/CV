# Hermes CV

Hermes CV es una aplicación web para crear hojas de vida profesionales directamente desde el navegador. Permite elegir una plantilla, completar el CV por secciones, importar información existente, revisar los cambios en una vista previa en vivo y exportar el resultado a PDF.

La aplicación funciona sin registro y prioriza la privacidad: el CV se procesa y almacena localmente en el navegador, sin depender de un backend propio.

## Funcionalidades principales

- Editor de CV con vista previa actualizada en tiempo real.
- 15 plantillas profesionales con estilos clásicos, modernos, minimalistas, formales y coloridos.
- Secciones para datos personales, resumen profesional, experiencia, educación, proyectos, habilidades, idiomas, referencias y certificaciones.
- Importación de CV desde PDF, Word (`.docx`), texto (`.txt`) y Markdown (`.md`).
- Carga, validación y compresión de fotografía de perfil.
- Guardado automático en `localStorage` y opción para borrar la información guardada.
- Exportación a PDF visual, conservando el diseño de la plantilla, o a PDF de texto seleccionable.
- Asistencia de IA local para mejorar textos, sugerir habilidades, extraer datos importados y analizar la compatibilidad ATS.
- Diseño responsive para ordenadores, tabletas y dispositivos móviles.

## Privacidad

Los datos se almacenan únicamente en el navegador bajo la clave `hermes-cv-v1`. El guardado es automático después de los cambios y los datos caducan tras tres días sin actualizaciones. Los archivos importados se leen localmente y no se envían a un servidor.

Las funciones de IA usan la API integrada del navegador cuando está disponible; no requieren una API externa configurada por el proyecto.

## Tecnologías

- Angular 22 y TypeScript 6
- Angular Router, Forms y RxJS
- Tailwind CSS 4 mediante PostCSS
- jsPDF y html2canvas-pro para generar PDF
- PDF.js para leer documentos PDF
- Vitest para pruebas unitarias
- API `LanguageModel` del navegador para IA local, cuando es compatible

## Requisitos

- Node.js compatible con Angular 22.
- npm 11 o una versión compatible.
- Navegador moderno.
- Navegador Chromium compatible para las funciones opcionales de IA local.

## Instalación y ejecución

```bash
npm install
npm start
```

Abre [http://localhost:4200/](http://localhost:4200/) en el navegador.

## Comandos disponibles

| Comando | Descripción |
| --- | --- |
| `npm start` | Inicia el servidor de desarrollo. |
| `npm run build` | Genera la compilación de producción en `dist/`. |
| `npm run watch` | Compila continuamente en modo desarrollo. |
| `npm test` | Ejecuta las pruebas unitarias con Vitest. |

## Rutas

| Ruta | Descripción |
| --- | --- |
| `/` | Página principal y acceso a las plantillas. |
| `/templates` | Galería de plantillas con búsqueda y filtros. |
| `/cv` | Editor de hoja de vida y vista previa. |
| `/terminos-y-condiciones` | Términos y condiciones. |
| `/politica-de-privacidad` | Política de privacidad. |

## Arquitectura

```text
src/app/
├── core/
│   ├── service/       Servicios de almacenamiento, importación, IA, PDF e impresión
│   └── utils/         Lectores, validadores, parsers y utilidades
├── features/
│   ├── landing/       Página principal
│   ├── templates/     Galería de plantillas
│   ├── editor/        Editor y vista previa
│   └── legal/         Páginas legales
└── shared/
    ├── components/    Componentes reutilizables del CV
    ├── model/         Modelos de datos y plantillas
    └── ui/            Componentes básicos de interfaz
```

El proyecto utiliza componentes standalone y carga diferida de las funcionalidades principales mediante Angular Router. Los servicios centrales coordinan el almacenamiento, la importación, la generación de PDF y las funciones de IA.

## Pruebas

La suite incluye pruebas para componentes, servicios, almacenamiento, importación de archivos, PDF, procesamiento de texto y asistencia de IA.

```bash
npm test
```
