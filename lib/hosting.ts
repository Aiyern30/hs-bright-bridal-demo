export const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(
  /\/$/,
  "",
);

export function publicPath(path: string) {
  return path.startsWith("/") && !path.startsWith("//")
    ? BASE_PATH + path
    : path;
}
