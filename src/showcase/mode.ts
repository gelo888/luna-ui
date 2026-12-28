export type ModePreference = "system" | "light" | "dark"

export const MODE_STORAGE_KEY = "luna-mode"

// Runs in <head> before first paint so the page never flashes the wrong Mode.
export const modeScript = `(function(){try{var m=localStorage.getItem("${MODE_STORAGE_KEY}");var d=m==="dark"||(m!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d)}catch(e){}})()`

export function applyMode(preference: ModePreference) {
  const dark =
    preference === "dark" ||
    (preference === "system" && matchMedia("(prefers-color-scheme: dark)").matches)
  document.documentElement.classList.toggle("dark", dark)
}
