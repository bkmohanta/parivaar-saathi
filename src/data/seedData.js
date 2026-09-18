// Implements FR-01 to FR-10 (Comprehensive Initial Seed Data)
import { getTodayDateString } from '../utils/dateUtils.js';

const today = getTodayDateString();

// Helper to get relative ISO date strings (e.g. -5 days, +2 days)
const getRelativeDate = (offsetDays) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split('T')[0];
};

export const initialUsers = [
  {
    id: 'usr-admin-01',
    name: 'Priya Sharma',
    email: 'priya@example.com',
    role: 'admin',
    phone: '+91 98765 43210',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    created_at: getRelativeDate(-90)
  },
  {
    id: 'usr-caregiver-02',
    name: 'Dr. Amit Verma',
    email: 'amit@example.com',
    role: 'caregiver',
    phone: '+91 98765 43211',
    avatar: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=150&auto=format&fit=crop&q=80',
    created_at: getRelativeDate(-60)
  },
  {
    id: 'usr-viewer-03',
    name: 'Ramesh Sharma',
    email: 'ramesh@example.com',
    role: 'careReceiver',
    phone: '+91 98765 43212',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    created_at: getRelativeDate(-45)
  },
  {
    id: 'usr-doctor-04',
    name: 'Dr. K. S. Murthy',
    email: 'murthy@example.com',
    role: 'doctor',
    phone: '+91 80 2525 1234',
    avatar: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=150&auto=format&fit=crop&q=80',
    created_at: getRelativeDate(-30)
  }
];

// Normalized Family entity (no redundant memberIds array)
export const initialFamilies = [
  {
    id: 'fam-sharma-01',
    family_name: 'The Sharma Family Circle',
    code: 'SHARMA-2026',
    created_at: getRelativeDate(-90)
  }
];

// Normalized FamilyMember relations (Single source of truth for membership)
export const initialFamilyMembers = [
  {
    id: 'fm-01',
    family_id: 'fam-sharma-01',
    user_id: 'usr-admin-01',
    role: 'admin',
    joined_at: getRelativeDate(-90)
  },
  {
    id: 'fm-02',
    family_id: 'fam-sharma-01',
    user_id: 'usr-caregiver-02',
    role: 'caregiver',
    joined_at: getRelativeDate(-60)
  },
  {
    id: 'fm-03',
    family_id: 'fam-sharma-01',
    user_id: 'usr-viewer-03',
    role: 'careReceiver',
    joined_at: getRelativeDate(-45)
  }
];

export const initialPatients = [
  {
    id: 'pat-ramesh-01',
    family_id: 'fam-sharma-01',
    profile: {
      name: 'Ramesh Sharma',
      age: 72,
      gender: 'Male',
      blood_group: 'B+',
      conditions: ['Type 2 Diabetes Mellitus', 'Essential Hypertension', 'Mild Osteoarthritis'],
      allergies: ['Penicillin', 'Sulfa drugs'],
      emergency_contact: {
        name: 'Priya Sharma (Daughter)',
        relation: 'Daughter',
        phone: '+91 98765 43210'
      },
      primary_doctor: {
        name: 'Dr. K. S. Murthy',
        clinic: 'Apollo Medical Centre, Bengaluru',
        phone: '+91 80 2525 1234'
      },
      notes: 'Requires blood glucose monitoring before breakfast. Uses a walking stick for assistance.'
    }
  }
];

