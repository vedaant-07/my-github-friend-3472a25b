import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMemo, useState } from "react";
import { askTrainer } from "@/lib/trainer.functions";
import { Se7enProvider, useSe7en } from "@/lib/se7en-store";
import { Onboarding } from "@/components/se7en/Onboarding";
import {
  Home as HomeIcon,
  Dumbbell,
  Apple,
  Sparkles,
  Coins,
  Building2,
  Search,
  Bell,
  QrCode,
  Flame,
  Trophy,
  ChevronRight,
  Play,
  Send,
  ScanLine,
  ArrowUpRight,
  Zap,
  Heart,
  Timer,
  Activity,
} from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SE7EN FIT — Train. Eat. Earn." },
      { name: "description", content: "SE7EN FIT — workouts, calorie tracking, AI trainer and rewards for serious lifters." },
      { property: "og:title", content: "SE7EN FIT" },
      { property: "og:description", content: "Train. Eat. Earn coins. The all-in-one fitness app." },
    ],
  }),
  component: Index,
});

// ------------------------- data -------------------------
const data = {
  user: { name: "Vedant", gym: "SE7EN FIT Club", coins: 7450, streak: 7, caloriesLogged: 1820, calorieGoal: 2250, setsToday: 12 },
  workouts: [
    { id: "push", title: "Push Day", subtitle: "Chest · Shoulders · Triceps", duration: 42, progress: 76 },
    { id: "pull", title: "Pull Power", subtitle: "Back · Biceps · Rear delts", duration: 48, progress: 58 },
  ],
  exercises: [
    { id: "bench", name: "Bench Press", muscle: "Chest", equipment: "Barbell", level: "Beginner", sets: 4, reps: "8-12", rest: 75, tempo: "3-1-1", kcal: 96,
      steps: ["Lie flat with eyes under bar", "Grip wider than shoulders", "Lower to mid chest", "Press without bouncing"],
      warnings: ["No bouncing", "Keep hips stable", "Control elbows"] },
    { id: "pulldown", name: "Lat Pulldown", muscle: "Back", equipment: "Cable", level: "Beginner", sets: 3, reps: "10-12", rest: 60, tempo: "2-1-2", kcal: 82,
      steps: ["Sit tall", "Pull elbows to ribs", "Pause near chest", "Return slowly"],
      warnings: ["Avoid swinging", "Do not pull behind neck", "Control return"] },
    { id: "squat", name: "Barbell Squat", muscle: "Legs", equipment: "Barbell", level: "Intermediate", sets: 4, reps: "6-10", rest: 90, tempo: "3-1-1", kcal: 140,
      steps: ["Brace core", "Knees track toes", "Controlled depth", "Drive through mid foot"],
      warnings: ["No knee cave", "Neutral back", "Use safe load"] },
    { id: "ohp", name: "Overhead Press", muscle: "Shoulders", equipment: "Barbell", level: "Intermediate", sets: 4, reps: "6-8", rest: 90, tempo: "2-1-1", kcal: 88,
      steps: ["Brace abs", "Bar over mid-foot", "Press straight up", "Lock out tall"],
      warnings: ["No layback", "Glutes tight", "Wrists stacked"] },
    { id: "curl", name: "Bicep Curl", muscle: "Arms", equipment: "Dumbbell", level: "Beginner", sets: 3, reps: "10-12", rest: 45, tempo: "2-1-2", kcal: 54,
      steps: ["Elbows pinned", "Curl to shoulder", "Squeeze peak", "Slow eccentric"],
      warnings: ["No swing", "Full range", "Control negative"] },
  ],
  foods: [
    { id: "paneer", name: "Paneer Bowl", kcal: 430, protein: 28, carbs: 32, fat: 18 },
    { id: "eggs", name: "Egg Bhurji", kcal: 310, protein: 24, carbs: 8, fat: 20 },
    { id: "chicken", name: "Chicken Rice", kcal: 560, protein: 42, carbs: 58, fat: 16 },
  ],
  rewards: [
    { id: "streak", title: "7 day streak", value: 700, icon: Flame },
    { id: "referral", title: "Gym referral", value: 1500, icon: Trophy },
    { id: "protein", title: "Protein goal", value: 300, icon: Zap },
  ],
  plans: [
    { id: "pro", name: "Pro Monthly", price: 299, badge: "Start", planKey: "pro" as const },
    { id: "premium", name: "Premium Monthly", price: 499, badge: "Popular", planKey: "premium" as const },
    { id: "quarterly", name: "Quarterly Premium", price: 2599, badge: "Save", planKey: "quarterly" as const },
    { id: "annual", name: "Annual Premium", price: 4999, badge: "Best Value", planKey: "annual" as const },
  ],
  members: [{ id: "m1", name: "Aarav S.", plan: "Pro Beast", progress: 82, status: "Active", commission: 100 }],
  payments: [{ id: "SF-1007", user: "Aarav S.", amount: 399, commission: 100, status: "Pending" }],
};

