// Demo posts with real cat and dog photos, for local testing and the class demo.
//   bun --env-file=.env.local scripts/demo-posts.ts           add 24 posts (12 cats, 12 dogs)
//   bun --env-file=.env.local scripts/demo-posts.ts --clear   remove the posts this script added
// Run dev-seed.ts first (it makes the test accounts). Refuses production, like dev-seed.
//
// Photos come from Wikimedia Commons ("Quality images" of cats and dogs, free licences). They are
// downloaded once into <home>/rokpet-data/demo-source with credits.txt (author and licence for
// each), then go through the same photo step as an upload. Nothing is added to the project folder.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { foundPostInput, lostPostInput, COLOURS, PET_NOW } from "@rokpet/core/posts/post.rules";
import { createFoundPost, createLostPost } from "@rokpet/core/posts/post.service";
import { savePhoto } from "@rokpet/core/posts/photo.service";
import type { Viewer } from "@rokpet/core/shared/viewer";
import { sql } from "@rokpet/db";

if (process.env.NODE_ENV === "production" || process.env.DEV_LOGIN !== "on") {
  console.error("demo-posts runs only with DEV_LOGIN=on outside production");
  process.exit(1);
}

const SOURCE_DIR = path.join(os.homedir(), "rokpet-data", "demo-source");
const MADE = path.join(SOURCE_DIR, "made-posts.json"); // ids of the posts this script added
const PER_KIND = 12;
const UA = "RokPetDemoSeed/1.0 (university class project; local test data)";
// Checked by eye: these are in the categories but are not a real pet you could find on a street
// (a stone cat on a fountain, two tiny kittens deep inside a concrete box)
const SKIP = new Set(["File:Ganjali Khan Complex, Kerman - fountain.jpg", "File:Jakarta Indonesia Merdeka-Square-03.jpg"]);

// =========================
// CLEAR
// =========================
if (process.argv.includes("--clear")) {
  const ids: string[] = JSON.parse(await readFile(MADE, "utf8").catch(() => "[]"));
  if (ids.length) await sql`delete from posts where id in ${sql(ids)}`; // photos go with them
  await writeFile(MADE, "[]");
  console.log(`[demo] removed ${ids.length} posts`);
  process.exit(0);
}

// =========================
// 1. DOWNLOAD (ONCE)
// =========================
type Source = { file: string; petType: "dog" | "cat"; title: string; author: string; licence: string; page: string };

async function commons(petType: "dog" | "cat"): Promise<Source[]> {
  const category = petType === "dog" ? "Quality_images_of_dogs" : "Quality_images_of_cats";
  const api = new URL("https://commons.wikimedia.org/w/api.php");
  for (const [k, v] of Object.entries({
    action: "query",
    format: "json",
    generator: "categorymembers",
    gcmtitle: `Category:${category}`,
    gcmtype: "file",
    gcmlimit: "60",
    prop: "imageinfo",
    iiprop: "url|mime|extmetadata",
    iiurlwidth: "1200",
  }))
    api.searchParams.set(k, v);

  const res = await fetch(api, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`Commons answered ${res.status}`);
  type Info = { mime: string; thumburl: string; descriptionurl: string; extmetadata?: Record<string, { value: string }> };
  const pages = Object.values((await res.json()).query.pages as Record<string, { pageid: number; title: string; imageinfo: Info[] }>);
  const plain = (html = "") => html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();

  const picked: Source[] = [];
  for (const p of pages) {
    const info = p.imageinfo?.[0];
    if (!info || info.mime !== "image/jpeg" || SKIP.has(p.title)) continue;
    const meta = info.extmetadata ?? {};
    // named by the Commons page, so a skipped photo never shifts the others
    const file = `${petType}-${p.pageid}.jpg`;
    const target = path.join(SOURCE_DIR, file);
    const have = await readFile(target).catch(() => null);
    if (!have) {
      const img = await fetch(info.thumburl, { headers: { "User-Agent": UA } });
      if (!img.ok) continue;
      await writeFile(target, Buffer.from(await img.arrayBuffer()));
      await new Promise((r) => setTimeout(r, 300)); // be gentle with Commons
    }
    picked.push({
      file,
      petType,
      title: p.title,
      author: plain(meta.Artist?.value) || "unknown",
      licence: plain(meta.LicenseShortName?.value) || "see page",
      page: info.descriptionurl,
    });
    if (picked.length === PER_KIND) break;
  }
  return picked;
}

