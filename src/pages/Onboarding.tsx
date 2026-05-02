import { FormEvent, ChangeEvent, useState } from 'react';
import { db } from '../lib/storage';
import { UserProfile, UserRole } from '../types';
import { useNavigate } from 'react-router-dom';

interface OnboardingProps {
  user: UserProfile;
  onUpdate: (user: UserProfile) => void;
}

export default function Onboarding({ user, onUpdate }: OnboardingProps) {
  const navigate = useNavigate();
  const isPatient = user.role === UserRole.PATIENT;

  const [formData, setFormData] = useState({
    name: user.name || '',
    age: user.age || '',
    gender: user.gender || '',
    bloodGroup: user.bloodGroup || '',
    address: user.address || '',
    degree: user.degree || '',
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const updatedUser: UserProfile = {
      ...user,
      ...formData,
    };
    db.saveUser(updatedUser);
    db.setCurrentUser(updatedUser);
    onUpdate(updatedUser);
    navigate(isPatient ? '/patient/dashboard' : '/doctor/dashboard');
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  return (
    <div className="flex flex-col gap-8 pb-10">
      <div className="text-center pt-8">
        <h2 className="text-2xl font-bold tracking-tight mb-2">Complete Your Profile</h2>
        <p className="text-neutral-500 font-medium">Help us personalize your experience</p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold text-neutral-600 px-1">Full Name</label>
          <input
            required
            name="name"
            value={formData.name}
            onChange={handleChange}
            className="px-5 py-3.5 bg-white border border-neutral-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
          />
        </div>

        {isPatient ? (
          <>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-neutral-600 px-1">Age</label>
                <input
                  required
                  name="age"
                  type="number"
                  value={formData.age}
                  onChange={handleChange}
                  className="px-5 py-3.5 bg-white border border-neutral-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-neutral-600 px-1">Gender</label>
                <select
                  required
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  className="px-5 py-3.5 bg-white border border-neutral-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 shadow-sm appearance-none"
                >
                  <option value="">Select</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-neutral-600 px-1">Blood Group</label>
              <select
                required
                name="bloodGroup"
                value={formData.bloodGroup}
                onChange={handleChange}
                className="px-5 py-3.5 bg-white border border-neutral-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 shadow-sm appearance-none"
              >
                <option value="">Select</option>
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
              </select>
            </div>
          </>
        ) : (
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-neutral-600 px-1">Medical Degree / Specialization</label>
            <input
              required
              name="degree"
              value={formData.degree}
              onChange={handleChange}
              placeholder="e.g. MBBS, Cardiology"
              className="px-5 py-3.5 bg-white border border-neutral-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
            />
          </div>
        )}

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold text-neutral-600 px-1">Address</label>
          <input
            required
            name="address"
            value={formData.address}
            onChange={handleChange}
            className="px-5 py-3.5 bg-white border border-neutral-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
          />
        </div>

        <button
          type="submit"
          className="w-full py-5 mt-4 bg-blue-600 text-white rounded-2xl font-bold text-lg shadow-lg shadow-blue-100 active:scale-[0.98] transition-all"
        >
          Finish Setup
        </button>
      </form>
    </div>
  );
}