export const initialMedications = [
  {
    id: 'med-01',
    patient_id: 'pat-ramesh-01',
    name: 'Metformin Hydrochloride',
    dosage: '500 mg',
    frequency: 'Twice Daily',
    timing: 'After Food',
    time_of_day: '08:30',
    instructions: 'Take 1 tablet after breakfast and 1 after dinner with water.',
    status: 'active',
    prescribed_by: 'Dr. K. S. Murthy',
    start_date: getRelativeDate(-60),
    end_date: getRelativeDate(120)
  },
  {
    id: 'med-02',
    patient_id: 'pat-ramesh-01',
    name: 'Amlodipine Besylate',
    dosage: '5 mg',
    frequency: 'Once Daily',
    timing: 'Morning',
    time_of_day: '09:00',
    instructions: 'Take in the morning for blood pressure maintenance.',
    status: 'active',
    prescribed_by: 'Dr. Sunita Rao',
    start_date: getRelativeDate(-90),
    end_date: getRelativeDate(90)
  },
  {
    id: 'med-03',
    patient_id: 'pat-ramesh-01',
    name: 'Atorvastatin Calcium',
    dosage: '10 mg',
    frequency: 'Once Daily',
    timing: 'Night',
    time_of_day: '21:00',
    instructions: 'Take after dinner before going to sleep.',
    status: 'active',
    prescribed_by: 'Dr. Sunita Rao',
    start_date: getRelativeDate(-45),
    end_date: getRelativeDate(135)
  },
  {
    id: 'med-04',
    patient_id: 'pat-ramesh-01',
    name: 'Calcium Carbonate + Vit D3',
    dosage: '500 mg / 250 IU',
    frequency: 'Once Daily',
    timing: 'Afternoon',
    time_of_day: '13:30',
    instructions: 'Post lunch for joint and bone strength.',
    status: 'active',
    prescribed_by: 'Dr. Rajesh Iyer',
    start_date: getRelativeDate(-30),
    end_date: getRelativeDate(60)
  }
];

export const initialReminders = [
  {
    id: 'rem-today-01',
    medication_id: 'med-01',
    status: 'taken',
    time: '08:30',
    date: today,
    notes: 'Taken on time with oats'
  },
  {
    id: 'rem-today-02',
    medication_id: 'med-02',
    status: 'taken',
    time: '09:00',
    date: today,
    notes: 'BP checked: 128/82 mmHg'
  },
  {
    id: 'rem-today-03',
    medication_id: 'med-04',
    status: 'pending',
    time: '13:30',
    date: today,
    notes: 'Scheduled after lunch'
  },
  {
    id: 'rem-today-04',
    medication_id: 'med-03',
    status: 'pending',
    time: '21:00',
    date: today,
    notes: 'Bedtime dose'
  },
  // Yesterday's reminders
  {
    id: 'rem-yest-01',
    medication_id: 'med-01',
    status: 'taken',
    time: '08:30',
    date: getRelativeDate(-1),
    notes: 'Taken after breakfast'
  },
  {
    id: 'rem-yest-02',
    medication_id: 'med-02',
    status: 'taken',
    time: '09:00',
    date: getRelativeDate(-1),
    notes: 'Taken'
  },
  {
    id: 'rem-yest-03',
    medication_id: 'med-04',
    status: 'taken',
    time: '13:30',
    date: getRelativeDate(-1),
    notes: 'Taken'
  },
  {
    id: 'rem-yest-04',
    medication_id: 'med-03',
    status: 'skipped',
    time: '21:00',
    date: getRelativeDate(-1),
    notes: 'Patient felt mild indigestion, advised to skip night statin'
  }
];

export const initialCareTasks = [
  {
    id: 'task-01',
    assignee_id: 'usr-admin-01',
    status: 'in_progress',
    title: 'Order monthly prescription refill from pharmacy',
    description: 'Metformin and Amlodipine strips have 4 days remaining. Order from MedPlus.',
    due_date: today,
    due_time: '17:00',
    priority: 'high',
    created_by: 'usr-admin-01',
    patient_id: 'pat-ramesh-01',
    completed_at: null
  },
  {
    id: 'task-02',
    assignee_id: 'usr-caregiver-02',
    status: 'completed',
    title: 'Morning fasting blood glucose & BP check',
    description: 'Recorded 118 mg/dL fasting and 126/82 mmHg blood pressure.',
    due_date: today,
    due_time: '08:00',
    priority: 'urgent',
    created_by: 'usr-admin-01',
    patient_id: 'pat-ramesh-01',
    completed_at: `${today}T08:15:00.000Z`
  },
  {
    id: 'task-03',
    assignee_id: 'usr-caregiver-02',
    status: 'pending',
    title: 'Assist with knee mobility exercises (15 mins)',
    description: 'Perform seated quad sets and ankle pumps prescribed by Dr. Iyer.',
    due_date: today,
    due_time: '16:30',
    priority: 'medium',
    created_by: 'usr-caregiver-02',
    patient_id: 'pat-ramesh-01',
    completed_at: null
  },
  {
    id: 'task-04',
    assignee_id: 'usr-admin-01',
    title: 'Collect updated lipid profile lab report',
    description: 'Collect printed hardcopy from Lal PathLabs for upcoming cardiologist visit.',
    due_date: getRelativeDate(2),
    due_time: '11:00',
    priority: 'medium',
    created_by: 'usr-admin-01',
    patient_id: 'pat-ramesh-01',
    completed_at: null
  },
  {
    id: 'task-05',
    assignee_id: 'usr-admin-01',
    status: 'completed',
    title: 'Verify senior citizen health insurance renewal',
    description: 'Confirm policy document dispatched and cashless hospital network active.',
    due_date: getRelativeDate(-4),
    due_time: '18:00',
    priority: 'low',
    created_by: 'usr-admin-01',
    patient_id: 'pat-ramesh-01',
    completed_at: `${getRelativeDate(-4)}T17:30:00.000Z`
  }
];

