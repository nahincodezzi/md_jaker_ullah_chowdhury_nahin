import crypto from 'node:crypto';
import http from 'node:http';

export interface MockSupabaseOptions {
  port?: number;
  adminEmail: string;
  adminPassword: string;
  anonKey: string;
  serviceKey: string;
}

type DbRow = Record<string, unknown>;

function readBody(req: http.IncomingMessage): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk) => chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)));
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

function sendJson(res: http.ServerResponse, status: number, body: unknown, extraHeaders?: Record<string, string>) {
  const payload = body === undefined ? '' : JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': 'application/json',
    ...extraHeaders,
  });
  res.end(payload);
}

const CONTENT_TABLES = new Set([
  'site_sections',
  'nav_items',
  'hero_stats',
  'tools_bar_items',
  'about_facts',
  'about_cards',
  'stlc_steps',
  'skill_groups',
  'skills',
  'experiences',
  'project_categories',
  'projects',
  'project_screenshots',
  'runner_scenarios',
  'runner_log_lines',
  'gallery_items',
  'education',
  'certifications',
  'languages',
  'contact_cards',
  'footer_links',
]);

const ADMIN_ONLY_TABLES = new Set(['revisions', 'activity_log', 'admin_allowlist']);

export async function startMockSupabaseServer(opts: MockSupabaseOptions): Promise<{
  url: string;
  port: number;
  close: () => Promise<void>;
  getTable: (table: string) => DbRow[];
}> {
  const tables = new Map<string, DbRow[]>();
  const storageFiles = new Map<string, { data: Buffer; contentType: string }>();
  const activeTokens = new Map<string, { userId: string; email: string; refreshToken: string }>();
  const adminUserId = '11111111-1111-4111-8111-111111111111';

  function getRows(table: string): DbRow[] {
    if (!tables.has(table)) tables.set(table, []);
    return tables.get(table)!;
  }

  function resolveAuthRole(req: http.IncomingMessage): 'service' | 'admin' | 'anon' {
    const authHeader = String(req.headers.authorization || '');
    const apiKeyHeader = String(req.headers.apikey || '');
    const bearer = authHeader.toLowerCase().startsWith('bearer ') ? authHeader.slice(7).trim() : '';

    if (bearer === opts.serviceKey || apiKeyHeader === opts.serviceKey) {
      return 'service';
    }
    if (bearer && activeTokens.has(bearer)) {
      const sess = activeTokens.get(bearer)!;
      if (sess.email.toLowerCase() === opts.adminEmail.toLowerCase()) {
        return 'admin';
      }
    }
    return 'anon';
  }

  function applyQueryFilters(rows: DbRow[], searchParams: URLSearchParams): DbRow[] {
    let result = [...rows];
    const reserved = new Set(['select', 'order', 'limit', 'offset', 'on_conflict', 'columns']);

    for (const [key, val] of searchParams.entries()) {
      if (reserved.has(key)) continue;
      if (val.startsWith('eq.')) {
        const raw = val.slice(3);
        const expected = raw === 'true' ? true : raw === 'false' ? false : raw === 'null' ? null : raw;
        result = result.filter((r) => r[key] === expected);
      } else if (val.startsWith('neq.')) {
        const raw = val.slice(4);
        const expected = raw === 'true' ? true : raw === 'false' ? false : raw === 'null' ? null : raw;
        result = result.filter((r) => r[key] !== expected);
      } else if (val.startsWith('in.(') && val.endsWith(')')) {
        const items = val
          .slice(4, -1)
          .split(',')
          .map((x) => x.replace(/^"|"$/g, ''));
        result = result.filter((r) => items.includes(String(r[key])));
      }
    }

    const orderParam = searchParams.get('order');
    if (orderParam) {
      const [col, dir] = orderParam.split('.');
      const desc = dir === 'desc';
      if (col) {
        result.sort((a, b) => {
          const av = a[col];
          const bv = b[col];
          if (av === bv) return 0;
          if (typeof av === 'number' && typeof bv === 'number') {
            return desc ? bv - av : av - bv;
          }
          return desc
            ? String(bv ?? '').localeCompare(String(av ?? ''))
            : String(av ?? '').localeCompare(String(bv ?? ''));
        });
      }
    }

    const offset = Number(searchParams.get('offset') || '0');
    if (offset > 0) result = result.slice(offset);
    const limitStr = searchParams.get('limit');
    if (limitStr) {
      const limit = Number(limitStr);
      if (Number.isFinite(limit)) result = result.slice(0, limit);
    }

    return result;
  }

  function applyCascadeDelete(table: string, deletedIds: Set<unknown>) {
    if (table === 'skill_groups') {
      tables.set(
        'skills',
        getRows('skills').filter((r) => !deletedIds.has(r.group_id))
      );
    } else if (table === 'projects') {
      tables.set(
        'project_screenshots',
        getRows('project_screenshots').filter((r) => !deletedIds.has(r.project_id))
      );
    } else if (table === 'runner_scenarios') {
      tables.set(
        'runner_log_lines',
        getRows('runner_log_lines').filter((r) => !deletedIds.has(r.scenario_id))
      );
    }
  }

  let serverUrl = '';

  const server = http.createServer(async (req, res) => {
    try {
      const reqUrl = new URL(req.url || '/', 'http://127.0.0.1');
      const path = reqUrl.pathname;
      const method = (req.method || 'GET').toUpperCase();

      // 1. Auth API
      if (path === '/auth/v1/signup' && method === 'POST') {
        return sendJson(res, 422, { error: 'signup_disabled', error_description: 'Signups not allowed for this instance' });
      }

      if (path === '/auth/v1/token' && method === 'POST') {
        const body = JSON.parse((await readBody(req)).toString('utf8') || '{}');
        const grantType = reqUrl.searchParams.get('grant_type');
        if (grantType === 'password') {
          const email = String(body.email || '').trim().toLowerCase();
          const password = String(body.password || '');
          if (email !== opts.adminEmail.toLowerCase() || password !== opts.adminPassword) {
            return sendJson(res, 400, { error: 'invalid_grant', error_description: 'Invalid login credentials' });
          }
          const accessToken = `mock-jwt-${crypto.randomUUID()}`;
          const refreshToken = `mock-ref-${crypto.randomUUID()}`;
          activeTokens.set(accessToken, { userId: adminUserId, email: opts.adminEmail.toLowerCase(), refreshToken });
          const user = {
            id: adminUserId,
            aud: 'authenticated',
            role: 'authenticated',
            email: opts.adminEmail.toLowerCase(),
            app_metadata: { provider: 'email' },
            user_metadata: {},
          };
          return sendJson(res, 200, {
            access_token: accessToken,
            token_type: 'bearer',
            expires_in: 3600,
            refresh_token: refreshToken,
            user,
          });
        }
        if (grantType === 'refresh_token') {
          const oldRefresh = String(body.refresh_token || '');
          const match = [...activeTokens.entries()].find(([, v]) => v.refreshToken === oldRefresh);
          if (!match) {
            return sendJson(res, 400, { error: 'invalid_grant', error_description: 'Invalid Refresh Token' });
          }
          const [oldAccess, sess] = match;
          activeTokens.delete(oldAccess);
          const newAccess = `mock-jwt-${crypto.randomUUID()}`;
          const newRefresh = `mock-ref-${crypto.randomUUID()}`;
          activeTokens.set(newAccess, { ...sess, refreshToken: newRefresh });
          return sendJson(res, 200, {
            access_token: newAccess,
            token_type: 'bearer',
            expires_in: 3600,
            refresh_token: newRefresh,
            user: { id: sess.userId, aud: 'authenticated', role: 'authenticated', email: sess.email },
          });
        }
        return sendJson(res, 400, { error: 'unsupported_grant_type' });
      }

      if (path === '/auth/v1/user' && method === 'GET') {
        const auth = String(req.headers.authorization || '');
        const token = auth.toLowerCase().startsWith('bearer ') ? auth.slice(7).trim() : '';
        const sess = activeTokens.get(token);
        if (!sess) {
          return sendJson(res, 401, { message: 'Invalid JWT' });
        }
        return sendJson(res, 200, {
          id: sess.userId,
          aud: 'authenticated',
          role: 'authenticated',
          email: sess.email,
        });
      }

      if (path === '/auth/v1/logout' && method === 'POST') {
        const auth = String(req.headers.authorization || '');
        const token = auth.toLowerCase().startsWith('bearer ') ? auth.slice(7).trim() : '';
        const scope = reqUrl.searchParams.get('scope') || 'global';
        const current = activeTokens.get(token);
        if (scope === 'global' && current) {
          for (const [k, v] of activeTokens.entries()) {
            if (v.userId === current.userId) activeTokens.delete(k);
          }
        } else if (token) {
          activeTokens.delete(token);
        }
        res.writeHead(204);
        return res.end();
      }

      // 2. Storage API
      if (path.startsWith('/storage/v1/object/public/media/') && method === 'GET') {
        const objPath = decodeURIComponent(path.replace('/storage/v1/object/public/media/', ''));
        const entry = storageFiles.get(objPath);
        if (!entry) {
          return sendJson(res, 404, { error: 'not_found' });
        }
        res.writeHead(200, {
          'Content-Type': entry.contentType,
          'Content-Length': entry.data.byteLength,
        });
        return res.end(entry.data);
      }

      if (path === '/storage/v1/object/media' && method === 'DELETE') {
        const role = resolveAuthRole(req);
        if (role === 'anon') return sendJson(res, 403, { error: 'Unauthorized' });
        const body = JSON.parse((await readBody(req)).toString('utf8') || '{}');
        const prefixes: string[] = Array.isArray(body.prefixes) ? body.prefixes : [];
        for (const p of prefixes) storageFiles.delete(p);
        return sendJson(res, 200, prefixes.map((name) => ({ name })));
      }

      if (path.startsWith('/storage/v1/object/media/') && (method === 'POST' || method === 'PUT')) {
        const role = resolveAuthRole(req);
        if (role === 'anon') return sendJson(res, 403, { error: 'Unauthorized' });
        const objPath = decodeURIComponent(path.replace('/storage/v1/object/media/', ''));
        const buf = await readBody(req);
        const contentType = String(req.headers['content-type'] || 'application/octet-stream');
        storageFiles.set(objPath, { data: buf, contentType });
        return sendJson(res, 200, { Key: `media/${objPath}`, Id: crypto.randomUUID() });
      }

      // 3. PostgREST API (/rest/v1/<table>)
      if (path.startsWith('/rest/v1/')) {
        const table = path.replace('/rest/v1/', '').split('/')[0] || '';
        const role = resolveAuthRole(req);
        const accept = String(req.headers.accept || '');
        const prefer = String(req.headers.prefer || '');
        const singleObject = accept.includes('application/vnd.pgrst.object+json');

        if (method === 'GET' || method === 'HEAD') {
          let rows = getRows(table);
          if (role === 'anon') {
            if (ADMIN_ONLY_TABLES.has(table)) {
              rows = [];
            } else if (CONTENT_TABLES.has(table)) {
              rows = rows.filter((r) => r.status === 'published' && r.is_visible === true);
            } else if (table === 'media') {
              rows = rows.filter((r) => r.is_public === true);
            }
          }
          const filtered = applyQueryFilters(rows, reqUrl.searchParams);

          // Resolve PostgREST foreign-key embeds like dark_media:dark_media_id(public_url)
          const selectParam = reqUrl.searchParams.get('select') || '*';
          const embedRegex = /(\w+):(\w+)\(([^)]+)\)/g;
          const embeds = [...selectParam.matchAll(embedRegex)];
          const enriched =
            embeds.length > 0
              ? filtered.map((row) => {
                  const copy = { ...row };
                  const mediaRows = getRows('media');
                  for (const m of embeds) {
                    const alias = m[1]!;
                    const fkCol = m[2]!;
                    const cols = m[3]!.split(',').map((c) => c.trim());
                    const target = mediaRows.find((mr) => mr.id === row[fkCol]) ?? null;
                    if (!target) {
                      copy[alias] = null;
                    } else {
                      const sub: DbRow = {};
                      for (const col of cols) sub[col] = target[col];
                      copy[alias] = sub;
                    }
                  }
                  return copy;
                })
              : filtered;

          if (method === 'HEAD') {
            res.writeHead(200, {
              'Content-Type': 'application/json',
              'Content-Range': `0-0/${enriched.length}`,
            });
            return res.end();
          }

          if (singleObject) {
            if (enriched.length !== 1) {
              return sendJson(res, 406, {
                code: 'PGRST116',
                details: `The result contains ${enriched.length} rows`,
                message: 'JSON object requested, multiple (or no) rows returned',
              });
            }
            return sendJson(res, 200, enriched[0]);
          }
          return sendJson(res, 200, enriched);
        }

        // Write operations require admin or service role
        if (role === 'anon') {
          return sendJson(res, 401, {
            code: '42501',
            message: `new row violates row-level security policy for table "${table}"`,
          });
        }

        if (method === 'POST') {
          const raw = JSON.parse((await readBody(req)).toString('utf8') || '{}');
          const items: DbRow[] = Array.isArray(raw) ? raw : [raw];
          const conflictCols = (reqUrl.searchParams.get('on_conflict') || '')
            .split(',')
            .map((c) => c.trim())
            .filter(Boolean);
          const mergeDuplicates = prefer.includes('resolution=merge-duplicates');
          const tableRows = getRows(table);
          const insertedOrUpdated: DbRow[] = [];

          for (const item of items) {
            const nowIso = new Date().toISOString();
            const existingIdx =
              mergeDuplicates && conflictCols.length > 0
                ? tableRows.findIndex((existing) => conflictCols.every((c) => existing[c] === item[c]))
                : -1;

            if (existingIdx >= 0) {
              const updated = { ...tableRows[existingIdx], ...item, updated_at: nowIso };
              tableRows[existingIdx] = updated;
              insertedOrUpdated.push(updated);
            } else {
              const row: DbRow = {
                id: item.id ?? crypto.randomUUID(),
                created_at: nowIso,
                updated_at: nowIso,
                ...item,
              };
              // Apply schema defaults commonly relied on
              if (table === 'media' && row.is_public === undefined) row.is_public = true;
              tableRows.push(row);
              insertedOrUpdated.push(row);
            }
          }

          if (singleObject) {
            return sendJson(res, 201, insertedOrUpdated[0] ?? null);
          }
          return sendJson(res, 201, prefer.includes('return=representation') ? insertedOrUpdated : undefined);
        }

        if (method === 'PATCH') {
          const patch = JSON.parse((await readBody(req)).toString('utf8') || '{}') as DbRow;
          const matched = applyQueryFilters(getRows(table), reqUrl.searchParams);
          const matchedRefs = new Set(matched);
          const nowIso = new Date().toISOString();
          const updatedRows: DbRow[] = [];

          const tableRows = getRows(table).map((row) => {
            if (!matchedRefs.has(row)) return row;
            const next = { ...row, ...patch, updated_at: nowIso };
            updatedRows.push(next);
            return next;
          });
          tables.set(table, tableRows);

          if (singleObject) {
            if (updatedRows.length !== 1) {
              return sendJson(res, 406, { code: 'PGRST116', message: 'Expected single row' });
            }
            return sendJson(res, 200, updatedRows[0]);
          }
          return sendJson(res, 200, prefer.includes('return=representation') ? updatedRows : []);
        }

        if (method === 'DELETE') {
          const matched = applyQueryFilters(getRows(table), reqUrl.searchParams);
          const matchedRefs = new Set(matched);
          const deletedIds = new Set(matched.map((m) => m.id));
          tables.set(
            table,
            getRows(table).filter((r) => !matchedRefs.has(r))
          );
          applyCascadeDelete(table, deletedIds);
          return sendJson(res, 200, prefer.includes('return=representation') ? matched : []);
        }
      }

      sendJson(res, 404, { error: 'Not found', path });
    } catch (e) {
      sendJson(res, 500, { error: e instanceof Error ? e.message : 'Mock server error' });
    }
  });

  await new Promise<void>((resolve) => {
    server.listen(opts.port ?? 0, '127.0.0.1', () => resolve());
  });

  const addr = server.address();
  const actualPort = typeof addr === 'object' && addr ? addr.port : opts.port ?? 54321;
  serverUrl = `http://127.0.0.1:${actualPort}`;

  return {
    url: serverUrl,
    port: actualPort,
    getTable: (table: string) => getRows(table),
    close: () =>
      new Promise<void>((resolve, reject) => {
        server.close((err) => (err ? reject(err) : resolve()));
      }),
  };
}
