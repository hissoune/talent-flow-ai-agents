
import { z } from 'zod';

export const JobBriefSchema = z.object({
  jobTitle: z.string().nullable().describe(
    'The official or proposed title of the position.'
  ),

  industry: z.string().nullable().describe(
    'The industry or business domain.'
  ),

  description: z.string().nullable().describe(
    'A concise description of the role and its purpose.'
  ),

  seniority: z.enum([
    'JUNIOR',
    'MID',
    'SENIOR',
    'LEAD',
    'EXECUTIVE',
    'UNSPECIFIED',
  ]),

  experience: z.object({
    minYears: z.number().nonnegative().nullable(),
    maxYears: z.number().nonnegative().nullable(),
  }),

  location: z.object({
    city: z.string().nullable(),
    country: z.string().nullable(),
    workArrangement: z.enum([
      'ONSITE',
      'HYBRID',
      'REMOTE',
      'UNSPECIFIED',
    ]),
  }),

  employmentType: z.enum([
    'FULL_TIME',
    'PART_TIME',
    'CONTRACT',
    'INTERNSHIP',
    'TEMPORARY',
    'UNSPECIFIED',
  ]),

  requiredSkills: z.array(z.string()).describe(
    'Skills explicitly required by the recruiter.'
  ),

  preferredSkills: z.array(z.string()).describe(
    'Skills considered an advantage but not mandatory.'
  ),

  responsibilities: z.array(z.string()),

  languages: z.array(
    z.object({
      name: z.string(),
      proficiency: z.string().nullable(),
    })
  ),

  education: z.array(z.string()),

  certifications: z.array(z.string()),

  compensation: z.object({
    min: z.number().nonnegative().nullable(),
    max: z.number().nonnegative().nullable(),
    currency: z.string().nullable(),
    period: z.enum([
      'HOUR',
      'MONTH',
      'YEAR',
      'UNSPECIFIED',
    ]),
  }),

  missingInformation: z.array(z.string()).describe(
    'Important information that the recruiter has not provided yet.'
  ),
  unresolvedQuestions: z.array(
  z.object({
    topic: z.string(),
    conflictingStatements: z.array(z.string()),
    question: z.string(),
  })
).describe(
  'Contradictions or ambiguities that require recruiter clarification.'
),
});

export type JobBrief = z.infer<typeof JobBriefSchema>;
