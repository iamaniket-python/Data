// name, label, type, required. These match the backend validators.
const f = (name, label, type = 'text', required = false) => ({ name, label, type, required });
const sort = f('sortOrder', 'Display order', 'number');

export const profileFields = [
  f('name', 'Name', 'text', true), f('title', 'Title', 'text', true), f('summary', 'Summary', 'textarea', true),
  f('about', 'About', 'textarea'), f('careerJourney', 'Career journey', 'textarea'),
  f('interests', 'Technical interests (one per line)', 'lines'), f('achievements', 'Achievements (one per line)', 'lines'),
  f('publicEmail', 'Public email', 'email'), f('githubUsername', 'GitHub username'),
];

export const resources = {
  projects: { title: 'Projects', label: 'title', fields: [
    f('title', 'Title', 'text', true), f('slug', 'Slug (like my-project)', 'text', true), f('description', 'Description', 'textarea', true),
    f('categories', 'Categories', 'categories', true), f('technologies', 'Technologies (one per line)', 'lines'),
    f('features', 'Key features (one per line)', 'lines'), f('repoUrl', 'GitHub URL', 'url'), f('liveUrl', 'Live demo URL', 'url'),
    f('published', 'Published', 'checkbox'), sort] },
  'skill-categories': { title: 'Skill categories', label: 'name', fields: [f('name', 'Name', 'text', true), sort] },
  skills: { title: 'Skills', label: 'name', fields: [
    f('name', 'Name', 'text', true), f('categoryId', 'Category', 'category', true), f('level', 'Level (0 to 100)', 'number'), sort] },
  experience: { title: 'Experience', label: 'company', fields: [
    f('company', 'Company', 'text', true), f('role', 'Role', 'text', true), f('startDate', 'Start date', 'date', true),
    f('endDate', 'End date (empty if current)', 'date'), f('responsibilities', 'Responsibilities (one per line)', 'lines'),
    f('achievements', 'Achievements (one per line)', 'lines'), f('technologies', 'Technologies (one per line)', 'lines')] },
  education: { title: 'Education', label: 'degree', fields: [
    f('degree', 'Degree', 'text', true), f('institution', 'Institution', 'text', true),
    f('startYear', 'Start year', 'number'), f('endYear', 'Graduation year', 'number'), f('details', 'Details', 'textarea')] },
  'social-links': { title: 'Social links', label: 'platform', fields: [
    f('platform', 'Platform', 'text', true), f('url', 'URL', 'url', true), sort] },
};

// Form values to request body. Empty optional fields are left out.
export function toPayload(fields, values) {
  const body = {};
  for (const { name, type, required } of fields) {
    let value = values[name];
    if (type === 'lines') value = String(Array.isArray(value) ? value.join('\n') : value ?? '').split('\n').map((s) => s.trim()).filter(Boolean);
    else if (type === 'checkbox') value = Boolean(value);
    else if (type === 'categories') value = value ?? [];
    else if (value === '' || value === null || value === undefined) {
      if (required) body[name] = '';
      continue;
    } else if (type === 'number') value = Number(value);
    body[name] = value;
  }
  return body;
}
