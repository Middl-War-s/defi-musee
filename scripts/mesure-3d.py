"""Mesure de la visite 3D (étape 1 : mesure seulement, l'application n'est pas modifiée).

Depuis l'accueil, clique sur « Visite 3D » et mesure :
  - (a) le premier affichage de la zone 3D,
  - (b) le hall visible (l'écran de chargement a disparu),
  - (c) la latence entre une touche fléchée et le premier changement de la caméra,
  - la liste des fichiers chargés après le clic, et au chargement direct de /musee,
  - les images par seconde, les appels de dessin et les triangles, dans le hall et dans une salle.

Usage :
  python scripts/mesure-3d.py --url http://localhost:3001 --sortie mesures.json

Dépendances : playwright (Python) avec Chrome installé (channel « chrome »).
Les images par seconde mesurées sur un rendu logiciel ne valent pas les fps réels.
Les délais de test (attente entre deux actions) ne sont pas des délais de l'application.
"""

import argparse
import json
import time

from playwright.sync_api import sync_playwright

PROBE = """
(() => {
  const perf = { frames: 0, draws: 0, tris: 0, texUploads: 0, texBytes: 0, geoUploads: 0, viewChanges: 0, viewSum: null, programmes: 0, compilationMs: 0 };
  window.__perf = perf;
  const TRIANGLE_MODES = [4, 5, 6];
  const wrap = (proto) => {
    const drawElements = proto.drawElements;
    proto.drawElements = function (mode, count) {
      perf.draws++;
      if (TRIANGLE_MODES.includes(mode)) perf.tris += count / 3;
      return drawElements.apply(this, arguments);
    };
    const drawArrays = proto.drawArrays;
    proto.drawArrays = function (mode, first, count) {
      perf.draws++;
      if (TRIANGLE_MODES.includes(mode)) perf.tris += count / 3;
      return drawArrays.apply(this, arguments);
    };
    const drawElementsInstanced = proto.drawElementsInstanced;
    if (drawElementsInstanced) {
      proto.drawElementsInstanced = function (mode, count, type, offset, instances) {
        perf.draws++;
        if (TRIANGLE_MODES.includes(mode)) perf.tris += (count / 3) * instances;
        return drawElementsInstanced.apply(this, arguments);
      };
    }
    const countUpload = (args, w, h) => {
      perf.texUploads++;
      perf.texBytes += (w || 0) * (h || 0) * 4;
    };
    const texImage2D = proto.texImage2D;
    proto.texImage2D = function () {
      const args = arguments;
      const src = args[args.length - 1];
      let w = args[3], h = args[4];
      if (src && typeof src === "object" && "width" in src) { w = src.width; h = src.height; }
      countUpload(args, w, h);
      return texImage2D.apply(this, arguments);
    };
    const texSubImage2D = proto.texSubImage2D;
    proto.texSubImage2D = function () {
      const args = arguments;
      const src = args[args.length - 1];
      let w = args[4], h = args[5];
      if (src && typeof src === "object" && "width" in src) { w = src.width; h = src.height; }
      countUpload(args, w, h);
      return texSubImage2D.apply(this, arguments);
    };
    const bufferData = proto.bufferData;
    proto.bufferData = function () {
      perf.geoUploads++;
      return bufferData.apply(this, arguments);
    };
  };
  // Les uniformes sont nommés pour repérer la matrice de vue, qui ne change que si la caméra bouge.
  const names = new WeakMap();
  const getUniformLocation = WebGL2RenderingContext.prototype.getUniformLocation;
  WebGL2RenderingContext.prototype.getUniformLocation = function (program, name) {
    const location = getUniformLocation.call(this, program, name);
    if (location && typeof location === "object") names.set(location, name);
    return location;
  };
  const uniformMatrix4fv = WebGL2RenderingContext.prototype.uniformMatrix4fv;
  WebGL2RenderingContext.prototype.uniformMatrix4fv = function (location, transpose, value) {
    if (names.get(location) === "viewMatrix") {
      let sum = 0;
      for (let i = 0; i < value.length; i++) sum += value[i] * (i + 1);
      if (sum !== perf.viewSum) { perf.viewSum = sum; perf.viewChanges++; }
    }
    return uniformMatrix4fv.apply(this, arguments);
  };
  // Compilation des programmes de shaders : nombre, et temps passé dans le navigateur à les lier.
  const linkProgram = WebGL2RenderingContext.prototype.linkProgram;
  WebGL2RenderingContext.prototype.linkProgram = function () {
    perf.programmes++;
    const start = performance.now();
    const result = linkProgram.apply(this, arguments);
    perf.compilationMs += performance.now() - start;
    return result;
  };
  const getProgramParameter = WebGL2RenderingContext.prototype.getProgramParameter;
  WebGL2RenderingContext.prototype.getProgramParameter = function (program, pname) {
    const start = performance.now();
    const result = getProgramParameter.apply(this, arguments);
    if (pname === 0x8b82) perf.compilationMs += performance.now() - start; // LINK_STATUS
    return result;
  };
  wrap(WebGL2RenderingContext.prototype);
  const tick = () => { perf.frames++; requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
})();
"""

