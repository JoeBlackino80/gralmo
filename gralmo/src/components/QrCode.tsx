import { useMemo } from "react";
// @ts-ignore – vendored UMD build (qrcode-generator, MIT), bez TS typov
import qrcode from "@/lib/qrcode.js";

interface Props {
  value: string;
  size?: number;
}

/** QR kód ako inline SVG – funguje offline (vendored qrcode-generator). */
export default function QrCode({ value, size = 128 }: Props) {
  const svg = useMemo(() => {
    const qr = qrcode(0, "M");
    qr.addData(value, "Byte");
    qr.make();
    return qr.createSvgTag({ cellSize: 4, margin: 8, scalable: true });
  }, [value]);

  return (
    <div
      role="img"
      aria-label={value}
      className="[&>svg]:h-full [&>svg]:w-full"
      style={{ width: size, height: size }}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
