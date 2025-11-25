import { Patient } from '../types/patient';
import { getToken } from '../lib/auth';

const API_BASE_URL = 'http://localhost:8000/api/v1';

export const getPatients = async (): Promise<Patient[]> => {
  try {
    const token = getToken();
    const response = await fetch(`${API_BASE_URL}/patients`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    if (!response.ok) {
      throw new Error('Network response was not ok');
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Failed to fetch patients:', error);
    return [];
  }
};

export const createPatient = async (patientData: Omit<Patient, 'id'>): Promise<Patient> => {
  const token = getToken();
  const response = await fetch(`${API_BASE_URL}/patients`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(patientData),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.detail || 'Failed to create patient');
  }

  return response.json();
};

export const updatePatient = async (patientId: string, patientData: Partial<Patient>): Promise<Patient> => {
  const token = getToken();
  const response = await fetch(`${API_BASE_URL}/patients/${patientId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(patientData),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.detail || 'Failed to update patient');
  }

  return response.json();
};