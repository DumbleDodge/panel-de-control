# Despliegue en un LXC de Proxmox

Pensado para un LXC dedicado (Debian/Ubuntu), igual que el resto de servicios del clúster.

## Primera instalación

1. Crea un LXC (Debian 12 o Ubuntu 24.04, sin privilegios, 1 vCPU / 512 MB suele sobrar).
2. Instala Node.js 22 y git:
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
   apt install -y nodejs git
   ```
3. Crea el usuario de servicio y clona el repo:
   ```bash
   useradd -r -m -d /opt/panel-de-control -s /usr/sbin/nologin panel
   git clone https://github.com/<tu-usuario>/panel-de-control.git /opt/panel-de-control
   chown -R panel:panel /opt/panel-de-control
   ```
4. Instala dependencias y compila (como el usuario `panel` o con `su panel -c`):
   ```bash
   cd /opt/panel-de-control
   su panel -c "npm ci"
   su panel -c "npm run build"
   su panel -c "npm run build:server"
   ```
5. Instala el servicio systemd:
   ```bash
   cp deploy/panel.service /etc/systemd/system/panel.service
   systemctl daemon-reload
   systemctl enable --now panel
   ```
6. El panel queda escuchando en el puerto 3000 (`http://<ip-del-lxc>:3000`).

## Actualizar

Desde el LXC, como root (o con sudo):

```bash
cd /opt/panel-de-control
./deploy/update.sh
```

Eso hace `git pull`, reinstala dependencias, recompila frontend y backend, y reinicia el servicio. Si `update.sh` no tiene permisos de ejecución, dale una vez con `chmod +x deploy/update.sh`.

Los datos (`data/`, presupuesto, configuración de Proxmox/Tautulli) viven fuera del código y no se tocan al actualizar.
