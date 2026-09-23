# Cómo está desplegado este panel

Referencia de cómo vive el panel en producción ahora mismo: dónde están los ficheros, qué proceso lo sirve y cómo se actualiza. Para los pasos de instalación desde cero, ver [deploy/README.md](../deploy/README.md).

## Resumen

| | |
|---|---|
| Dónde | LXC dedicado en Proxmox (`CT130`, nodo `pve`) |
| IP | `192.168.1.130` (estática) |
| Puerto | `3000` → `http://192.168.1.130:3000` |
| SO del LXC | Debian 12 |
| Proceso | `systemd` unit `panel`, ejecuta `node server-dist/index.js` |
| Usuario del servicio | `panel` (no root) |
| Código fuente | clonado de [github.com/DumbleDodge/panel-de-control](https://github.com/DumbleDodge/panel-de-control) (privado) |

El backend Express sirve tanto la API (`/api/...`) como el frontend ya compilado (`dist/`) en el mismo puerto — no hace falta nginx ni un reverse proxy delante.

## Mapa de directorios dentro del LXC

```
/opt/panel-de-control/        ← código del repo (home del usuario "panel")
├── data/                     ← TODOS los datos reales (nunca se tocan al actualizar)
│   ├── budget.json
│   ├── notes.json
│   ├── scripts.json
│   ├── proxmox-config.json
│   └── tautulli-config.json
├── dist/                     ← frontend compilado (npm run build)
├── server-dist/               ← backend compilado (npm run build:server)
├── node_modules/
├── deploy/
│   ├── panel.service          ← copiado a /etc/systemd/system/panel.service
│   └── update.sh
└── ... (resto del repo: src/, server/, package.json, etc.)

/home/panel/                  ← home real del usuario panel (separado a propósito)
├── .git-credentials           ← token de GitHub guardado aquí (credential.helper store)
└── .gitconfig

/etc/systemd/system/panel.service   ← copia de deploy/panel.service, instalada en el sistema
```

**Por qué `/home/panel` está separado de `/opt/panel-de-control`:** al principio el usuario `panel` tenía su home *dentro* de `/opt/panel-de-control`, y `git clone` fallaba porque esa carpeta nunca estaba realmente vacía (`.gitconfig`/`.git-credentials` ya vivían ahí). Se corrigió moviendo el home a `/home/panel`, dejando `/opt/panel-de-control` solo para el código.

## El servicio systemd

Fichero: [deploy/panel.service](../deploy/panel.service), instalado como `/etc/systemd/system/panel.service`.

```ini
[Service]
WorkingDirectory=/opt/panel-de-control
Environment=PANEL_DATA_DIR=/opt/panel-de-control/data
Environment=API_PORT=3000
ExecStart=/usr/bin/node server-dist/index.js
User=panel
Restart=on-failure
```

- `PANEL_DATA_DIR` le dice al backend dónde leer/escribir los ficheros JSON de `data/` (si no se pusiera, usaría `./data` relativo al directorio de trabajo, que en este caso es lo mismo, pero se fija explícitamente).
- `Restart=on-failure`: si el proceso Node muere, systemd lo vuelve a levantar solo.
- Corre como `panel`, nunca como root.

Comandos útiles:

```bash
systemctl status panel      # ¿está corriendo?
systemctl restart panel     # reiniciar a mano
journalctl -u panel -f      # logs en vivo
```

## Dónde viven los datos

Todo lo que se guarda desde la web vive en `/opt/panel-de-control/data/`, como ficheros JSON planos con escritura atómica (se escribe a un `.tmp` y se renombra, para minimizar el riesgo de corrupción si el proceso muere a mitad de escritura):

| Fichero | Qué guarda |
|---|---|
| `budget.json` | Presupuesto: ahorros, inversiones, transacciones, sueldo/tarjeta comida mensual |
| `notes.json` | Notas y tareas de la pestaña Notas |
| `scripts.json` | Scripts configurados (Cardmarket → Telegram), incluido el histórico de precios de cada producto |
| `proxmox-config.json` | Host, puerto y token API de Proxmox |
| `tautulli-config.json` | URL y API key de Tautulli |

Este directorio **nunca se toca** al actualizar (`update.sh` no lo borra ni lo sobrescribe) y **no está en git** (`.gitignore` lo excluye a propósito — nunca se sube al repo).

**Lo que NO vive en `data/`:** la lista de servicios/atajos de la barra lateral, los grupos, el tema claro/oscuro y el estado de la barra lateral colapsada viven en el `localStorage` del navegador de quien los configuró — son por-dispositivo, no por-servidor. Por eso el export/import de Ajustes también copia esto aparte (ver más abajo).

## Copias de seguridad y migración de datos

Ajustes → **Copia de seguridad** exporta un backup (JSON) con el presupuesto, notas, servicios y grupos, descargable desde el navegador. Sirve para mover datos entre instalaciones (p. ej. de tu PC de desarrollo a este LXC) sin tocar ficheros a mano. No incluye credenciales (Proxmox/Tautulli/scripts) — esas se vuelven a introducir a mano por seguridad.

## Acceso al repo privado

El repo es privado, así que el `git pull` necesita autenticarse. Se resolvió con un **Personal Access Token de GitHub** (fine-grained, solo lectura sobre este repo), guardado una vez con:

```bash
su panel -c "git config --global credential.helper store"
```

Eso escribe el token en `/home/panel/.git-credentials` (texto plano, pero solo legible por `panel`/root en este LXC). Mientras ese fichero exista, `git pull` no vuelve a pedir credenciales. Si el token se revoca o caduca, hay que repetir el paso de guardarlo con uno nuevo (ver [deploy/README.md](../deploy/README.md)).

## Cómo actualizar

```bash
cd /opt/panel-de-control
./deploy/update.sh
```

Qué hace exactamente [deploy/update.sh](../deploy/update.sh), paso a paso:

1. Se mueve al directorio del repo.
2. Como usuario `panel` (nunca como root, para que los ficheros generados sigan siendo suyos):
   - `git pull --ff-only` — trae el código nuevo. Si hubiera conflictos o commits locales, falla en vez de forzar nada.
   - `npm ci` — reinstala dependencias exactas según `package-lock.json`.
   - `npm run build` — recompila el frontend a `dist/`.
   - `npm run build:server` — recompila el backend a `server-dist/`.
   - `systemctl restart panel` — reinicia el servicio (esta parte sí como root, porque `panel` no tiene permiso para tocar systemd).
3. Imprime `Panel actualizado y reiniciado.` si todo fue bien.

Si el script no tiene permisos de ejecución (`Permission denied`), es la primera vez que se usa en ese LXC — dale una vez con `chmod +x deploy/update.sh`.

`update.sh` nunca toca `data/`, así que presupuesto, notas y scripts sobreviven a cualquier actualización.
