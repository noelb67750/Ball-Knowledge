import { useState, useEffect } from "react";
const API = import.meta.env.VITE_API_URL;


function DraftScreen({ teams, rounds, budget, draftCode, onBack }) {
  // state to keep track of drafted players using an array
  const [draftedPlayers, setDraftedPlayers] = useState([]);

  // state to track the remaining time in seconds
  const [timeLeft, setTimeLeft] = useState(120);

  // state to determine whether the timer is running
  const [timerRunning, setTimerRunning] = useState(false);

  // state to keep track of the player id entered by the user
  const [playerId, setPlayerId] = useState("");

  // state to display error messages
  const [error, setError] = useState("");

  // players loaded from the backemd (GET /api/players)
const [players, setPlayers] = useState([]);

 useEffect(() => {
    fetch(`${API}/api/players`)
      .then((response) => response.json())
      .then((data) =>
        setPlayers(
          data.map((p) => ({
            id: p.id,
            name: p.name,
            position: p.pos,
            price: p.salary,
            ovr: p.ovr,
          }))
        )
      )
      .catch(() => setError("Could not load players from the server."));
  }, []);
  
  // calculate the current pick and round
  const currentPick = draftedPlayers.length;
  const currentRound = Math.floor(currentPick / teams) + 1;
  const totalPicks = teams * rounds;
  const draftComplete = currentPick >= totalPicks;

  // calculate the current team using snake draft order
  const pickInRound = currentPick % teams;
  const currentTeam = draftComplete
    ? null
    : currentRound % 2 === 1
    ? pickInRound + 1
    : teams - pickInRound;

  // stores a local copy of the current draft state retrieved from the java backend.
  // initially null until the api returns the draft information.
  const [draftState, setDraftState] = useState(null);

  // retrieve the current draft state from the backend
  useEffect(() => {
    async function fetchDraftState() {
      try {
        const response = await fetch(`${API}/api/drafts/${draftCode}`);

        if (!response.ok) {
          throw new Error("Unable to retrieve draft state.");
        }

        const data = await response.json();

        setDraftState(data);
        console.log("Backend draft state:", data);
      } catch (error) {
        console.error(error);
      }
    }

    fetchDraftState();
  }, [draftCode]);

  // countdown timer that decreases by one second while running
  useEffect(() => {
    if (!timerRunning || timeLeft <= 0) {
      return;
    }

    const timer = setTimeout(() => {
      setTimeLeft((previousTime) => previousTime - 1);
    }, 1000);

    // clean up the timeout when the effect runs again
    return () => clearTimeout(timer);
  }, [timerRunning, timeLeft]);

  // convert the remaining seconds into minutes and seconds
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  // format the timer with two digits for minutes and seconds
  const formattedTime =
    String(minutes).padStart(2, "0") + ":" + String(seconds).padStart(2, "0");

  // start or resume the countdown
  function startTimer() {
    if (timeLeft > 0) {
      setTimerRunning(true);
    }
  }

  // pause the countdown
  function stopTimer() {
    setTimerRunning(false);
  }

  // reset the countdown and keep it paused
  function resetTimer() {
    setTimeLeft(120);
    setTimerRunning(false);
  }

  // reset the countdown and immediately start it
  function restartTimer() {
    setTimeLeft(120);
    setTimerRunning(true);
  }

  //function to select a player and add them to the drafted players array using a spread operator
  // function to select a player based on their id
  function selectPlayer(event) {
    event.preventDefault();
    setError("");

    // prevent additional picks after the draft is complete
    if (draftComplete) {
      return;
    }

    // find the player with the entered id
    const player = players.find((player) => player.id === Number(playerId));

    // check if the player exists
    if (!player) {
      setError("Invalid player ID.");
      return;
    }

    // check if the player has already been drafted
    if (draftedPlayers.some((p) => p.id === player.id)) {
      setError("This player has already been drafted.");
      return;
    }

    // check if the current team can afford the player
    if (player.price > remainingBudget) {
      setError("Not enough remaining budget.");
      return;
    }

    // add the player to the drafted players array
    setDraftedPlayers([
      ...draftedPlayers,
      {
        ...player,
        team: currentTeam,
        round: currentRound,
      },
    ]);

    // clear the input after a successful pick
    setPlayerId("");

    // resets timer for the next team's pick
    setTimeLeft(120);
  }

  // calculate the remaining budget for any team
  function getRemainingBudget(team) {
    const totalSpent = draftedPlayers
      .filter((player) => player.team === team)
      .reduce((sum, player) => sum + player.price, 0);

    return budget - totalSpent;
  }

  // calculate the remaining budget for the current team
  const remainingBudget = getRemainingBudget(currentTeam);

  // create arrays for the team columns and round rows
  const teamNumbers = Array.from({ length: teams }, (_, index) => index + 1);

  const roundNumbers = Array.from({ length: rounds }, (_, index) => index + 1);

  return (
    // draft screen: displays the draft room
    <div className="draft-room">
      {/* display backend draft information when available.
      optional chaining (?.) prevents errors when draftstate is null.
      nullish coalescing (??) falls back to the original props
      if the backend data is not available yet. */}
      <header className="draft-header">
        <div className="draft-overview">
          <span className="section-label">
            DRAFT / {draftState?.draftCode ?? draftCode}
          </span>

          <h1>Draft Room</h1>

          <p>
            {draftState?.numOfTeams ?? teams} teams ·{" "}
            {draftState?.numOfRounds ?? rounds} rounds · Snake Draft
          </p>

          {/* display the current draft statistics */}
          <div className="draft-stats">
            <div>
              <span className="setting-label">Round</span>
              <h2>
                {Math.min(currentRound, rounds)}/{rounds}
              </h2>
            </div>

            <div>
              <span className="setting-label">Picks</span>
              <h2>
                {currentPick}/{totalPicks}
              </h2>
            </div>

            <div>
              <span className="setting-label">Starting Budget</span>
              <h2>${draftState?.startingBudget ?? budget}</h2>
            </div>
          </div>

          {/* display draft completion progress */}
          <div className="draft-progress">
            <div
              className="draft-progress-fill"
              style={{ width: `${(currentPick / totalPicks) * 100}%` }}
            />
          </div>
        </div>
        {/* pick timer and countdown controls */}
        <div className="pick-timer">
          <p>Pick Timer</p>

          <h2 className="timer-display">{formattedTime}</h2>

          <div className="timer-controls">
            <button onClick={startTimer}>Start</button>
            <button onClick={stopTimer}>Stop</button>
            <button onClick={resetTimer}>Reset</button>
            <button onClick={restartTimer}>Restart</button>
          </div>

          {timeLeft === 0 && <p>Time expired!</p>}
        </div>
      </header>

      {/* container for the draft board and sidebar */}
      <div className="draft-layout">
        {/* main content */}
        <main className="draft-main">
          <h2>Draft Board</h2>

          {/* display the draft board with rounds and teams */}
          <table className="draft-board">
            <thead>
              <tr>
                <th>Round</th>

                {/* create a column for each team */}
                {teamNumbers.map((team) => (
                  <th key={team}>Team {team}</th>
                ))}
              </tr>
            </thead>

            <tbody>
              {/* create a row for each round */}
              {roundNumbers.map((round) => (
                <tr key={round}>
                  <th>
                    {round} {round % 2 === 1 ? "→" : "←"}
                  </th>

                  {/* create a draft cell for each team */}
                  {teamNumbers.map((team) => {
                    const player = draftedPlayers.find(
                      (p) => p.team === team && p.round === round
                    );

                    // check if this cell represents the current pick
                    const isActive =
                      !draftComplete &&
                      team === currentTeam &&
                      round === currentRound;

                    return (
                      <td key={team} className={isActive ? "active-pick" : ""}>
                        {player ? (
                          <>
                            <strong>{player.name}</strong>
                            <p>
                              {player.position} - ${player.price}
                            </p>
                          </>
                        ) : isActive ? (
                          "On the Clock"
                        ) : (
                          "—"
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </main>

        {/* sidebar containing draft controls and information */}
        <aside className="draft-sidebar">
          {/* player selection panel */}
          <section className="pick-panel">
            {draftComplete ? (
              <h2>Draft Complete!</h2>
            ) : (
              <>
                <h2>Team {currentTeam}'s Turn</h2>
                <p>Remaining Budget: ${remainingBudget}</p>
              </>
            )}

            <h2>Make Your Pick</h2>

            {/* form to draft a player using their id */}
            <form onSubmit={selectPlayer}>
              <label htmlFor="playerId">Player ID: </label>

              <input
                id="playerId"
                type="number"
                min="1"
                step="1"
                value={playerId}
                onChange={(event) => setPlayerId(event.target.value)}
                placeholder="Enter player ID"
                disabled={draftComplete}
                required
              />

              <button type="submit" disabled={draftComplete}>
                Confirm Pick
              </button>
            </form>

            {/* display an error message if the pick is invalid */}
            {error && <p role="alert">{error}</p>}
          </section>

          {/* display the remaining budget for every team */}
          <section className="budget-panel">
            <h2>Team Budgets</h2>

            {teamNumbers.map((team) => (
              <div
                key={team}
                className={team === currentTeam ? "active-team" : ""}
              >
                <h3>Team {team}</h3>
                <p>Remaining Budget: ${getRemainingBudget(team)}</p>
              </div>
            ))}
          </section>

          {/* display the ids of players who have already been drafted */}
          <section className="taken-players">
            <h2>Taken Player IDs</h2>

            {draftedPlayers.length === 0 ? (
              <p>No players drafted yet.</p>
            ) : (
              <div className="taken-ids">
                {draftedPlayers.map((player) => (
                  <span key={player.id}>#{player.id} </span>
                ))}
              </div>
            )}

            <p>{draftedPlayers.length} players drafted</p>
          </section>
        </aside>
      </div>

      {/* button that allows you to go back to the settings screen once clicked */}
      <button onClick={onBack}>Back to Settings</button>
    </div>
  );
}

export default DraftScreen;
