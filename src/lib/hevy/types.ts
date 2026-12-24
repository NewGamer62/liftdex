import { z } from "zod";

export const hevySetTypeSchema = z.enum(["normal", "warmup", "dropset", "failure"]);

export const hevySetSchema = z.object({
  index: z.number(),
  type: hevySetTypeSchema.catch("normal"),
  weight_kg: z.number().nullable().optional(),
  reps: z.number().nullable().optional(),
  distance_meters: z.number().nullable().optional(),
  duration_seconds: z.number().nullable().optional(),
  rpe: z.number().nullable().optional(),
  custom_metric: z.number().nullable().optional(),
});

export const hevyWorkoutExerciseSchema = z.object({
  index: z.number(),
  title: z.string(),
  exercise_template_id: z.string(),
  superset_id: z.number().nullable().optional(),
  notes: z.string().nullable().optional(),
  sets: z.array(hevySetSchema).default([]),
});

export const hevyWorkoutMediaSchema = z.object({
  type: z.string(),
  url: z.string(),
  thumbnail_url: z.string().nullable().optional(),
});

export const hevyWorkoutSchema = z.object({
  id: z.string(),
  title: z.string(),
  routine_id: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
  start_time: z.string(),
  end_time: z.string(),
  created_at: z.string().optional(),
  updated_at: z.string().optional(),
  media: z.array(hevyWorkoutMediaSchema).optional().default([]),
  exercises: z.array(hevyWorkoutExerciseSchema).default([]),
});

export const hevyWorkoutsPageSchema = z.object({
  page: z.number(),
  page_count: z.number(),
  workouts: z.array(hevyWorkoutSchema),
});

export const hevyWorkoutEventSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("updated"),
    workout: hevyWorkoutSchema,
  }),
  z.object({
    type: z.literal("deleted"),
    id: z.string(),
    deleted_at: z.string(),
  }),
]);

export const hevyWorkoutEventsPageSchema = z.object({
  page: z.number(),
  page_count: z.number(),
  events: z.array(hevyWorkoutEventSchema),
});

export const hevyExerciseTemplateSchema = z.object({
  id: z.string(),
  title: z.string(),
  type: z.string(),
  primary_muscle_group: z.string(),
  secondary_muscle_groups: z.array(z.string()).default([]),
  equipment: z.string().default("other"),
  is_custom: z.boolean().default(false),
  thumbnail_url: z.string().nullable().optional(),
});

export const hevyExerciseTemplatesPageSchema = z.object({
  page: z.number(),
  page_count: z.number(),
  exercise_templates: z.array(hevyExerciseTemplateSchema),
});

export const hevyUserInfoSchema = z.object({
  data: z.object({
    id: z.string(),
    username: z.string(),
    name: z.string().nullable().optional(),
    url: z.string().optional(),
    weight_unit: z.enum(["kg", "lbs"]).default("kg"),
    distance_unit: z.enum(["kilometers", "miles"]).default("kilometers"),
    is_pro: z.boolean().default(false),
  }),
});

export const hevyBodyMeasurementSchema = z.object({
  date: z.string(),
  weight_kg: z.number().nullable().optional(),
});

export const hevyBodyMeasurementsPageSchema = z.object({
  page: z.number(),
  page_count: z.number(),
  body_measurements: z.array(hevyBodyMeasurementSchema),
});

export const hevyTokenResponseSchema = z.object({
  access_token: z.string(),
  token_type: z.string(),
  expires_in: z.number().default(3600),
  refresh_token: z.string(),
  user_id: z.string().optional(),
  username: z.string().optional(),
  profile_pic: z.string().nullable().optional(),
});

export type HevySet = z.infer<typeof hevySetSchema>;
export type HevyWorkoutExercise = z.infer<typeof hevyWorkoutExerciseSchema>;
export type HevyWorkout = z.infer<typeof hevyWorkoutSchema>;
export type HevyExerciseTemplate = z.infer<typeof hevyExerciseTemplateSchema>;
export type HevyUserInfo = z.infer<typeof hevyUserInfoSchema>["data"];
export type HevyBodyMeasurement = z.infer<typeof hevyBodyMeasurementSchema>;
export type HevyTokenResponse = z.infer<typeof hevyTokenResponseSchema>;
