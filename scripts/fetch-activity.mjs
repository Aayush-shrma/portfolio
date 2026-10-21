// Snapshots LeetCode + GitHub activity into src/data/activity.json.
// Runs before every build; if the network is down, the last snapshot is kept.
import { readFile, writeFile } from "node:fs/promises";

const OUT = new URL("../src/data/activity.json", import.meta.url);
const LEETCODE_USER = "Aayush9139";
const GITHUB_USER = "Aayush-shrma";

async function leetcode() {
  const res = await fetch("https://leetcode.com/graphql", {
    method: "POST",
    headers: { "Content-Type": "application/json", Referer: "https://leetcode.com" },
    body: JSON.stringify({
      query: `query($u:String!){matchedUser(username:$u){
        submitStatsGlobal{acSubmissionNum{difficulty count}}
        userCalendar{streak totalActiveDays submissionCalendar}}}`,
      variables: { u: LEETCODE_USER },
    }),
    signal: AbortSignal.timeout(15000),
  });
  const user = (await res.json()).data.matchedUser;
  const solved = Object.fromEntries(
    user.submitStatsGlobal.acSubmissionNum.map((d) => [d.difficulty.toLowerCase(), d.count]),
  );
  const days = {};
  for (const [ts, n] of Object.entries(JSON.parse(user.userCalendar.submissionCalendar))) {
    days[new Date(Number(ts) * 1000).toISOString().slice(0, 10)] = n;
  }
  return {
    solved,
    maxStreak: user.userCalendar.streak,
    activeDays: user.userCalendar.totalActiveDays,
    days,
  };
}

async function github() {
  const res = await fetch(`https://github-contributions-api.jogruber.de/v4/${GITHUB_USER}?y=last`, {
    signal: AbortSignal.timeout(15000),
  });
  const json = await res.json();
  const days = {};
  for (const c of json.contributions) if (c.count) days[c.date] = c.count;
  return { total: json.total.lastYear, days };
}

try {
  const [lc, gh] = await Promise.all([leetcode(), github()]);
  const snapshot = { fetchedAt: new Date().toISOString(), leetcode: lc, github: gh };
  await writeFile(OUT, JSON.stringify(snapshot, null, 2) + "\n");
  console.log(`activity: snapshot updated (${lc.solved.all} solved, ${gh.total} contributions)`);
} catch (err) {
  await readFile(OUT); // throws if there is no snapshot to fall back to
  console.warn(`activity: fetch failed (${err.message}); keeping previous snapshot`);
}
