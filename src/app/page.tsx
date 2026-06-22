"use client";

import { useState, useCallback } from "react";

// ─── Types ──────────────────────────────────────────────────────────────────

type SplitMode = "equal" | "unequal";
type UnequealInputMode = "amount" | "percent";

interface Person {
  id: string;
  name: string;
  /** Used in unequal split — raw string so user can type freely */
  inputValue: string;
}

interface SplitResult {
  id: string;
  name: string;
  amount: number;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function uid() {
  return Math.random().toString(36).slice(2, 9);
}

function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

function initPeople(): Person[] {
  return [
    { id: uid(), name: "Person 1", inputValue: "" },
    { id: uid(), name: "Person 2", inputValue: "" },
  ];
}

/**
 * Distribute `total` among `n` people using the "largest remainder" method
 * so that amounts sum to exactly `total` (in paise).
 */
function distributeEqually(total: number, n: number): number[] {
  if (n === 0) return [];
  const totalPaise = Math.round(total * 100);
  const basePaise = Math.floor(totalPaise / n);
  const remainder = totalPaise - basePaise * n;
  return Array.from({ length: n }, (_, i) =>
    parseFloat(((basePaise + (i < remainder ? 1 : 0)) / 100).toFixed(2))
  );
}

// ─── Sub-components ──────────────────────────────────────────────────────────

function AvatarCircle({ name }: { name: string }) {
  const initial = name.trim()[0]?.toUpperCase() ?? "?";
  return <div className="avatar">{initial}</div>;
}

// ─── Main Page ───────────────────────────────────────────────────────────────

export default function BillSplitterPage() {
  // Form state
  const [billAmount, setBillAmount] = useState<string>("");
  const [tipPercent, setTipPercent] = useState<string>("");
  const [taxPercent, setTaxPercent] = useState<string>("");
  const [people, setPeople] = useState<Person[]>(initPeople);
  const [splitMode, setSplitMode] = useState<SplitMode>("equal");
  const [unequalMode, setUnequalMode] = useState<UnequealInputMode>("amount");

  // ── Derived values ──────────────────────────────────────────────────────────

  const bill = parseFloat(billAmount) || 0;
  const tip = parseFloat(tipPercent) || 0;
  const tax = parseFloat(taxPercent) || 0;
  const grandTotal = parseFloat(
    (bill + bill * (tip / 100) + bill * (tax / 100)).toFixed(2)
  );

  const equalAmounts = distributeEqually(grandTotal, people.length);

  // Unequal totals
  const unequalParsed = people.map((p) => parseFloat(p.inputValue) || 0);
  const unequalSum =
    unequalMode === "amount"
      ? parseFloat(unequalParsed.reduce((a, b) => a + b, 0).toFixed(2))
      : parseFloat(unequalParsed.reduce((a, b) => a + b, 0).toFixed(4));

  const unequalValid =
    unequalMode === "amount"
      ? Math.abs(unequalSum - grandTotal) < 0.01
      : Math.abs(unequalSum - 100) < 0.01;

  const unequalAmounts: number[] =
    unequalMode === "amount"
      ? unequalParsed.map((v) => parseFloat(v.toFixed(2)))
      : unequalParsed.map((v) =>
          parseFloat(((v / 100) * grandTotal).toFixed(2))
        );

  // ── Results ─────────────────────────────────────────────────────────────────

  const results: SplitResult[] =
    splitMode === "equal"
      ? people.map((p, i) => ({
          id: p.id,
          name: p.name || `Person ${i + 1}`,
          amount: equalAmounts[i] ?? 0,
        }))
      : people.map((p, i) => ({
          id: p.id,
          name: p.name || `Person ${i + 1}`,
          amount: unequalAmounts[i] ?? 0,
        }));

  // ── Handlers ─────────────────────────────────────────────────────────────────

  const addPerson = useCallback(() => {
    setPeople((prev) => [
      ...prev,
      { id: uid(), name: `Person ${prev.length + 1}`, inputValue: "" },
    ]);
  }, []);

  const removePerson = useCallback((id: string) => {
    setPeople((prev) => {
      if (prev.length <= 2) return prev;
      return prev.filter((p) => p.id !== id);
    });
  }, []);

  const updateName = useCallback((id: string, name: string) => {
    setPeople((prev) => prev.map((p) => (p.id === id ? { ...p, name } : p)));
  }, []);

  const updateInput = useCallback((id: string, inputValue: string) => {
    setPeople((prev) =>
      prev.map((p) => (p.id === id ? { ...p, inputValue } : p))
    );
  }, []);

  const reset = useCallback(() => {
    setBillAmount("");
    setTipPercent("");
    setTaxPercent("");
    setPeople(initPeople());
    setSplitMode("equal");
    setUnequalMode("amount");
  }, []);

  // ── Render ──────────────────────────────────────────────────────────────────

  const showResults = grandTotal > 0 && people.length > 0;
  const canShowUnequal = showResults && (splitMode === "equal" || unequalValid);

  return (
    <>
      {/* Background blobs */}
      <div className="blob blob-1" aria-hidden="true" />
      <div className="blob blob-2" aria-hidden="true" />
      <div className="blob blob-3" aria-hidden="true" />

      <div style={{ position: "relative", zIndex: 1, minHeight: "100vh", display: "flex", flexDirection: "column" }}>
        {/* ── Header ── */}
        <header
          style={{
            borderBottom: "1px solid var(--card-border)",
            background: "rgba(10,15,30,0.7)",
            backdropFilter: "blur(12px)",
            WebkitBackdropFilter: "blur(12px)",
            padding: "14px 24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "12px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div
              style={{
                width: "38px",
                height: "38px",
                borderRadius: "10px",
                background: "linear-gradient(135deg,#6366f1,#ec4899)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "1.2rem",
              }}
            >
              🍽️
            </div>
            <div>
              <h1
                style={{
                  fontSize: "1.15rem",
                  fontWeight: 800,
                  lineHeight: 1.1,
                }}
                className="gradient-text"
              >
                SplitBill
              </h1>
              <p style={{ fontSize: "0.7rem", color: "var(--text-muted)", marginTop: "1px" }}>
                Fair splits, every time
              </p>
            </div>
          </div>

          {/* Author info */}
          <div style={{ display: "flex", alignItems: "center", gap: "14px", flexWrap: "wrap" }}>
            <div style={{ textAlign: "right" }}>
              <p style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--foreground)" }}>
                Pranav Gundam
              </p>
              <p style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>
                pranavgundam666@gmail.com
              </p>
            </div>

            <a
              href="https://digitalheroesco.com"
              target="_blank"
              rel="noopener noreferrer"
              className="dh-btn"
              id="digital-heroes-btn"
            >
              <span>⚡</span>
              Built for Digital Heroes
            </a>
          </div>
        </header>

        {/* ── Main Content ── */}
        <main
          style={{
            flex: 1,
            maxWidth: "720px",
            width: "100%",
            margin: "0 auto",
            padding: "28px 16px 40px",
            display: "flex",
            flexDirection: "column",
            gap: "20px",
          }}
        >
          {/* Hero text */}
          <div style={{ textAlign: "center", marginBottom: "4px" }}>
            <h2
              style={{
                fontSize: "clamp(1.6rem, 5vw, 2.4rem)",
                fontWeight: 800,
                lineHeight: 1.2,
                marginBottom: "8px",
              }}
            >
              Split the{" "}
              <span className="gradient-text">Bill</span>
            </h2>
            <p style={{ color: "var(--text-muted)", fontSize: "0.95rem" }}>
              No awkward math at the table. Just enter the bill and go.
            </p>
          </div>

          {/* ── Bill & Tip/Tax ── */}
          <div className="glass-card fade-in" style={{ padding: "22px" }}>
            <p className="section-label">💰 Bill Details</p>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "12px" }}>
              {/* Total bill */}
              <div style={{ gridColumn: "1 / -1" }}>
                <label
                  htmlFor="bill-amount"
                  style={{ display: "block", fontSize: "0.82rem", color: "var(--text-muted)", marginBottom: "6px", fontWeight: 500 }}
                >
                  Total Bill Amount (₹)
                </label>
                <input
                  id="bill-amount"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="e.g. 1500.00"
                  value={billAmount}
                  onChange={(e) => setBillAmount(e.target.value)}
                  className="input-field"
                  style={{ fontSize: "1.3rem", fontWeight: 700, padding: "14px 16px" }}
                />
              </div>

              {/* Tip */}
              <div>
                <label
                  htmlFor="tip-percent"
                  style={{ display: "block", fontSize: "0.82rem", color: "var(--text-muted)", marginBottom: "6px", fontWeight: 500 }}
                >
                  Tip (%)
                </label>
                <input
                  id="tip-percent"
                  type="number"
                  min="0"
                  max="100"
                  placeholder="0"
                  value={tipPercent}
                  onChange={(e) => setTipPercent(e.target.value)}
                  className="input-field"
                />
              </div>

              {/* Tax */}
              <div>
                <label
                  htmlFor="tax-percent"
                  style={{ display: "block", fontSize: "0.82rem", color: "var(--text-muted)", marginBottom: "6px", fontWeight: 500 }}
                >
                  Tax / GST (%)
                </label>
                <input
                  id="tax-percent"
                  type="number"
                  min="0"
                  max="100"
                  placeholder="0"
                  value={taxPercent}
                  onChange={(e) => setTaxPercent(e.target.value)}
                  className="input-field"
                />
              </div>

              {/* Grand total display */}
              <div
                style={{
                  background: "linear-gradient(135deg, rgba(99,102,241,0.1), rgba(139,92,246,0.1))",
                  border: "1px solid rgba(99,102,241,0.3)",
                  borderRadius: "10px",
                  padding: "12px 14px",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                }}
              >
                <span style={{ fontSize: "0.72rem", color: "var(--text-muted)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                  Grand Total
                </span>
                <span
                  style={{
                    fontSize: "1.2rem",
                    fontWeight: 800,
                    color: "var(--accent-light)",
                    marginTop: "2px",
                  }}
                >
                  {grandTotal > 0 ? formatINR(grandTotal) : "—"}
                </span>
              </div>
            </div>
          </div>

          {/* ── People ── */}
          <div className="glass-card fade-in" style={{ padding: "22px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "14px" }}>
              <p className="section-label" style={{ marginBottom: 0 }}>👥 People Splitting</p>
              <button
                id="add-person-btn"
                className="btn-add"
                onClick={addPerson}
                aria-label="Add person"
              >
                + Add Person
              </button>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {people.map((person, index) => (
                <div key={person.id} className="person-row fade-in">
                  <AvatarCircle name={person.name || `P${index + 1}`} />
                  <input
                    type="text"
                    placeholder={`Person ${index + 1}`}
                    value={person.name}
                    onChange={(e) => updateName(person.id, e.target.value)}
                    className="input-field"
                    id={`person-name-${person.id}`}
                    aria-label={`Name of person ${index + 1}`}
                    style={{ flex: 1 }}
                  />
                  <button
                    className="btn-danger"
                    onClick={() => removePerson(person.id)}
                    disabled={people.length <= 2}
                    aria-label={`Remove ${person.name || `Person ${index + 1}`}`}
                    style={{ opacity: people.length <= 2 ? 0.4 : 1, cursor: people.length <= 2 ? "not-allowed" : "pointer" }}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* ── Split Mode ── */}
          <div className="glass-card fade-in" style={{ padding: "22px" }}>
            <p className="section-label">⚖️ Split Mode</p>

            <div className="toggle-pill" role="group" aria-label="Split mode selector">
              <button
                id="split-equal-btn"
                className={`toggle-option${splitMode === "equal" ? " active" : ""}`}
                onClick={() => setSplitMode("equal")}
              >
                ✂️ Equal Split
              </button>
              <button
                id="split-unequal-btn"
                className={`toggle-option${splitMode === "unequal" ? " active" : ""}`}
                onClick={() => setSplitMode("unequal")}
              >
                📊 Itemized / Unequal
              </button>
            </div>

            {/* Unequal inputs */}
            {splitMode === "unequal" && (
              <div style={{ marginTop: "16px" }}>
                {/* Sub-toggle: amount vs percent */}
                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "14px" }}>
                  <span style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>Input type:</span>
                  <div className="toggle-pill" style={{ flex: "none" }}>
                    <button
                      id="unequal-amount-btn"
                      className={`toggle-option${unequalMode === "amount" ? " active" : ""}`}
                      onClick={() => {
                        setUnequalMode("amount");
                        setPeople((prev) => prev.map((p) => ({ ...p, inputValue: "" })));
                      }}
                      style={{ padding: "6px 14px", fontSize: "0.8rem" }}
                    >
                      ₹ Amount
                    </button>
                    <button
                      id="unequal-percent-btn"
                      className={`toggle-option${unequalMode === "percent" ? " active" : ""}`}
                      onClick={() => {
                        setUnequalMode("percent");
                        setPeople((prev) => prev.map((p) => ({ ...p, inputValue: "" })));
                      }}
                      style={{ padding: "6px 14px", fontSize: "0.8rem" }}
                    >
                      % Percent
                    </button>
                  </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  {people.map((person, index) => (
                    <div
                      key={person.id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                        padding: "10px 14px",
                        background: "var(--input-bg)",
                        border: "1px solid var(--card-border)",
                        borderRadius: "12px",
                      }}
                    >
                      <AvatarCircle name={person.name || `P${index + 1}`} />
                      <span
                        style={{
                          flex: 1,
                          fontSize: "0.9rem",
                          fontWeight: 600,
                          color: "var(--foreground)",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        {person.name || `Person ${index + 1}`}
                      </span>
                      <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                        <span style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
                          {unequalMode === "amount" ? "₹" : "%"}
                        </span>
                        <input
                          type="number"
                          min="0"
                          step={unequalMode === "amount" ? "0.01" : "0.1"}
                          placeholder="0"
                          value={person.inputValue}
                          onChange={(e) => updateInput(person.id, e.target.value)}
                          className="input-field"
                          id={`unequal-input-${person.id}`}
                          aria-label={`${unequalMode === "amount" ? "Amount" : "Percentage"} for ${person.name || `Person ${index + 1}`}`}
                          style={{ width: "110px", textAlign: "right" }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Running total indicator */}
                <div style={{ marginTop: "12px", display: "flex", alignItems: "center", gap: "10px" }}>
                  {unequalMode === "amount" ? (
                    <>
                      {unequalValid ? (
                        <div className="success-banner" style={{ flex: 1 }}>
                          <span>✅</span> Assigned {formatINR(unequalSum)} — matches grand total!
                        </div>
                      ) : (
                        <div className="warning-banner" style={{ flex: 1 }}>
                          <span>⚠️</span>
                          Assigned {formatINR(unequalSum)} of {formatINR(grandTotal)}.{" "}
                          {unequalSum < grandTotal
                            ? `${formatINR(grandTotal - unequalSum)} remaining.`
                            : `${formatINR(unequalSum - grandTotal)} over budget.`}
                        </div>
                      )}
                    </>
                  ) : (
                    <>
                      {unequalValid ? (
                        <div className="success-banner" style={{ flex: 1 }}>
                          <span>✅</span> {unequalSum.toFixed(1)}% assigned — perfect!
                        </div>
                      ) : (
                        <div className="warning-banner" style={{ flex: 1 }}>
                          <span>⚠️</span>
                          {unequalSum.toFixed(1)}% assigned of 100%.{" "}
                          {unequalSum < 100
                            ? `${(100 - unequalSum).toFixed(1)}% remaining.`
                            : `${(unequalSum - 100).toFixed(1)}% over.`}
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* ── Results ── */}
          {showResults && (splitMode === "equal" || unequalValid) && (
            <div className="glass-card fade-in" style={{ padding: "22px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "16px" }}>
                <div className="pulse-dot" />
                <p className="section-label" style={{ marginBottom: 0 }}>Results Breakdown</p>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {results.map((r) => (
                  <div key={r.id} className="result-row">
                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                      <AvatarCircle name={r.name} />
                      <span style={{ fontWeight: 600, fontSize: "0.95rem" }}>{r.name}</span>
                    </div>
                    <span className="result-amount">{formatINR(r.amount)}</span>
                  </div>
                ))}
              </div>

              {/* Total row */}
              <div className="total-highlight" style={{ marginTop: "16px" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div>
                    <p style={{ fontSize: "0.78rem", color: "var(--text-muted)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em" }}>
                      Grand Total
                    </p>
                    {(tip > 0 || tax > 0) && (
                      <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "3px" }}>
                        Bill {formatINR(bill)}
                        {tip > 0 && ` + Tip ${tip}%`}
                        {tax > 0 && ` + Tax ${tax}%`}
                      </p>
                    )}
                  </div>
                  <span
                    style={{
                      fontSize: "1.5rem",
                      fontWeight: 800,
                      background: "linear-gradient(135deg,#818cf8,#a78bfa)",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                      backgroundClip: "text",
                    }}
                  >
                    {formatINR(grandTotal)}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* ── Reset button ── */}
          <div style={{ display: "flex", justifyContent: "center", paddingTop: "4px" }}>
            <button
              id="reset-btn"
              className="btn-secondary"
              onClick={reset}
              style={{ padding: "12px 36px", fontSize: "0.95rem" }}
            >
              🔄 Reset Everything
            </button>
          </div>
        </main>

        {/* ── Footer ── */}
        <footer
          style={{
            borderTop: "1px solid var(--card-border)",
            padding: "20px 24px",
            background: "rgba(10,15,30,0.6)",
            backdropFilter: "blur(8px)",
            WebkitBackdropFilter: "blur(8px)",
          }}
        >
          <div
            style={{
              maxWidth: "720px",
              margin: "0 auto",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: "12px",
            }}
          >
            <div>
              <p style={{ fontSize: "0.9rem", fontWeight: 700, color: "var(--foreground)" }}>
                Pranav Gundam
              </p>
              <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: "2px" }}>
                pranavgundam666@gmail.com
              </p>
            </div>

            <div style={{ textAlign: "right" }}>
              <a
                href="https://digitalheroesco.com"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  color: "var(--accent-light)",
                  textDecoration: "none",
                  fontSize: "0.82rem",
                  fontWeight: 600,
                }}
              >
                digitalheroesco.com ↗
              </a>
              <p style={{ fontSize: "0.72rem", color: "var(--text-muted)", marginTop: "2px" }}>
                © 2025 All rights reserved
              </p>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}
