import { z } from 'zod';

// Update Profile DTO
export const updateProfileSchema = z.object({
  firstName: z.string().trim().min(1).max(100).optional(),
  lastName: z.string().trim().min(1).max(100).optional(),
  username: z
    .string()
    .trim()
    .min(3, 'Username must be at least 3 characters')
    .max(30, 'Username must not exceed 30 characters')
    .regex(
      /^[a-zA-Z0-9_-]+$/,
      'Username can only contain letters, numbers, underscores, and hyphens'
    )
    .optional(),
  avatar: z
    .string()
    .url('Avatar must be a valid URL')
    .regex(/^https:\/\//, 'Avatar URL must use HTTPS')
    .max(500, 'Avatar URL must not exceed 500 characters')
    .optional(),
});

export type UpdateProfileDto = z.infer<typeof updateProfileSchema>;

// Validation: at least one field must be provided for profile update
export const updateProfileSchemaValidated = updateProfileSchema.refine(
  (data) => Object.keys(data).length > 0,
  {
    message: 'At least one field must be provided for update',
  }
);

// Update Settings DTO
export const updateSettingsSchema = z.object({
  theme: z.enum(['light', 'dark', 'system']).optional(),
  language: z.enum(['en', 'es', 'fr', 'de', 'pt', 'ru', 'zh', 'ja']).optional(),
  defaultPrepTime: z
    .number()
    .int()
    .min(0, 'Prep time must be at least 0 seconds')
    .max(60, 'Prep time must not exceed 60 seconds')
    .optional(),
  defaultRestTime: z
    .number()
    .int()
    .min(0, 'Rest time must be at least 0 seconds')
    .max(300, 'Rest time must not exceed 300 seconds')
    .optional(),
  soundEnabled: z.boolean().optional(),
  vibrationEnabled: z.boolean().optional(),
  voiceEnabled: z.boolean().optional(),
  autoTransition: z.boolean().optional(),
});

export type UpdateSettingsDto = z.infer<typeof updateSettingsSchema>;

// Validation: at least one field must be provided for settings update
export const updateSettingsSchemaValidated = updateSettingsSchema.refine(
  (data) => Object.keys(data).length > 0,
  {
    message: 'At least one field must be provided for update',
  }
);
