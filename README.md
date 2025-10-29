# Mi Parada API

Un proyecto de API en TypeScript construido con Node.js y Express.js, siguiendo los principios de Arquitectura Limpia y SOLID.

## 🚀 Características

- **TypeScript**: Soporte completo de TypeScript con verificación estricta de tipos
- **Arquitectura Limpia**: Código organizado siguiendo principios de arquitectura limpia
- **Principios SOLID**: Inyección de dependencias y separación de responsabilidades
- **Express.js**: Framework web rápido y minimalista
- **Seguridad**: Middleware de seguridad integrado (Helmet, CORS)
- **Pruebas**: Framework de testing Jest con soporte para TypeScript
- **Calidad de Código**: ESLint y Prettier para formato y linting de código
- **Configuración de Entorno**: Gestión de configuración basada en entornos

## 📁 Estructura del Proyecto

```
src/
├── config/          # Archivos de configuración
├── middleware/      # Middleware de Express
├── models/          # Entidades de dominio e interfaces
├── routes/          # Definiciones de rutas
├── types/           # Definiciones de tipos TypeScript
├── index.ts         # Punto de entrada de la aplicación
└── server.ts        # Configuración del servidor
```

## 🛠️ Instalación

1. Clonar el repositorio:
```bash
git clone <repository-url>
cd MiParada
```

2. Instalar dependencias:
```bash
npm install
```

3. Copiar variables de entorno:
```bash
cp .env.example .env
```

4. Actualizar el archivo `.env` con tus valores de configuración.

## 🏃‍♂️ Ejecutar la Aplicación

### Modo Desarrollo
```bash
npm run dev
```

### Modo Producción
```bash
npm run build
npm start
```

### Ejecutar Pruebas
```bash
# Ejecutar pruebas
npm test

# Ejecutar pruebas en modo observación
npm run test:watch

# Ejecutar pruebas con cobertura
npm run test:coverage
```

## 📝 Scripts Disponibles

- `npm start`: Iniciar servidor de producción
- `npm run dev`: Iniciar servidor de desarrollo con recarga automática
- `npm run build`: Construir el proyecto
- `npm test`: Ejecutar pruebas
- `npm run test:watch`: Ejecutar pruebas en modo observación
- `npm run test:coverage`: Ejecutar pruebas con reporte de cobertura
- `npm run lint`: Ejecutar ESLint
- `npm run lint:fix`: Ejecutar ESLint con corrección automática
- `npm run format`: Formatear código con Prettier
- `npm run format:check`: Verificar formato del código

## 🔧 Configuración

La aplicación utiliza variables de entorno para la configuración. Consulta `.env.example` para las variables requeridas:

- `NODE_ENV`: Entorno de la aplicación (desarrollo/producción)
- `PORT`: Puerto del servidor (por defecto: 3000)
- `JWT_SECRET`: Clave secreta para tokens JWT
- `DATABASE_URL`: Cadena de conexión a la base de datos (cuando se añada base de datos)

## 🏛️ Guías de Arquitectura

Este proyecto sigue los principios de Arquitectura Limpia y SOLID:

- **Inversión de Dependencias**: Las clases no instancian dependencias directamente
- **Responsabilidad Única**: Cada clase tiene un propósito único y bien definido
- **Abierto/Cerrado**: El código está abierto para extensión, cerrado para modificación
- **Segregación de Interfaces**: Los clientes dependen solo de las interfaces que usan
- **Sustitución de Liskov**: Los objetos son reemplazables con instancias de subtipos

## 📚 Endpoints de la API

### Verificación de Salud
- `GET /health` - Estado de salud de la aplicación
- `GET /api/status` - Estado de la API

### Documentación de la API
Visita `/api` para información básica de la API.

## 🧪 Pruebas

El proyecto utiliza Jest para testing con la siguiente estructura:
- Pruebas unitarias para servicios y utilidades
- Pruebas de integración para endpoints de API
- Reportes de cobertura de pruebas

## 🔒 Seguridad

- **Helmet**: Establece varios headers HTTP para seguridad
- **CORS**: Cross-Origin Resource Sharing configurable
- **Validación de Entrada**: Middleware de validación de peticiones
- **Manejo de Errores**: Manejo centralizado de errores

## 📈 Guías de Desarrollo

- Usar convenciones de nomenclatura descriptivas y consistentes
- Estructurar paquetes por funcionalidad, no por capa
- Preferir composición sobre herencia
- Evitar métodos largos y lógica profundamente anidada
- Seguir las mejores prácticas de TypeScript
- Escribir pruebas para toda la lógica de negocio

## 🤝 Contribuir

1. Hacer fork del repositorio
2. Crear una rama de característica: `git checkout -b feature/nueva-caracteristica`
3. Hacer cambios y escribir pruebas
4. Ejecutar linting y pruebas: `npm run lint && npm test`
5. Confirmar cambios: `git commit -m "Añadir nueva característica"`
6. Empujar a la rama: `git push origin feature/nueva-caracteristica`
7. Crear un Pull Request

## 📄 Licencia

Este proyecto está licenciado bajo la Licencia MIT - ver el archivo LICENSE para más detalles.

## 🛠️ Stack Tecnológico

- **Runtime**: Node.js
- **Lenguaje**: TypeScript
- **Framework**: Express.js
- **Pruebas**: Jest
- **Linting**: ESLint
- **Formato**: Prettier
- **Herramienta de Construcción**: Compilador de TypeScript

---

Hecho con ❤️ por el equipo de Mi Parada