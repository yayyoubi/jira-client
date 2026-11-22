export function generateLink(path = "") {
  const baseUrl =
    import.meta.env.VITE_APP_URL || window.location.origin;
  return `${baseUrl}${path}`;
}
