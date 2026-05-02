import { ChangeEvent, FormEvent, useState } from 'react';
import { db } from '../../lib/storage';
import { RecordType, UserProfile } from '../../types';
import { useNavigate } from 'react-router-dom';
import { Upload as UploadIcon, FileText, CheckCircle2, ChevronRight, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function PatientUpload({ user }: { user: UserProfile }) {
  const navigate = useNavigate();
  const [type, setType] = useState<RecordType>(RecordType.PRESCRIPTION);
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      // Limit to 10MB for demo, although IDB can handle more.
      if (selectedFile.size > 10 * 1024 * 1024) {
        alert('File is too large. Please select a file under 10MB.');
        return;
      }
      setFile(selectedFile);
    }
  };

  const handleUpload = async (e: FormEvent) => {
    e.preventDefault();
    if (!file) return;

    setUploading(true);
    
    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        await db.addRecord({
          patientId: user.id,
          type,
          fileName: file.name,
          fileUrl: reader.result as string,
        });
        setUploading(false);
        setSuccess(true);
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error("Upload failed", error);
      setUploading(false);
      alert("Failed to save record. Storage might be full or blocked.");
    }
  };

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center pt-24 gap-6 text-center">
        <motion.div 
          initial={{ scale: 0 }} 
          animate={{ scale: 1 }} 
          className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center text-green-500"
        >
          <CheckCircle2 size={60} />
        </motion.div>
        <div>
          <h2 className="text-2xl font-bold text-neutral-900">Upload Successful</h2>
          <p className="text-neutral-500 font-medium mt-2">Your medical record has been saved.</p>
        </div>
        <button 
          onClick={() => navigate('/patient/timeline')}
          className="mt-4 px-8 py-4 bg-blue-600 text-white rounded-2xl font-bold shadow-lg shadow-blue-100 flex items-center gap-2"
        >
          View Timeline <ChevronRight size={20} />
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="pt-6">
        <h2 className="text-2xl font-bold tracking-tight mb-2">Upload Record</h2>
        <p className="text-neutral-500 font-medium">Add a new prescription or medical report</p>
      </div>

      <form onSubmit={handleUpload} className="flex flex-col gap-8">
        <div className="flex flex-col gap-3">
          <label className="text-sm font-bold text-neutral-600 px-1">Record Type</label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setType(RecordType.PRESCRIPTION)}
              className={`py-4 rounded-2xl font-bold border-2 transition-all flex items-center justify-center gap-2 ${
                type === RecordType.PRESCRIPTION 
                ? 'bg-blue-50 border-blue-600 text-blue-700' 
                : 'bg-white border-neutral-100 text-neutral-500'
              }`}
            >
              <FileText size={20} />
              Prescription
            </button>
            <button
              type="button"
              onClick={() => setType(RecordType.REPORT)}
              className={`py-4 rounded-2xl font-bold border-2 transition-all flex items-center justify-center gap-2 ${
                type === RecordType.REPORT 
                ? 'bg-blue-50 border-blue-600 text-blue-700' 
                : 'bg-white border-neutral-100 text-neutral-500'
              }`}
            >
              <FileText size={20} />
              Report
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <label className="text-sm font-bold text-neutral-600 px-1">Select File (Image/PDF)</label>
          {!file ? (
            <label className="border-2 border-dashed border-neutral-200 rounded-[2rem] p-12 flex flex-col items-center gap-4 bg-white cursor-pointer hover:border-blue-400 transition-colors">
              <input type="file" className="hidden" accept="image/*,application/pdf" onChange={handleFileChange} />
              <div className="p-4 bg-blue-50 rounded-2xl text-blue-600">
                <UploadIcon size={32} />
              </div>
              <div className="text-center">
                <p className="font-bold text-neutral-900">Tap to upload</p>
                <p className="text-xs text-neutral-400 font-medium mt-1">Maximum size: 5MB</p>
              </div>
            </label>
          ) : (
            <div className="p-6 bg-white border border-neutral-100 rounded-3xl flex items-center justify-between shadow-sm">
              <div className="flex items-center gap-4 overflow-hidden">
                <div className="p-3 bg-neutral-100 rounded-xl text-neutral-500 flex-shrink-0">
                  <FileText size={24} />
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-neutral-900 truncate">{file.name}</p>
                  <p className="text-xs text-neutral-400 font-medium tracking-tight">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                </div>
              </div>
              <button 
                onClick={() => setFile(null)}
                className="p-2 text-neutral-300 hover:text-red-500"
              >
                <X size={20} />
              </button>
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={!file || uploading}
          className={`w-full py-5 rounded-2xl font-bold text-lg shadow-lg transition-all flex items-center justify-center gap-3 ${
            !file || uploading 
            ? 'bg-neutral-200 text-neutral-400 shadow-none cursor-not-allowed' 
            : 'bg-blue-600 text-white shadow-blue-100'
          }`}
        >
          {uploading ? (
            <>
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Uploading...
            </>
          ) : (
            'Confirm Upload'
          )}
        </button>
      </form>
    </div>
  );
}
