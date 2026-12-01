import { useEffect, useState } from "react";
import "./App.css";
import DraftScreen from "./DraftScreen"; //importing the draft screen component so that it can switch screens when the draft starts

//reads the server adress in env
const API = import.meta.env.VITE_API_URL;
const ROUNDS = 10;

function App() {
  const [teams, setTeams] = useState(3);
  const [budget, setBudget] = useState(500000000);
  // use state returns a curr value and setter func
  const [draftStarted, setDraftStarted] = useState(false);
  const [draftCode, setDraftCode] = useState(null);
  const [error, setError] = useState(null);
  const [starting, setStarting] = useState(false);

  const [serverOK, setServerOK] = useState(null);

  async function startDraft() {
    setError(null);
    setStarting(true);
    try {
      const response = await fetch(`${API}/api/drafts`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ teams, budget }),
      });
      const data = await response.json();
      if (response.ok) {
        setDraftCode(data.draftCode);
        setDraftStarted(true);
      } else {
        setError(data.error);
      }
    } catch {
      setError("An error occurred, check if the backend is running");
    } finally {
      setStarting(false);
    }
  }

  //fetches request -> java answers -> converts into java - > updates state
  useEffect(() => {
    fetch(`${API}/api/health`)
      .then((res) => res.json())
      .then((data) => setServerOK(data.ok === true))
      .catch(() => setServerOK(false));
  }, []);

  return (
    <>
      {/* draft screen component stored to be displayed when the draft is started */}

      {draftStarted ? (
        <DraftScreen
          teams={teams}
          rounds={ROUNDS}
          budget={budget}
          draftCode={draftCode}
          onBack={() => {
            setDraftStarted(false);
            setDraftCode(null);
          }}
        />
      ) : (
        // settings screen
        <>
          <main className="setup-screen">
            {/* introduction and application description */}
            <section className="setup-intro">
              <span className="section-label">01 / DRAFT SETUP</span>

              <h1>Know the game. Build your team.</h1>

              <p>
                Draft with player IDs. Find out who you picked once you lock it
                in.
              </p>

              {/* check for backend connection */}
              <p className={`server-status ${serverOK ? "server-online" : ""}`}>
                {serverOK == null
                  ? "Connecting..."
                  : serverOK
                  ? "● Server Online"
                  : "● Server Offline"}
              </p>
            </section>

            {/* draft configuration panel */}
            <section className="settings-panel">
              <h2>Set the rules.</h2>

              {/* allows the user to change the number of teams */}
              <div className="setting-group">
                <span className="setting-label">Number of Teams</span>

                <div className="team-controls">
                  <button
                    disabled={teams <= 2}
                    onClick={() => setTeams(teams - 1)}
                    aria-label="Remove team"
                  >
                    −
                  </button>

                  <span className="team-count">
                    {String(teams).padStart(2, "0")}
                  </span>

                  <button
                    onClick={() => setTeams(teams + 1)}
                    aria-label="Add team"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* type in starting budget, backend rejects 0 */}
              <div className="setting-group">
                <label className="setting-label" htmlFor="budget">
                  Starting Budget
                </label>

                <h2>${budget.toFixed(2)}</h2>

                <input
                  id="budget"
                  type="number"
                  min="1"
                  value={budget}
                  onChange={(event) => setBudget(Number(event.target.value))}
                />
              </div>

              {/* display the fixed number of rounds */}
              <div className="setting-group">
                <span className="setting-label">Number of Rounds</span>
                <h2>{ROUNDS} Rounds</h2>
                <p>Snake draft order</p>
              </div>

              {/* tells backend to create draft, only if settings valid */}
              <button
                className="primary-button"
                onClick={startDraft}
                disabled={starting}
              >
                {starting ? "Starting..." : "Start Draft →"}
              </button>

              {/* error message if settings are invalid */}
              {error && <p role="alert">{error}</p>}
            </section>
          </main>
        </>
      )}
    </>
  );
}
export default App;
