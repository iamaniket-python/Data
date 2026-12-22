import { z } from 'zod';

const text = (max = 200) => z.string().trim().min(1).max(max);
const optional = (max) => z.string().trim().max(max).nullable().default(null);
const url = z.url({ protocol: /^https?$/ }).nullable().default(null);
const list = z.array(text(300)).max(30).default([]);
const order = z.number().int().default(0);
const year = z.number().int().min(1950).max(2100).nullable().default(null);

export const schemas = {
  login: z.strictObject({ email: z.email().max(254), password: z.string().min(1).max(72) }),
  contact: z.strictObject({
    name: text(100), email: z.email().max(254), subject: text(200), message: text(5000),
    website: z.string().max(200).default(''), // honeypot: humans leave it empty
  }),
  read: z.strictObject({ isRead: z.boolean() }),
  profile: z.strictObject({
    name: text(), title: text(), summary: text(1000),
    about: z.string().max(5000).default(''), careerJourney: z.string().max(5000).default(''),
    interests: list, achievements: list,
    publicEmail: z.email().nullable().default(null), githubUsername: optional(39),
  }),
  project: z.strictObject({
    slug: z.string().max(100).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
    title: text(), description: text(3000), features: list, technologies: list,
    categories: z.array(z.enum(['FULL_STACK', 'BACKEND', 'FRONTEND', 'AI'])).min(1),
    repoUrl: url, liveUrl: url, published: z.boolean().default(false), sortOrder: order,
  }),
  skillCategory: z.strictObject({ name: text(100), icon: optional(100), sortOrder: order }),
  skill: z.strictObject({
    name: text(100), icon: optional(100), categoryId: z.uuid(), sortOrder: order,
    level: z.number().int().min(0).max(100).nullable().default(null),
  }),
  experience: z.strictObject({
    company: text(), role: text(), startDate: z.iso.date(), endDate: z.iso.date().nullable().default(null),
    responsibilities: list, achievements: list, technologies: list,
  }),
  education: z.strictObject({
    degree: text(), institution: text(), startYear: year, endYear: year, details: optional(2000),
  }),
  socialLink: z.strictObject({ platform: text(50), url: z.url({ protocol: /^https?$/ }), sortOrder: order }),
};
