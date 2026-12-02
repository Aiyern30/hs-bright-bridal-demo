import { collections, gowns, packages, url, type Lang } from "./content";
const records = { collections, gowns, "bridal-packages": packages };
export function recordUrl(type: keyof typeof records, id: string, lang: Lang) {
  return records[type].some((item) => item.id === id)
    ? url("/" + type + "/" + id, lang)
    : url("/" + type, lang) + "?item=" + encodeURIComponent(id);
}
