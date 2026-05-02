import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, QrCode, ArrowRight, UserCircle, QrCode as QrIcon, Camera } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import QRScanner from '../../components/QRScanner';

export default function DoctorDashboard() {
  const [patientId, setPatientId] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const navigate = useNavigate();

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    if (patientId.trim()) {
      navigate(`/doctor/patient/${patientId.trim()}`);
    }
  };

  const handleQRScan = (id: string) => {
    setIsScanning(false);
    navigate(`/doctor/patient/${id}`);
  };

  return (
    <div className="flex flex-col gap-10 pt-10">
      <div className="px-1">
        <h2 className="text-4xl font-black tracking-tighter text-neutral-900 leading-tight lowercase">patient registry</h2>
        <p className="text-neutral-400 font-bold uppercase tracking-[0.2em] text-[10px] mt-2">MedVault Dr Portal</p>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white p-8 rounded-[3rem] shadow-2xl shadow-neutral-200/50 border border-neutral-100 flex flex-col gap-8"
      >
        <form onSubmit={handleSearch} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5 px-2">
            <label className="text-[10px] font-black uppercase text-neutral-400 tracking-widest">Manual Entry</label>
            <div className="relative group">
              <input
                type="text"
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
                placeholder="Patient ID (e.g. jx7s2p)"
                className="w-full px-6 py-5 bg-neutral-50 rounded-2xl outline-none focus:ring-4 focus:ring-blue-100 focus:bg-white border-2 border-transparent focus:border-blue-500 transition-all font-bold text-lg"
              />
              <button
                type="submit"
                disabled={!patientId.trim()}
                className="absolute right-3 top-3 w-12 h-12 bg-blue-600 text-white rounded-xl flex items-center justify-center disabled:opacity-30 shadow-lg shadow-blue-200"
              >
                <ArrowRight size={20} />
              </button>
            </div>
          </div>
        </form>

        <div className="relative flex items-center gap-4">
          <div className="flex-1 h-px bg-neutral-100"></div>
          <span className="text-[10px] font-black text-neutral-300 uppercase tracking-widest">or use scanner</span>
          <div className="flex-1 h-px bg-neutral-100"></div>
        </div>

        <button
          onClick={() => setIsScanning(true)}
          className="w-full py-12 bg-blue-50/50 border-2 border-dashed border-blue-200 rounded-[2.5rem] flex flex-col items-center justify-center gap-4 hover:bg-blue-50 transition-all group"
        >
          <div className="w-16 h-16 bg-blue-600 text-white rounded-2xl flex items-center justify-center shadow-xl shadow-blue-100 group-hover:scale-110 transition-transform">
            <Camera size={32} />
          </div>
          <div className="text-center">
            <p className="font-black text-lg text-blue-900 tracking-tight">Open QR Camera</p>
            <p className="text-xs font-bold text-blue-400 uppercase tracking-widest mt-1">Instant Scan</p>
          </div>
        </button>
      </motion.div>

      {/* Stats row */}
      <div className="grid grid-cols-2 gap-4">
        <div className="p-6 bg-white rounded-[2rem] border border-neutral-100">
          <h4 className="text-3xl font-black text-neutral-900">12</h4>
          <p className="text-[10px] font-black text-neutral-400 uppercase mt-1">Patients Today</p>
        </div>
        <div className="p-6 bg-white rounded-[2rem] border border-neutral-100">
          <h4 className="text-3xl font-black text-blue-600">4</h4>
          <p className="text-[10px] font-black text-neutral-400 uppercase mt-1">New Reports</p>
        </div>
      </div>

      <AnimatePresence>
        {isScanning && (
          <QRScanner 
            onScan={handleQRScan} 
            onClose={() => setIsScanning(false)} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}
