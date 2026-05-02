import { useEffect, useRef } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { X } from 'lucide-react';
import { motion } from 'motion/react';

interface QRScannerProps {
  onScan: (decodedText: string) => void;
  onClose: () => void;
}

export default function QRScanner({ onScan, onClose }: QRScannerProps) {
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);

  useEffect(() => {
    scannerRef.current = new Html5QrcodeScanner(
      "qr-reader",
      { fps: 10, qrbox: { width: 250, height: 250 } },
      /* verbose= */ false
    );

    scannerRef.current.render(
      (decodedText) => {
        // Success
        console.log("QR Scanned:", decodedText);
        // MedicalVault URLs look like: .../doctor/patient/{id}
        // Extract the ID
        const parts = decodedText.split('/');
        const id = parts[parts.length - 1];
        if (id) {
          onScan(id);
        }
      },
      (error) => {
        // Error (too many scans, etc) - quiet
      }
    );

    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(err => console.error("Scanner clear error", err));
      }
    };
  }, [onScan]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-[60] bg-black flex flex-col pt-10"
    >
      <div className="flex items-center justify-between px-6 mb-8 text-white">
        <div>
          <h2 className="text-xl font-bold">Scanning Patient QR</h2>
          <p className="text-xs text-neutral-400 font-medium">Align the code within the frame</p>
        </div>
        <button onClick={onClose} className="p-3 bg-white/10 rounded-2xl hover:bg-white/20">
          <X size={24} />
        </button>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-4">
        <div id="qr-reader" className="w-full max-w-sm rounded-[2rem] overflow-hidden bg-white/5 border border-white/10 shadow-[0_0_50px_rgba(37,99,235,0.2)]"></div>
        
        <div className="mt-12 text-center text-white p-6 bg-white/5 rounded-3xl border border-white/10 backdrop-blur-md">
          <p className="text-sm font-medium opacity-60 italic">Scanning in progress...</p>
        </div>
      </div>
    </motion.div>
  );
}
