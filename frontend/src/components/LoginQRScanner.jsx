import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Scan, X, Camera, Upload, CheckCircle2, AlertCircle, RefreshCw, UserCheck, Smartphone } from 'lucide-react';
import { useNotification } from '../context/NotificationContext.jsx';

const LoginQRScanner = ({ isOpen, onClose, onScanSuccess }) => {
  const { showToast } = useNotification();
  
  const [activeTab, setActiveTab] = useState('camera'); // 'camera' | 'file' | 'demo'
  const [cameraState, setCameraState] = useState('idle'); // 'idle' | 'starting' | 'scanning' | 'error'
  const [cameraError, setCameraError] = useState('');
  const [scanResult, setScanResult] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  
  const scannerContainerId = "login-qr-reader";
  const html5QrCodeRef = useRef(null);
  const fileInputRef = useRef(null);

  // Initialize and stop camera based on tab and modal state
  useEffect(() => {
    if (isOpen && activeTab === 'camera') {
      startCamera();
    } else {
      stopCamera();
    }
    
    return () => {
      stopCamera();
    };
  }, [isOpen, activeTab]);

  const startCamera = async () => {
    setCameraState('starting');
    setCameraError('');
    setScanResult(null);

    // Wait a brief tick to ensure container exists in DOM
    setTimeout(async () => {
      try {
        if (!window.Html5Qrcode) {
          throw new Error("QR scanning library is loading or failed to load. Please try file upload or demo login.");
        }

        // Clean up any existing instance first
        if (html5QrCodeRef.current) {
          try {
            await html5QrCodeRef.current.stop();
          } catch (e) {}
        }

        const html5QrCode = new window.Html5Qrcode(scannerContainerId);
        html5QrCodeRef.current = html5QrCode;

        await html5QrCode.start(
          { facingMode: "user" },
          {
            fps: 12,
            qrbox: (width, height) => {
              const size = Math.min(width, height) * 0.65;
              return { width: size, height: size };
            }
          },
          (decodedText) => {
            handleScanData(decodedText.trim(), 'Camera');
          },
          (errorMessage) => {
            // Keep scanning, ignore silent errors
          }
        );
        
        setCameraState('scanning');
      } catch (err) {
        console.error("Camera Init Error:", err);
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

  const handleScanData = (decodedText, source) => {
    try {
      // Decode QR content
      const parsedData = JSON.parse(decodedText);
      if (parsedData.loginToken) {
        // New token-based pass
        stopCamera();
        setScanResult(parsedData.email || 'EcoBin User');
        showToast(`QR Code decoded successfully from ${source}!`, 'success');
        
        setTimeout(() => {
          onScanSuccess(null, null, parsedData.loginToken);
        }, 1200);
      } else if (parsedData.email && parsedData.password) {
        // Legacy password-based pass
        stopCamera();
        setScanResult(parsedData.email);
        showToast(`QR Code decoded successfully from ${source}!`, 'success');
        
        // Return results after a brief visual confirmation animation
        setTimeout(() => {
          onScanSuccess(parsedData.email, parsedData.password);
        }, 1200);
      } else {
        showToast('Invalid QR Code structure. Must be an EcoBin Pass.', 'error');
      }
    } catch (e) {
      showToast('Could not parse QR data. Please scan a valid EcoBin Pass.', 'error');
    }
  };

  // Drag and Drop handlers
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = async (file) => {
    try {
      if (!window.Html5Qrcode) {
        throw new Error("QR scanning library is unavailable.");
      }
      
      const html5QrCode = new window.Html5Qrcode(scannerContainerId + "-temp");
      showToast("Scanning file...", "info");
      
      const decodedText = await html5QrCode.scanFile(file, false);
      handleScanData(decodedText, 'Uploaded File');
    } catch (err) {
      console.error(err);
      showToast("No valid QR Code found in this image.", "error");
    }
  };

  // Demo bypass triggers
  const triggerDemoLogin = (role) => {
    const credentials = {
      student: { email: 'student@ecobin.com', password: 'studentpassword123' },
      admin: { email: 'admin@ecobin.com', password: 'adminpassword123' }
    };
    
    const creds = credentials[role];
    setScanResult(creds.email);
    showToast(`Simulated QR login for Demo ${role === 'admin' ? 'Administrator' : 'Student'}`, 'success');
    
    setTimeout(() => {
      onScanSuccess(creds.email, creds.password);
    }, 1000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md">
      <div id="login-qr-reader-temp" style={{ display: 'none' }}></div>
      
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-white dark:bg-slate-900 w-full max-w-md rounded-[2.5rem] overflow-hidden shadow-2xl border border-white/25 dark:border-slate-800 flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="p-6 flex items-center justify-between border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <Scan className="w-5 h-5" />
            </div>
            <h3 className="font-extrabold text-slate-800 dark:text-white">Sign In with QR Pass</h3>
          </div>
          <button 
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5 text-slate-400 dark:text-slate-500" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="px-6 pt-4 flex border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
          <button
            onClick={() => setActiveTab('camera')}
            className={`flex-1 pb-3 text-xs font-bold transition-all border-b-2 flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === 'camera' 
                ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400 font-extrabold' 
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            <Camera className="w-4 h-4" />
            <span>Scan Camera</span>
          </button>
          
          <button
            onClick={() => setActiveTab('file')}
            className={`flex-1 pb-3 text-xs font-bold transition-all border-b-2 flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === 'file' 
                ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400 font-extrabold' 
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            <Upload className="w-4 h-4" />
            <span>Upload Image</span>
          </button>
          
          <button
            onClick={() => setActiveTab('demo')}
            className={`flex-1 pb-3 text-xs font-bold transition-all border-b-2 flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === 'demo' 
                ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400 font-extrabold' 
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            <UserCheck className="w-4 h-4" />
            <span>Demo Scan</span>
          </button>
        </div>

        {/* Viewport/Content Area */}
        <div className="p-6 flex-1 overflow-y-auto flex flex-col items-center justify-center min-h-[320px]">
          <AnimatePresence mode="wait">
            {/* 1. Camera Viewport */}
            {activeTab === 'camera' && (
              <motion.div
                key="camera-view"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="w-full flex flex-col items-center"
              >
                <div className="relative w-64 h-64 rounded-[2rem] overflow-hidden bg-slate-50 dark:bg-slate-950 border-2 border-slate-100 dark:border-slate-800 flex items-center justify-center">
                  
                  {/* Viewfinder Alignment Overlay */}
                  <div className="absolute inset-0 z-10 p-10 pointer-events-none">
                    <div className="w-full h-full border-2 border-dashed border-emerald-500/30 rounded-2xl relative">
                      {cameraState === 'scanning' && (
                        <motion.div
                          animate={{ top: ['5%', '95%', '5%'] }}
                          transition={{ duration: 2.2, repeat: Infinity, ease: "linear" }}
                          className="absolute left-0 right-0 h-0.5 bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.7)]"
                        />
                      )}
                      
                      {/* Viewfinder Corners */}
                      <div className="absolute top-0 left-0 w-3 h-3 border-t-4 border-l-4 border-emerald-500 rounded-tl-sm -mt-0.5 -ml-0.5" />
                      <div className="absolute top-0 right-0 w-3 h-3 border-t-4 border-r-4 border-emerald-500 rounded-tr-sm -mt-0.5 -mr-0.5" />
                      <div className="absolute bottom-0 left-0 w-3 h-3 border-b-4 border-l-4 border-emerald-500 rounded-bl-sm -mb-0.5 -ml-0.5" />
                      <div className="absolute bottom-0 right-0 w-3 h-3 border-b-4 border-r-4 border-emerald-500 rounded-br-sm -mb-0.5 -mr-0.5" />
                    </div>
                  </div>

                  {/* DOM Scanner target */}
                  <div 
                    id={scannerContainerId} 
                    className={`w-full h-full overflow-hidden [&>video]:object-cover [&>video]:w-full [&>video]:h-full ${
                      cameraState === 'scanning' || cameraState === 'starting' ? 'block' : 'hidden'
                    }`}
                  />

                  {/* State Indicators */}
                  {cameraState === 'starting' && (
                    <div className="flex flex-col items-center gap-3">
                      <RefreshCw className="w-8 h-8 text-emerald-500 animate-spin" />
                      <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 tracking-wider uppercase">Loading Camera...</p>
                    </div>
                  )}

                  {cameraState === 'error' && (
                    <div className="flex flex-col items-center text-center p-6 gap-3">
                      <AlertCircle className="w-10 h-10 text-rose-500" />
                      <p className="text-xs font-bold text-slate-700 dark:text-slate-300">Webcam Not Loaded</p>
                      <p className="text-[9px] text-slate-400 dark:text-slate-500 leading-relaxed max-w-[200px]">
                        {cameraError}
                      </p>
                      <button 
                        onClick={startCamera}
                        className="mt-2 px-4 py-1.5 rounded-lg bg-emerald-500 text-white text-[10px] font-black uppercase cursor-pointer"
                      >
                        Try Again
                      </button>
                    </div>
                  )}

                  {scanResult && (
                    <div className="absolute inset-0 bg-emerald-500/10 dark:bg-emerald-500/20 flex flex-col items-center justify-center gap-3 z-30 backdrop-blur-xs">
                      <motion.div
                        initial={{ scale: 0.7, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="p-3 bg-emerald-500 text-white rounded-full shadow-lg"
                      >
                        <CheckCircle2 className="w-8 h-8" />
                      </motion.div>
                      <div className="text-center px-4">
                        <p className="text-xs font-black text-slate-800 dark:text-white truncate max-w-[200px]">{scanResult}</p>
                        <p className="text-[9px] text-emerald-500 font-bold uppercase tracking-widest mt-0.5">Access Granted</p>
                      </div>
                    </div>
                  )}
                </div>

                <p className="mt-4 text-[10px] text-slate-400 dark:text-slate-500 text-center leading-relaxed max-w-xs font-semibold">
                  Hold your printed or digital EcoBin QR Login pass in front of your camera to log in instantly.
                </p>
              </motion.div>
            )}

            {/* 2. File Upload View */}
            {activeTab === 'file' && (
              <motion.div
                key="file-view"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="w-full flex flex-col items-center"
              >
                <div 
                  onDragEnter={handleDrag}
                  onDragOver={handleDrag}
                  onDragLeave={handleDrag}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current.click()}
                  className={`w-64 h-64 rounded-[2rem] border-2 border-dashed flex flex-col items-center justify-center p-6 text-center cursor-pointer transition-all ${
                    dragActive 
                      ? 'border-emerald-500 bg-emerald-500/5' 
                      : 'border-slate-200 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-emerald-500/40 bg-slate-50/50 dark:bg-slate-950/20'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />

                  {scanResult ? (
                    <div className="flex flex-col items-center gap-3">
                      <div className="p-3 bg-emerald-500 text-white rounded-full shadow-md">
                        <CheckCircle2 className="w-8 h-8" />
                      </div>
                      <div>
                        <p className="text-xs font-black text-slate-800 dark:text-white truncate max-w-[200px]">{scanResult}</p>
                        <p className="text-[9px] text-emerald-500 font-bold uppercase tracking-widest mt-0.5">Successfully Read</p>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="p-4 rounded-full bg-slate-100 dark:bg-slate-900 text-slate-400 dark:text-slate-600 mb-4">
                        <Upload className="w-8 h-8" />
                      </div>
                      <p className="text-xs font-extrabold text-slate-700 dark:text-white">Upload QR Code</p>
                      <p className="text-[10px] text-slate-400 dark:text-slate-500 leading-normal mt-1 max-w-[180px] font-semibold">
                        Drag and drop your Login QR image here or click to browse files.
                      </p>
                    </>
                  )}
                </div>
                
                <p className="mt-4 text-[10px] text-slate-400 dark:text-slate-500 text-center font-semibold">
                  Useful if you don't have a webcam or are testing locally.
                </p>
              </motion.div>
            )}

            {/* 3. Demo Simulator View */}
            {activeTab === 'demo' && (
              <motion.div
                key="demo-view"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="w-full flex flex-col gap-4 items-center"
              >
                <div className="w-64 flex flex-col gap-3">
                  <h4 className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest text-center mb-1">
                    Select Simulated Profile
                  </h4>
                  
                  {/* Demo Student Profile */}
                  <button
                    onClick={() => triggerDemoLogin('student')}
                    className="w-full p-4 rounded-2xl border border-slate-150 dark:border-slate-800 hover:border-emerald-500/30 bg-slate-50/50 dark:bg-slate-900/30 hover:bg-emerald-500/5 hover:scale-101 active:scale-99 transition-all text-left flex items-center gap-3 cursor-pointer group"
                  >
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
                      ST
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-black text-slate-800 dark:text-white leading-tight">Demo Student Pass</p>
                      <p className="text-[9px] text-slate-400 truncate mt-0.5">student@ecobin.com</p>
                    </div>
                    <Smartphone className="w-4 h-4 text-slate-300 dark:text-slate-700 group-hover:text-emerald-500 transition-colors" />
                  </button>

                  {/* Demo Admin Profile */}
                  <button
                    onClick={() => triggerDemoLogin('admin')}
                    className="w-full p-4 rounded-2xl border border-slate-150 dark:border-slate-800 hover:border-rose-500/30 bg-slate-50/50 dark:bg-slate-900/30 hover:bg-rose-500/5 hover:scale-101 active:scale-99 transition-all text-left flex items-center gap-3 cursor-pointer group"
                  >
                    <div className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center font-bold">
                      AD
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-black text-slate-800 dark:text-white leading-tight">Demo Admin Pass</p>
                      <p className="text-[9px] text-slate-400 truncate mt-0.5">admin@ecobin.com</p>
                    </div>
                    <Smartphone className="w-4 h-4 text-slate-300 dark:text-slate-700 group-hover:text-rose-500 transition-colors" />
                  </button>
                </div>

                <p className="text-[10px] text-slate-400 dark:text-slate-500 text-center max-w-[220px] font-semibold leading-relaxed mt-2">
                  Triggers an immediate instant decode signal using credentials saved in pre-seeded accounts.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer actions */}
        <div className="p-6 bg-slate-50 dark:bg-slate-900/30 flex justify-center border-t border-slate-100 dark:border-slate-800/80">
          <button 
            onClick={onClose}
            className="px-8 py-2.5 rounded-xl bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold text-xs shadow-xs hover:shadow-md transition-all border border-slate-200 dark:border-slate-700 cursor-pointer"
          >
            Cancel Scan
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default LoginQRScanner;
