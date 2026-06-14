import { useState } from "react";
import { Dumbbell, Building2, ChevronRight, Sparkles } from "lucide-react";
import { useSe7en, type Profile, type Role } from "@/lib/se7en-store";

export function Onboarding() {
  const { setProfile } = useSe7en();
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [role, setRole] = useState<Role>("member");
  const [name, setName] = useState("");
  const [goal, setGoal] = useState<Profile["goal"]>("muscle_gain");
  const [level, setLevel] = useState<Profile["level"]>("beginner");
  const [gymCode, setGymCode] = useState("");
  const [gymName, setGymName] = useState("");

  function finish() {
    if (role === "owner") {
      const code = (gymName.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 5) || "GYM") + Math.floor(Math.random() * 90 + 10);
      setProfile({
        name: name || "Owner",
        role: "owner",
        plan: "free",
        ownerGymName: gymName || "My Gym",
        ownerGymCode: code,
      });
    } else {
      setProfile({
        name: name || "Member",
        role: "member",
        plan: "free",
        goal,
        level,
        gymCode: gymCode.toUpperCase() || undefined,
        gymName: gymCode ? "Linked Gym" : "Solo",
      });
    }
  }

  return (
    <main className="min-h-dvh bg-background">
      <div className="mx-auto flex min-h-dvh max-w-[440px] flex-col px-5 pb-8 pt-10">
        <div className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-[var(--neon)] text-[var(--neon-foreground)]">
            <Sparkles className="h-4 w-4" />
          </span>
          <span className="font-display text-lg font-bold tracking-tight">SE7ENFITS</span>
        </div>

        {step === 0 && (
          <div className="mt-10 flex-1">
            <h1 className="font-display text-4xl font-bold leading-tight tracking-tight">
              Train smart.<br />Earn rewards.
            </h1>
            <p className="mt-3 text-sm text-muted-foreground">India's AI-powered gym ecosystem. Pick how you'll use SE7ENFITS.</p>

            <div className="mt-8 space-y-3">
              <button
                onClick={() => { setRole("member"); setStep(1); }}
                className="flex w-full items-center justify-between rounded-3xl bg-[var(--surface-2)] p-5 text-left transition hover:bg-white/10"
              >
                <div className="flex items-center gap-4">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[var(--neon)] text-[var(--neon-foreground)]">
                    <Dumbbell className="h-5 w-5" />
                  </span>
                  <div>
                    <div className="font-display text-lg font-bold">I'm a Member</div>
                    <div className="text-xs text-muted-foreground">Train, track, earn coins</div>
                  </div>
                </div>
                <ChevronRight className="h-5 w-5 text-muted-foreground" />
              </button>

              <button
                onClick={() => { setRole("owner"); setStep(1); }}
                className="flex w-full items-center justify-between rounded-3xl bg-[var(--surface-2)] p-5 text-left transition hover:bg-white/10"
              >
                <div className="flex items-center gap-4">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-black text-[var(--neon)]">
                    <Building2 className="h-5 w-5" />
                  </span>
                  <div>
                    <div className="font-display text-lg font-bold">I own a Gym</div>
                    <div className="text-xs text-muted-foreground">Manage members & earn 25%</div>
                  </div>
                </div>
                <ChevronRight className="h-5 w-5 text-muted-foreground" />
              </button>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="mt-10 flex-1">
            <button onClick={() => setStep(0)} className="text-xs text-muted-foreground">← Back</button>
            <h2 className="mt-4 font-display text-3xl font-bold tracking-tight">
              {role === "owner" ? "Your gym" : "Your profile"}
            </h2>
            <p className="text-sm text-muted-foreground">Quick setup, 20 seconds.</p>

            <div className="mt-6 space-y-3">
              <Field label="Full name">
                <input
                  value={name} onChange={(e) => setName(e.target.value)}
                  placeholder={role === "owner" ? "Owner name" : "Your name"}
                  className="w-full bg-transparent text-base outline-none placeholder:text-muted-foreground"
                />
              </Field>

              {role === "owner" ? (
                <Field label="Gym name">
                  <input
                    value={gymName} onChange={(e) => setGymName(e.target.value)}
                    placeholder="e.g. Iron Den Andheri"
                    className="w-full bg-transparent text-base outline-none placeholder:text-muted-foreground"
                  />
                </Field>
              ) : (
                <>
                  <Field label="Fitness goal">
                    <div className="-mx-1 flex flex-wrap gap-2 pt-1">
                      {[
                        { v: "weight_loss", l: "Weight loss" },
                        { v: "muscle_gain", l: "Muscle gain" },
                        { v: "strength", l: "Strength" },
                        { v: "general", l: "General fitness" },
                      ].map((o) => (
                        <Pill key={o.v} active={goal === o.v} onClick={() => setGoal(o.v as Profile["goal"])}>{o.l}</Pill>
                      ))}
                    </div>
                  </Field>
                  <Field label="Experience">
                    <div className="-mx-1 flex flex-wrap gap-2 pt-1">
                      {["beginner", "intermediate", "advanced"].map((v) => (
                        <Pill key={v} active={level === v} onClick={() => setLevel(v as Profile["level"])}>{v}</Pill>
                      ))}
                    </div>
                  </Field>
                </>
              )}
            </div>

            <button
              onClick={() => setStep(role === "owner" ? 2 : 2)}
              disabled={!name.trim() || (role === "owner" && !gymName.trim())}
              className="mt-8 w-full rounded-2xl bg-[var(--neon)] py-4 font-display text-base font-bold text-[var(--neon-foreground)] disabled:opacity-40"
            >
              Continue
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="mt-10 flex-1">
            <button onClick={() => setStep(1)} className="text-xs text-muted-foreground">← Back</button>
            <h2 className="mt-4 font-display text-3xl font-bold tracking-tight">
              {role === "owner" ? "All set" : "Link your gym"}
            </h2>
            <p className="text-sm text-muted-foreground">
              {role === "owner"
                ? "We'll generate your gym code & dashboard."
                : "Enter the code your gym shared. Skip if training solo."}
            </p>

            {role === "member" && (
              <div className="mt-6">
                <Field label="Gym code (optional)">
                  <input
                    value={gymCode} onChange={(e) => setGymCode(e.target.value.toUpperCase())}
                    placeholder="e.g. BEFIT"
                    maxLength={10}
                    className="w-full bg-transparent text-base uppercase tracking-widest outline-none placeholder:text-muted-foreground"
                  />
                </Field>
              </div>
            )}

            <button
              onClick={finish}
              className="mt-8 w-full rounded-2xl bg-[var(--neon)] py-4 font-display text-base font-bold text-[var(--neon-foreground)]"
            >
              {role === "owner" ? "Open my dashboard" : "Enter SE7ENFITS"}
            </button>
            {role === "member" && (
              <button onClick={() => { setGymCode(""); finish(); }} className="mt-3 w-full py-2 text-sm text-muted-foreground">
                Skip for now
              </button>
            )}
          </div>
        )}
      </div>
    </main>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block rounded-2xl bg-[var(--surface-2)] px-4 py-3">
      <div className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">{label}</div>
      <div className="mt-1">{children}</div>
    </label>
  );
}

function Pill({ children, active, onClick }: { children: React.ReactNode; active?: boolean; onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        "rounded-full px-3 py-1.5 text-xs font-medium capitalize transition " +
        (active ? "bg-[var(--neon)] text-[var(--neon-foreground)]" : "bg-black/40 text-foreground/80 hover:bg-white/10")
      }
    >
      {children}
    </button>
  );
}
