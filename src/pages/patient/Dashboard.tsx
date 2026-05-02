import { useState } from 'react';
import { UserProfile } from '../../types';
import { db } from '../../lib/storage';
import { QRCodeSVG } from 'qrcode.react';
import { Share2, Lock, User, Droplet, QrCode as QrIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Reminders from '../../components/Reminders';

interface PatientDashboardProps {
  user: UserProfile;
  onUpdate: (user: UserProfile) => void;
}

export default function PatientDashboard({ user, onUpdate }: PatientDashboardProps) {
  const toggleSharing = () => {
    const updatedUser = { ...user, sharingOn: !user.sharingOn };
    db.saveUser(updatedUser);
    db.setCurrentUser(updatedUser);
    onUpdate(updatedUser);
  };

  const [showQR, setShowQR] = useState(false);

  return (
    <div className="flex flex-col gap-8 pt-4">
      {/* Profile Header */}
      <div className="px-1 flex justify-between items-start">
        <div>
          <h2 className="text-3xl font-black text-neutral-900 tracking-tight lowercase">hello, {user.name.split(' ')[0]}</h2>
          <p className="text-sm font-bold text-neutral-400 uppercase tracking-[0.2em] mt-1">Patient Hub</p>
        </div>
        <button 
          onClick={() => setShowQR(true)}
          className="p-4 bg-white rounded-2xl shadow-xl shadow-neutral-200/50 border border-neutral-100 text-blue-600 active:scale-95 transition-all"
        >
          <QrIcon size={24} />
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-4">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-blue-600 p-6 rounded-[2.5rem] text-white shadow-xl shadow-blue-200"
        >
          <Droplet size={24} className="mb-4 text-blue-200" />
          <span className="text-[10px] font-black uppercase tracking-widest opacity-60">Blood Type</span>
          <h4 className="text-2xl font-black mt-1">{user.bloodGroup || 'N/A'}</h4>
        </motion.div>
        
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white p-6 rounded-[2.5rem] border border-neutral-100 shadow-xl shadow-neutral-100/50"
        >
          <User size={24} className="mb-4 text-neutral-400" />
          <span className="text-[10px] font-black uppercase tracking-widest text-neutral-400">Gender/Age</span>
          <h4 className="text-xl font-black text-neutral-800 mt-1">{user.gender} / {user.age}y</h4>
        </motion.div>
      </div>

      {/* Reminders Section */}
      <Reminders user={user} />

      {/* Privacy Toggle Card */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-6 bg-white rounded-[2.5rem] border border-neutral-100 shadow-xl shadow-neutral-100/50 flex items-center justify-between"
      >
        <div className="flex items-center gap-4">
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors ${user.sharingOn ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
            {user.sharingOn ? <Share2 size={24} /> : <Lock size={24} />}
          </div>
          <div>
            <h4 className="font-black text-neutral-900 text-sm">Doctor Access</h4>
            <p className="text-xs font-bold text-neutral-400 uppercase tracking-tighter">{user.sharingOn ? 'Enabled' : 'Private Mode'}</p>
          </div>
        </div>

        <button 
          onClick={toggleSharing}
          className={`relative w-16 h-9 transition-colors rounded-full focus:outline-none ${user.sharingOn ? 'bg-blue-600' : 'bg-neutral-200'}`}
        >
          <div className={`absolute top-1 left-1 bg-white w-7 h-7 rounded-full shadow-sm transition-transform ${user.sharingOn ? 'translate-x-7' : ''}`} />
        </button>
      </motion.div>

      {/* QR Modal Overlay */}
      <AnimatePresence>
        {showQR && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowQR(false)}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-6"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 50 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 50 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white w-full max-w-sm rounded-[3rem] p-10 flex flex-col items-center gap-8 shadow-2xl"
            >
              <div className="text-center">
                <h3 className="text-2xl font-black text-neutral-900 tracking-tight">Your Health QR</h3>
                <p className="text-sm font-bold text-neutral-400 mt-2">Doctors scan this to view records</p>
              </div>

              <div className="p-6 bg-neutral-50 rounded-[2.5rem] border-2 border-neutral-100 shadow-inner text-center flex justify-center">
                <QRCodeSVG 
                  value={`${window.location.origin}/doctor/patient/${user.id}`} 
                  size={200}
                  level="H"
                  includeMargin={false}
                />
              </div>

              <button 
                onClick={() => setShowQR(false)}
                className="w-full py-4 bg-neutral-900 text-white rounded-2xl font-black uppercase tracking-[0.2em] text-xs shadow-xl active:scale-95 transition-all"
              >
                Close Scanner
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
