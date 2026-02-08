import { z } from 'zod';

export const uploadSchema = z.object({
    clientId: z.number().min(1, 'Please select a client'),
    file: z.instanceof(File).refine(
        (file) => ['text/csv', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'application/vnd.ms-excel'].includes(file.type) ||
            file.name.endsWith('.csv') || file.name.endsWith('.xlsx') || file.name.endsWith('.xls'),
        'Please upload a CSV or Excel file'
    ),
});

export type UploadFormData = z.infer<typeof uploadSchema>;