await mkdir(SOURCE_DIR, { recursive: true });
const sources = [...(await commons("dog")), ...(await commons("cat"))];
await writeFile(
  path.join(SOURCE_DIR, "credits.txt"),
  sources.map((s) => `${s.file}\n  ${s.title}\n  by ${s.author}, ${s.licence}\n  ${s.page}\n`).join("\n"),
);
console.log(`[demo] ${sources.length} photos ready in ${SOURCE_DIR} (credits.txt beside them)`);

// =========================
// 2. WHO POSTS
// =========================
// Lost posts from the test finder, found reports from the test staff account (both have a checked phone)
async function viewer(email: string): Promise<Viewer> {
  const [u] = await sql<{ id: string; name: string; phone_number: string | null; phone_number_verified: boolean | null }[]>`
    select id, name, phone_number, phone_number_verified from "user" where email = ${email} limit 1`;
  if (!u) throw new Error(`${email} is missing: run scripts/dev-seed.ts first`);
  return { id: u.id, name: u.name, email, role: "user", phoneNumber: u.phone_number, phoneVerified: !!u.phone_number_verified, locale: "en" };
}
const loser = await viewer("finder@rokpet.test");
const finder = await viewer("staff@rokpet.test");

// =========================
// 3. WHERE, WHEN, WHAT
// =========================
const places = await sql<{ id: string; name: string; lat: number; lng: number }[]>`
  select id, name_en as name, ST_Y(point) as lat, ST_X(point) as lng from landmarks order by random() limit 40`;
if (places.length === 0) throw new Error("no landmarks: load them first");

const pick = <T,>(list: readonly T[], i: number) => list[i % list.length];
const NAMES = ["Lucky", "Mimi", "Bopha", "Kiki", "Max", "Nala", "Lily", "Coco", "Tiger", "Snow", "Leo", "Bella"];
const MARKS = ["Red collar with a bell", "White patch on the chest", "Short tail", "One ear folds down", "Blue collar", "Black spot near the nose", ""];
const SECRETS = ["Small scar under the left ear", "Pink spot inside the mouth", "Extra toe on the back foot", "Missing claw on the front paw"];
// most lost posts have no reward: a post without one is just as complete
const REWARDS = [null, null, null, 20, null, null, 50, null];

const made: string[] = JSON.parse(await readFile(MADE, "utf8").catch(() => "[]"));

for (const [i, s] of sources.entries()) {
  const place = pick(places, i);
  // a few hundred metres from the landmark, so pins do not sit on top of each other
  const lat = place.lat + (Math.random() - 0.5) * 0.006;
  const lng = place.lng + (Math.random() - 0.5) * 0.006;
  const seenAt = new Date(Date.now() - (1 + Math.random() * 9 * 24) * 3_600_000).toISOString();
  const bytes = await readFile(path.join(SOURCE_DIR, s.file));
  const { key } = await savePhoto(new File([bytes], s.file, { type: "image/jpeg" }));

  const shared = {
    petType: s.petType,
    sex: pick(["male", "female", "unknown"] as const, i),
    colours: [pick(COLOURS, i), ...(i % 3 === 0 ? [pick(COLOURS, i + 2)] : [])],
    hasCollar: i % 2 === 0,
    publicMarks: pick(MARKS, i),
    lat,
    lng,
    placeText: `Near ${place.name}`,
    landmarkId: place.id,
    fromGpsCollar: false,
    seenAt,
    photoKeys: [key],
  };

  // every other photo: lost, then found
  if (i % 2 === 0) {
    const input = lostPostInput.parse({ ...shared, name: pick(NAMES, i), secretMark: pick(SECRETS, i), rewardUsd: pick(REWARDS, i / 2) });
    made.push(await createLostPost(loser, input));
  } else {
    const input = foundPostInput.parse({ ...shared, petNow: pick(PET_NOW, i) });
    made.push((await createFoundPost(finder, input, "en")).id);
  }
}

await writeFile(MADE, JSON.stringify(made));
console.log(`[demo] added ${sources.length} posts (remove them with --clear)`);
process.exit(0);
