import { Check, Copy, Download, Printer, QrCode } from "lucide-react";
import { QRCodeCanvas, QRCodeSVG } from "qrcode.react";
import { useRef } from "react";

function QRCodeCard({ publicUrl, slug, isPublished, onCopy, copied }) {
  const canvasWrapRef = useRef(null);
  const svgWrapRef = useRef(null);

  const handleDownloadPng = () => {
    const canvas = canvasWrapRef.current?.querySelector("canvas");
    if (!canvas) return;
    const pngUrl = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.href = pngUrl;
    link.download = `${slug || "evora-invitation"}-qr.png`;
    link.click();
  };

  const handleDownloadSvg = () => {
    const svg = svgWrapRef.current?.querySelector("svg");
    if (!svg) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svg);
    const blob = new Blob([source], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${slug || "evora-invitation"}-qr.svg`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    const canvas = canvasWrapRef.current?.querySelector("canvas");
    if (!canvas) return;
    const imgData = canvas.toDataURL("image/png");
    const win = window.open("", "_blank", "width=480,height=600");
    if (!win) return;
    win.document.write(`
      <html>
        <head><title>QR Code — ${slug || "LIKHiT DIGITAL"}</title></head>
        <body style="font-family:sans-serif;text-align:center;padding:40px;color:#302544;">
          <h2 style="margin-bottom:8px;">LIKHiT DIGITAL</h2>
          <p style="font-size:13px;color:#6f627a;margin-bottom:24px;">Scan to view digital invitation</p>
          <img src="${imgData}" style="width:240px;height:240px;" />
          <p style="font-size:12px;color:#76539a;margin-top:20px;word-break:break-all;">${publicUrl}</p>
        </body>
      </html>
    `);
    win.document.close();
    win.focus();
    win.print();
  };

  return (
    <div className="rounded-2xl border border-[#EAE4F1] bg-white p-5">
      <div className="flex items-center gap-2.5">
        <span className="grid size-8 place-items-center rounded-xl bg-[#F3EDF8] text-[#76539A]">
          <QrCode size={16} />
        </span>
        <div>
          <h4 className="text-sm font-semibold text-[#302544]">Invitation QR Code</h4>
          <p className="text-xs text-[#9589A8]">
            {isPublished
              ? "Scan or download for printed cards and table signs."
              : "Publish your invitation to activate this QR code."}
          </p>
        </div>
      </div>

      {isPublished && publicUrl ? (
        <div className="mt-4 flex flex-col items-center gap-4 sm:flex-row sm:items-start">
          <div
            ref={svgWrapRef}
            className="rounded-2xl border border-[#EAE4F1] bg-[#FAF7FD] p-3"
          >
            <QRCodeSVG
              value={publicUrl}
              size={132}
              fgColor="#302544"
              bgColor="#FAF7FD"
              level="M"
            />
          </div>

          {/* Hidden high-res canvas for PNG export & print */}
          <div ref={canvasWrapRef} className="hidden" aria-hidden="true">
            <QRCodeCanvas
              value={publicUrl}
              size={512}
              fgColor="#302544"
              bgColor="#FFFFFF"
              includeMargin
              level="M"
            />
          </div>

          <div className="flex-1 space-y-2.5 text-center sm:text-left">
            <p className="break-all rounded-xl bg-[#F7F4FA] px-3 py-2 text-xs font-medium text-[#5A4B66]">
              {publicUrl}
            </p>
            <div className="flex flex-wrap justify-center gap-2 sm:justify-start">
              <button
                type="button"
                onClick={handleDownloadPng}
                className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#8F78A8] to-[#76539A] px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:brightness-105"
              >
                <Download size={13} /> PNG
              </button>
              <button
                type="button"
                onClick={handleDownloadSvg}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E4D9EE] bg-[#FAF7FD] px-3.5 py-1.5 text-xs font-semibold text-[#302544] hover:border-[#8F78A8]"
              >
                <Download size={13} /> SVG
              </button>
              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E4D9EE] bg-[#FAF7FD] px-3.5 py-1.5 text-xs font-semibold text-[#302544] hover:border-[#8F78A8]"
              >
                <Printer size={13} /> Print
              </button>
              <button
                type="button"
                onClick={() => onCopy?.(publicUrl)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E4D9EE] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#302544] hover:border-[#8F78A8]"
              >
                {copied ? <Check size={13} className="text-emerald-600" /> : <Copy size={13} />}
                {copied ? "Copied" : "Copy URL"}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-4 rounded-xl border border-dashed border-[#EAE4F1] bg-[#FAF7FD] p-5 text-center text-xs text-[#9589A8]">
          Save and publish your invitation above to generate a live QR code.
        </div>
      )}
    </div>
  );
}

export default QRCodeCard;