REGION_JS = "() => !!document.querySelector('[role=region][aria-label=\"Visite 3D du musée\"]')"
HALL_READY_JS = "() => !!document.querySelector('[role=region][aria-label=\"Visite 3D du musée\"]') && ![...document.querySelectorAll('[role=status]')].some((e) => e.innerText.includes('Chargement du musée'))"
LABEL_JS = "() => { const s = document.querySelector('p.inline-block strong'); return s ? s.innerText : null }"
LEFT_ROOM_JS = "() => { const s = document.querySelector('p.inline-block strong'); return !!s && !s.innerText.startsWith('Salle') }"
SNAP_JS = "() => JSON.parse(JSON.stringify(window.__perf))"
RESET_JS = "() => { const p = window.__perf; for (const k of Object.keys(p)) if (typeof p[k] === 'number') p[k] = 0; return true; }"
VIEW_CHANGES_JS = "() => window.__perf.viewChanges"


def now() -> float:
    return time.perf_counter()


def compile_snapshot(page) -> dict:
    """Programmes de shaders compilés et temps passé à les lier, depuis le chargement de la page."""
    snap = page.evaluate(SNAP_JS)
    return {"programmes": snap["programmes"], "temps_compilation_ms": round(snap["compilationMs"])}


def stats(page, seconds: float) -> dict:
    page.evaluate(RESET_JS)
    start = now()
    page.wait_for_timeout(int(seconds * 1000))
    elapsed = now() - start
    snap = page.evaluate(SNAP_JS)
    frames = max(snap["frames"], 1)
    return {
        "images_par_seconde": round(snap["frames"] / elapsed, 2),
        "appels_de_dessin_par_image": round(snap["draws"] / frames, 1),
        "triangles_par_image": round(snap["tris"] / frames),
        "envois_textures_pendant_mesure": snap["texUploads"],
    }


def wait_for(page, script: str, timeout: float, step: float = 0.1) -> float | None:
    deadline = now() + timeout
    while now() < deadline:
        if page.evaluate(script):
            return now()
        page.wait_for_timeout(int(step * 1000))
    return None


def movement_after_arrow(page, timeout: float) -> tuple[float, float] | None:
    """Renvoie (moment de la touche, moment du premier changement de la caméra), ou None."""
    before = page.evaluate(VIEW_CHANGES_JS)
    page.keyboard.press("ArrowRight")
    pressed = now()
    while now() - pressed < timeout:
        if page.evaluate(VIEW_CHANGES_JS) > before:
            return pressed, now()
        page.wait_for_timeout(50)
    return None


def open_visit(browser, url: str, record: list | None, errors: list[str]):
    """Ouvre l'accueil, clique sur « Visite 3D » et renvoie (page, t0, a, b) avec a et b en secondes après le clic."""
    context = browser.new_context(viewport={"width": 1280, "height": 800})
    context.add_init_script(PROBE)
    page = context.new_page()
    page.on("pageerror", lambda error: errors.append(str(error)))
    t0_holder = {"t0": None}
    if record is not None:
        def on_response(response):
            if t0_holder["t0"] is None:
                return
            try:
                size = len(response.body())
            except Exception:
                size = None
            record.append({
                "url": response.url.replace(url, ""),
                "statut": response.status,
                "taille_ko": round(size / 1024, 1) if size is not None else None,
                "apres_clic_s": round(now() - t0_holder["t0"], 2),
            })
        page.on("response", on_response)
    page.goto(url + "/", wait_until="load")
    page.wait_for_selector('a[href="/musee"]', timeout=120000)
    page.wait_for_timeout(1000)
    t0 = now()
    t0_holder["t0"] = t0
    page.click('a[href="/musee"]')
    a = wait_for(page, REGION_JS, 300)
    b = wait_for(page, HALL_READY_JS, 300)
    return page, t0, a, b


