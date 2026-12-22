import { randomUUID } from 'node:crypto';
import { Router } from 'express';
import multer from 'multer';
import { query } from '../config/db.js';
import { requireAdmin } from '../middleware/index.js';
import { checkFile, destroy, upload } from '../services/upload.service.js';
import { ApiError, send } from '../utils/http.js';

export const uploadRouter = Router();

const receive = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1, fields: 0 },
}).single('file');

const parse = (req, res, next) => receive(req, res, (error) => {
  if (!error) return next();
  const tooLarge = error.code === 'LIMIT_FILE_SIZE';
  next(new ApiError(tooLarge ? 413 : 400, tooLarge ? 'File must be 5 MB or smaller' : 'Invalid upload'));
});

// table and column come from the fixed list below, never from the request.
function route(path, { kind, table, column, folder }) {
  uploadRouter.post(path, requireAdmin, parse, async (req, res) => {
    checkFile(req.file, kind);

    const { rows } = await query(
      `SELECT id, ${column}_public_id AS old FROM ${table}
       ${req.params.id ? 'WHERE id = $1' : ''} LIMIT 1`,
      req.params.id ? [req.params.id] : [],
    );
    if (!rows[0]) throw new ApiError(404, 'Not found');

    const resourceType = kind === 'pdf' ? 'raw' : 'image';
    const result = await upload(req.file.buffer, {
      folder: `portfolio/${folder}`,
      resource_type: resourceType,
      public_id: kind === 'pdf' ? `${randomUUID()}.pdf` : randomUUID(),
    });

    await query(
      `UPDATE ${table} SET ${column}_url = $1, ${column}_public_id = $2 WHERE id = $3`,
      [result.secure_url, result.public_id, rows[0].id],
    );
    await destroy(rows[0].old, resourceType);
    send(res, { url: result.secure_url }, { status: 201, message: 'Uploaded' });
  });
}

route('/avatar', { kind: 'image', table: 'profiles', column: 'avatar', folder: 'avatars' });
route('/resume', { kind: 'pdf', table: 'profiles', column: 'resume', folder: 'resumes' });
route('/project-thumbnail/:id', { kind: 'image', table: 'projects', column: 'thumbnail', folder: 'projects' });
