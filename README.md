# Tormenta de Facha

App Android para salir a pescar en el Río de la Plata. Junta en una sola pantalla los datos que
se miran antes de salir (marea, viento, luna y pronóstico) y registra el recorrido de cada salida
con GPS.

## Funcionalidades

- **Inicio:** marea del día (pleamares y bajamares), fase lunar, viento mínimo y máximo con su
  dirección, y un puntaje de pique que combina luna, viento, marea y presión, con el detalle de cada factor.
- **Clima:** pronóstico de los próximos días con viento por hora, curva de marea, presión
  atmosférica con tendencia y períodos solunares (mayores y menores).
- **Mapas:** mapa náutico con capas satelital, batimetría (ESRI Ocean) y balizamiento
  (OpenSeaMap), mapa del tiempo con viento, lluvia y olas, y descarga de zonas para usar sin señal.
- **Spots:** lugares de pesca guardados en el mapa, clasificados por tipo.
- **Salidas:** registro de la ruta con GPS (distancia, duración y velocidad), capturas por especie
  y exportación del recorrido en GPX.
- **Ubicación:** buscador de ciudades y lugares guardados; todos los datos se recalculan para el
  punto elegido.
- **Actualizaciones:** la app consulta `version.json` al abrirse y ofrece instalar la versión nueva.

## Tecnologías

| Área | Herramientas |
| --- | --- |
| Interfaz | React 19, TypeScript, Tailwind CSS 4 |
| Build | Vite |
| Android | Capacitor 8 (geolocalización, sistema de archivos) |
| Mapas | Leaflet, OpenStreetMap, ESRI, OpenSeaMap |
| Datos | Open-Meteo (pronóstico, marea, geocodificación), Windy (mapa del tiempo) |

No hay backend ni cuentas: los datos de las salidas y los spots se guardan en el teléfono y
todas las APIs que usa son públicas y sin clave.

## Estructura

```text
src/
├── screens/      Pantallas principales (clima, mapas, salidas, tracker)
├── components/   Componentes de interfaz reutilizables
├── hooks/        Consumo de APIs y estado (marea, viento, GPS, ubicación)
├── lib/          Lógica de dominio: luna, solunar, puntaje de pesca, tracks, spots
└── data/         Ubicaciones predefinidas
android/          Proyecto nativo generado por Capacitor
scripts/          Generación de íconos
```

## Desarrollo

Requisitos: Node.js 20 o superior y, para compilar el APK, Android Studio.

```bash
npm install
npm run dev          # servidor local con recarga en caliente
npm run lint
npm run build        # chequeo de tipos y build de producción
```

### Compilar para Android

```bash
npm run build
npx cap sync android
npx cap open android # compilar y firmar desde Android Studio
```

### Generar íconos

Para actualizar los recursos de Android, ejecutá `node scripts/generar-iconos.mjs ruta/al/icono.png` desde la raíz del proyecto.

## Descarga

Las versiones compiladas están en [Releases](https://github.com/luccaOpro/app-pesca/releases).

---

Proyecto personal de [Lucca](https://github.com/luccaOpro).