type Tab = "home" | "guide" | "food" | "trainer" | "rewards" | "owner";

// ------------------------- shared bits -------------------------
function Bar({ value }: { value: number }) {
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
      <div className="h-full rounded-full bg-[var(--neon)]" style={{ width: `${Math.min(100, value)}%` }} />
    </div>
  );
}

function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex-1 rounded-2xl bg-[var(--surface-2)] px-4 py-3">
      <div className="text-lg font-semibold tracking-tight">{value}</div>
      <div className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</div>
    </div>
  );
}

function Chip({ children, active, onClick }: { children: React.ReactNode; active?: boolean; onClick?: () => void }) {
  return (
    <button
      onClick={onClick}
      className={
        "shrink-0 rounded-full px-4 py-2 text-sm font-medium transition " +
        (active
          ? "bg-[var(--neon)] text-[var(--neon-foreground)]"
          : "bg-[var(--surface-2)] text-foreground/80 hover:bg-white/10")
      }
    >
      {children}
    </button>
  );
}

function SectionTitle({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="mt-6 mb-3 flex items-center justify-between">
      <h3 className="font-display text-lg font-semibold tracking-tight">{children}</h3>
      {action}
    </div>
  );
}

function Top() {
  return (
    <header className="flex items-center justify-between px-5 pt-5">
      <div className="flex items-center gap-3">
        <div className="grid h-10 w-10 place-items-center rounded-2xl bg-[var(--neon)] font-display text-[var(--neon-foreground)] font-bold">
          7
        </div>
        <div>
          <div className="font-display text-base font-bold leading-tight">
            SE7EN<span className="text-[var(--neon)]">FIT</span>
          </div>
          <div className="text-[11px] text-muted-foreground">{data.user.gym}</div>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button className="grid h-10 w-10 place-items-center rounded-full bg-[var(--surface-2)]">
          <Bell className="h-4 w-4" />
        </button>
        <button className="grid h-10 w-10 place-items-center rounded-full bg-[var(--surface-2)] font-display text-sm font-bold">
          {data.user.name[0]}
        </button>
      </div>
    </header>
  );
}

