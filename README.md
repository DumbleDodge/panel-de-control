# Panel de control

Dashboard personal autoalojado: acceso rápido a servicios (iframes), telemetría de Proxmox, presupuesto personal y estadísticas de Plex vía Tautulli.

## Desarrollo

```bash
npm install
npm run dev:all   # frontend (Vite) + backend (Express) con recarga en caliente
```

- Frontend: React 19 + Vite + Tailwind v4 + Appica UI.
- Backend: Express (`server/`), persistencia en ficheros JSON bajo `data/` (configurable con `PANEL_DATA_DIR`).

## Producción

```bash
npm run build          # frontend -> dist/
npm run build:server   # backend -> server-dist/
npm start              # sirve dist/ y la API en el mismo puerto (API_PORT, por defecto 3000)
```

## Despliegue

Ver [deploy/README.md](deploy/README.md) para instalarlo en un LXC de Proxmox con `systemd` y un script de actualización de un solo comando, y [docs/deployment.md](docs/deployment.md) para cómo está desplegado ahora mismo (rutas, servicio, dónde viven los datos).
