import React, { useState, useEffect } from 'react';
import { db } from '../lib/storage';
import { Reminder, UserProfile } from '../types';
import { Bell, Plus, Trash2, Clock, Calendar as CalIcon, ChevronRight, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function Reminders({ user }: { user: UserProfile }) {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newTime, setNewTime] = useState('08:00');

  useEffect(() => {
    loadReminders();
  }, [user.id]);

  const loadReminders = async () => {
    const data = await db.getReminders(user.id);
    setReminders(data);
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle) return;
    await db.addReminder({
      patientId: user.id,
      title: newTitle,
      time: newTime,
      days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      enabled: true
    });
    setNewTitle('');
    setIsAdding(false);
    loadReminders();
  };

  const handleDelete = async (id: string) => {
    await db.deleteReminder(id);
    loadReminders();
  };

  const toggleReminder = async (reminder: Reminder) => {
    const updated = { ...reminder, enabled: !reminder.enabled };
    await db.updateReminder(updated);
    loadReminders();
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between px-1">
        <h3 className="font-black text-neutral-900 flex items-center gap-2">
          <Bell size={20} className="text-blue-600" />
          Medication Reminders
        </h3>
        <button 
          onClick={() => setIsAdding(true)}
          className="p-2 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-100 transition-colors"
        >
          <Plus size={18} />
        </button>
      </div>

      <AnimatePresence>
        {isAdding && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <form onSubmit={handleAdd} className="bg-white p-5 rounded-[2rem] border-2 border-blue-100 shadow-xl shadow-blue-50 mb-4 flex flex-col gap-4">
              <div className="flex justify-between items-center">
                <span className="text-xs font-black uppercase tracking-widest text-blue-600">New Reminder</span>
                <button type="button" onClick={() => setIsAdding(false)} className="text-neutral-300"><X size={18} /></button>
              </div>
              
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-black uppercase text-neutral-400 px-1">Medication Name</label>
                <input 
                  autoFocus
                  required
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  placeholder="e.g. Vitamin D3"
                  className="px-4 py-3 bg-neutral-50 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-sm font-medium"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-black uppercase text-neutral-400 px-1">Time</label>
                <input 
                  type="time"
                  required
                  value={newTime}
                  onChange={e => setNewTime(e.target.value)}
                  className="px-4 py-3 bg-neutral-50 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-sm font-medium"
                />
              </div>

              <button type="submit" className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold text-sm shadow-lg shadow-blue-100">
                Save Reminder
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-col gap-3">
        {reminders.length === 0 ? (
          <div className="py-8 text-center bg-neutral-50 rounded-[1.5rem] border border-dashed border-neutral-200">
            <p className="text-xs text-neutral-400 font-bold uppercase tracking-widest">No Active Reminders</p>
          </div>
        ) : (
          reminders.map((rem) => (
            <motion.div 
              layout
              key={rem.id}
              className={`p-4 bg-white rounded-[1.5rem] border border-neutral-100 shadow-sm flex items-center justify-between transition-opacity ${!rem.enabled ? 'opacity-60' : ''}`}
            >
              <div className="flex items-center gap-4">
                <button 
                  onClick={() => toggleReminder(rem)}
                  className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${rem.enabled ? 'bg-blue-50 text-blue-600' : 'bg-neutral-100 text-neutral-400'}`}
                >
                  <Bell size={18} />
                </button>
                <div>
                  <h4 className="font-bold text-neutral-900 text-sm">{rem.title}</h4>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <Clock size={12} className="text-neutral-400" />
                    <span className="text-xs font-black text-neutral-500 uppercase tracking-tight">{rem.time}</span>
                  </div>
                </div>
              </div>

              <button 
                onClick={() => handleDelete(rem.id)}
                className="p-2 text-neutral-200 hover:text-red-500 transition-colors"
              >
                <Trash2 size={16} />
              </button>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
