// Makes an admin login (or turns an existing login into an admin).
//   npm run create-admin -- you@example.com
// Asks for a password. Uses the secret key in .env.local, so it works on
// whichever database that file points to.
import { createInterface } from "node:readline/promises";
import { createClient } from "@supabase/supabase-js";

const email = (process.argv[2] ?? "").trim().toLowerCase();
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  console.error("Usage: npm run create-admin -- you@example.com");
  process.exit(1);
}

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { persistSession: false, autoRefreshToken: false } },
);

const rl = createInterface({ input: process.stdin, output: process.stdout });
const password = await rl.question("Password (8+ characters; ignored if the login exists): ");
rl.close();

let userId;
const created = await supabase.auth.admin.createUser({ email, password, email_confirm: true });
if (created.data.user) {
  userId = created.data.user.id;
} else if (created.error?.code === "email_exists") {
  for (let page = 1; !userId; page++) {
    const { data } = await supabase.auth.admin.listUsers({ page, perPage: 200 });
    userId = data.users.find((u) => u.email?.toLowerCase() === email)?.id;
    if (data.users.length < 200) break;
  }
} else {
  console.error("Couldn't create the login:", created.error?.message);
  process.exit(1);
}

const { error } = await supabase.from("admins").upsert({ user_id: userId });
if (error) {
  console.error("Couldn't make it an admin:", error.message);
  process.exit(1);
}
console.log(`${email} is an admin. Sign in at /login.`);
