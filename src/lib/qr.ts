import "server-only";
import QRCode from "qrcode";

// A real, scannable QR code as an SVG string, in barn green. `light` is the
// background; leave it transparent to sit on the sign's own cream panel.
export function qrSvg(url: string, { light = "#00000000", margin = 2 } = {}) {
  return QRCode.toString(url, {
    type: "svg",
    errorCorrectionLevel: "M",
    margin,
    color: { dark: "#1F3A2E", light },
  });
}
