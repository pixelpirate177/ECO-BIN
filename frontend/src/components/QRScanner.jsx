import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { QrCode, X, CheckCircle2, Scan, Camera, AlertCircle, RefreshCw } from 'lucide-react';

const QRScanner = ({ isOpen, onClose, onScanSuccess }) => {
  const [cameraState, setCameraState] = useState('idle'); // 'idle' | 'starting' | 'scanning' | 'error'
  const [cameraError, setCameraError] = useState('');
  const [scanResult, setScanResult] = useState(null);
  
  const scannerContainerId = "bin-qr-reader";
  const html5QrCodeRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      startCamera();
    } else {
      stopCamera();
    }
    
    return () => {
      stopCamera();
    };
  }, [isOpen]);

  const startCamera = async () => {
    setCameraState('starting');
    setCameraError('');
    setScanResult(null);

    // Wait a brief tick to ensure container exists in DOM
    setTimeout(async () => {
      try {
        if (!window.Html5Qrcode) {
          throw new Error("QR scanning library failed to load. Please refresh the page.");
        }

        // Clean up any existing instance first
        if (html5QrCodeRef.current) {
          try {
            await html5QrCodeRef.current.stop();
          } catch (e) {}
        }

        const html5QrCode = new window.Html5Qrcode(scannerContainerId);
        html5QrCodeRef.current = html5QrCode;

        // Try environment camera (rear camera) first for physical scanning
        await html5QrCode.start(
          { facingMode: "environment" },
          {
            fps: 12,
            qrbox: (width, height) => {
              const size = Math.min(width, height) * 0.65;
              return { width: size, height: size };
            }
          },
          (decodedText) => {
            handleScanSuccessInternal(decodedText.trim());
          },
          (errorMessage) => {
            // Ignore noise/errors during scanning
          }
        );
        
        setCameraState('scanning');
      } catch (err) {
        console.error("Camera Init Error:", err);
        
        // Fallback to user facing camera (webcam)
        try {
          if (html5QrCodeRef.current) {
            const html5QrCodeFallback = new window.Html5Qrcode(scannerContainerId);
            html5QrCodeRef.current = html5QrCodeFallback;
            
            await html5QrCodeFallback.start(
              { facingMode: "user" },
              {
                fps: 12,
                qrbox: (width, height) => {
                  const size = Math.min(width, height) * 0.65;
                  return { width: size, height: size };
                }
              },
              (decodedText) => {
                handleScanSuccessInternal(decodedText.trim());
              },
              (errorMessage) => {
                // Ignore noise
              }
            );
            setCameraState('scanning');
            return;
          }
        } catch (fallbackErr) {
          console.error("Fallback camera failed:", fallbackErr);
        }

        setCameraError(err.message || "Failed to access camera. Please check permissions.");
        setCameraState('error');
      }
    }, 300);
  };

  const stopCamera = async () => {
    if (html5QrCodeRef.current && html5QrCodeRef.current.isScanning) {
      try {
        await html5QrCodeRef.current.stop();
        html5QrCodeRef.current = null;
      } catch (err) {
        console.error("Failed to stop camera:", err);
      }
    }
    setCameraState('idle');
  };

  const handleScanSuccessInternal = async (decodedText) => {
    await stopCamera();
    setScanResult(decodedText);
    
    setTimeout(() => {
      if (onScanSuccess) {
        onScanSuccess(decodedText);
      }
    }, 1200);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-white dark:bg-slate-900 w-full max-w-md rounded-[2.5rem] overflow-hidden shadow-2xl border border-white/20 dark:border-slate-800"
      >
        <div className="p-6 flex items-center justify-between border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-500">
              <Scan className="w-5 h-5" />
            </div>
            <h3 className="font-extrabold text-slate-800 dark:text-white">Smart Bin Scanner</h3>
          </div>
          <button 
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5 text-slate-400" />
          </button>
        </div>

        <div className="p-8 flex flex-col items-center">
          <div className="relative w-64 h-64 rounded-3xl overflow-hidden bg-slate-100 dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 flex items-center justify-center">
            {/* DOM Scanner target */}
            <div 
              id={scannerContainerId} 
              className={`w-full h-full overflow-hidden [&>video]:object-cover [&>video]:w-full [&>video]:h-full ${
                (cameraState === 'scanning' || cameraState === 'starting') && !scanResult ? 'block' : 'hidden'
              }`}
            />

            {/* Viewfinder Overlay */}
            {cameraState === 'scanning' && !scanResult && (
              <div className="absolute inset-0 z-10 p-8 pointer-events-none">
                <div className="w-full h-full border-2 border-emerald-500/50 rounded-2xl relative">
                  {/* Scanner Line Animation */}
                  <motion.div
                    animate={{ top: ['10%', '90%', '10%'] }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                    className="absolute left-0 right-0 h-0.5 bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.8)] z-20"
                  />
                  
                  {/* Corner Accents */}
                  <div className="absolute top-0 left-0 w-4 h-4 border-t-4 border-l-4 border-emerald-500 -mt-1 -ml-1 rounded-tl-sm" />
                  <div className="absolute top-0 right-0 w-4 h-4 border-t-4 border-r-4 border-emerald-500 -mt-1 -mr-1 rounded-tr-sm" />
                  <div className="absolute bottom-0 left-0 w-4 h-4 border-b-4 border-l-4 border-emerald-500 -mb-1 -ml-1 rounded-bl-sm" />
                  <div className="absolute bottom-0 right-0 w-4 h-4 border-b-4 border-r-4 border-emerald-500 -mb-1 -mr-1 rounded-br-sm" />
                </div>
              </div>
            )}

            <AnimatePresence mode="wait">
              {cameraState === 'starting' && (
                <motion.div
                  key="starting"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center gap-4 z-20 absolute"
                >
                  <RefreshCw className="w-12 h-12 text-emerald-500 animate-spin" />
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Accessing Camera...</p>
                </motion.div>
              )}

              {cameraState === 'error' && (
                <motion.div
                  key="error"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center text-center p-6 gap-3 z-20 absolute"
                >
                  <AlertCircle className="w-10 h-10 text-rose-500" />
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-300">Camera Access Error</p>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 leading-relaxed max-w-[200px]">
                    {cameraError}
                  </p>
                  <button 
                    onClick={startCamera}
                    className="mt-2 px-4 py-1.5 rounded-lg bg-emerald-500 text-white text-[10px] font-black uppercase cursor-pointer hover:bg-emerald-600 active:scale-95 transition-all shadow-sm"
                  >
                    Try Again
                  </button>
                </motion.div>
              )}

              {scanResult && (
                <motion.div
                  key="success"
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="flex flex-col items-center gap-4 z-30 absolute inset-0 bg-white dark:bg-slate-900 justify-center"
                >
                  <div className="p-4 rounded-full bg-emerald-500 text-white shadow-lg shadow-emerald-500/20 animate-bounce">
                    <CheckCircle2 className="w-12 h-12" />
                  </div>
                  <div className="text-center px-4">
                    <p className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-tight truncate max-w-[220px]">{scanResult}</p>
                    <p className="text-[10px] font-bold text-emerald-500 uppercase mt-1">Verified IoT Station</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="mt-8 w-full">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 text-center leading-relaxed">
                Position the QR code located on the front of the EcoBin within the frame to authenticate your disposal.
              </p>
            </div>
          </div>
        </div>

        <div className="p-6 bg-slate-50 dark:bg-slate-900/50 flex justify-center border-t border-slate-100 dark:border-slate-800/80">
           <button 
            onClick={onClose}
            className="px-8 py-3 rounded-2xl bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold text-xs shadow-sm hover:shadow-md transition-all border border-slate-200 dark:border-slate-700 cursor-pointer"
           >
             Cancel Scan
           </button>
        </div>
      </motion.div>
    </div>
  );
};

export default QRScanner;