def cold_load(browser, url: str, files: list[dict], errors: list[str]) -> dict:
    """Ouvre /musee directement : tous les fichiers comptent, y compris ceux que l'accueil précharge."""
    context = browser.new_context(viewport={"width": 1280, "height": 800})
    context.add_init_script(PROBE)
    page = context.new_page()
    page.on("pageerror", lambda error: errors.append(str(error)))
    t0 = now()

    def on_response(response):
        try:
            size = len(response.body())
        except Exception:
            size = None
        files.append({
            "url": response.url.replace(url, ""),
            "statut": response.status,
            "taille_ko": round(size / 1024, 1) if size is not None else None,
            "apres_clic_s": round(now() - t0, 2),
        })

    page.on("response", on_response)
    page.goto(url + "/musee", wait_until="load")
    a = wait_for(page, REGION_JS, 300)
    b = wait_for(page, HALL_READY_JS, 300)
    compilation = compile_snapshot(page) if b else None
    page.context.close()
    return {
        "chargement_direct_a_premier_affichage_s": round(a - t0, 2) if a else None,
        "chargement_direct_b_hall_visible_s": round(b - t0, 2) if b else None,
        "chargement_direct_compilation_jusqu_hall_visible": compilation,
    }


def dismiss_help(page) -> None:
    page.wait_for_timeout(1500)
    if page.get_by_role("button", name="Compris").count():
        page.get_by_role("button", name="Compris").click()
        page.wait_for_timeout(800)


def run(url: str, out_path: str) -> dict:
    result: dict = {"url": url}
    errors: list[str] = []
    files: list[dict] = []
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="chrome", headless=True, args=[
            "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist",
        ])
        # Session A : premier affichage, hall visible, et réaction à la première flèche.
        page, t0, a, b = open_visit(browser, url, files, errors)
        result["a_premier_affichage_s"] = round(a - t0, 2) if a else None
        result["b_hall_visible_s"] = round(b - t0, 2) if b else None
        if b:
            result["compilation_jusqu_hall_visible"] = compile_snapshot(page)
            dismiss_help(page)
            moved = movement_after_arrow(page, 60)
            if moved:
                pressed, detected = moved
                result["c_latence_touche_vers_mouvement_s"] = round(detected - pressed, 2)
                result["c_mouvement_apres_hall_visible_s"] = round(detected - b, 2)
            else:
                result["c_latence_touche_vers_mouvement_s"] = None
                result["c_mouvement_apres_hall_visible_s"] = None
        page.context.close()

        # Session B : mesures du hall (vue d'ensemble) et d'une salle, sans bouger avant.
        page, t0, a, b = open_visit(browser, url, None, errors)
        if b:
            dismiss_help(page)
            result["hall"] = stats(page, 5)
            # Atteindre la porte de la salle Santé au clavier, puis la franchir.
            for _ in range(24):
                if page.evaluate(LABEL_JS) == "Salle Santé":
                    break
                page.keyboard.press("Tab")
                page.wait_for_timeout(1000)
            page.keyboard.press("Enter")
            wait_for(page, LEFT_ROOM_JS, 90)
            page.wait_for_timeout(8000)
            result["salle"] = stats(page, 5)
            result["salle_etiquette"] = page.evaluate(LABEL_JS)
        page.context.close()
        cold_files: list[dict] = []
        result.update(cold_load(browser, url, cold_files, errors))
        result["fichiers_chargement_direct"] = cold_files
        browser.close()

    result["fichiers"] = files
    result["erreurs_page"] = errors or "aucune"
    with open(out_path, "w", encoding="utf-8") as handle:
        json.dump(result, handle, ensure_ascii=False, indent=2)
    return result


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--url", default="http://localhost:3001")
    parser.add_argument("--sortie", default="mesures-3d.json")
    args = parser.parse_args()
    print(json.dumps(run(args.url, args.sortie), ensure_ascii=False, indent=2))
