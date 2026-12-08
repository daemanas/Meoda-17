/* Idempotent seed: safe to run repeatedly, never overwrites edited content. */
const bcrypt = require('bcryptjs');
const env = require('../src/config/env');
const { connectDB, disconnectDB } = require('../src/config/db');
const Admin = require('../src/models/Admin');
const Game = require('../src/models/Game');
const GameCategory = require('../src/models/GameCategory');
const WebsiteSettings = require('../src/models/WebsiteSettings');
const Banner = require('../src/models/Banner');
const { gameEntryExists } = require('../src/services/gameAssetService');

const categories = [
  { name: 'Arcade', slug: 'arcade', description: 'Fast, reflex-driven classics.', color: '#00ffc3', order: 1 },
  { name: 'Puzzle', slug: 'puzzle', description: 'Think ahead and clear the board.', color: '#6e4dff', order: 2 },
  { name: 'Racing', slug: 'racing', description: 'Beat the clock and the traffic.', color: '#ff4d8d', order: 3 },
  { name: 'Board', slug: 'board', description: 'Timeless board games reimagined.', color: '#ffb547', order: 4 },
];

const games = [
  {
    name: 'Neon Snake',
    slug: 'snake',
    categorySlug: 'arcade',
    shortDescription: 'Grow your neon snake without hitting the walls.',
    description:
      'Guide a glowing snake around the grid, collect energy orbs and grow as long as you can. One wrong turn ends the run — how high can you score?',
    tags: ['classic', 'reflex', 'single-player'],
    maxScore: 5000,
    scoreMetric: 'points',
    orientation: 'landscape',
    featured: true,
    displayOrder: 1,
  },
  {
    name: 'Block Blast',
    slug: 'block-blast',
    categorySlug: 'puzzle',
    shortDescription: 'Drop blocks, clear lines and chain combos.',
    description:
      'A modern block puzzle. Place falling shapes to complete rows and columns, trigger combo multipliers and keep the stack under control.',
    tags: ['puzzle', 'skill', 'single-player'],
    maxScore: 100000,
    scoreMetric: 'points',
    orientation: 'portrait',
    featured: true,
    displayOrder: 2,
  },
  {
    name: 'Turbo Dash',
    slug: 'car-racing',
    categorySlug: 'racing',
    shortDescription: 'Dodge traffic at full speed on the night highway.',
    description:
      'Take the wheel of a turbocharged car, weave through traffic and survive as long as possible. Speed increases the further you go.',
    tags: ['racing', 'endless', 'single-player'],
    maxScore: 200000,
    scoreMetric: 'points',
    orientation: 'portrait',
    featured: true,
    displayOrder: 3,
  },
  {
    name: 'Ludo Royale',
    slug: 'ludo',
    categorySlug: 'board',
    shortDescription: 'Race your tokens home in a local-multiplayer classic.',
    description:
      'Roll the dice and race all four of your tokens around the board. Capture opponents, dodge danger and be first to reach home.',
    tags: ['board', 'party', 'local-multiplayer'],
    maxScore: 1000,
    scoreMetric: 'wins',
    orientation: 'portrait',
    supportedPlayers: { min: 2, max: 4 },
    featured: false,
    displayOrder: 4,
  },
];

async function seedAdmin() {
  const existing = await Admin.findOne({ email: env.seed.email.toLowerCase() });
  if (existing) {
    console.log(`[seed] admin already exists: ${env.seed.email}`);
    return existing;
  }
  if (env.seed.password.length < 14) {
    throw new Error(
      'Set SEED_SUPERADMIN_PASSWORD to a unique password with at least 14 characters before seeding.'
    );
  }
  const passwordHash = await bcrypt.hash(env.seed.password, env.bcryptRounds);
  const admin = await Admin.create({
    name: env.seed.name,
    email: env.seed.email.toLowerCase(),
    passwordHash,
    role: 'super_admin',
  });
  console.log(`[seed] created super admin ${env.seed.email}`);
  return admin;
}

async function seedCategories() {
  const bySlug = {};
  for (const cat of categories) {
    const doc = await GameCategory.findOneAndUpdate(
      { slug: cat.slug },
      { $setOnInsert: cat },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    bySlug[cat.slug] = doc;
  }
  console.log(`[seed] categories ready: ${categories.length}`);
  return bySlug;
}

async function seedGames(categoryMap) {
  for (const game of games) {
    const { categorySlug, featured, ...rest } = game;
    const available = gameEntryExists(game.slug);
    const update = {
      $setOnInsert: {
        ...rest,
        category: categoryMap[categorySlug]?._id || null,
        gamePath: `/games/${game.slug}/index.html`,
        entryNote: 'Free to play',
      },
    };
    if (!available) {
      update.$set = {
        status: 'draft',
        enabled: false,
        featured: false,
        showOnHome: false,
        showInLibrary: false,
      };
    } else {
      Object.assign(update.$setOnInsert, {
        status: 'published',
        enabled: true,
        featured: Boolean(featured),
        showOnHome: true,
        showInLibrary: true,
      });
    }
    await Game.findOneAndUpdate(
      { slug: game.slug },
      update,
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
  }
  console.log(`[seed] games ready: ${games.length}`);
}

async function seedSettings() {
  const existing = await WebsiteSettings.findOne({ singleton: 'main' });
  if (existing) {
    console.log('[seed] website settings already exist, leaving untouched');
    return existing;
  }
  const settings = await WebsiteSettings.create({
    singleton: 'main',
    pages: {
      terms: [
        '## 1. Acceptance of terms',
        'By creating an account on MEODA-17 you agree to these terms and to our community guidelines.',
        '## 2. Free to play',
        'Every game on MEODA-17 is free to play. We do not operate deposits, withdrawals or real-money wagering of any kind.',
        '## 3. Fair play',
        'Scores are validated server-side. Automated play, exploits or tampering will result in account suspension.',
        '## 4. Accounts',
        'You are responsible for keeping your credentials secure. One account per person.',
        '## 5. Changes',
        'We may update these terms as the platform evolves. Continued use constitutes acceptance.',
      ].join('\n\n'),
      privacy: [
        '## 1. What we collect',
        'We store your username, email, hashed password and gameplay statistics needed to operate your account.',
        '## 2. How we use it',
        'Your data is used to authenticate you, display leaderboards and keep the platform secure. We never sell personal data.',
        '## 3. Cookies & storage',
        'We use local storage for your session token and theme preference. No advertising trackers are used.',
        '## 4. Your rights',
        'You can edit your profile or delete your account at any time from Settings. Deletion removes personal data and game history.',
        '## 5. Contact',
        'Questions about privacy can be sent through the Contact page.',
      ].join('\n\n'),
    },
  });
  console.log('[seed] website settings created');
  return settings;
}

async function seedBanners() {
  const count = await Banner.countDocuments();
  if (count > 0) {
    console.log('[seed] banners already exist, leaving untouched');
    return;
  }
  await Banner.create([
    {
      title: 'Season 1 is live',
      subtitle: 'Climb the leaderboards in Neon Snake, Block Blast, Turbo Dash and Ludo Royale.',
      section: 'home',
      order: 1,
      isActive: true,
    },
  ]);
  console.log('[seed] banner created');
}

async function run() {
  await connectDB(env.mongoUri);
  try {
    await seedAdmin();
    const categoryMap = await seedCategories();
    await seedGames(categoryMap);
    await seedSettings();
    await seedBanners();
    console.log('[seed] done');
  } finally {
    await disconnectDB();
  }
}

run().catch((error) => {
  console.error('[seed] failed:', error);
  process.exit(1);
});
