import { useState, useEffect } from 'react';
import { db } from '../../lib/storage';
import { MedicalRecord, UserProfile, RecordType } from '../../types';
import { FileText, Calendar, Filter, Eye } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import RecordPreview from '../../components/RecordPreview';

export default function PatientTimeline({ user }: { user: UserProfile }) {
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [filter, setFilter] = useState<'all' | RecordType>('all');
  const [selectedRecord, setSelectedRecord] = useState<MedicalRecord | null>(null);

  useEffect(() => {
    const fetchRecords = async () => {
      const data = await db.getRecords(user.id);
      setRecords(data);
    };
    fetchRecords();
  }, [user.id]);

  const filteredRecords = filter === 'all' 
    ? records 
    : records.filter(r => r.type === filter);

  return (
    <div className="flex flex-col gap-6 pb-12">
      <div className="flex items-center justify-between pt-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-neutral-900 leading-tight">Medical History</h2>
          <p className="text-sm text-neutral-500 font-medium">All your digital records in one place</p>
        </div>
      </div>

      <div className="flex gap-2 p-1 bg-neutral-200 rounded-2xl">
        {(['all', RecordType.PRESCRIPTION, RecordType.REPORT] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all capitalize ${
              filter === f ? 'bg-white text-blue-600 shadow-sm' : 'text-neutral-500'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {filteredRecords.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 px-8 bg-white rounded-[2rem] border border-dashed border-neutral-200">
          <div className="p-4 bg-neutral-50 rounded-2xl text-neutral-300 mb-4">
            <FileText size={40} />
          </div>
          <h3 className="font-bold text-neutral-900">No records found</h3>
          <p className="text-neutral-400 text-sm font-medium text-center mt-1">Upload your first record to start your timeline.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4 relative">
          {/* Timeline Connector Line */}
          <div className="absolute left-7 top-0 bottom-0 w-0.5 bg-neutral-100 -z-10" />

          <AnimatePresence mode="popLayout">
            {filteredRecords.map((record, idx) => (
              <motion.div
                key={record.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="flex gap-4"
              >
                <div className="relative">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border-4 border-neutral-50 shadow-sm ${
                    record.type === RecordType.PRESCRIPTION ? 'bg-blue-50 text-blue-600' : 'bg-purple-50 text-purple-600'
                  }`}>
                    <FileText size={20} />
                  </div>
                </div>

                <div className="flex-1 bg-white p-5 rounded-[1.5rem] border border-neutral-100 shadow-xl shadow-neutral-100/50 flex flex-col gap-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className={`text-[10px] uppercase tracking-widest font-black px-2 py-0.5 rounded-full ${
                        record.type === RecordType.PRESCRIPTION ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'
                      }`}>
                        {record.type}
                      </span>
                      <h4 className="font-bold text-neutral-900 mt-1 truncate max-w-[150px]">{record.fileName}</h4>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-1 text-[11px] text-neutral-400 font-bold">
                        <Calendar size={12} />
                        {new Date(record.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </div>
                    </div>
                  </div>

                  <button 
                    onClick={() => setSelectedRecord(record)}
                    className="flex items-center justify-center gap-2 py-2.5 bg-neutral-50 border border-neutral-100 rounded-xl text-sm font-bold text-neutral-600 hover:bg-neutral-100 transition-colors"
                  >
                    View Record <Eye size={14} />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      <RecordPreview 
        record={selectedRecord} 
        onClose={() => setSelectedRecord(null)} 
      />
    </div>
  );
}
