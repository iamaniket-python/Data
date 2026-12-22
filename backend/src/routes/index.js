import { Router } from 'express';
import { query } from '../config/db.js';
import { env } from '../config/env.js';
import { createRepository } from '../repositories/crud.repository.js';
import { createController } from '../controllers/crud.controller.js';
import * as auth from '../controllers/auth.controller.js';
import { sha256 } from '../services/auth.service.js';
import { limiter, optionalAuth, requireAdmin, validate } from '../middleware/index.js';
import { getGithubStats } from '../services/github.service.js';
import { notifyAdmin } from '../services/notify.service.js';
import { destroy } from '../services/upload.service.js';
import { schemas } from '../validators/index.js';
import { ApiError, send } from '../utils/http.js';

export const router = Router();

router.get('/health', async (req, res) => {
  await query('SELECT 1');
  send(res, { status: 'up' });
});

router.post('/auth/login', limiter(5, 15), validate(schemas.login), auth.login);
router.post('/auth/refresh', limiter(30, 15), auth.refresh);
router.post('/auth/logout', auth.logout);
router.get('/auth/me', requireAdmin, auth.me);

function resource(path, schema, controller) {
  router.get(path, controller.list);
  router.post(path, requireAdmin, validate(schema), controller.create);
  router.put(`${path}/:id`, requireAdmin, validate(schema), controller.update);
  router.delete(`${path}/:id`, requireAdmin, controller.remove);
}

const simple = (path, schema, config) => resource(path, schema, createController(createRepository(config)));
simple('/skill-categories', schemas.skillCategory, { table: 'skill_categories', orderBy: 't.sort_order' });
simple('/skills', schemas.skill, { table: 'skills', orderBy: 't.sort_order', search: ['name'] });
simple('/education', schemas.education, { table: 'educations', orderBy: 't.end_year DESC' });
simple('/experience', schemas.experience, {
  table: 'experiences', orderBy: 't.start_date DESC',
  child: { table: 'experience_technologies', key: 'experience_id' },
});

// Projects: visitors see only published ones.
const projects = createRepository({
  table: 'projects', orderBy: 't.sort_order', search: ['title', 'description'],
  select: 't.*, t.categories::text[] AS categories',
  child: { table: 'project_technologies', key: 'project_id' },
});
const projectController = createController(projects, (req) => [
  ...(req.user ? [] : [['t.published = ?', true]]),
  ...(req.query.category ? [['? = ANY(t.categories::text[])', String(req.query.category)]] : []),
]);
router.use('/projects', optionalAuth);
router.get('/projects/:idOrSlug', async (req, res) => {
  const value = req.params.idOrSlug;
  const { rows } = await query('SELECT id FROM projects WHERE slug = $1 OR id::text = $1', [value]);
  const project = rows[0] && (await projects.findById(rows[0].id));
  if (!project || (!project.published && !req.user)) throw new ApiError(404, 'Not found');
  send(res, project);
});
router.delete('/projects/:id', requireAdmin, async (req, res) => {
  const project = await projects.findById(req.params.id);
  if (!project) throw new ApiError(404, 'Not found');
  await projects.remove(project.id);
  await destroy(project.thumbnailPublicId, 'image');
  send(res, null, { message: 'Deleted' });
});
resource('/projects', schemas.project, projectController);

// Profile and social links belong to the single admin profile.
const profiles = createRepository({ table: 'profiles', orderBy: 't.created_at' });
const links = createRepository({ table: 'social_links', orderBy: 't.sort_order' });
async function profileId() {
  const { rows } = await query('SELECT id FROM profiles LIMIT 1');
  if (!rows[0]) throw new ApiError(404, 'Run the seed script first');
  return rows[0].id;
}
router.get('/profile', async (req, res) => {
  const { adminId, ...profile } = await profiles.findById(await profileId());
  const { items } = await links.list({ page: 1, limit: 20 });
  send(res, { ...profile, socialLinks: items });
});
router.put('/profile', requireAdmin, validate(schemas.profile), async (req, res) => {
  const { adminId, ...profile } = await profiles.update(await profileId(), req.body);
  send(res, profile, { message: 'Updated' });
});
router.get('/github', async (req, res) => {
  const { githubUsername } = await profiles.findById(await profileId());
  if (!githubUsername) throw new ApiError(404, 'GitHub username is not set');
  send(res, await getGithubStats(githubUsername));
});
router.get('/social-links', createController(links).list);
const attachProfile = async (req, res, next) => {
  req.body.profileId = await profileId();
  next();
};
router.post('/social-links', requireAdmin, validate(schemas.socialLink), attachProfile, createController(links).create);
router.put('/social-links/:id', requireAdmin, validate(schemas.socialLink), attachProfile, createController(links).update);
router.delete('/social-links/:id', requireAdmin, createController(links).remove);

// Contact messages
const messages = createRepository({
  table: 'contact_messages', orderBy: 't.created_at DESC', search: ['name', 'email', 'subject'],
});
const messageController = createController(messages);
router.post('/contact', limiter(5, 60), validate(schemas.contact), async (req, res) => {
  const { website, ...data } = req.body;
  if (!website) {
    await messages.create({ ...data, ipHash: sha256(req.ip + env.JWT_ACCESS_SECRET) });
    void notifyAdmin(data);
  }
  send(res, null, { status: 201, message: 'Message sent' });
});
router.get('/contact', requireAdmin, messageController.list);
router.patch('/contact/:id/read', requireAdmin, validate(schemas.read), messageController.update);
router.delete('/contact/:id', requireAdmin, messageController.remove);
