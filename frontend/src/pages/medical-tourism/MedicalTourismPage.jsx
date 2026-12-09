import React from 'react';
import { useAuth } from '../../context/AuthContext';
import PatientMedicalTourismPage from './PatientMedicalTourismPage';
import HospitalMedicalTourismPage from './HospitalMedicalTourismPage';
import DoctorMedicalTourismPage from './DoctorMedicalTourismPage';

export default function MedicalTourismPage() {
  const { isHospital, isDoctor } = useAuth();

  if (isHospital) {
    return <HospitalMedicalTourismPage />;
  }

  if (isDoctor) {
    return <DoctorMedicalTourismPage />;
  }

  return <PatientMedicalTourismPage />;
}
