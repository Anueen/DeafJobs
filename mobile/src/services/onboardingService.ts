import { apiRequest } from './api';

export interface OnboardingProgress {
    current_step: number;
    total_steps: number;
    skipped_steps: number[] | string;
    started_at: string | null;
    completed_at: string | null;
}

export const getOnboardingProgress = (
    token: string
) => {
    return apiRequest<{
        message: string;
        progress: OnboardingProgress;
    }>('/onboarding/progress', {
        method: 'GET',
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
};

export const startOnboarding = (
    token: string
) => {
    return apiRequest<{
        message: string;
    }>('/onboarding/start', {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
};
export type ExperienceBand =
    | 'fresher'
    | 'less_than_1'
    | '1_to_3'
    | '3_to_5'
    | '5_plus';

export const saveExperienceStep = (
    token: string,
    experienceBand: ExperienceBand | null,
    skip = false
) =>
    apiRequest<{
        message: string;
        experience_band: ExperienceBand | null;
        current_step: number;
        total_steps: number;
    }>('/onboarding/experience', {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
            experience_band: experienceBand,
            skip,
        }),
    });

export type JobType =
    | 'full_time'
    | 'part_time'
    | 'internship'
    | 'freelance'
    | 'contract';

export type WorkMode =
    | 'on_site'
    | 'remote'
    | 'hybrid';

export const saveJobPreferencesStep = (
    token: string,
    jobTypes: JobType[],
    workModes: WorkMode[],
    skip = false
) =>
    apiRequest<{
        message: string;
        job_types: JobType[];
        work_modes: WorkMode[];
        remote_only: boolean;
        current_step: number;
        total_steps: number;
    }>('/onboarding/job-preferences', {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
            job_types: jobTypes,
            work_modes: workModes,
            skip,
        }),
    });

export interface PreferredLocation {
    city: string;
    state: string;
}

export const saveLocationsStep = (
    token: string,
    locations: PreferredLocation[],
    openToRelocate: boolean,
    skip = false
) =>
    apiRequest<{
        message: string;
        preferred_locations: PreferredLocation[];
        open_to_relocate: boolean;
        current_step: number;
        total_steps: number;
    }>('/onboarding/locations', {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
            preferred_locations: locations,
            open_to_relocate: openToRelocate,
            skip,
        }),
    });

export type CommunicationPreference =
    | 'written_text'
    | 'isl'
    | 'interpreter_assisted';

export const saveCommunicationStep = (
    token: string,
    preferences: CommunicationPreference[],
    skip = false
) =>
    apiRequest<{
        message: string;
        communication_preferences?: CommunicationPreference[];
        completed: boolean;
        current_step: number;
        total_steps: number;
    }>('/onboarding/communication', {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
            communication_preferences: preferences,
            skip,
        }),
    });

export const saveSkillsStep = (
    token: string,
    skills: string[],
    skip = false
) =>
    apiRequest<{
        message: string;
        skills: string[];
        current_step: number;
        total_steps: number;
    }>('/onboarding/skills', {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
            skills,
            skip,
        }),
    });

export const saveEducationStep = (
    token: string,
    levelId: number | null,
    skip = false
) => {
    return apiRequest<{
        message: string;
        current_step: number;
        total_steps: number;
    }>('/onboarding/education', {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
            level_id: levelId,
            skip,
        }),
    });
};