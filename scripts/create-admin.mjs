#!/usr/bin/env node
// Create (or promote) the first Khutwa Studio admin.
// ---------------------------------------------------------------------------
// Required server-only environment variables:
//   SUPABASE_URL                 https://your-project.supabase.co
//   SUPABASE_SERVICE_ROLE_KEY    service_role key (NEVER expose to the browser)
//
// Optional:
//   ADMIN_EMAIL / ADMIN_PASSWORD for non-interactive use.
//
// The service role key is read from the shell or .env.local and is never
// written to disk by this script. Never rename it to VITE_*.
// ---------------------------------------------------------------------------

import { existsSync, readFileSync } from 'node:fs';
import { stdin, stdout } from 'node:process';
import { createInterface } from 'node:readline';
import { createClient } from '@supabase/supabase-js';

const MIN_PASSWORD_LENGTH = 12;

function loadEnvFile(path) {
  if (!existsSync(path)) return;
  const text = readFileSync(path, 'utf8');
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const match = /^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/.exec(line);
    if (!match) continue;
    const key = match[1];
    if (process.env[key] !== undefined) continue;
    let value = match[2].trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    process.env[key] = value;
  }
}

loadEnvFile('.env.local');
loadEnvFile('.env');

function fail(message) {
  console.error(`\n✖ ${message}\n`);
  process.exit(1);
}

function ask(question) {
  return new Promise((resolve) => {
    const rl = createInterface({ input: stdin, output: stdout, terminal: true });
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer.trim());
    });
  });
}

function askHidden(question) {
  return new Promise((resolve) => {
    const rl = createInterface({ input: stdin, output: stdout, terminal: true });
    let muted = false;
    const originalWrite = rl._writeToOutput.bind(rl);
    rl._writeToOutput = (chunk) => {
      if (muted && !chunk.includes('\n') && !chunk.includes('\r')) return;
      originalWrite(chunk);
    };
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer);
    });
    muted = true;
  });
}

const supabaseUrl = (
  process.env.SUPABASE_URL ??
  process.env.VITE_SUPABASE_URL ??
  ''
).trim().replace(/\/+$/, '');
const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY ?? '').trim();

if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(supabaseUrl)) {
  fail(
    'SUPABASE_URL is missing or invalid.\n' +
      '  Add SUPABASE_URL=https://YOUR-PROJECT.supabase.co to .env.local\n' +
      '  (or set it in this terminal).',
  );
}
if (!serviceRoleKey || !serviceRoleKey.startsWith('eyJ')) {
  fail(
    'SUPABASE_SERVICE_ROLE_KEY is missing or does not look like a JWT.\n' +
      '  Find it in Supabase → Project Settings → API → service_role.\n' +
      '  Put it in .env.local (NOT in a VITE_ variable) or the terminal only.',
  );
}
if (serviceRoleKey.includes('YOUR-')) {
  fail('SUPABASE_SERVICE_ROLE_KEY is still a placeholder.');
}

let email = (process.env.ADMIN_EMAIL ?? '').trim();
let password = process.env.ADMIN_PASSWORD ?? '';

if (!email) {
  if (!stdin.isTTY) fail('ADMIN_EMAIL is required when running without a terminal.');
  email = await ask('Admin email: ');
}
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  fail('Admin email is not valid.');
}

if (!password) {
  if (!stdin.isTTY) fail('ADMIN_PASSWORD is required when running without a terminal.');
  password = await askHidden('Admin password (hidden): ');
  const confirmation = await askHidden('Confirm password (hidden): ');
  if (password !== confirmation) fail('Passwords do not match.');
}

if (password.length < MIN_PASSWORD_LENGTH) {
  fail(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function findUserByEmail(targetEmail) {
  const perPage = 1000;
  for (let page = 1; page <= 20; page += 1) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage });
    if (error) throw error;
    const users = data.users ?? [];
    const match = users.find(
      (user) => user.email?.toLowerCase() === targetEmail.toLowerCase(),
    );
    if (match) return match;
    if (users.length < perPage) return null;
  }
  return null;
}

console.log(`\nSetting up admin access for ${email} on ${supabaseUrl} ...`);

let user = null;
let created = false;

const { data: createdData, error: createError } = await supabase.auth.admin.createUser({
  email,
  password,
  email_confirm: true,
});

if (createError) {
  const alreadyExists =
    createError.code === 'email_exists' ||
    /already (registered|exists)/i.test(createError.message);
  if (!alreadyExists) {
    fail(`Could not create the auth user: ${createError.message}`);
  }
  user = await findUserByEmail(email).catch((error) => {
    fail(`The user exists but could not be looked up: ${error.message}`);
  });
  if (!user) {
    fail(
      'Supabase reports that the email exists, but it was not found in the user list.\n' +
        '  Check the address in Supabase → Authentication → Users.',
    );
  }
} else {
  user = createdData.user;
  created = true;
}

if (!user) fail('No user was created or found.');

const { error: roleError } = await supabase.from('user_roles').upsert(
  { user_id: user.id, role: 'admin' },
  { onConflict: 'user_id,role' },
);

if (roleError) {
  if (/relation .*user_roles.* does not exist/i.test(roleError.message)) {
    fail(
      'The user_roles table does not exist yet.\n' +
        '  Run supabase/migrations/0001_init.sql in the Supabase SQL editor first.',
    );
  }
  fail(`Could not grant the admin role: ${roleError.message}`);
}

const { data: roleCheck, error: checkError } = await supabase
  .from('user_roles')
  .select('role')
  .eq('user_id', user.id)
  .eq('role', 'admin')
  .maybeSingle();

if (checkError || !roleCheck) {
  fail('The admin role was written but could not be verified. Check the user_roles table.');
}

console.log(`\n✔ Admin ready: ${email}`);
if (created) {
  console.log('  Auth user created and email confirmed.');
} else {
  console.log('  Existing auth user promoted. The password was not changed.');
}
console.log('  Sign in at /admin with this email and password.\n');
