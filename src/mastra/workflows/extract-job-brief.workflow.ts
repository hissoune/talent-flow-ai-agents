
import { createWorkflow, createStep } from '@mastra/core/workflows';
import { z } from 'zod';

import { intakeAgent } from '../agents/intake.agent';
import { JobBriefSchema } from '../schemas/job-brief.schema';

const ConversationMessageSchema = z.object({
  role: z.enum(['user', 'assistant']),
  content: z.string(),
});

const inputSchema = z.object({
  context: z.object({
    job: z.object({
      title: z.string().nullable(),
      description: z.string().nullable(),
      location: z.string().nullable(),
    }),
  }),
  messages: z.array(ConversationMessageSchema).min(1),
});

const extractJobBriefStep = createStep({
  id: 'extract-job-brief',
  inputSchema,
  outputSchema: JobBriefSchema,

  execute: async ({ inputData }) => {
    const { context, messages } = inputData;

    const conversation = messages
      .map(({ role, content }) => `${role}: ${content}`)
      .join('\n');

    const response = await intakeAgent.generate(
      `
Extract a structured JobBrief using the provided schema.

INITIAL JOB INFORMATION:
${JSON.stringify(context.job, null, 2)}

RECRUITER CONVERSATION:
${conversation}

EXTRACTION RULES:

1. Consider both the initial job information and the complete conversation.

2. Explicit recruiter corrections, clarifications, removals, and replacements
   take precedence over the initial job information.

3. Preserve initial information that has not been contradicted or replaced.

4. Assistant questions, suggestions, and assumptions are not recruiter-confirmed
   requirements.

5. Use only information explicitly provided or clearly confirmed by the recruiter.
   Never invent or infer unsupported information.

6. Distinguish required qualifications from preferred qualifications,
   and skills from job responsibilities.

7. Identify unresolved contradictions between recruiter statements.
   Do not silently choose one conflicting value. Represent the affected field
   appropriately and include the conflict in unresolvedQuestions.

8. Extract the information faithfully. Do not make the position sound
   more specific or demanding than the recruiter described.
      `,
      {
        structuredOutput: {
          schema: JobBriefSchema,
          instructions:
            'Follow the provided JobBrief schema exactly. Extract only recruiter-supported information, apply explicit corrections, and preserve unresolved contradictions.',
        },
      },
    );

    if (!response.object) {
      throw new Error('Failed to extract a structured JobBrief.');
    }

    return response.object;
  },
});

export const extractJobBriefWorkflow = createWorkflow({
  id: 'extract-job-brief-workflow',
  inputSchema,
  outputSchema: JobBriefSchema,
})
  .then(extractJobBriefStep)
  .commit();
