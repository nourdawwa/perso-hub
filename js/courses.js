// Course loading: manifest + course files are fetched at runtime from the
// app's courses/ folder. URLs are derived from this module's own location
// (not from the page path), so the app works at any mount path — site root,
// /german-hub/ inside the study hub, a GitHub Pages subfolder, …

// App root = the folder above js/ (this module lives in <root>/js/).
const ROOT = new URL('../', import.meta.url);

/** Resolve an app-relative path ('courses/index.json') against the app root. */
export function assetUrl(path) {
  return new URL(String(path).replace(/^\/+/, ''), ROOT);
}

const manifestPromise = { current: null };
const coursePromises = new Map();

export async function loadManifest() {
  if (!manifestPromise.current) {
    manifestPromise.current = fetch(assetUrl('courses/index.json'), { cache: 'no-store' })
      .then((r) => {
        if (!r.ok) throw new Error(`manifest HTTP ${r.status}`);
        return r.json();
      })
      .catch((err) => {
        manifestPromise.current = null;
        throw err;
      });
  }
  return manifestPromise.current;
}

export async function loadCourse(file) {
  let p = coursePromises.get(file);
  if (!p) {
    p = fetch(assetUrl(file), { cache: 'no-store' })
      .then((r) => {
        if (!r.ok) throw new Error(`course HTTP ${r.status}`);
        return r.json();
      })
      .catch((err) => {
        coursePromises.delete(file);
        throw err;
      });
    coursePromises.set(file, p);
  }
  return p;
}

export async function loadAllCourses() {
  const manifest = await loadManifest();
  const courses = await Promise.all(
    manifest.courses.map((c) =>
      loadCourse(c.file).catch((err) => {
        console.error(`failed to load course ${c.id}:`, err);
        return null;
      }),
    ),
  );
  return courses.filter((c) => c !== null);
}
