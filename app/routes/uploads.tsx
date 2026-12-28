import * as fs from 'node:fs/promises';
import * as path from 'node:path';

import { getAuthUser } from '@/lib/session.server';
import { canUserAccessTicketAttachment } from '@/lib/ticket.server';
import { getUploadContentType, resolveUploadFilePath } from '@/lib/upload.server';

import type { Route } from './+types/uploads';

function isNodeNotFound(error: unknown): boolean {
  return Boolean(error && typeof error === 'object' && 'code' in error && error.code === 'ENOENT');
}

function attachRefreshedCookies(headers: Headers, refreshedHeaders?: Headers): Headers {
  if (refreshedHeaders) {
    for (const cookie of refreshedHeaders.getSetCookie()) {
      headers.append('Set-Cookie', cookie);
    }
  }
  return headers;
}

export async function loader({ request, params }: Route.LoaderArgs) {
  const category = params.category ?? '';
  const filename = params.filename ?? '';

  const resolvedPath = resolveUploadFilePath(category, filename);
  const contentType = getUploadContentType(filename);

  if (!resolvedPath || !contentType) {
    return new Response('Not Found', {
      status: 404,
      headers: { 'Cache-Control': 'no-store' },
    });
  }

  let refreshedHeaders: Headers | undefined;
  const isPrivateCategory = category !== 'avatars';

  if (isPrivateCategory) {
    const authResult = await getAuthUser(request);
    if (!authResult) {
      return new Response('Unauthorized', {
        status: 401,
        headers: { 'Cache-Control': 'no-store' },
      });
    }

    refreshedHeaders = authResult.headers;
    const allowed = await canUserAccessTicketAttachment(
      authResult.user,
      category as 'ktp' | 'photos' | 'documents',
      `/uploads/${category}/${filename}`
    );

    if (!allowed) {
      return new Response('Forbidden', {
        status: 403,
        headers: attachRefreshedCookies(
          new Headers({ 'Cache-Control': 'no-store' }),
          refreshedHeaders
        ),
      });
    }
  }

  let fileBuffer: Buffer;
  try {
    fileBuffer = await fs.readFile(resolvedPath);
  } catch (error) {
    if (isNodeNotFound(error)) {
      return new Response('Not Found', {
        status: 404,
        headers: attachRefreshedCookies(
          new Headers({ 'Cache-Control': 'no-store' }),
          refreshedHeaders
        ),
      });
    }
    console.error('Failed to read uploaded file:', error);
    return new Response('Internal Server Error', {
      status: 500,
      headers: attachRefreshedCookies(
        new Headers({ 'Cache-Control': 'no-store' }),
        refreshedHeaders
      ),
    });
  }

  const headers = new Headers({
    'Content-Type': contentType,
    'Content-Length': String(fileBuffer.byteLength),
    'X-Content-Type-Options': 'nosniff',
  });

  if (isPrivateCategory) {
    const ext = path.extname(filename).toLowerCase();
    const disposition = ext === '.doc' || ext === '.docx' ? 'attachment' : 'inline';
    headers.set('Cache-Control', 'private, no-store');
    headers.set('Content-Disposition', `${disposition}; filename="${filename}"`);
  } else {
    headers.set('Cache-Control', 'public, max-age=3600');
  }

  attachRefreshedCookies(headers, refreshedHeaders);

  return new Response(new Uint8Array(fileBuffer), { status: 200, headers });
}