// ------------------------- pages -------------------------
function HomePage({ setTab }: { setTab: (t: Tab) => void }) {
  const main = data.workouts[0];
  const shortcuts = [
    { id: "gym", label: "Gym", icon: Dumbbell },
    { id: "ai", label: "AI", icon: Sparkles },
    { id: "cut", label: "Cut", icon: Flame },
    { id: "bulk", label: "Bulk", icon: Activity },
    { id: "qr", label: "QR", icon: QrCode },
  ];

  return (
      <section className="pb-20">
      <Top />

      <div className="mt-5 px-5">
        <button className="flex w-full items-center gap-3 rounded-2xl bg-[var(--surface-2)] px-4 py-3 text-left text-sm text-muted-foreground">
          <Search className="h-4 w-4" />
          Search workout, food, trainer, gym
        </button>
      </div>

      <div className="mt-5 flex gap-4 overflow-x-auto px-5 pb-1 [scrollbar-width:none]">
        {shortcuts.map(({ id, label, icon: Icon }) => (
          <button key={id} className="flex flex-col items-center gap-2">
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-[var(--surface-2)] transition hover:bg-white/10">
              <Icon className="h-5 w-5" />
            </span>
            <span className="text-[11px] text-muted-foreground">{label}</span>
          </button>
        ))}
      </div>

      <div className="mt-5 px-5">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1a1a1a] to-black p-5">
          <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[var(--neon)]/20 blur-3xl" />
          <div className="relative flex items-start justify-between">
            <div className="max-w-[60%]">
              <div className="text-[11px] uppercase tracking-widest text-[var(--neon)]">Today workout</div>
              <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">{main.title}</h1>
              <p className="mt-1 text-sm text-muted-foreground">{main.subtitle}</p>
              <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><Timer className="h-3.5 w-3.5" /> {main.duration} min</span>
                <span className="flex items-center gap-1"><Flame className="h-3.5 w-3.5" /> 320 kcal</span>
              </div>
              <button
                onClick={() => setTab("guide")}
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-[var(--neon)] px-4 py-2 text-sm font-semibold text-[var(--neon-foreground)]"
              >
                <Play className="h-4 w-4 fill-current" /> Start workout
              </button>
            </div>
            <div className="grid h-20 w-20 place-items-center rounded-2xl bg-white/5 backdrop-blur">
              <div className="text-center">
                <div className="font-display text-xl font-bold">{main.progress}%</div>
                <div className="text-[10px] text-muted-foreground">ready</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 flex gap-3 px-5">
        <Stat label="day streak" value={<span className="flex items-center gap-1"><Flame className="h-4 w-4 text-[var(--neon)]" />{data.user.streak}</span>} />
        <Stat label="kcal logged" value={data.user.caloriesLogged} />
        <Stat label="sets today" value={data.user.setsToday} />
      </div>

      <div className="px-5">
        <SectionTitle>Quick actions</SectionTitle>
        <div className="grid grid-cols-2 gap-3">
          {[
            { tab: "guide" as Tab, title: "Workout Guide", sub: "Animated form", icon: Dumbbell },
            { tab: "food" as Tab, title: "Food Scan", sub: "Calorie AI", icon: ScanLine },
            { tab: "trainer" as Tab, title: "AI Trainer", sub: "Ask coach", icon: Sparkles },
            { tab: "rewards" as Tab, title: "Rewards", sub: "Earn coins", icon: Coins },
          ].map((q) => (
            <button
              key={q.tab}
              onClick={() => setTab(q.tab)}
              className="group flex flex-col items-start gap-3 rounded-2xl bg-[var(--surface-2)] p-4 text-left transition hover:bg-white/10"
            >
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-black">
                <q.icon className="h-5 w-5 text-[var(--neon)]" />
              </span>
              <div>
                <div className="font-semibold tracking-tight">{q.title}</div>
                <div className="text-xs text-muted-foreground">{q.sub}</div>
              </div>
              <ArrowUpRight className="h-4 w-4 self-end text-muted-foreground transition group-hover:text-foreground" />
            </button>
          ))}
        </div>

        <SectionTitle>Weekly split</SectionTitle>
        <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
          {["Push", "Pull", "Legs", "Rest", "Upper", "Lower", "Core"].map((d, i) => (
            <span
              key={d}
              className={
                "shrink-0 rounded-xl px-4 py-2 text-xs font-medium " +
                (i === 0 ? "bg-[var(--neon)] text-[var(--neon-foreground)]" : "bg-[var(--surface-2)] text-muted-foreground")
              }
            >
              {d}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

function GuidePage() {
  const [filter, setFilter] = useState("Chest");
  const groups = ["All", "Chest", "Back", "Legs", "Shoulders", "Arms"];
  const filtered = useMemo(
    () => (filter === "All" ? data.exercises : data.exercises.filter((e) => e.muscle === filter)),
    [filter]
  );
  const [activeId, setActiveId] = useState(data.exercises[0].id);
  const current = data.exercises.find((e) => e.id === activeId) ?? data.exercises[0];

  return (
    <section className="pb-20">
      <div className="px-5 pt-6">
        <h2 className="font-display text-3xl font-bold tracking-tight">Workout Guide</h2>
        <p className="text-sm text-muted-foreground">Form, sets and tempo — done right.</p>
      </div>

      <div className="mt-4 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]">
        {groups.map((g) => (
          <Chip
            key={g}
            active={filter === g}
            onClick={() => {
              setFilter(g);
              const n = data.exercises.find((e) => g === "All" || e.muscle === g);
              if (n) setActiveId(n.id);
            }}
          >
            {g}
          </Chip>
        ))}
      </div>

      <div className="mt-4 px-5">
        <div className="overflow-hidden rounded-3xl bg-[var(--surface-2)] p-5">
          <div className="relative mb-4 grid h-40 place-items-center overflow-hidden rounded-2xl bg-black">
            <div className="absolute inset-0 bg-gradient-to-tr from-[var(--neon)]/20 via-transparent to-transparent" />
            <Dumbbell className="h-14 w-14 text-[var(--neon)]" />
          </div>
          <div className="text-[11px] uppercase tracking-widest text-muted-foreground">
            {current.muscle} · {current.equipment}
          </div>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight">{current.name}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {current.sets} sets · {current.reps} reps · {current.rest}s rest
          </p>

          <div className="mt-4 flex gap-3">
            <Stat label="tempo" value={current.tempo} />
            <Stat label="kcal" value={current.kcal} />
            <Stat label="level" value={current.level} />
          </div>

          <h3 className="mt-5 mb-2 text-sm font-semibold">Steps</h3>
          <ol className="space-y-2">
            {current.steps.map((s, i) => (
              <li key={s} className="flex gap-3 text-sm text-foreground/90">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[var(--neon)] text-xs font-bold text-[var(--neon-foreground)]">
                  {i + 1}
                </span>
                {s}
              </li>
            ))}
          </ol>

          <h3 className="mt-5 mb-2 text-sm font-semibold">Warnings</h3>
          <div className="flex flex-wrap gap-2">
            {current.warnings.map((w) => (
              <span key={w} className="rounded-full bg-red-500/10 px-3 py-1 text-xs text-red-300">
                {w}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="px-5">
        <SectionTitle>Library</SectionTitle>
        <div className="space-y-2">
          {filtered.map((e) => (
            <button
              key={e.id}
              onClick={() => setActiveId(e.id)}
              className={
                "flex w-full items-center gap-3 rounded-2xl p-3 text-left transition " +
                (e.id === activeId ? "bg-white/10" : "bg-[var(--surface-2)] hover:bg-white/10")
              }
            >
              <span className="grid h-12 w-12 place-items-center rounded-xl bg-black">
                <Dumbbell className="h-5 w-5 text-[var(--neon)]" />
              </span>
              <div className="flex-1">
                <div className="font-semibold">{e.name}</div>
                <div className="text-xs text-muted-foreground">{e.muscle} · {e.level}</div>
                <div className="mt-2"><Bar value={e.kcal / 1.5} /></div>
              </div>
              <span className="text-sm text-muted-foreground">{e.sets}×</span>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

function FoodPage() {
  const [meal, setMeal] = useState(data.foods[0]);
  const pct = Math.round((data.user.caloriesLogged / data.user.calorieGoal) * 100);
  return (
    <section className="pb-20">
      <div className="px-5 pt-6">
        <h2 className="font-display text-3xl font-bold tracking-tight">Calories</h2>
        <p className="text-sm text-muted-foreground">Snap food. Track macros.</p>
      </div>

      <div className="mt-4 px-5">
        <button className="flex w-full items-center justify-between rounded-3xl bg-gradient-to-br from-[var(--neon)] to-[#c9ff3a] p-5 text-left text-[var(--neon-foreground)]">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-widest">Scan food</div>
            <div className="mt-1 font-display text-xl font-bold">Snap a meal, get macros</div>
            <div className="text-xs opacity-70">AI vision · 0.8s</div>
          </div>
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-black text-[var(--neon)]">
            <ScanLine className="h-6 w-6" />
          </span>
        </button>
      </div>

      <div className="mt-4 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]">
        {data.foods.map((f) => (
          <Chip key={f.id} active={meal.id === f.id} onClick={() => setMeal(f)}>
            {f.name}
          </Chip>
        ))}
      </div>

      <div className="mt-4 px-5">
        <div className="rounded-3xl bg-[var(--surface-2)] p-5">
          <div className="text-[11px] uppercase tracking-widest text-muted-foreground">Estimated result</div>
          <div className="mt-1 flex items-end gap-2">
            <span className="font-display text-4xl font-bold tracking-tight">{meal.kcal}</span>
            <span className="mb-1 text-sm text-muted-foreground">kcal</span>
          </div>
          <div className="text-sm text-muted-foreground">{meal.name}</div>
          <div className="mt-4 flex gap-3">
            <Stat label="protein" value={`${meal.protein}g`} />
            <Stat label="carbs" value={`${meal.carbs}g`} />
            <Stat label="fat" value={`${meal.fat}g`} />
          </div>
        </div>
      </div>

      <div className="px-5">
        <SectionTitle>Today</SectionTitle>
        <div className="rounded-2xl bg-[var(--surface-2)] p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-semibold">
              <Apple className="h-4 w-4 text-[var(--neon)]" /> Calories
            </div>
            <div className="text-sm text-muted-foreground">
              {data.user.caloriesLogged}/{data.user.calorieGoal}
            </div>
          </div>
          <div className="mt-3"><Bar value={pct} /></div>
        </div>
      </div>
    </section>
  );
}

function TrainerPage() {
  const { profile, consumeAiQuestion, remainingQuestions } = useSe7en();
  const ask = useServerFn(askTrainer);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [chat, setChat] = useState<{ role: "bot" | "me"; text: string }[]>([
    { role: "bot", text: `Hey ${profile?.name ?? "champ"} 👋 Ask me about workouts, form, diet, or recovery.` },
  ]);

  async function send() {
    const user = msg.trim();
    if (!user || busy) return;
    if (!consumeAiQuestion()) {
      setChat((c) => [...c, { role: "bot", text: "You've used your 3 free questions today. Upgrade to Pro for unlimited coaching." }]);
      return;
    }
    setChat((c) => [...c, { role: "me", text: user }]);
    setMsg("");
    setBusy(true);
    try {
      const history = chat
        .filter((m) => m.role === "me" || m.role === "bot")
        .map((m) => ({ role: m.role === "me" ? ("user" as const) : ("assistant" as const), content: m.text }));
      const { reply } = await ask({
        data: {
          message: user,
          history,
          context: {
            name: profile?.name,
            goal: profile?.goal,
            level: profile?.level,
            gymName: profile?.gymName,
          },
        },
      });
      setChat((c) => [...c, { role: "bot", text: reply }]);
    } catch (e: any) {
      setChat((c) => [...c, { role: "bot", text: e?.message || "Couldn't reach trainer. Try again." }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="flex h-[calc(100dvh-64px)] flex-col pb-20">
      <div className="px-5 pt-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-3xl font-bold tracking-tight">AI Trainer</h2>
          <span className="rounded-full bg-[var(--surface-2)] px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-[var(--neon)]">
            {profile?.plan && profile.plan !== "free" ? "Unlimited" : `${remainingQuestions}/3 left`}
          </span>
        </div>
        <p className="text-sm text-muted-foreground">Your 24/7 coach in the pocket.</p>
      </div>

      <div className="mt-4 flex-1 space-y-3 overflow-y-auto px-5 pb-4">
        {chat.map((m, i) => (
          <div key={i} className={m.role === "me" ? "flex justify-end" : "flex justify-start"}>
            <div
              className={
                "max-w-[80%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm " +
                (m.role === "me"
                  ? "rounded-br-md bg-[var(--neon)] text-[var(--neon-foreground)]"
                  : "rounded-bl-md bg-[var(--surface-2)] text-foreground")
              }
            >
              {m.text}
            </div>
          </div>
        ))}
        {busy && (
          <div className="flex justify-start">
            <div className="rounded-2xl rounded-bl-md bg-[var(--surface-2)] px-4 py-2.5 text-sm text-muted-foreground">…</div>
          </div>
        )}
      </div>

      <div className="sticky bottom-16 mx-5 mb-3 flex items-center gap-2 rounded-full bg-[var(--surface-2)] p-1.5 pl-4">
        <Sparkles className="h-4 w-4 text-[var(--neon)]" />
        <input
          value={msg}
          onChange={(e) => setMsg(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="Ask anything…"
          className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
        />
        <button
          onClick={send}
          disabled={busy}
          className="grid h-9 w-9 place-items-center rounded-full bg-[var(--neon)] text-[var(--neon-foreground)] disabled:opacity-50"
        >
          <Send className="h-4 w-4" />
        </button>
      </div>
    </section>
  );
}

function RewardsPage() {
  return (
    <section className="pb-20">
      <div className="px-5 pt-6">
        <h2 className="font-display text-3xl font-bold tracking-tight">Rewards</h2>
        <p className="text-sm text-muted-foreground">Earn coins. Unlock perks.</p>
      </div>

      <div className="mt-4 px-5">
        <div className="relative overflow-hidden rounded-3xl bg-black p-5">
          <div className="absolute -bottom-20 -right-10 h-56 w-56 rounded-full bg-[var(--neon)]/30 blur-3xl" />
          <div className="relative flex items-start justify-between">
            <div>
              <div className="text-[11px] uppercase tracking-widest text-[var(--neon)]">SE7EN Coins</div>
              <div className="mt-1 flex items-end gap-2">
                <span className="font-display text-5xl font-bold tracking-tight">{data.user.coins.toLocaleString()}</span>
              </div>
              <p className="mt-1 max-w-[70%] text-xs text-muted-foreground">
                Earn from workouts, referrals and diet streaks.
              </p>
            </div>
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-[var(--neon)] text-[var(--neon-foreground)]">
              <Coins className="h-6 w-6" />
            </span>
          </div>
        </div>
      </div>

      <div className="mt-4 px-5">
        <div className="grid grid-cols-3 gap-3">
          {data.rewards.map((r) => (
            <div key={r.id} className="flex flex-col items-start gap-3 rounded-2xl bg-[var(--surface-2)] p-4">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-black">
                <r.icon className="h-4 w-4 text-[var(--neon)]" />
              </span>
              <div>
                <div className="font-display text-lg font-bold tracking-tight">+{r.value}</div>
                <div className="text-[11px] text-muted-foreground">{r.title}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="px-5">
        <SectionTitle>Membership plans</SectionTitle>
        <UpgradePlans />
      </div>
    </section>
  );
}

function UpgradePlans() {
  const { profile, setProfile } = useSe7en();
  const [pending, setPending] = useState<null | typeof data.plans[number]>(null);

  function activate() {
    if (!pending || !profile) return;
    setProfile({ ...profile, plan: pending.planKey });
    setPending(null);
  }

  return (
    <>
      <div className="space-y-2">
        {data.plans.map((p) => {
          const active = profile?.plan === p.planKey;
          return (
            <div key={p.id} className="flex items-center justify-between rounded-2xl bg-[var(--surface-2)] p-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{p.name}</span>
                  <span className="rounded-full bg-[var(--neon)]/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--neon)]">
                    {active ? "Active" : p.badge}
                  </span>
                </div>
                <div className="text-xs text-muted-foreground">
                  Owner commission ₹{Math.round(p.price * 0.25)}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <div className="font-display text-xl font-bold">₹{p.price}</div>
                  <div className="text-[10px] text-muted-foreground">{p.id === "annual" ? "per year" : p.id === "quarterly" ? "per 3 mo" : "per month"}</div>
                </div>
                <button
                  onClick={() => setPending(p)}
                  disabled={active}
                  className="rounded-full bg-[var(--neon)] px-3 py-1.5 text-xs font-bold text-[var(--neon-foreground)] disabled:opacity-40"
                >
                  {active ? "Owned" : "Upgrade"}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {pending && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm" onClick={() => setPending(null)}>
          <div onClick={(e) => e.stopPropagation()} className="mx-auto w-full max-w-[440px] rounded-t-3xl bg-[var(--surface-2)] p-6 pb-8">
            <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-white/10" />
            <div className="text-[11px] uppercase tracking-widest text-[var(--neon)]">Razorpay checkout</div>
            <div className="mt-1 font-display text-2xl font-bold">{pending.name}</div>
            <div className="mt-1 text-sm text-muted-foreground">
              ₹{pending.price} · Owner commission ₹{Math.round(pending.price * 0.25)}
            </div>
            <div className="mt-4 rounded-2xl bg-black/40 p-4 text-xs text-muted-foreground">
              Live Razorpay payments need backend keys. Tap <span className="text-[var(--neon)]">Activate</span> below to simulate a successful payment and unlock this plan for testing.
            </div>
            <button onClick={activate} className="mt-4 w-full rounded-2xl bg-[var(--neon)] py-3 font-display text-base font-bold text-[var(--neon-foreground)]">
              Activate plan
            </button>
            <button onClick={() => setPending(null)} className="mt-2 w-full py-2 text-sm text-muted-foreground">Cancel</button>
          </div>
        </div>
      )}
    </>
  );
}

function OwnerPage() {
  const { profile } = useSe7en();
  const revenue = data.payments.reduce((s, p) => s + p.amount, 0);
  const commission = data.payments.reduce((s, p) => s + p.commission, 0);
  const code = profile?.ownerGymCode || "GYM25";
  const gymName = profile?.ownerGymName || "Your Gym";
  return (
    <section className="pb-20">
      <div className="px-5 pt-6">
        <h2 className="font-display text-3xl font-bold tracking-tight">{gymName}</h2>
        <p className="text-sm text-muted-foreground">Members, payments, 25% commission.</p>
      </div>

      <div className="mt-4 px-5">
        <div className="relative overflow-hidden rounded-3xl bg-[var(--surface-2)] p-5">
          <div className="absolute -right-10 -top-10 h-36 w-36 rounded-full bg-[var(--neon)]/20 blur-3xl" />
          <div className="relative flex items-start justify-between">
            <div>
              <div className="text-[11px] uppercase tracking-widest text-[var(--neon)]">Gym code</div>
              <div className="mt-1 font-display text-4xl font-bold tracking-tight">{code}</div>
              <p className="mt-1 text-xs text-muted-foreground">Share to onboard members instantly.</p>
            </div>
            <button className="grid h-14 w-14 place-items-center rounded-2xl bg-black">
              <QrCode className="h-6 w-6 text-[var(--neon)]" />
            </button>
          </div>
        </div>
      </div>

      <div className="mt-4 flex gap-3 px-5">
        <Stat label="revenue" value={`₹${revenue}`} />
        <Stat label="commission" value={`₹${commission}`} />
        <Stat label="active" value={data.members.length} />
      </div>

      <div className="px-5">
        <SectionTitle>Members</SectionTitle>
        <div className="space-y-2">
          {data.members.map((m) => (
            <div key={m.id} className="flex items-center gap-3 rounded-2xl bg-[var(--surface-2)] p-4">
              <span className="grid h-11 w-11 place-items-center rounded-full bg-black font-display font-bold text-[var(--neon)]">
                {m.name[0]}
              </span>
              <div className="flex-1">
                <div className="font-semibold">{m.name}</div>
                <div className="text-xs text-muted-foreground">{m.plan} · {m.status}</div>
                <div className="mt-2"><Bar value={m.progress} /></div>
              </div>
              <div className="text-right">
                <div className="font-semibold">₹{m.commission}</div>
                <div className="text-[10px] text-muted-foreground">commission</div>
              </div>
            </div>
          ))}
        </div>

        <SectionTitle>Recent payments</SectionTitle>
        <div className="space-y-2">
          {data.payments.map((p) => (
            <div key={p.id} className="flex items-center justify-between rounded-2xl bg-[var(--surface-2)] p-4">
              <div>
                <div className="font-semibold">{p.user}</div>
                <div className="text-xs text-muted-foreground">{p.id}</div>
              </div>
              <div className="text-right">
                <div className="font-semibold">₹{p.amount}</div>
                <div className="text-[10px] uppercase tracking-wider text-[var(--neon)]">{p.status}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ------------------------- bottom nav -------------------------
const tabs: { id: Tab; label: string; icon: typeof HomeIcon }[] = [
  { id: "home", label: "Home", icon: HomeIcon },
  { id: "guide", label: "Train", icon: Dumbbell },
  { id: "food", label: "Food", icon: Apple },
  { id: "trainer", label: "Coach", icon: Sparkles },
  { id: "rewards", label: "Coins", icon: Coins },
  { id: "owner", label: "Owner", icon: Building2 },
];

function BottomNav({ tab, setTab }: { tab: Tab; setTab: (t: Tab) => void }) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 border-t border-white/10 bg-black/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[440px] items-center justify-between px-2 py-2">
        {tabs.map(({ id, label, icon: Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={
                "flex flex-1 flex-col items-center gap-0.5 rounded-full py-1.5 text-[10px] font-medium transition " +
                (active ? "text-[var(--neon)]" : "text-muted-foreground hover:text-foreground")
              }
            >
              <Icon className="h-5 w-5" />
              {label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

// ------------------------- root -------------------------
function Index() {
  return (
    <Se7enProvider>
      <Shell />
    </Se7enProvider>
  );
}

function Shell() {
  const { ready, profile } = useSe7en();
  const [tab, setTab] = useState<Tab>("home");

  if (!ready) {
    return <main className="min-h-dvh bg-background" />;
  }
  if (!profile) {
    return <Onboarding />;
  }

  // Owners land on the owner dashboard; members get the full member shell.
  const isOwner = profile.role === "owner";
  const initial: Tab = isOwner ? "owner" : tab;
  const activeTab = isOwner ? "owner" : tab;

  const pages: Record<Tab, React.ReactNode> = {
    home: <HomePage setTab={setTab} />,
    guide: <GuidePage />,
    food: <FoodPage />,
    trainer: <TrainerPage />,
    rewards: <RewardsPage />,
    owner: <OwnerPage />,
  };

  const visibleTabs = isOwner
    ? tabs.filter((t) => t.id === "owner" || t.id === "rewards" || t.id === "trainer")
    : tabs.filter((t) => t.id !== "owner");

  return (
    <main className="min-h-dvh bg-background">
      <div className="mx-auto min-h-dvh max-w-[440px] bg-background">
        {pages[activeTab]}
        <BottomNavCustom tabs={visibleTabs} tab={activeTab} setTab={setTab} />
      </div>
    </main>
  );
}

function BottomNavCustom({
  tabs: items, tab, setTab,
}: { tabs: typeof tabs; tab: Tab; setTab: (t: Tab) => void }) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 border-t border-white/10 bg-black/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[440px] items-center justify-between px-2 py-2">
        {items.map(({ id, label, icon: Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={
                "flex flex-1 flex-col items-center gap-0.5 rounded-full py-1.5 text-[10px] font-medium transition " +
                (active ? "text-[var(--neon)]" : "text-muted-foreground hover:text-foreground")
              }
            >
              <Icon className="h-5 w-5" />
              {label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
