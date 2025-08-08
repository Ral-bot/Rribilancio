"use client";
import { useEffect, useState } from "react";

const zoneMap: Record<string, number[]> = {
  voisins: [22, 18, 29, 7, 28, 12, 35, 3, 26, 0, 32, 15, 19, 4, 21, 2, 25],
  orphelins: [1, 20, 14, 31, 9, 17, 6],
  tiers: [27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33],
  zero: [12, 35, 3, 26, 0, 32, 15],
};

function getZones(n: number): string[] {
  const z: string[] = [];
  for (const [name, arr] of Object.entries(zoneMap)) {
    if (arr.includes(n)) z.push(name);
  }
  return z;
}
function getDozen(n: number): number {
  if (n === 0) return 0;
  if (n <= 12) return 1;
  if (n <= 24) return 2;
  return 3;
}
function getColumn(n: number): number {
  if (n === 0) return 0;
  if (n % 3 === 1) return 1;
  if (n % 3 === 2) return 2;
  return 3;
}

export default function Page() {
  const [history, setHistory] = useState<number[]>([]);
  const [selectValue, setSelectValue] = useState<number | "">("");
  const [suggestions, setSuggestions] = useState<number[]>([]);
  const [signal, setSignal] = useState("");
  const [activeCycle, setActiveCycle] = useState(false);
  const [cycleCount, setCycleCount] = useState(0);
  const [wins, setWins] = useState(0);

  const addNumber = () => {
    if (selectValue === "") return;
    setHistory((prev) => [Number(selectValue), ...prev.slice(0, 49)]);
    setSelectValue("");
  };

  useEffect(() => {
    if (!activeCycle || suggestions.length === 0 || history.length === 0) return;
    const last = history[0];

    if (suggestions.includes(last)) {
      setWins((w) => w + 1);
      setSignal("✅ Vittoria! Reset consigliato.");
      setActiveCycle(false);
      return;
    }

    if (cycleCount >= 9) {
      setSignal("❌ Fine ciclo senza vincita. Reset consigliato.");
      setActiveCycle(false);
      return;
    }

    const nearby = suggestions.some((n) => Math.abs(n - last) === 1);
    setSignal(nearby ? "🔥 Numero vicino! Aumenta leggermente." : "➡️ Continua con puntata base.");
    setCycleCount((c) => c + 1);
  }, [history]);

  const analyze = () => {
    const frequency = new Map<number, number>();
    const dozenCount = [0, 0, 0, 0];
    const columnCount = [0, 0, 0, 0];
    const zoneCount: Record<string, number> = { voisins: 0, orphelins: 0, tiers: 0, zero: 0 };

    history.forEach((n) => {
      frequency.set(n, (frequency.get(n) || 0) + 1);
      dozenCount[getDozen(n)]++;
      columnCount[getColumn(n)]++;
      getZones(n).forEach((z) => (zoneCount[z] = (zoneCount[z] || 0) + 1));
    });

    const recent = new Set(history.slice(0, 12));

    const sortedByRarity = Array.from({ length: 37 }, (_, i) => i).sort((a, b) => {
      const fa = frequency.get(a) || 0;
      const fb = frequency.get(b) || 0;
      return fa - fb;
    });

    const filtered = sortedByRarity.filter((n) => !recent.has(n));

    const bestDozen = dozenCount.indexOf(Math.min(...dozenCount));
    const bestColumn = columnCount.indexOf(Math.min(...columnCount));
    const bestZone = Object.entries(zoneCount).sort((a, b) => a[1] - b[1])[0][0];

    const selected = filtered
      .filter((n) => getDozen(n) === bestDozen || getColumn(n) === bestColumn || getZones(n).includes(bestZone))
      .slice(0, 5);

    setSuggestions(selected);
    setSignal("🟢 Ciclo pronto. Premi 'Avvia ciclo'.");
  };

  const startCycle = () => {
    if (suggestions.length === 0) return;
    setCycleCount(1);
    setWins(0);
    setActiveCycle(true);
    setSignal("🎯 Ciclo attivo: osserva e segui i segnali.");
  };

  const resetAll = () => {
    setHistory([]);
    setSuggestions([]);
    setSignal("");
    setActiveCycle(false);
    setCycleCount(0);
    setWins(0);
  };

  return (
    <main className=\"min-h-dvh p-4 max-w-3xl mx-auto space-y-4\">
      <div className=\"p-4 rounded-2xl shadow border\">
        <h1 className=\"text-2xl font-bold mb-2\">Roulette – Strategia Ribilanciamento</h1>
        <p className=\"text-sm opacity-80\">Inserisci i numeri e genera i suggerimenti.</p>
      </div>

      <div className=\"p-4 rounded-2xl shadow border space-y-3\">
        <h2 className=\"text-lg font-semibold\">Inserisci numero uscito</h2>
        <div className=\"flex gap-2 items-center\">
          <select
            className=\"border rounded px-3 py-2\"
            value={selectValue === \"\" ? \"\" : String(selectValue)}
            onChange={(e) => setSelectValue(e.target.value === \"\" ? \"\": Number(e.target.value))}
          >
            <option value=\"\">Numero…</option>
            {Array.from({ length: 37 }, (_, i) => i).map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
          <button className=\"rounded px-4 py-2 border shadow active:translate-y-px\" onClick={addNumber}>
            Aggiungi
          </button>
        </div>
      </div>

      <div className=\"p-4 rounded-2xl shadow border\">
        <h2 className=\"text-lg font-semibold mb-2\">Ultimi numeri</h2>
        <div className=\"flex flex-wrap gap-2\">
          {history.map((n, idx) => (
            <span key={idx} className=\"px-2 py-1 border rounded\">
              {n}
            </span>
          ))}
          {history.length === 0 && <span className=\"opacity-60\">Nessun numero inserito.</span>}
        </div>
      </div>

      <div className=\"flex gap-3\">
        <button className=\"rounded px-4 py-2 border shadow active:translate-y-px\" onClick={analyze}>
          Analizza
        </button>
        <button
          className=\"rounded px-4 py-2 border shadow active:translate-y-px disabled:opacity-50\"
          onClick={startCycle}
          disabled={suggestions.length === 0 || activeCycle}
        >
          Avvia ciclo
        </button>
        <button className=\"rounded px-4 py-2 border shadow active:translate-y-px\" onClick={resetAll}>
          Nuovo ciclo
        </button>
      </div>

      {signal && <div className=\"text-lg font-semibold text-blue-700\">{signal}</div>}

      {suggestions.length > 0 && (
        <div className=\"p-4 rounded-2xl shadow border space-y-2\">
          <h2 className=\"text-lg font-semibold\">Suggerimenti di puntata</h2>
          <div className=\"flex flex-wrap gap-2\">
            {suggestions.map((n) => (
              <span key={n} className=\"px-3 py-1 bg-green-100 rounded-full border\">
                {n}
              </span>
            ))}
          </div>
        </div>
      )}
    </main>
  );
}
