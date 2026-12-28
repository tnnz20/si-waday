import { eq } from 'drizzle-orm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { regions, userProfiles, users } from '../app/db/schema/schema';
import { hashPassword } from '../app/lib/auth.server';
import { passwordSchema } from '../app/schema/auth';
import { parseCsv } from './csv';
import { type ScriptDb, getScriptDb } from './db';

interface ModeratorData {
  name: string;
  email: string;
  dapilCode: string;
  gender: 'male' | 'female';
  slug: string;
}

export async function seedModerators(context?: ScriptDb) {
  const ownContext = !context ? await getScriptDb() : null;
  const db = context?.db || ownContext!.db;

  try {
    console.log('🛡️ Seeding regional moderators...');
    const defaultPassword = passwordSchema.parse('Moderator2026!');
    const defaultPasswordHash = hashPassword(defaultPassword);

    const csvPath = path.resolve(
      path.dirname(fileURLToPath(import.meta.url)),
      'data/moderators.csv'
    );
    const moderators = parseCsv<ModeratorData>(csvPath);

    for (const mod of moderators) {
      // Require valid region row so regional moderators always have a regionId
      const [region] = await db
        .select()
        .from(regions)
        .where(eq(regions.code, mod.dapilCode))
        .limit(1);

      if (!region) {
        throw new Error(
          `Region with code "${mod.dapilCode}" not found for moderator "${mod.email}". Ensure regions/representatives are seeded first.`
        );
      }

      const [existingUser] = await db
        .select()
        .from(users)
        .where(eq(users.email, mod.email))
        .limit(1);

      let userId: string;

      if (existingUser) {
        userId = existingUser.id;
        await db
          .update(users)
          .set({ role: 'moderator', isActive: true, updatedAt: new Date() })
          .where(eq(users.id, userId));
      } else {
        const [newUser] = await db
          .insert(users)
          .values({
            email: mod.email,
            passwordHash: defaultPasswordHash,
            role: 'moderator',
            isActive: true,
          })
          .returning({ id: users.id });
        userId = newUser.id;
      }

      const [existingProfile] = await db
        .select()
        .from(userProfiles)
        .where(eq(userProfiles.userId, userId))
        .limit(1);

      if (existingProfile) {
        await db
          .update(userProfiles)
          .set({
            fullName: mod.name,
            slug: mod.slug,
            gender: mod.gender,
            avatarUrl: null,
            regionId: region.id,
            updatedAt: new Date(),
          })
          .where(eq(userProfiles.id, existingProfile.id));
      } else {
        await db.insert(userProfiles).values({
          userId,
          fullName: mod.name,
          slug: mod.slug,
          gender: mod.gender,
          avatarUrl: null,
          regionId: region.id,
        });
      }
    }
    console.log(`✅ Seeded ${moderators.length} moderators.`);
  } finally {
    if (ownContext) {
      await ownContext.close();
    }
  }
}

// Allow direct execution
if (process.argv[1]?.includes('seed-moderators')) {
  seedModerators()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('❌ Failed to seed moderators:', err);
      process.exit(1);
    });
}
