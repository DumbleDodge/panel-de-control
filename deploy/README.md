# Despliegue en un LXC de Proxmox

Pensado para un LXC dedicado (Debian/Ubuntu), igual que el resto de servicios del clúster.

## Primera instalación

1. Crea un LXC (Debian 12 o Ubuntu 24.04, sin privilegios, 1 vCPU / 512 MB suele sobrar).

2. Instala Node.js 22 y git:
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
   apt install -y nodejs git
   ```

3. Genera un token de acceso, porque el repo es privado y `git clone`/`git pull` piden autenticación (la contraseña normal de GitHub ya no vale):
   - En GitHub: **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**.
   - Repository access: *Only select repositories* → `panel-de-control`.
   - Permissions → Repository permissions → **Contents: Read-only**.
   - Genera el token y cópialo (empieza por `github_pat_...`) — solo se muestra una vez.

4. Crea el usuario de servicio y clona el repo como ese usuario, para que el token quede guardado en su home:
   ```bash
   useradd -r -m -d /opt/panel-de-control -s /bin/bash panel
   chown panel:panel /opt/panel-de-control
   su panel -c "git config --global credential.helper store"
   su panel -c "git clone https://github.com/<tu-usuario>/panel-de-control.git /opt/panel-de-control"
   ```
   Al clonar pedirá usuario y contraseña: usuario = tu usuario de GitHub, contraseña = el token del paso 3. Con `credential.helper store` ya configurado antes del clone, git lo recuerda en `~panel/.git-credentials` y las actualizaciones siguientes no lo vuelven a pedir.

5. Instala dependencias y compila:
   ```bash
   cd /opt/panel-de-control
   su panel -c "cd /opt/panel-de-control && npm ci && npm run build && npm run build:server"
   ```

6. Instala el servicio systemd:
   ```bash
   cp deploy/panel.service /etc/systemd/system/panel.service
   systemctl daemon-reload
   systemctl enable --now panel
   ```

7. El panel queda escuchando en el puerto 3000 (`http://<ip-del-lxc>:3000`).

## Actualizar

Desde el LXC, como root:

```bash
cd /opt/panel-de-control
./deploy/update.sh
```

Eso hace `git pull`, reinstala dependencias, recompila frontend y backend, y reinicia el servicio (internamente usa `su panel` para todo salvo el reinicio del servicio, así los ficheros siguen siendo del usuario correcto). Si `update.sh` no tiene permisos de ejecución, dale una vez con `chmod +x deploy/update.sh`.

Los datos (`data/`, presupuesto, configuración de Proxmox/Tautulli) viven fuera del código y no se tocan al actualizar.
