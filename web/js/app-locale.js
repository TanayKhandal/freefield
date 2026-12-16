// Localize presentation only: workflow IDs, option values, prompts, files and licenses
// must stay exactly as the backend expects them. Getters follow language changes
// without refetching the catalog or mutating the API response.
import { ruApps } from "./locales/ru-apps.js";
import { ruCredits } from "./locales/ru-credits.js";
import { ruPrompts } from "./locales/ru-prompts.js";

export const RU_APP_TEXT = { ...ruApps, ...ruCredits, ...ruPrompts };

export function appText(text, locale) {
  return locale === "ru" && typeof text === "string" && Object.hasOwn(RU_APP_TEXT, text) ? RU_APP_TEXT[text] : text;
}

// Only brand display copy. Never transform prompt data, model files, licenses or API identifiers.
const studioLabels = [
  [/\bWan(?:\s*2\.2)? Fun Camera\b/gi, "Orbit"],
  [/\bWan Animate(?: 2)?\b/gi, "Mimic"],
  [/\bWan\s*2\.1(?: I2V 14B)?\b/gi, "FX"],
  [/\bWan(?:\s*2\.2)?(?: A14B)?\b/g, "Motion"],
  [/\bLTX(?:[- ]2(?:\.5)?)?(?: 22B)?\b/g, "Flow"],
  [/\bMiniMax Music 3\b/g, "Score"],
  [/\bMiniMax H3\b/g, "Director"],
  [/\bStable Audio 3\b/g, "Foley"],
  [/\bFLUX[ .]3(?: Image)?(?: Klein)?\b/gi, "Still"],
  [/\bSeedVR2(?: 3B)?\b/gi, "Focus"],
  [/\bQwen-Image-Edit(?: 2509)?\b/gi, "Relight"],
  [/\bKrea(?: 2 Turbo)?\b/g, "Palette"],
  [/\bMOSS-Image\b/g, "Canvas"],
  [/\bZ-Image(?: Turbo)?\b/g, "Flash"],
  [/\bSCAIL-2\b/g, "Recast"],
  [/\bSAM 3\.1\b/g, "Mask"],
  [/\b(?:Gemma 4|Qwen 3\.5|Qwen3-VL)\b/g, "Prompt"],
];
export function studioCopy(value) {
  if (typeof value !== "string") return value;
  let text = value.replace(/\bFreefield\b/g,"KYNORA");
  for (const [pattern, family] of studioLabels) text = text.replace(pattern, "KYNORA " + family);
  return text;
}

function displayFields(source, getLanguage, keys, russian = {}, present = value => value) {
  const result = { ...source };
  for (const key of keys) {
    if (!(key in source)) continue;
    Object.defineProperty(result, key, {
      enumerable: true,
      get: () => {
        const value = getLanguage() === "ru" && key in russian ? russian[key] : appText(source[key], getLanguage());
        return key === "notes" ? value : present(value);
      },
    });
  }
  return result;
}

export function studioApp(app, getLanguage) {
  return localizeApp(app, getLanguage, studioCopy);
}

export function localizeApp(app, getLanguage, present) {
  const result = displayFields(app, getLanguage, ["name", "summary", "higgsfield_feature", "mode_label", "notes"], {}, present);
  result.inputs = app.inputs.map((input) => {
    // Human stature is "Рост"; pixel and camera height elsewhere is "Высота".
    const russian = app.id === "ai-influencer" && input.id === "stature" ? { label: "Рост" } : {};
    const localized = displayFields(input, getLanguage, ["label", "help", "placeholder"], russian, present);
    // A translated hint must never replace the actual generation default.
    if (["text", "textarea"].includes(input.type) && typeof input.default === "string") Object.defineProperty(localized, "displayDefault", {
      get: () => appText(input.default, getLanguage()),
    });
    if (input.options) localized.options = input.options.map((option) => displayFields(option, getLanguage, ["label"], {}, present));
    return localized;
  });
  result.outputs = app.outputs.map((output) => displayFields(output, getLanguage, ["label"], {}, present));
  if (app.presets) result.presets = app.presets.map((preset) => displayFields(preset, getLanguage, ["label"], {}, present));
  if (app.credits) Object.defineProperty(result, "credits", {
    enumerable: true,
    get: () => app.credits.map((credit) => appText(credit, getLanguage())),
  });
  return result;
}
