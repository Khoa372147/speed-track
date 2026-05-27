import React, { useState, useRef } from 'react';
import './App.css';

function App() {
  // --- 1. STATE MANAGEMENT ---
  const [gameName, setGameName] = useState('');
  const [totalLevels, setTotalLevels] = useState('');
  const [isSetup, setIsSetup] = useState(false);
  
  const [currentRun, setCurrentRun] = useState([]); // Array of level times in seconds
  const [pbRun, setPbRun] = useState([]); // Best run stored here
  const [minInput, setMinInput] = useState('');
  const [secInput, setSecInput] = useState('');

  const fileInputRef = useRef(null);

  // --- 2. PILLAR 4: FOOLPROOF VALIDATION ---
  const isSetupDisabled = !gameName.trim() || !totalLevels || totalLevels <= 0;
  const isTimeDisabled = 
    minInput === '' || secInput === '' || 
    parseInt(secInput) >= 60 || parseInt(secInput) < 0 || 
    parseInt(minInput) < 0;

  // --- 3. PILLAR 2: SMART RULES ---
  
  // Rule A: Time Formatter (Converts raw seconds to MM:SS)
  const format = (s) => {
    if (s === null || isNaN(s)) return "--:--";
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Rule B: Automatic Personal Best Logic
  const checkNewPB = (finishedRun) => {
    const currentTotal = finishedRun.reduce((a, b) => a + b, 0);
    const pbTotal = pbRun.length ? pbRun.reduce((a, b) => a + b, 0) : Infinity;

    if (currentTotal < pbTotal) {
      setPbRun(finishedRun);
      alert("🏆 NEW PERSONAL BEST! Your split data has been updated.");
    }
  };

  // --- 4. EVENT HANDLERS ---
  const handleLevelSubmit = (e) => {
    e.preventDefault();
    const totalSec = (parseInt(minInput) * 60) + parseInt(secInput);
    const newRun = [...currentRun, totalSec];
    setCurrentRun(newRun);
    setMinInput('');
    setSecInput('');

    // Check if run is finished
    if (newRun.length === parseInt(totalLevels)) {
      checkNewPB(newRun);
    }
  };

  // PILLAR 3: SAVE & LOAD
  const saveFile = () => {
    const data = { gameName, totalLevels, pbRun };
    const blob = new Blob([JSON.stringify(data)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = `${gameName}_PB.json`;
    link.href = url;
    link.click();
  };

  const loadFile = (e) => {
    const file = e.target.files[0];
    const reader = new FileReader();
    reader.onload = (event) => {
      const json = JSON.parse(event.target.result);
      setGameName(json.gameName);
      setTotalLevels(json.totalLevels);
      setPbRun(json.pbRun || []);
      setIsSetup(true);
      setCurrentRun([]);
    };
    reader.readAsText(file);
  };

  const resetAll = () => {
    if (window.confirm("Clear all data and start fresh?")) {
      setIsSetup(false);
      setGameName('');
      setTotalLevels('');
      setCurrentRun([]);
      setPbRun([]);
    }
  };

  return (
    <div className="container">
      {/* PILLAR 6: 3-STEP GUIDE */}
      <header className="guide">
        <h2>How to Use This App</h2>
        <div className="steps">
          <p><strong>1. Setup:</strong> Name your game and level count.</p>
          <p><strong>2. Run:</strong> Input your level times as you play.</p>
          <p><strong>3. Save:</strong> Export your Personal Best for next time!</p>
        </div>
      </header>

      <div className="toolbar">
        <button className="btn-save" onClick={saveFile} disabled={!isSetup}>Save PB</button>
        <button className="btn-load" onClick={() => fileInputRef.current.click()}>Load File</button>
        <input type="file" ref={fileInputRef} onChange={loadFile} style={{display: 'none'}} />
        <button className="btn-reset" onClick={resetAll}>Reset App</button>
      </div>

      <main className="app-grid">
        {/* PILLAR 1: INPUT PANEL */}
        <section className="input-panel card">
          <h3>Input Panel</h3>
          {!isSetup ? (
            <div className="setup-form">
              <input type="text" placeholder="Game Name" value={gameName} onChange={e => setGameName(e.target.value)} />
              <input type="number" placeholder="Number of Levels" value={totalLevels} onChange={e => setTotalLevels(e.target.value)} />
              <button onClick={() => setIsSetup(true)} disabled={isSetupDisabled}>Create Run File</button>
            </div>
          ) : (
            <div className="run-form">
              <h4>{gameName}</h4>
              <p>Level {currentRun.length + 1} of {totalLevels}</p>
              {currentRun.length < totalLevels ? (
                <form onSubmit={handleLevelSubmit}>
                  <div className="time-row">
                    <input type="number" placeholder="Min" value={minInput} onChange={e => setMinInput(e.target.value)} />
                    <input type="number" placeholder="Sec" value={secInput} onChange={e => setSecInput(e.target.value)} />
                  </div>
                  <button type="submit" disabled={isTimeDisabled}>Submit Level Time</button>
                </form>
              ) : (
                <button onClick={() => setCurrentRun([])}>Restart Run</button>
              )}
            </div>
          )}
        </section>

        {/* PILLAR 1: OUTPUT PANEL */}
        <section className="output-panel card">
          <h3>Run Results</h3>
          <table>
            <thead>
              <tr>
                <th>Level</th>
                <th>Run</th>
                <th>PB</th>
                <th>Diff</th>
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: Number(totalLevels) || 0 }).map((_, i) => {
                const runTime = currentRun[i];
                const pbTime = pbRun[i];
                const diff = (runTime && pbTime) ? runTime - pbTime : null;
                
                return (
                  <tr key={i}>
                    <td>Lvl {i + 1}</td>
                    <td>{format(runTime)}</td>
                    <td>{format(pbTime)}</td>
                    <td className={diff > 0 ? "slow" : diff < 0 ? "fast" : ""}>
                      {diff !== null ? (diff > 0 ? `+${diff}s` : `${diff}s`) : "-"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      </main>
    </div>
  );
}

export default App;