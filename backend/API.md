# API (base path `/api/v1`)

Every POST, PUT, PATCH and DELETE needs the header `X-Requested-With`.
Admin routes use the cookies set by login. PUT replaces the whole record.

| Method and path | Access | Body |
|---|---|---|
| GET `/health` | public | |
| POST `/auth/login` | public | email, password |
| POST `/auth/refresh`, `/auth/logout` | cookie | |
| GET `/auth/me` | admin | |
| GET `/profile`, `/github` | public | |
| PUT `/profile` | admin | name, title, summary, about, careerJourney, interests[], achievements[], publicEmail, githubUsername |
| GET `/projects` (`?category=&search=&page=&limit=`), `/projects/:idOrSlug` | public (published only) | |
| POST `/projects`, PUT and DELETE `/projects/:id` | admin | slug, title, description, categories[], features[], technologies[], repoUrl, liveUrl, published, sortOrder |
| `/skill-categories` | GET public, write admin | name, icon, sortOrder |
| `/skills` | GET public, write admin | name, categoryId, icon, level, sortOrder |
| `/experience` | GET public, write admin | company, role, startDate, endDate, responsibilities[], achievements[], technologies[] |
| `/education` | GET public, write admin | degree, institution, startYear, endYear, details |
| `/social-links` | GET public, write admin | platform, url, sortOrder |
| POST `/contact` | public | name, email, subject, message |
| GET `/contact`, PATCH `/contact/:id/read`, DELETE `/contact/:id` | admin | isRead (PATCH) |
| POST `/uploads/avatar`, `/uploads/resume`, `/uploads/project-thumbnail/:id` | admin | multipart field `file` |

`categories` values: `FULL_STACK`, `BACKEND`, `FRONTEND`, `AI`. For resources shown as a path only:
GET and POST on the path, PUT and DELETE on `path/:id`.
