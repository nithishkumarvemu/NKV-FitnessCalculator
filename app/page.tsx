"use client";

import { useEffect, useMemo, useState } from "react";

type Gender = "male" | "female";
type Goal = "fatloss" | "recomp" | "bulk";
type Activity = "sedentary" | "light" | "moderate" | "active" | "veryactive";
type Speed = 0.25 | 0.5 | 1;

const activityMultiplier: Record<Activity, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  veryactive: 1.9,
};

function estimateBmrMifflin(weightKg: number, heightCm: number, age: number, gender: Gender) {
  return 10 * weightKg + 6.25 * heightCm - 5 * age + (gender === "male" ? 5 : -161);
}

const round = (n: number) => Math.round(n);

type Sticker = {
  emoji: string;
  left: string;
  delay: string;
  size: string;
  duration: string;
};

function FloatingStickers() {
  const emojis = useMemo(
    () => ["🍗", "🍌", "💪", "🏋️‍♂️", "🏋️", "🥩", "🍚", "🍳", "🥗", "🥛", "🔥", "⚡", "🥑", "🍎", "🍔", "🍇"],
    []
  );

  const [stickers, setStickers] = useState<Sticker[]>([]);

  useEffect(() => {
    const sizes = ["text-2xl", "text-3xl", "text-4xl"] as const;

    const generated: Sticker[] = Array.from({ length: 22 }).map((_, i) => {
      const emoji = emojis[i % emojis.length];
      const left = `${Math.random() * 92}%`;
      const delay = `${Math.random() * 2.5}s`;
      const duration = `${2.8 + Math.random() * 2.2}s`;
      const size = sizes[i % sizes.length];
      return { emoji, left, delay, size, duration };
    });

    setStickers(generated);
  }, [emojis]);

  if (stickers.length === 0) return null;

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
      {stickers.map((s, i) => (
        <div
          key={i}
          className={`absolute bottom-[-60px] ${s.size} drop-shadow-[0_10px_18px_rgba(0,0,0,0.55)]`}
          style={{ left: s.left }}
        >
          <div className="animate-floatUp" style={{ animationDelay: s.delay, animationDuration: s.duration }}>
            <div className="animate-sway">{s.emoji}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

function pill(active: boolean, activeClasses: string) {
  return [
    "rounded-xl border px-3 py-2 text-sm font-medium transition-all duration-200",
    "focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-zinc-950",
    active ? activeClasses : "border-zinc-700 bg-zinc-900/60 text-zinc-200 hover:bg-zinc-800/70",
  ].join(" ");
}

export default function Page() {
  const [weight, setWeight] = useState<number>(70);
  const [height, setHeight] = useState<number>(175);
  const [targetWeight, setTargetWeight] = useState<number | "">("");
  const [gender, setGender] = useState<Gender>("male");
  const [goal, setGoal] = useState<Goal>("fatloss");
  const [activity, setActivity] = useState<Activity>("moderate");
  const [speed, setSpeed] = useState<Speed>(0.5);
  const [age, setAge] = useState<number>(25);

  const results = useMemo(() => {
    const w = Number(weight);
    const h = Number(height);
    const a = Number(age);

    if (!Number.isFinite(w) || !Number.isFinite(h) || !Number.isFinite(a) || w <= 0 || h <= 0 || a <= 0) {
      return null;
    }

    // BMR (Mifflin)
    const bmr = estimateBmrMifflin(w, h, a, gender);

    // Maintenance (TDEE)
    const tdee = bmr * activityMultiplier[activity];

    // Goal + speed adjustment (fatloss/bulk). Recomp = maintenance.
    const deltaPerDay = (7700 * speed) / 7;
    let calories = tdee;
    if (goal === "fatloss") calories = tdee - deltaPerDay;
    if (goal === "bulk") calories = tdee + deltaPerDay;
    if (goal === "recomp") calories = tdee;

    const weeklyDeltaKg = goal === "fatloss" ? -speed : goal === "bulk" ? speed : 0;

    // Macros (your rules)
    const proteinG = w * 1.5;
    const fatG = w * 0.8;

    const proteinKcal = proteinG * 4;
    const fatKcal = fatG * 9;

    const carbsKcal = Math.max(0, calories - (proteinKcal + fatKcal));
    const carbsG = carbsKcal / 4;

    // Water
    const waterMl = w * 35;
    const waterLiters = waterMl / 1000;

    const tw = targetWeight === "" ? null : Number(targetWeight);

    return {
      bmr: round(bmr),
      tdee: round(tdee),
      calories: round(calories),

      proteinG: round(proteinG),
      fatG: round(fatG),
      carbsG: round(carbsG),

      proteinKcal: round(proteinKcal),
      fatKcal: round(fatKcal),
      carbsKcal: round(carbsKcal),

      waterMl: round(waterMl),
      waterLiters: Math.round(waterLiters * 100) / 100,

      weeklyDeltaKg,
      targetWeight: tw && Number.isFinite(tw) ? tw : null,

      // For showing exact multiplier + delta
      activityFactor: activityMultiplier[activity],
      deltaPerDay: round(deltaPerDay),
    };
  }, [weight, height, age, gender, activity, goal, speed, targetWeight]);

  return (
    <main className="relative min-h-screen bg-zinc-950 text-zinc-50 overflow-hidden">
      <FloatingStickers />

      <div className="relative z-10 mx-auto max-w-2xl px-4 py-10">
        <h1 className="text-center text-3xl font-extrabold tracking-tight">Nithish Fitness Calculator 💪</h1>
        <p className="mt-2 text-sm text-zinc-400 text-center">
          Get your daily calories + macros in seconds — built for real workouts and real meals.
        </p>

        <div className="mt-8 grid gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5">
          <label className="grid gap-2">
            <span className="text-sm text-zinc-300">Weight (kg)</span>
            <input
              type="number"
              value={weight}
              onChange={(e) => setWeight(Number(e.target.value))}
              className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 outline-none focus:ring-2 focus:ring-zinc-600"
              min={1}
            />
          </label>

          <label className="grid gap-2">
            <span className="text-sm text-zinc-300">Height (cm)</span>
            <input
              type="number"
              value={height}
              onChange={(e) => setHeight(Number(e.target.value))}
              className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 outline-none focus:ring-2 focus:ring-zinc-600"
              min={50}
            />
          </label>

          <label className="grid gap-2">
            <span className="text-sm text-zinc-300">Age</span>
            <input
              type="number"
              value={age}
              onChange={(e) => setAge(Number(e.target.value))}
              className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 outline-none focus:ring-2 focus:ring-zinc-600"
              min={10}
              max={90}
            />
          </label>

          <label className="grid gap-2">
            <span className="text-sm text-zinc-300">Target Weight (optional)</span>
            <input
              type="number"
              value={targetWeight}
              onChange={(e) => {
                const v = e.target.value;
                setTargetWeight(v === "" ? "" : Number(v));
              }}
              className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 outline-none focus:ring-2 focus:ring-zinc-600"
              min={1}
            />
          </label>

          <div className="grid gap-2">
            <span className="text-sm text-zinc-300">Gender</span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setGender("male")}
                className={pill(gender === "male", "border-blue-300 bg-blue-500/20 text-blue-100 ring-1 ring-blue-400/40")}
              >
                Male
              </button>
              <button
                type="button"
                onClick={() => setGender("female")}
                className={pill(gender === "female", "border-pink-300 bg-pink-500/20 text-pink-100 ring-1 ring-pink-400/40")}
              >
                Female
              </button>
            </div>
          </div>

          <div className="grid gap-2">
            <span className="text-sm text-zinc-300">Goal</span>
            <div className="flex flex-wrap gap-2">
              {[
                { id: "fatloss", label: "Fat Loss" },
                { id: "recomp", label: "Recomp" },
                { id: "bulk", label: "Bulk" },
              ].map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setGoal(g.id as Goal)}
                  className={pill(
                    goal === g.id,
                    g.id === "fatloss"
                      ? "border-emerald-300 bg-emerald-500/20 text-emerald-100 ring-1 ring-emerald-400/40"
                      : g.id === "bulk"
                      ? "border-amber-300 bg-amber-500/20 text-amber-100 ring-1 ring-amber-400/40"
                      : "border-violet-300 bg-violet-500/20 text-violet-100 ring-1 ring-violet-400/40"
                  )}
                >
                  {g.label}
                </button>
              ))}
            </div>
          </div>

          <label className="grid gap-2">
            <span className="text-sm text-zinc-300">Activity Level</span>
            <select
              value={activity}
              onChange={(e) => setActivity(e.target.value as Activity)}
              className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 outline-none focus:ring-2 focus:ring-zinc-600"
            >
              <option value="sedentary">Sedentary (little or no exercise)</option>
              <option value="light">Light (1–3 days/week)</option>
              <option value="moderate">Moderate (4–5 days/week)</option>
              <option value="active">Active (6–7 days/week)</option>
              <option value="veryactive">Very Active (hard daily training)</option>
            </select>
          </label>

          <div className="grid gap-2">
            <span className="text-sm text-zinc-300">Fat loss / Bulk speed</span>
            <div className="flex flex-wrap gap-2">
              {[0.25, 0.5, 1].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSpeed(s as Speed)}
                  className={pill(speed === s, "border-cyan-300 bg-cyan-500/20 text-cyan-100 ring-1 ring-cyan-400/40")}
                >
                  {s} kg per week
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5">
          <h2 className="text-lg font-semibold">Results</h2>

          {!results ? (
            <p className="mt-3 text-sm text-zinc-300">Enter valid inputs to calculate.</p>
          ) : (
            <div className="mt-4 grid gap-3 text-sm">
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-xl bg-zinc-950 p-3">
                  <div className="text-zinc-400">Estimated BMR 🔥</div>
                  <div className="text-xl font-semibold">{results.bmr} kcal</div>
                </div>
                <div className="rounded-xl bg-zinc-950 p-3">
                  <div className="text-zinc-400">Maintenance (TDEE) ⚙️</div>
                  <div className="text-xl font-semibold">{results.tdee} kcal</div>
                </div>
              </div>

              <div className="rounded-xl bg-zinc-950 p-3">
                <div className="text-zinc-400">Target Calories / day 🎯</div>
                <div className="text-2xl font-bold">{results.calories} kcal</div>
                {results.weeklyDeltaKg !== 0 && (
                  <div className="mt-1 text-zinc-400">
                    Target trend: {results.weeklyDeltaKg > 0 ? "+" : ""}
                    {results.weeklyDeltaKg} kg/week
                  </div>
                )}
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-xl bg-zinc-950 p-3">
                  <div className="text-zinc-400">Protein 🍗</div>
                  <div className="text-xl font-semibold">{results.proteinG} g</div>
                </div>
                <div className="rounded-xl bg-zinc-950 p-3">
                  <div className="text-zinc-400">Fat 🥑</div>
                  <div className="text-xl font-semibold">{results.fatG} g</div>
                </div>
                <div className="rounded-xl bg-zinc-950 p-3">
                  <div className="text-zinc-400">Carbs 🍚</div>
                  <div className="text-xl font-semibold">{results.carbsG} g</div>
                </div>
              </div>

              <div className="rounded-xl bg-zinc-950 p-3">
                <div className="text-zinc-400">Water 💧</div>
                <div className="text-xl font-semibold">
                  {results.waterLiters} L <span className="text-sm text-zinc-400">({results.waterMl} ml)</span>
                </div>
              </div>

              {results.targetWeight && (
                <p className="text-zinc-300">
                  Target weight set: <span className="font-semibold">{results.targetWeight} kg</span>
                </p>
              )}

              {/* ✅ Correct “Your Calculation” panel (no more wrong 3672) */}
              <div className="mt-2 rounded-2xl border border-zinc-800 bg-zinc-950 p-4 text-sm">
                <div className="mb-2 font-semibold">Your Calculation 🧾</div>
                <div className="space-y-1 text-zinc-300">
                  <div>
                    🔥 BMR = 10×{weight} + 6.25×{height} − 5×{age} + {gender === "male" ? 5 : -161} ={" "}
                    <b>{results.bmr}</b>
                  </div>
                  <div>
                    ⚙️ TDEE = {results.bmr} × {results.activityFactor} = <b>{results.tdee}</b>
                  </div>
                  <div>
                    🎯 Target Calories ={" "}
                    {goal === "recomp"
                      ? "TDEE"
                      : goal === "fatloss"
                      ? `TDEE − ${results.deltaPerDay}`
                      : `TDEE + ${results.deltaPerDay}`}{" "}
                    = <b>{results.calories}</b>
                  </div>

                  <div className="pt-2">
                    🍗 Protein = {weight} × 1.5 = <b>{results.proteinG} g</b> ({results.proteinKcal} kcal)
                  </div>
                  <div>
                    🥑 Fat = {weight} × 0.8 = <b>{results.fatG} g</b> ({results.fatKcal} kcal)
                  </div>
                  <div>
                    🍚 Carbs kcal = {results.calories} − ({results.proteinKcal} + {results.fatKcal}) ={" "}
                    <b>{results.carbsKcal}</b>
                  </div>
                  <div>
                    🍚 Carbs = {results.carbsKcal} ÷ 4 = <b>{results.carbsG} g</b>
                  </div>

                  <div className="pt-2">
                    💧 Water = {weight} × 35 = <b>{results.waterMl} ml</b> = <b>{results.waterLiters} L</b>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <footer className="mt-10 flex items-center justify-between text-xs text-zinc-400">
          <span>© {new Date().getFullYear()} Nithish</span>
          <a
            href="https://www.instagram.com/chi_ntu2502/"
            target="_blank"
            rel="noreferrer"
            className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 hover:bg-zinc-900"
          >
            Follow @Chi_ntu2502
          </a>
        </footer>
      </div>
    </main>
  );
}
