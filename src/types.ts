export enum UserRole {
  PATIENT = 'patient',
  DOCTOR = 'doctor',
}

export interface UserProfile {
  id: string;
  role: UserRole;
  name: string;
  email: string;
  // Patient fields
  age?: string;
  gender?: string;
  bloodGroup?: string;
  address?: string;
  sharingOn?: boolean;
  // Doctor fields
  degree?: string;
}

export interface Reminder {
  id: string;
  patientId: string;
  title: string;
  time: string; // HH:mm
  days: string[]; // ['Mon', 'Tue'...]
  enabled: boolean;
}

export enum RecordType {
  PRESCRIPTION = 'prescription',
  REPORT = 'report',
}

export interface MedicalRecord {
  id: string;
  patientId: string;
  type: RecordType;
  fileUrl: string; // Base64 or mock URL
  fileName: string;
  createdAt: number;
}
