import { useState, useEffect } from "react";

const API = "http://localhost:8000";

export default function App() {
  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [rawNotes, setRawNotes] = useState("");
  const [generatedNote, setGeneratedNote] = useState("");
  const [pastNotes, setPastNotes] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch(`${API}/patients`)
      .then((r) => r.json())
      .then(setPatients);
  }, []);

  useEffect(() => {
    if (!selectedPatient) return;
    fetch(`${API}/patients/${selectedPatient.id}/notes`)
      .then((r) => r.json())
      .then(setPastNotes);
  }, [selectedPatient]);

  const handleGenerate = async () => {
    // TODO: POST to /generate-note with patient_id and raw_notes
    // Display the returned generated_note on screen
    setGeneratedNote("Not implemented yet");
  };

  return (
    <div style={{ maxWidth: 800, margin: "40px auto", fontFamily: "sans-serif", padding: "0 20px" }}>
      <h1 style={{ fontSize: 22, marginBottom: 4 }}>Alpaca Health — Session Notes</h1>
      <p style={{ color: "#666", marginBottom: 24 }}>ABA Session Note Generator</p>

      {/* Patient selector */}
      <div style={{ marginBottom: 24 }}>
        <label style={{ display: "block", marginBottom: 8, fontWeight: 600 }}>Patient</label>
        <select
          onChange={(e) => {
            const p = patients.find((p) => p.id === parseInt(e.target.value));
            setSelectedPatient(p || null);
            setGeneratedNote("");
          }}
          style={{ padding: "8px 12px", borderRadius: 6, border: "1px solid #ccc", width: "100%" }}
        >
          <option value="">Select a patient...</option>
          {patients.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>

      {/* Raw notes input */}
      <div style={{ marginBottom: 16 }}>
        <label style={{ display: "block", marginBottom: 8, fontWeight: 600 }}>Raw Session Notes</label>
        <textarea
          rows={5}
          placeholder="e.g. Client worked on mand training for 20 mins. 80% success rate. Had 2 tantrums, redirected successfully..."
          value={rawNotes}
          onChange={(e) => setRawNotes(e.target.value)}
          style={{ width: "100%", padding: 10, borderRadius: 6, border: "1px solid #ccc", boxSizing: "border-box" }}
        />
      </div>

      <button
        onClick={handleGenerate}
        disabled={loading || !selectedPatient || !rawNotes}
        style={{
          background: "#2563eb",
          color: "white",
          border: "none",
          borderRadius: 6,
          padding: "10px 20px",
          cursor: "pointer",
          opacity: loading || !selectedPatient || !rawNotes ? 0.5 : 1,
        }}
      >
        {loading ? "Generating..." : "Generate Note"}
      </button>

      {/* Generated note output */}
      {generatedNote && (
        <div style={{ marginTop: 24, padding: 16, background: "#f0f9ff", borderRadius: 8, border: "1px solid #bae6fd" }}>
          <h3 style={{ marginTop: 0, fontSize: 15 }}>Generated Session Note</h3>
          <pre style={{ whiteSpace: "pre-wrap", fontFamily: "sans-serif", margin: 0 }}>{generatedNote}</pre>
        </div>
      )}

      {/* Past notes */}
      {pastNotes.length > 0 && (
        <div style={{ marginTop: 32 }}>
          <h3 style={{ fontSize: 15 }}>Past Notes</h3>
          {pastNotes.map((n) => (
            <div key={n.id} style={{ padding: 12, background: "#f9fafb", borderRadius: 6, marginBottom: 8, border: "1px solid #e5e7eb" }}>
              <p style={{ margin: "0 0 4px 0", fontSize: 12, color: "#888" }}>{n.created_at}</p>
              <pre style={{ whiteSpace: "pre-wrap", fontFamily: "sans-serif", margin: 0, fontSize: 13 }}>{n.generated_note}</pre>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