export const initialAppointments = [
  {
    id: 'apt-01',
    patient_id: 'pat-ramesh-01',
    doctor: 'Dr. K. S. Murthy',
    specialty: 'Diabetologist / Endocrinologist',
    date: getRelativeDate(5),
    time: '10:30',
    location: 'Apollo Medical Centre, OPD Room 204',
    notes: 'Quarterly review of 3-month HbA1c log and peripheral neuropathy foot check.',
    status: 'scheduled',
    follow_up_date: getRelativeDate(95)
  },
  {
    id: 'apt-02',
    patient_id: 'pat-ramesh-01',
    doctor: 'Dr. Sunita Rao',
    specialty: 'Senior Consultant Cardiologist',
    date: getRelativeDate(14),
    time: '11:15',
    location: 'Manipal Hospital, Old Airport Road, Bengaluru',
    notes: 'Routine 6-month resting ECG and Echocardiogram review.',
    status: 'scheduled',
    follow_up_date: getRelativeDate(180)
  },
  {
    id: 'apt-03',
    patient_id: 'pat-ramesh-01',
    doctor: 'Dr. Rajesh Iyer',
    specialty: 'Consultant Orthopedic Surgeon',
    date: getRelativeDate(-18),
    time: '16:00',
    location: 'Fortis Hospital, Bannerghatta Road',
    notes: 'Right knee joint crepitus evaluated. Advised physiotherapy and Calcium+D3 supplement.',
    status: 'completed',
    follow_up_date: getRelativeDate(60)
  }
];

export const initialDocuments = [
  {
    id: 'doc-01',
    patient_id: 'pat-ramesh-01',
    title: 'Comprehensive HbA1c & Fasting Glucose Report',
    type: 'Lab Report',
    file_url: 'https://example.com/reports/hba1c-aug2026.pdf',
    uploaded_at: getRelativeDate(-5),
    uploaded_by: 'Priya Sharma',
    file_size: '342 KB',
    tags: ['HbA1c', 'Diabetic Profile', 'Blood Test']
  },
  {
    id: 'doc-02',
    patient_id: 'pat-ramesh-01',
    title: 'Cardiology Prescription & Treatment Sheet',
    type: 'Prescription',
    file_url: 'https://example.com/prescriptions/cardio-jul2026.pdf',
    uploaded_at: getRelativeDate(-20),
    uploaded_by: 'Dr. Amit Verma',
    file_size: '180 KB',
    tags: ['Cardiology', 'Amlodipine', 'BP Protocol']
  },
  {
    id: 'doc-03',
    patient_id: 'pat-ramesh-01',
    title: 'Bilateral Knee Joint Digital X-Ray Report',
    type: 'Scan & Imaging',
    file_url: 'https://example.com/scans/knee-xray-jul2026.pdf',
    uploaded_at: getRelativeDate(-18),
    uploaded_by: 'Priya Sharma',
    file_size: '1.8 MB',
    tags: ['X-Ray', 'Orthopedic', 'Joint Health']
  },
  {
    id: 'doc-04',
    patient_id: 'pat-ramesh-01',
    title: 'Senior Citizen Cashless Mediclaim E-Card',
    type: 'Insurance',
    file_url: 'https://example.com/insurance/star-health-ecard.pdf',
    uploaded_at: getRelativeDate(-45),
    uploaded_by: 'Vikram Sharma',
    file_size: '520 KB',
    tags: ['Mediclaim', 'Insurance', 'TPA', 'Policy']
  }
];

