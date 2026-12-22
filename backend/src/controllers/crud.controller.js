import { z } from 'zod';
import { ApiError, send } from '../utils/http.js';

const paging = z.object({
  page: z.coerce.number().int().min(1).catch(1),
  limit: z.coerce.number().int().min(1).max(100).catch(50),
  search: z.string().max(100).optional().catch(undefined),
});

const found = (value) => {
  if (!value) throw new ApiError(404, 'Not found');
  return value;
};

export const createController = (repo, filtersFor = () => []) => ({
  async list(req, res) {
    const { page, limit, search } = paging.parse(req.query);
    const { items, total } = await repo.list({ page, limit, term: search, filters: filtersFor(req) });
    send(res, items, { meta: { page, limit, total } });
  },
  async create(req, res) {
    send(res, await repo.create(req.body), { status: 201, message: 'Created' });
  },
  async update(req, res) {
    send(res, found(await repo.update(req.params.id, req.body)), { message: 'Updated' });
  },
  async remove(req, res) {
    found(await repo.remove(req.params.id));
    send(res, null, { message: 'Deleted' });
  },
});
