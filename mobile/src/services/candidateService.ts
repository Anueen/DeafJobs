import { apiRequest } from "./api";
import type { User } from "./authService";

export interface CandidateProfile {
  experience_band: string | null;
  city: string | null;
  state: string | null;
  open_to_relocate: boolean | number;
  remote_only: boolean | number;
  salary_min_lpa: string | number | null;
  salary_max_lpa: string | number | null;
  hide_salary: boolean | number;
}

export interface DashboardResponse {
  message: string;
  user: User & {
    phone: string;
    created_at: string;
  };
  profile: CandidateProfile | null;
}

export interface EducationLevel {
  id: number;
  label: string;
}

export interface EducationData {
  level_id: number;
  course_name?: string;
  institute: string;
  year_passed: number;
}

export interface EducationRecord {
  id: string;
  education_level: string;
  course_name: string | null;
  institute: string;
  year_passed: number;
}

export const getDashboard = (token: string) =>
  apiRequest<DashboardResponse>(
    "/candidate/dashboard",
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

export const getEducationLevels = (token: string) =>
  apiRequest<{
    message: string;
    education_levels: EducationLevel[];
  }>("/candidate/education-levels", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

export const getEducation = (token: string) =>
  apiRequest<{
    message: string;
    education: EducationRecord[];
  }>("/candidate/education", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

export const addEducation = (
  token: string,
  data: EducationData
) =>
  apiRequest<{
    message: string;
    education: EducationData & { id: string };
  }>("/candidate/education", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });