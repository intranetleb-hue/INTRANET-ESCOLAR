# INTRANET 03 - Plataforma de Gestión Escolar

## ¿Qué es este proyecto?

**INTRANET 03** es una aplicación web diseñada para la gestión interna de información escolar. Su objetivo es centralizar y visualizar datos clave de los estudiantes para facilitar el trabajo de equipos directivos, psicólogos, orientadores, asistentes sociales, equipos PIE y profesores jefes.

La plataforma permite visualizar métricas importantes, buscar perfiles de estudiantes, analizar historiales académicos y de asistencia, y gestionar el acceso de usuarios con distintos niveles de permiso.

## Características Principales

*   **Panel Principal (Dashboard):** Muestra métricas clave en tiempo real como matrícula inicial, matrícula actual, retiros, cupos disponibles, etc.
*   **Buscador de Estudiantes:** Permite encontrar rápidamente a un estudiante por su nombre, RUT o curso.
*   **Perfil del Estudiante:** Una vista detallada de cada estudiante que incluye:
    *   Información personal y de contacto.
    *   Historial académico con calificaciones y gráficos de rendimiento.
    *   Registro de asistencia, atrasos y justificativos.
    *   Sección para entrevistas psicosociales y de asistencia social.
*   **Análisis Estadístico:** Herramientas para visualizar el rendimiento por curso y por nivel a lo largo de los años.
*   **Gestión de Datos:** Permite cargar y actualizar la base de datos de estudiantes a través de archivos Excel.
*   **Gestión de Usuarios:** Un panel de administrador para crear, editar y eliminar usuarios, asignando roles y permisos específicos para cada vista.
*   **Exportación de Informes:** Genera informes en formato PDF y Excel para la mayoría de las vistas de datos.

## ¿Cómo funciona? (Explicación Sencilla)

Esta es una aplicación web moderna que funciona directamente en el navegador (como Google Chrome, Firefox, etc.) sin necesidad de instalar programas complejos en un servidor.

*   **Tecnología Principal:** Está construida con **React** y **TypeScript**, que son tecnologías estándar para crear interfaces de usuario interactivas.
*   **Estilos y Apariencia:** Utiliza **Tailwind CSS**, lo que permite un diseño limpio y adaptable a diferentes tamaños de pantalla (computadores, tablets).
*   **Gráficos:** Los gráficos son generados con la librería **Recharts**.
*   **Dependencias:** En lugar de un proceso de instalación tradicional, la aplicación carga estas tecnologías directamente desde internet a través de `esm.sh` (un servicio rápido para cargar librerías). Esto simplifica enormemente su despliegue.

## ¿Cómo usar o desplegar?

El despliegue de esta aplicación es muy sencillo:

1.  **Copia todos los archivos** de este proyecto (el `index.html`, las carpetas `components`, `data`, etc.) a una carpeta en un servidor web.
2.  **¡Listo!** Al acceder al archivo `index.html` desde un navegador, la aplicación se cargará y funcionará automáticamente. No se requiere ningún paso de "compilación" o "instalación".

---
