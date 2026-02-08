import { z } from 'zod';

export const clientSchema = z.object({
    name: z.string().min(1, 'Client name is required').max(255),
});

export type ClientFormData = z.infer<typeof clientSchema>;
