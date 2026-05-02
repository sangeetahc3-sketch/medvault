import { X, Download } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { MedicalRecord } from '../types';

interface RecordPreviewProps {
  record: MedicalRecord | null;
  onClose: () => void;
}

export default function RecordPreview({ record, onClose }: RecordPreviewProps) {
  if (!record) return null;

  const isImage = record.fileUrl.startsWith('data:image/');
  const isPdf = record.fileUrl.startsWith('data:application/pdf');

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          className="bg-white w-full max-w-2xl rounded-[2rem] overflow-hidden flex flex-col max-h-[90vh]"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="p-6 border-b border-neutral-100 flex items-center justify-between bg-white sticky top-0 z-10">
            <div>
              <h3 className="font-bold text-neutral-900 truncate max-w-[200px]">{record.fileName}</h3>
              <p className="text-xs text-neutral-400 font-medium">{new Date(record.createdAt).toLocaleString()}</p>
            </div>
            <div className="flex items-center gap-2">
              <a 
                href={record.fileUrl} 
                download={record.fileName}
                className="p-3 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-100 transition-colors"
                title="Download Record"
              >
                <Download size={20} />
              </a>
              <button 
                onClick={onClose}
                className="p-3 bg-neutral-100 text-neutral-500 rounded-xl hover:bg-neutral-200 transition-colors"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-auto p-4 bg-neutral-50 flex items-center justify-center min-h-[300px]">
            {isImage ? (
              <img 
                src={record.fileUrl} 
                alt={record.fileName} 
                className="max-w-full h-auto rounded-xl shadow-lg"
              />
            ) : isPdf ? (
              <iframe 
                src={record.fileUrl} 
                className="w-full h-[60vh] rounded-xl border-0"
                title={record.fileName}
              />
            ) : (
              <div className="text-center py-10">
                <p className="text-neutral-500 font-medium">Preview not available for this file type.</p>
                <p className="text-neutral-400 text-sm mt-1">Please use the download button to view the record.</p>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
