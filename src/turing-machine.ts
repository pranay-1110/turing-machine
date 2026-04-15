// Turing Machine Simulator - Core Logic Engine
// Pure functional implementation with immutable data structures

// ==================== TYPES ====================

export type Direction = "L" | "R" | "S";

export type TransitionValue = {
  write: string;
  move: Direction;
  nextState: string;
};

export type TransitionFunction = Record<string, TransitionValue>;

export type TuringMachine = {
  states: string[];
  inputAlphabet: string[];
  tapeAlphabet: string[];
  blankSymbol: string;
  startState: string;
  acceptState: string;
  rejectState: string;
  transitions: TransitionFunction;
};

export type MachineConfig = {
  tape: Record<number, string>;
  head: number;
  currentState: string;
  step: number;
  halted: boolean;
};

export type SimulationHistory = {
  steps: MachineConfig[];
  currentIndex: number;
};

// ==================== HELPER FUNCTIONS ====================

/**
 * Get the symbol at a specific tape position
 * Returns blankSymbol if position is undefined
 */
export function getTapeSymbol(
  tape: Record<number, string>,
  position: number,
  blankSymbol: string
): string {
  return tape[position] ?? blankSymbol;
}

// ==================== CONFIGURATION FUNCTIONS ====================

/**
 * Create initial machine configuration from input string
 */
export function createInitialConfig(
  input: string,
  machine: TuringMachine
): MachineConfig {
  const tape: Record<number, string> = {};
  
  // Convert input string to tape map
  for (let i = 0; i < input.length; i++) {
    tape[i] = input[i]!;
  }
  
  return {
    tape,
    head: 0,
    currentState: machine.startState,
    step: 0,
    halted: false
  };
}

// ==================== CORE SIMULATION ====================

/**
 * Execute one step of the Turing Machine
 * Returns a new configuration (immutable)
 */
export function step(
  machine: TuringMachine,
  config: MachineConfig
): MachineConfig {
  // If already halted, return unchanged
  if (config.halted) {
    return config;
  }
  
  // Read current symbol
  const symbol = getTapeSymbol(config.tape, config.head, machine.blankSymbol);
  
  // Create transition key
  const key = `${config.currentState},${symbol}`;
  
  // Lookup transition
  const transition = machine.transitions[key];
  
  // If no transition found, halt
  if (!transition) {
    return {
      ...config,
      halted: true
    };
  }
  
  // Clone tape and apply write operation
  const newTape = { ...config.tape };
  newTape[config.head] = transition.write;
  
  // Calculate head movement
  let headMovement = 0;
  switch (transition.move) {
    case "L":
      headMovement = -1;
      break;
    case "R":
      headMovement = 1;
      break;
    case "S":
      headMovement = 0;
      break;
  }
  
  const newHead = config.head + headMovement;
  const newState = transition.nextState;
  
  // Check if should halt (accept or reject state)
  const shouldHalt = newState === machine.acceptState || newState === machine.rejectState;
  
  return {
    tape: newTape,
    head: newHead,
    currentState: newState,
    step: config.step + 1,
    halted: shouldHalt
  };
}

// ==================== HISTORY SYSTEM ====================

/**
 * Initialize simulation history with initial configuration
 */
export function initializeHistory(
  initialConfig: MachineConfig
): SimulationHistory {
  return {
    steps: [initialConfig],
    currentIndex: 0
  };
}

/**
 * Step forward in simulation
 * Returns new history with next configuration appended
 */
export function stepForward(
  machine: TuringMachine,
  history: SimulationHistory
): SimulationHistory {
  const currentConfig = getCurrentConfig(history);
  const nextConfig = step(machine, currentConfig);
  
  return {
    steps: [...history.steps, nextConfig],
    currentIndex: history.currentIndex + 1
  };
}

/**
 * Step backward in simulation
 * Returns new history with decremented index
 */
export function stepBackward(
  history: SimulationHistory
): SimulationHistory {
  if (history.currentIndex === 0) {
    return history;
  }
  
  return {
    ...history,
    currentIndex: history.currentIndex - 1
  };
}

/**
 * Get current configuration from history
 */
export function getCurrentConfig(
  history: SimulationHistory
): MachineConfig {
  return history.steps[history.currentIndex]!;
}

// ==================== TEST CASES ====================

// Test 1: Machine that replaces all 0 with 1
function testReplaceZeroToOne() {
  console.log("=== Test 1: Replace 0 with 1 ===");
  
  const machine: TuringMachine = {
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
      "q0,_": { write: "_", move: "S", nextState: "q_accept" }
    }
  };
  
  const input = "00101";
  let config = createInitialConfig(input, machine);
  
  console.log("Initial:", config);
  
  // Run until halted
  while (!config.halted) {
    config = step(machine, config);
    console.log(`Step ${config.step}:`, config);
  }
  
  // Check result
  const result = Object.values(config.tape).join("");
  console.log("Final tape:", result);
  console.log("Expected: 11111_", result === "11111_" ? "PASS" : "FAIL");
  console.log();
}

