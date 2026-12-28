function escapeAttribute(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function stylesheetMarkup(stylesheet) {
  try {
    const rules = [...stylesheet.cssRules].map((rule) => rule.cssText).join("\n");
    return rules ? `<style>${rules}</style>` : "";
  } catch {
    if (!stylesheet.href) return "";
    return `<link rel="stylesheet" href="${escapeAttribute(stylesheet.href)}">`;
  }
}

export function buildDocumentHtml(node) {
  if (!node) throw new Error("PDF_DOCUMENT_NOT_READY");

  const documentNode = node.cloneNode(true);
  documentNode.querySelector("[data-pagination-measure]")?.remove();

  const lang = documentNode.getAttribute("lang") || document.documentElement.lang || "en";
  const dir = documentNode.getAttribute("dir") || document.documentElement.dir || "ltr";
  const styles = [...document.styleSheets].map(stylesheetMarkup).join("\n");
  const baseHref = `${window.location.origin}/`;

  return `<!doctype html>
<html lang="${escapeAttribute(lang)}" dir="${escapeAttribute(dir)}">
<head>
  <meta charset="utf-8">
  <base href="${escapeAttribute(baseHref)}">
  ${styles}
</head>
<body>${documentNode.outerHTML}</body>
</html>`;
}
