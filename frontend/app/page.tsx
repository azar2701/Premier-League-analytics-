"use client";

import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const teams = [
  ["ars", "Arsenal"], ["avl", "Aston Villa"], ["bou", "Bournemouth"],
  ["bre", "Brentford"], ["bha", "Brighton"], ["bur", "Burnley"],
  ["che", "Chelsea"], ["cry", "Crystal Palace"], ["eve", "Everton"],
  ["ful", "Fulham"], ["lee", "Leeds United"], ["liv", "Liverpool"],
  ["mci", "Manchester City"], ["mun", "Manchester United"],
  ["new", "Newcastle United"], ["nfo", "Nottingham Forest"],
  ["sun", "Sunderland"], ["tot", "Tottenham Hotspur"],
  ["whu", "West Ham United"], ["wol", "Wolverhampton Wanderers"],
] as const;

const metrics = [
  { key: "goals_for", label: "Goals scored", unit: "goals", value: 39 },
  { key: "goals_against", label: "Goals conceded", unit: "goals", value: 21 },
  { key: "xg", label: "Expected goals (xG)", unit: "xG", value: 36.8 },
  { key: "xga", label: "Expected goals against", unit: "xGA", value: 22.4 },
  { key: "possession", label: "Possession", unit: "%", value: 56.2 },
  { key: "shots", label: "Shots per match", unit: "shots", value: 14.1 },
  { key: "sot", label: "Shots on target / match", unit: "shots", value: 5.2 },
  { key: "passes", label: "Passes / match", unit: "passes", value: 510 },
  { key: "accuracy", label: "Pass accuracy", unit: "%", value: 85.4 },
  { key: "ppda", label: "PPDA", unit: "PPDA", value: 10.8 },
  { key: "corners", label: "Corners / match", unit: "corners", value: 6.1 },
  { key: "clean_sheets", label: "Clean sheets", unit: "matches", value: 7 },
  { key: "yellow_cards", label: "Yellow cards", unit: "cards", value: 39 },
  { key: "red_cards", label: "Red cards", unit: "cards", value: 1 },
  { key: "big_chances", label: "Big chances created", unit: "chances", value: 42 },
];

function demoValue(teamIndex: number, metricIndex: number): number {
  const metric = metrics[metricIndex];
  const adjustment = ((teamIndex * 7 + metricIndex * 3) % 11 - 5);
  const scale = metric.unit === "%" ? 1.1 : metric.unit === "xG" || metric.unit === "xGA" ? 0.8 : 1;
  const result = metric.value + adjustment * scale;
  return metric.unit === "%" || metric.unit === "xG" || metric.unit === "xGA" || metric.unit === "PPDA"
    ? Number(result.toFixed(1))
    : Math.max(0, Number(result.toFixed(1)));
}

