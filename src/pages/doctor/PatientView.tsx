import { ReactNode, useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { db } from '../../lib/storage';
import { UserProfile, MedicalRecord, RecordType } from '../../types';
import { ArrowLeft, Lock, FileText, Calendar, ShieldCheck, User, Droplet, MapPin, Eye } from 'lucide-react';
import { motion } from 'motion/react';
import RecordPreview from '../../components/RecordPreview';

export default function PatientView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [patient, setPatient] = useState<UserProfile | null>(null);
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRecord, setSelectedRecord] = useState<MedicalRecord | null>(null);

  useEffect(() => {
    const fetchPatientData = async () => {
      if (id) {
        const p = db.getUserById(id);
        if (p) {
          setPatient(p);
          if (p.sharingOn) {
            const data = await db.getRecords(id);
            setRecords(data);
          }
        }
        setLoading(false);
      }
    };
    fetchPatientData();
  }, [id]);

  if (loading) return <div className="pt-20 text-center font-bold text-neutral-400">Loading Patient Data...</div>;

  if (!patient) {
    return (
      <div className="flex flex-col items-center justify-center pt-24 gap-6 text-center px-6">
        <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center text-red-500">
          <ShieldCheck size={40} />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-neutral-900">Patient Not Found</h2>
          <p className="text-neutral-500 font-medium mt-2">The patient ID "{id}" does not exist in our registry.</p>
        </div>
        <button 
          onClick={() => navigate('/doctor/dashboard')}
          className="px-8 py-3 bg-neutral-900 text-white rounded-xl font-bold"
        >
          Go Back
        </button>
      </div>
    );
  }

  if (!patient.sharingOn) {
    return (
      <div className="flex flex-col items-center justify-center pt-24 gap-6 text-center px-6">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-24 h-24 bg-orange-50 rounded-[2.5rem] flex items-center justify-center text-orange-500"
        >
          <Lock size={48} />
        </motion.div>
        <div>
          <h2 className="text-2xl font-black text-neutral-900">Access Denied</h2>
          <p className="text-neutral-500 font-bold mt-2 leading-relaxed">
            This patient has disabled data sharing. <br/>
            Please ask them to toggle "Sharing ON" in their dashboard.
          </p>
        </div>
        <button 
          onClick={() => navigate('/doctor/dashboard')}
          className="mt-4 flex items-center gap-2 font-black text-blue-600 uppercase tracking-widest text-sm"
        >
          <ArrowLeft size={18} /> Return to Search
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8 pb-10">
      <button 
        onClick={() => navigate('/doctor/dashboard')}
        className="flex items-center gap-2 text-neutral-400 font-bold hover:text-neutral-900 transition-colors"
      >
        <ArrowLeft size={18} /> Back to Dashboard
      </button>

      <div>
        <h2 className="text-2xl font-black text-neutral-900 tracking-tight">Patient File</h2>
        <p className="text-sm font-bold text-neutral-500">Verified Health Record Access</p>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white p-6 rounded-[2.5rem] border border-neutral-100 shadow-xl shadow-neutral-100/50 flex flex-col gap-6"
      >
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600">
            <User size={32} />
          </div>
          <div>
            <h3 className="text-xl font-black text-neutral-900 leading-tight">{patient.name}</h3>
            <p className="text-neutral-400 font-bold text-xs uppercase tracking-widest">ID: {patient.id}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Detail icon={<User size={14} />} label="Age/Sex" value={`${patient.age}/${patient.gender}`} />
          <Detail icon={<Droplet size={14} />} label="Blood" value={patient.bloodGroup || 'N/A'} />
        </div>

        <div className="flex items-start gap-3 p-4 bg-neutral-50 rounded-2xl">
          <MapPin size={16} className="text-neutral-400 mt-1 flex-shrink-0" />
          <p className="text-sm text-neutral-600 leading-relaxed font-bold">{patient.address}</p>
        </div>
      </motion.div>

      <div className="flex flex-col gap-5">
        <h3 className="text-lg font-black text-neutral-900 px-1">Medical Timeline</h3>
        
        {records.length === 0 ? (
          <div className="p-8 text-center bg-neutral-50 rounded-[2rem] border border-dashed border-neutral-200">
            <p className="text-neutral-400 font-bold">No records available for this patient.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {records.map((record) => (
              <div 
                key={record.id}
                className="bg-white p-5 rounded-3xl border border-neutral-100 shadow-md flex items-center justify-between"
              >
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-2xl ${record.type === RecordType.PRESCRIPTION ? 'bg-blue-50 text-blue-600' : 'bg-purple-50 text-purple-600'}`}>
                    <FileText size={20} />
                  </div>
                  <div>
                    <h4 className="font-bold text-neutral-900 text-sm">{record.fileName}</h4>
                    <p className="text-[10px] uppercase font-black tracking-widest text-neutral-400 flex items-center gap-1 mt-0.5">
                      <Calendar size={10} />
                      {new Date(record.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <button 
                  onClick={() => setSelectedRecord(record)}
                  className="p-3 bg-neutral-50 rounded-xl text-neutral-400 hover:text-blue-600 transition-colors"
                >
                  <Eye size={18} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
      
      <RecordPreview 
        record={selectedRecord} 
        onClose={() => setSelectedRecord(null)} 
      />
    </div>
  );
}

function Detail({ icon, label, value }: { icon: ReactNode, label: string, value: string }) {
  return (
    <div className="flex flex-col gap-1 p-4 bg-neutral-50 rounded-2xl">
      <div className="flex items-center gap-2 text-[9px] uppercase font-black tracking-[0.15em] text-neutral-400">
        {icon}
        {label}
      </div>
      <span className="font-black text-neutral-700 text-sm">{value}</span>
    </div>
  );
}
