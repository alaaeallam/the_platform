// Reads an InstaPay QR image in the browser and returns the payment link and
// address it contains — e.g. https://ipn.eg/C/Q/name/instapay?ISIGN=… →
// { link, handle: "name@instapay" }. Returns null if it isn't an InstaPay QR.
export async function readInstapayQr(file) {
  const { default: jsQR } = await import("jsqr");
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = reject;
      i.src = url;
    });
    const scale = Math.min(1, 1200 / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const { data, width, height } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const code = jsQR(data, width, height);
    return parseInstapayLink(code?.data);
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function parseInstapayLink(text) {
  const link = typeof text === "string" ? text.trim() : "";
  if (!/^https:\/\/ipn\.eg\//i.test(link)) return null;
  const m = link.match(/ipn\.eg\/(?:[A-Za-z]\/)*([^/?#]+)\/instapay/i);
  return { link, handle: m ? `${decodeURIComponent(m[1])}@instapay` : "" };
}
