// mobile/src/features/labs/useLabUpload.ts
import { useMutation, useQuery } from '@tanstack/react-query';
import { apiClient } from '@/shared/api/client';
import {
    LabTaskState,
    UploadFilePayload,
    uploadMultipartFile,
} from '@/shared/api/tasks';

export interface LabBiomarkerDto {
    name: string;
    value: number;
    unit: string;
    referenceMin: number;
    referenceMax: number;
}

export interface LabReportResponse {
    id: number;
    uploadedAt: string;
    biomarkers: LabBiomarkerDto[];
    recommendations: string[];
}

async function uploadLabDocument(
    file: UploadFilePayload,
): Promise<LabTaskState> {
    return uploadMultipartFile<LabTaskState>('/api/labs/upload', file);
}

async function fetchLabReport(reportId: number): Promise<LabReportResponse> {
    const { data } = await apiClient.get<LabReportResponse>(
        `/api/labs/${reportId}`,
    );
    return data;
}

export function useLabUpload() {
    return useMutation({
        mutationFn: uploadLabDocument,
    });
}

export function useLabReport(reportId?: number | string | null) {
    const numericId =
        reportId !== null && reportId !== undefined ? Number(reportId) : 0;
    const isValidId = Number.isFinite(numericId) && numericId > 0;

    return useQuery({
        queryKey: ['lab-report', numericId],
        queryFn: () => fetchLabReport(numericId),
        enabled: isValidId,
    });
}