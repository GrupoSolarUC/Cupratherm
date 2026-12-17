# CupraTherm

Sitio del proyecto CupraTherm de Grupo Solar UC. Describe la tecnología, el banco de ensayos, la instrumentación y la investigación asociada.

## Vista estática y GitHub Pages

Sirve la raíz de este repositorio como sitio estático. Los recursos usan rutas relativas para funcionar bajo el subdirectorio de GitHub Pages.

Para integrar el dashboard en GitHub Pages, inicia el dashboard existente en un servidor con HTTPS e indica su URL en `js/dashboard-config.js`. El servidor del dashboard debe permitir que el dominio de la web lo inserte en un iframe. Con la URL vacía, la página muestra un aviso de disponibilidad. GitHub Pages sirve HTML, CSS y JavaScript, mientras que la aplicación Dash requiere un proceso Python.

## Sitio y dashboard en un mismo servidor

En el entorno Python del dashboard existente, define `CUPRATHERM_DASH_APP` con la ruta de `dashboard_v3.py`. Conserva su carpeta `assets` junto al script. El dashboard lee `EXCEL_FOLDER` y `RADTES_FOLDER` según su configuración habitual. Para una instancia pública, apunta esas variables a carpetas que contengan únicamente los ensayos aprobados para publicación.

Desde la raíz del sitio ejecuta `python deploy/serve.py` y abre `http://127.0.0.1:8050/`. La web carga Dash en `/ensayos/` y reutiliza sus filtros, gráficos y callbacks. Para producción, usa un servidor WSGI que ejecute la fábrica `deploy.serve:create_app` con HTTPS.

## Créditos

Las imágenes, gráficos y material visual del sitio pertenecen a Grupo Solar UC, Pontificia Universidad Católica de Chile. Su reproducción, distribución o uso fuera del contexto de CupraTherm requiere autorización expresa del grupo.

## Modelo 3D del piloto experimental

El visor en `modelo-3d/index.html` incluye Three.js localmente y se integra mediante iframe. Requiere WebGL para la interacción y no requiere CDN ni servidor Python. Las vistas estáticas sirven de respaldo. La geometría es aproximada y permite exportación OBJ; revisar su alcance de divulgación antes de publicar.