export default function Home() {
  const [team, setTeam] = useState("ars");
  const [opponent, setOpponent] = useState("liv");
  const [season, setSeason] = useState("2026/27");
  const [split, setSplit] = useState("overall");
  const [metricKey, setMetricKey] = useState("goals_for");

  const teamIndex = teams.findIndex((item) => item[0] === team);
  const opponentIndex = teams.findIndex((item) => item[0] === opponent);
  const selectedMetricIndex = metrics.findIndex((item) => item.key === metricKey);
  const selectedMetric = metrics[selectedMetricIndex] ?? metrics[0];
  const selectedValue = demoValue(teamIndex, selectedMetricIndex < 0 ? 0 : selectedMetricIndex);

  const comparisonData = useMemo(
    () =>
      metrics.slice(0, 8).map((item, index) => ({
        name: item.label,
        teamA: demoValue(teamIndex, index),
        teamB: demoValue(opponentIndex, index),
      })),
    [teamIndex, opponentIndex],
  );

  const topStats = metrics.slice(0, 4).map((item, index) => ({
    ...item,
    displayValue: demoValue(teamIndex, index),
  }));

  const indicatorStats = metrics.slice(0, 6).map((item, index) => ({
    ...item,
    displayValue: demoValue(teamIndex, index),
  }));

  return (
    <main className="shell">
      <header className="top">
        <div>
          <div className="brand">PL<span> / </span>ANALYTICS</div>
          <div className="sub">Premier League intelligence workspace · Team / Player / Match data</div>
        </div>
        <div className="pill">MVP · DEMO DATA</div>
      </header>

      <div className="warning">
        DEMO MODE — All displayed figures are illustrative placeholders, not actual Premier League statistics.
        Connect a licensed data provider before analytical use.
      </div>

      <div className="filters">
        <select className="control" value={season} onChange={(event) => setSeason(event.target.value)}>
          <option>2026/27</option><option>2025/26</option><option>2024/25</option>
        </select>
        <select className="control" value={team} onChange={(event) => setTeam(event.target.value)}>
          {teams.map((item) => <option key={item[0]} value={item[0]}>{item[1]}</option>)}
        </select>
        <select className="control" value={split} onChange={(event) => setSplit(event.target.value)}>
          <option value="overall">Overall</option><option value="home">Home</option><option value="away">Away</option>
        </select>
        <select className="control" value={metricKey} onChange={(event) => setMetricKey(event.target.value)}>
          {metrics.map((item) => <option key={item.key} value={item.key}>{item.label}</option>)}
        </select>
      </div>

      <section className="grid">
        {topStats.map((item) => (
          <div className="metric" key={item.key}>
            <div className="label">{item.label}</div>
            <div className="value">{item.displayValue}</div>
            <div className="hint">{item.unit} · {split} · {season}</div>
          </div>
        ))}
      </section>

      <section className="panel section">
        <h2>Metric explorer</h2>
        <div className="muted" style={{ fontSize: 12, marginBottom: 8 }}>
          {teams[teamIndex][1]} · {selectedMetric.label}
        </div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
          <div style={{ fontSize: 38, fontFamily: "Space Grotesk", fontWeight: 700 }}>{selectedValue}</div>
          <span className="tag">{selectedMetric.unit}</span>
        </div>
        <div className="muted" style={{ fontSize: 11, marginTop: 8 }}>
          This value changes with the selected club and metric in demo mode.
        </div>
      </section>

      <div className="two">
        <section className="panel section">
          <h2>Team comparison</h2>
          <div className="filters">
            <select className="control" value={team} onChange={(event) => setTeam(event.target.value)}>
              {teams.map((item) => <option key={item[0]} value={item[0]}>{item[1]}</option>)}
            </select>
            <select className="control" value={opponent} onChange={(event) => setOpponent(event.target.value)}>
              {teams.map((item) => <option key={item[0]} value={item[0]}>{item[1]}</option>)}
            </select>
          </div>
          <div style={{ height: 270 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonData} layout="vertical" margin={{ left: 10, right: 10 }}>
                <CartesianGrid stroke="#26334d" strokeDasharray="3 3" />
                <XAxis type="number" tick={{ fill: "#8f9ab5", fontSize: 10 }} />
                <YAxis type="category" dataKey="name" width={125} tick={{ fill: "#aeb9d0", fontSize: 10 }} />
                <Tooltip contentStyle={{ background: "#101a2e", border: "1px solid #33415e", borderRadius: 8 }} />
                <Bar dataKey="teamA" name={teams[teamIndex][1]} fill="#65e6b4" radius={[0, 4, 4, 0]} />
                <Bar dataKey="teamB" name={teams[opponentIndex][1]} fill="#7e8cf5" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="panel section">
          <h2>Performance indicators</h2>
          {indicatorStats.map((item) => {
            const denominator = item.unit === "%" ? 100 : item.unit === "goals" ? 60 : Math.max(1, item.value * 1.5);
            const barWidth = Math.min(100, Math.max(5, (item.displayValue / denominator) * 100));
            return (
              <div className="barrow" key={item.key}>
                <span>{item.label}</span>
                <div className="bar"><i style={{ width: barWidth + "%" }} /></div>
                <b>{item.displayValue}</b>
              </div>
            );
          })}
          <div className="footer">Bars are normalized for visual display only; they are not league rankings.</div>
        </section>
      </div>

      <section className="panel section">
        <h2>Data modules planned</h2>
        <table className="table">
          <thead><tr><th>Module</th><th>Coverage</th><th>Status</th></tr></thead>
          <tbody>
            {[
              ["League table & fixtures", "All 20 clubs · all rounds", "Provider integration pending"],
              ["Team season statistics", "Attack · defence · possession", "Demo only"],
              ["Player statistics", "Minutes · goals · assists · per-90", "Schema planned"],
              ["Match centre", "Events · lineups · formations · stats", "Schema planned"],
              ["Advanced metrics", "xG · xGA · xPts · PPDA", "Provider coverage required"],
              ["Data provenance", "Provider · timestamp · missing fields", "Schema planned"],
            ].map((row) => (
              <tr key={row[0]}>
                <td>{row[0]}</td><td className="muted">{row[1]}</td>
                <td><span className="tag" style={{ background: "#332b18", color: "#f6d78a" }}>{row[2]}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <div className="footer">Premier League Analytics · Architecture prototype · No live data connected</div>
    </main>
  );
}
