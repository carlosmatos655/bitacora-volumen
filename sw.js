/* Service worker de la Bitácora: permite abrir la app sin internet.
   build_app.py genera sw.js a partir de este archivo (reemplaza la versión y la lista de imágenes).
   Nunca toca Supabase: los datos los maneja la app. */
const VERSION = "c6bd1a7ab621";
const ASSETS = ["manifest.json", "icon-180.png", "icon-512.png", "assets/cuadriceps.webp", "assets/cuerpo.webp", "assets/demo-balanceo-pierna-a.webp", "assets/demo-balanceo-pierna-b.webp", "assets/demo-bisagra-palo-a.webp", "assets/demo-bisagra-palo-b.webp", "assets/demo-circulos-brazos-a.webp", "assets/demo-circulos-brazos-b.webp", "assets/demo-colgarse-barra-a.webp", "assets/demo-colgarse-barra-b.webp", "assets/demo-curl-barra-a.webp", "assets/demo-curl-barra-b.webp", "assets/demo-curl-femoral-acostado-a.webp", "assets/demo-curl-femoral-acostado-b.webp", "assets/demo-curl-femoral-sentado-a.webp", "assets/demo-curl-femoral-sentado-b.webp", "assets/demo-curl-inclinado-a.webp", "assets/demo-curl-inclinado-b.webp", "assets/demo-curl-martillo-a.webp", "assets/demo-curl-martillo-b.webp", "assets/demo-deslizamiento-pared-a.webp", "assets/demo-deslizamiento-pared-b.webp", "assets/demo-dominadas-a.webp", "assets/demo-dominadas-b.webp", "assets/demo-elevaciones-laterales-a.webp", "assets/demo-elevaciones-laterales-b.webp", "assets/demo-equilibrio-una-pierna-a.webp", "assets/demo-equilibrio-una-pierna-b.webp", "assets/demo-estocada-rotacion-a.webp", "assets/demo-estocada-rotacion-b.webp", "assets/demo-extension-cuadriceps-a.webp", "assets/demo-extension-cuadriceps-b.webp", "assets/demo-face-pull-a.webp", "assets/demo-face-pull-b.webp", "assets/demo-flexion-escapular-a.webp", "assets/demo-flexion-escapular-b.webp", "assets/demo-hip-thrust-a.webp", "assets/demo-hip-thrust-b.webp", "assets/demo-jalon-pecho-a.webp", "assets/demo-jalon-pecho-b.webp", "assets/demo-libro-abierto-a.webp", "assets/demo-libro-abierto-b.webp", "assets/demo-pallof-press-a.webp", "assets/demo-pallof-press-b.webp", "assets/demo-peso-muerto-rumano-a.webp", "assets/demo-peso-muerto-rumano-b.webp", "assets/demo-prensa-a.webp", "assets/demo-prensa-b.webp", "assets/demo-press-banca-a.webp", "assets/demo-press-banca-b.webp", "assets/demo-press-inclinado-mancuernas-a.webp", "assets/demo-press-inclinado-mancuernas-b.webp", "assets/demo-press-inclinado-smith-a.webp", "assets/demo-press-inclinado-smith-b.webp", "assets/demo-press-militar-mancuernas-a.webp", "assets/demo-press-militar-mancuernas-b.webp", "assets/demo-press-pecho-maquina-a.webp", "assets/demo-press-pecho-maquina-b.webp", "assets/demo-puente-gluteo-a.webp", "assets/demo-puente-gluteo-b.webp", "assets/demo-remate-banda-a.webp", "assets/demo-remate-banda-b.webp", "assets/demo-remo-pecho-apoyado-a.webp", "assets/demo-remo-pecho-apoyado-b.webp", "assets/demo-remo-polea-baja-a.webp", "assets/demo-remo-polea-baja-b.webp", "assets/demo-remo-unilateral-a.webp", "assets/demo-remo-unilateral-b.webp", "assets/demo-rotacion-externa-a.webp", "assets/demo-rotacion-externa-b.webp", "assets/demo-rotacion-externa-banda-a.webp", "assets/demo-rotacion-externa-banda-b.webp", "assets/demo-rotacion-interna-banda-a.webp", "assets/demo-rotacion-interna-banda-b.webp", "assets/demo-salto-aterrizaje-a.webp", "assets/demo-salto-aterrizaje-b.webp", "assets/demo-sentadilla-a.webp", "assets/demo-sentadilla-b.webp", "assets/demo-sentadilla-isometrica-pared-a.webp", "assets/demo-sentadilla-isometrica-pared-b.webp", "assets/demo-sentadilla-peso-corporal-a.webp", "assets/demo-sentadilla-peso-corporal-b.webp", "assets/demo-separacion-banda-a.webp", "assets/demo-separacion-banda-b.webp", "assets/demo-talon-una-pierna-a.webp", "assets/demo-talon-una-pierna-b.webp", "assets/demo-talones-de-pie-a.webp", "assets/demo-talones-de-pie-b.webp", "assets/demo-talones-sentado-a.webp", "assets/demo-talones-sentado-b.webp", "assets/demo-triceps-polea-a.webp", "assets/demo-triceps-polea-b.webp", "assets/demo-triceps-sobre-cabeza-a.webp", "assets/demo-triceps-sobre-cabeza-b.webp", "assets/demo-y-t-banda-a.webp", "assets/demo-y-t-banda-b.webp", "assets/demo-zancada-bulgara-a.webp", "assets/demo-zancada-bulgara-b.webp", "assets/descanso.webp", "assets/empuje.webp", "assets/medidas.webp", "assets/nutricion.webp", "assets/posterior.webp", "assets/tiron.webp", "assets/torso.webp", "assets/voley.webp"];
const APP = "bitacora-app", LIB = "bitacora-lib";
const LIB_SB = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";
const FUENTES = "https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800&family=Barlow:wght@400;500;600&display=swap";
const EXTERNOS = ["cdn.jsdelivr.net", "fonts.googleapis.com", "fonts.gstatic.com"];
const externo = u => new Request(u, {mode: "cors", credentials: "omit"});

