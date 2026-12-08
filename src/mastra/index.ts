
import { Mastra } from '@mastra/core/mastra';
import { registerApiRoute } from '@mastra/core/server';
import { z } from 'zod';

import { intakeAgent } from './agents/intake.agent';
import { extractJobBriefWorkflow } from './workflows/extract-job-brief.workflow';

const IntakeRequestSchema = z.object({
  context: z.object({
    job: z.object({
      title: z.string().nullable(),
      description: z.string().nullable(),
      location: z.string().nullable(),
    }),
  }),
  messages: z.array(
    z.object({
      role: z.enum(['user', 'assistant']),
      content: z.string(),
    }),
  ).min(1),
});

export const mastra = new Mastra({
  agents: {
    intakeAgent,
  },

  workflows: {
    extractJobBriefWorkflow,
  },

  server: {
    apiRoutes: [
      registerApiRoute('/intake/respond', {
        method: 'POST',

        handler: async (c) => {
          const body = await c.req.json();

          const parsed = IntakeRequestSchema.safeParse(body);

          if (!parsed.success) {
            return c.json(
              {
                error: 'Invalid intake request',
                issues: parsed.error.issues,
              },
              400,
            );
          }

          const { context, messages } = parsed.data;
          const mastraMessages = messages.map((message, index) => ({
            ...message,
            id: `${message.role}-${Date.now()}-${index}`,
            createdAt: new Date(),
          }));

          const response = await intakeAgent.generate([
            {
              role: 'system',
              content: `
                INITIAL JOB CONTEXT:
                ${JSON.stringify(context.job, null, 2)}
              `,
            },
            ...mastraMessages,
          ]);

          return c.json({
            text: response.text,
          });
        },
      }),
    ],
  },
});