// Generate 30 days of realistic adherence logs for Recharts analytics
export const initialAdherenceLogs = (() => {
  const logs = [
    {
      id: 'adh-today-01',
      reminder_id: 'rem-today-01',
      result: 'taken',
      medication_id: 'med-01',
      patient_id: 'pat-ramesh-01',
      timestamp: `${today}T08:35:00.000Z`,
      notes: 'Taken with breakfast'
    },
    {
      id: 'adh-today-02',
      reminder_id: 'rem-today-02',
      result: 'taken',
      medication_id: 'med-02',
      patient_id: 'pat-ramesh-01',
      timestamp: `${today}T09:05:00.000Z`,
      notes: 'BP logged 128/82'
    },
    {
      id: 'adh-yest-01',
      reminder_id: 'rem-yest-01',
      result: 'taken',
      medication_id: 'med-01',
      patient_id: 'pat-ramesh-01',
      timestamp: `${getRelativeDate(-1)}T08:40:00.000Z`,
      notes: 'Taken'
    },
    {
      id: 'adh-yest-02',
      reminder_id: 'rem-yest-02',
      result: 'taken',
      medication_id: 'med-02',
      patient_id: 'pat-ramesh-01',
      timestamp: `${getRelativeDate(-1)}T09:10:00.000Z`,
      notes: 'Taken'
    },
    {
      id: 'adh-yest-03',
      reminder_id: 'rem-yest-03',
      result: 'taken',
      medication_id: 'med-04',
      patient_id: 'pat-ramesh-01',
      timestamp: `${getRelativeDate(-1)}T13:45:00.000Z`,
      notes: 'Taken'
    },
    {
      id: 'adh-yest-04',
      reminder_id: 'rem-yest-04',
      result: 'skipped',
      medication_id: 'med-03',
      patient_id: 'pat-ramesh-01',
      timestamp: `${getRelativeDate(-1)}T21:15:00.000Z`,
      notes: 'Skipped due to mild gastric fullness'
    }
  ];

  // Populate past 28 days mock logs (approx 88% taken, 8% skipped, 4% missed)
  for (let i = 2; i <= 28; i++) {
    const dateStr = getRelativeDate(-i);
    // Metformin Morning
    logs.push({
      id: `adh-hist-${i}-1`,
      reminder_id: `rem-hist-${i}-1`,
      result: i % 14 === 0 ? 'skipped' : 'taken',
      medication_id: 'med-01',
      patient_id: 'pat-ramesh-01',
      timestamp: `${dateStr}T08:32:00.000Z`,
      notes: ''
    });
    // Amlodipine Morning
    logs.push({
      id: `adh-hist-${i}-2`,
      reminder_id: `rem-hist-${i}-2`,
      result: i % 21 === 0 ? 'missed' : 'taken',
      medication_id: 'med-02',
      patient_id: 'pat-ramesh-01',
      timestamp: `${dateStr}T09:05:00.000Z`,
      notes: ''
    });
    // Atorvastatin Night
    logs.push({
      id: `adh-hist-${i}-3`,
      reminder_id: `rem-hist-${i}-3`,
      result: i % 10 === 0 ? 'skipped' : 'taken',
      medication_id: 'med-03',
      patient_id: 'pat-ramesh-01',
      timestamp: `${dateStr}T21:10:00.000Z`,
      notes: ''
    });
  }

  return logs;
})();

export const initialSettings = {
  id: 'set-default-01',
  user_id: 'usr-admin-01',
  notifications_enabled: true,
  reminder_sound: true,
  advance_notice_mins: 15,
  theme: 'light'
};