async function guardar(cache, clave, req) {
  const res = await fetch(req);
  if (!res.ok) throw new Error(res.status + " " + clave);
  await cache.put(clave, res.clone());
  return res;
}

self.addEventListener("install", e => e.waitUntil((async () => {
  const app = await caches.open(APP), lib = await caches.open(LIB);
  // Imprescindible: si algo de esto falla, no se instala y se reintenta en la próxima visita.
  await Promise.all([guardar(app, "./", new Request("./", {cache: "no-cache"})), guardar(lib, LIB_SB, externo(LIB_SB))]);
  // Imágenes, íconos y fuentes: se baja lo que falte; un fallo suelto no impide abrir sin internet.
  await Promise.allSettled([
    ...ASSETS.map(async a => (await app.match(a)) || guardar(app, a, a)),
    (async () => {
      const css = await (await guardar(lib, FUENTES, externo(FUENTES))).text();
      await Promise.allSettled([...css.matchAll(/url\((https:[^)]+)\)/g)].map(async ([, u]) => (await lib.match(u)) || guardar(lib, u, externo(u))));
    })()
  ]);
  await self.skipWaiting();
})()));

self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith("bitacora-") && k !== APP && k !== LIB) await caches.delete(k);
  await self.clients.claim();
})()));

/* La página: primero internet (así llega la versión nueva); si tarda más de 3 s o no hay señal, la copia guardada. */
async function pagina(e) {
  const app = await caches.open(APP);
  const red = guardar(app, "./", new Request("./", {cache: "no-cache"}));
  e.waitUntil(red.catch(() => {}));
  const copia = await app.match("./");
  if (!copia) return red;
  return Promise.race([red.catch(() => copia), new Promise(r => setTimeout(() => r(copia), 3000))]);
}
/* Lo demás: la copia al instante, y se actualiza por detrás. */
async function recurso(e, nombre, clave, req) {
  const cache = await caches.open(nombre), copia = await cache.match(clave), red = guardar(cache, clave, req);
  if (!copia) return red;
  e.waitUntil(red.catch(() => {}));
  return copia.clone();
}

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const u = new URL(e.request.url), base = new URL("./", self.location);
  if (e.request.mode === "navigate") {
    if (u.origin === base.origin && [base.pathname, base.pathname + "index.html"].includes(u.pathname)) e.respondWith(pagina(e));
  } else if (EXTERNOS.includes(u.hostname)) e.respondWith(recurso(e, LIB, u.href, externo(u.href)));
  else if (u.origin === base.origin && ASSETS.includes(u.pathname.slice(base.pathname.length))) e.respondWith(recurso(e, APP, u.origin + u.pathname, e.request));
});
