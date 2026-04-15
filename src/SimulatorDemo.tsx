import React, { useState } from "react";
import { MachineBuilder } from "./MachineBuilder";
import { TapeView } from "./TapeView";
import {
  type TuringMachine,
  createInitialConfig,
  initializeHistory,
  stepForward,
  stepBackward,
  getCurrentConfig,
} from "./turing-machine";

const sampleMachine: TuringMachine = {
  states: ["q0", "q_accept"],
  inputAlphabet: ["0", "1"],
  tapeAlphabet: ["0", "1", "_"],
  blankSymbol: "_",
  startState: "q0",
  acceptState: "q_accept",
  rejectState: "q_reject",
  transitions: {
    "q0,0": { write: "1", move: "R", nextState: "q0" },
    "q0,1": { write: "1", move: "R", nextState: "q0" },
    "q0,_": { write: "_", move: "S", nextState: "q_accept" },
  },
};

export const SimulatorDemo: React.FC = () => {
  const [customMachine, setCustomMachine] = useState<TuringMachine | null>(null);
  const [inputString, setInputString] = useState("00101");

  const machine = customMachine ?? sampleMachine;

  const [history, setHistory] = useState(() => {
    const initial = createInitialConfig(inputString, machine);
    return initializeHistory(initial);
  });

  const currentConfig = getCurrentConfig(history);
  const previousConfig =
    history.currentIndex > 0
      ? history.steps[history.currentIndex - 1]
      : undefined;

  const handleStepForward = () => {
    if (!currentConfig.halted) {
      setHistory(stepForward(machine, history));
    }
  };

  const handleStepBackward = () => {
    if (history.currentIndex > 0) {
      setHistory(stepBackward(history));
    }
  };

  const handleReset = () => {
    const initial = createInitialConfig(inputString, machine);
    setHistory(initializeHistory(initial));
  };

  const handleBuildMachine = (machine: TuringMachine, input: string) => {
    setCustomMachine(machine);
    setInputString(input);

    const initial = createInitialConfig(input, machine);
    setHistory(initializeHistory(initial));
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Turing Machine Simulator</h1>

      {/* Builder */}
      <div style={styles.card}>
        <MachineBuilder onBuild={handleBuildMachine} />
      </div>

      {/* Controls */}
      <div style={styles.card}>
        <div style={styles.controls}>
          <button
            style={styles.button}
            onClick={handleStepBackward}
            disabled={history.currentIndex === 0}
          >
            ← Step Backward
          </button>

          <button
            style={styles.button}
            onClick={handleStepForward}
            disabled={currentConfig.halted}
          >
            Step Forward →
          </button>

          <button style={styles.button} onClick={handleReset}>
            Reset
          </button>
        </div>
      </div>

      {/* Status */}
      <div style={styles.card}>
        <div style={styles.status}>
          <div style={styles.statusItem}>
            <strong>State</strong>
            <div>{currentConfig.currentState}</div>
          </div>

          <div style={styles.statusItem}>
            <strong>Head</strong>
            <div>{currentConfig.head}</div>
          </div>

          <div style={styles.statusItem}>
            <strong>Step</strong>
            <div>{currentConfig.step}</div>
          </div>

          <div style={styles.statusItem}>
            <strong>Status</strong>
            <div>{currentConfig.halted ? "HALTED" : "RUNNING"}</div>
          </div>
        </div>
      </div>

      {/* Tape */}
      <div style={styles.card}>
        <h3 style={styles.sectionTitle}>Tape</h3>

        <TapeView
          config={currentConfig}
          previousConfig={previousConfig}
          windowSize={8}
        />
      </div>
    </div>
  );
};

// ================= STYLES =================

const styles = {
  container: {
    maxWidth: "1200px",
    margin: "0 auto",
    padding: "40px 20px",
    fontFamily: "'Times New Roman', serif",
    backgroundColor: "#f4f6f8",
    minHeight: "100vh",
  },

  title: {
    textAlign: "center" as const,
    fontSize: "2.6rem",
    marginBottom: "30px",
    color: "#222",
  },

  card: {
    background: "white",
    borderRadius: "14px",
    padding: "25px 30px",
    marginBottom: "25px",
    boxShadow: "0 4px 14px rgba(0,0,0,0.06)",
  },

  controls: {
    display: "flex",
    justifyContent: "center" as const,
    gap: "18px",
    flexWrap: "wrap" as const,
  },

  button: {
    padding: "10px 18px",
    borderRadius: "8px",
    border: "none",
    backgroundColor: "#1976d2",
    color: "white",
    cursor: "pointer",
    fontWeight: "bold" as const,
  },

  status: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
    gap: "18px",
  },

  statusItem: {
    background: "#f9fafb",
    padding: "15px",
    borderRadius: "10px",
    textAlign: "center" as const,
    border: "1px solid #eee",
  },

  sectionTitle: {
    textAlign: "center" as const,
    marginBottom: "15px",
    fontSize: "1.3rem",
  },
};