// Test 2: Machine halting when no transition
function testNoTransition() {
  console.log("=== Test 2: No Transition Halting ===");
  
  const machine: TuringMachine = {
    states: ["q0"],
    inputAlphabet: ["0"],
    tapeAlphabet: ["0", "_"],
    blankSymbol: "_",
    startState: "q0",
    acceptState: "q_accept",
    rejectState: "q_reject",
    transitions: {
      "q0,0": { write: "0", move: "R", nextState: "q0" }
      // No transition for blank symbol
    }
  };
  
  const input = "0";
  let config = createInitialConfig(input, machine);
  
  console.log("Initial:", config);
  
  // Run until halted
  while (!config.halted) {
    config = step(machine, config);
    console.log(`Step ${config.step}:`, config);
  }
  
  console.log("Halted due to no transition:", config.halted);
  console.log();
}

// Test 3: Head movement left/right
function testHeadMovement() {
  console.log("=== Test 3: Head Movement ===");
  
  const machine: TuringMachine = {
    states: ["q0", "q_accept"],
    inputAlphabet: ["X"],
    tapeAlphabet: ["X", "_"],
    blankSymbol: "_",
    startState: "q0",
    acceptState: "q_accept",
    rejectState: "q_reject",
    transitions: {
      "q0,X": { write: "X", move: "R", nextState: "q0" },
      "q0,_": { write: "_", move: "L", nextState: "q_accept" }
    }
  };
  
  const input = "X";
  let config = createInitialConfig(input, machine);
  
  console.log("Initial head position:", config.head);
  
  // Run until halted
  while (!config.halted) {
    config = step(machine, config);
    console.log(`Step ${config.step}: head at ${config.head}`);
  }
  
  console.log("Final head position should be 0:", config.head === 0 ? "PASS" : "FAIL");
  console.log();
}

// Test 4: Accept state halting
function testAcceptStateHalting() {
  console.log("=== Test 4: Accept State Halting ===");
  
  const machine: TuringMachine = {
    states: ["q0", "q_accept"],
    inputAlphabet: ["A"],
    tapeAlphabet: ["A", "_"],
    blankSymbol: "_",
    startState: "q0",
    acceptState: "q_accept",
    rejectState: "q_reject",
    transitions: {
      "q0,A": { write: "A", move: "S", nextState: "q_accept" }
    }
  };
  
  const input = "A";
  let config = createInitialConfig(input, machine);
  
  console.log("Initial state:", config.currentState);
  
  // Run until halted
  while (!config.halted) {
    config = step(machine, config);
    console.log(`Step ${config.step}: state = ${config.currentState}, halted = ${config.halted}`);
  }
  
  console.log("Halted in accept state:", config.currentState === "q_accept" ? "PASS" : "FAIL");
  console.log();
}

// Test 5: History system
function testHistorySystem() {
  console.log("=== Test 5: History System ===");
  
  const machine: TuringMachine = {
    states: ["q0", "q_accept"],
    inputAlphabet: ["0"],
    tapeAlphabet: ["0", "_"],
    blankSymbol: "_",
    startState: "q0",
    acceptState: "q_accept",
    rejectState: "q_reject",
    transitions: {
      "q0,0": { write: "1", move: "R", nextState: "q0" },
      "q0,_": { write: "_", move: "S", nextState: "q_accept" }
    }
  };
  
  const input = "00";
  const initialConfig = createInitialConfig(input, machine);
  let history = initializeHistory(initialConfig);
  
  console.log("Initial history length:", history.steps.length);
  
  // Step forward twice
  history = stepForward(machine, history);
  history = stepForward(machine, history);
  
  console.log("After 2 steps - current index:", history.currentIndex);
  console.log("Current config step:", getCurrentConfig(history).step);
  
  // Step backward
  history = stepBackward(history);
  
  console.log("After step back - current index:", history.currentIndex);
  console.log("Current config step:", getCurrentConfig(history).step);
  
  // Step forward again
  history = stepForward(machine, history);
  
  console.log("After step forward again - current index:", history.currentIndex);
  console.log("History system test:", history.currentIndex === 2 ? "PASS" : "FAIL");
  console.log();
}

// Run all tests
export function runAllTests() {
  testReplaceZeroToOne();
  testNoTransition();
  testHeadMovement();
  testAcceptStateHalting();
  testHistorySystem();
}

// Uncomment to run tests when this file is executed directly
runAllTests();
