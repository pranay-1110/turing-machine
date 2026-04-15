import type { TuringMachine, TransitionFunction, TransitionValue } from './turing-machine';

// Input data type for machine building
interface MachineInputData {
  states: string;
  inputAlphabet: string;
  tapeAlphabet: string;
  blankSymbol: string;
  startState: string;
  acceptState: string;
  rejectState: string;
  transitions: Array<{
    currentState: string;
    readSymbol: string;
    writeSymbol: string;
    move: 'L' | 'R' | 'S';
    nextState: string;
  }>;
}

/**
 * Convert user input into a valid TuringMachine
 * @param inputData - Raw machine data from user input
 * @returns Validated TuringMachine object
 * @throws Error if input is invalid
 */
export function buildMachine(inputData: MachineInputData): TuringMachine {
  // 1. Convert comma-separated strings → arrays
  const states = inputData.states
    .split(',')
    .map(s => s.trim())
    .filter(s => s.length > 0);

  const inputAlphabet = inputData.inputAlphabet
    .split(',')
    .map(s => s.trim())
    .filter(s => s.length > 0);

  const tapeAlphabet = inputData.tapeAlphabet
    .split(',')
    .map(s => s.trim())
    .filter(s => s.length > 0);

  // 2. Validate basic requirements
  if (states.length === 0) {
    throw new Error('At least one state is required');
  }

  if (inputAlphabet.length === 0) {
    throw new Error('Input alphabet cannot be empty');
  }

  if (tapeAlphabet.length === 0) {
    throw new Error('Tape alphabet cannot be empty');
  }

  if (!inputData.blankSymbol || inputData.blankSymbol.length !== 1) {
    throw new Error('Blank symbol must be exactly one character');
  }

  if (!inputData.startState) {
    throw new Error('Start state is required');
  }

  if (!inputData.acceptState) {
    throw new Error('Accept state is required');
  }

  if (!inputData.rejectState) {
    throw new Error('Reject state is required');
  }

  // 3. Validate state consistency
  if (!states.includes(inputData.startState)) {
    throw new Error(`Start state '${inputData.startState}' must be in states list`);
  }

  if (!states.includes(inputData.acceptState)) {
    throw new Error(`Accept state '${inputData.acceptState}' must be in states list`);
  }

  if (!states.includes(inputData.rejectState)) {
    throw new Error(`Reject state '${inputData.rejectState}' must be in states list`);
  }

  if (inputData.acceptState === inputData.rejectState) {
    throw new Error('Accept and reject states must be different');
  }

  // 4. Validate symbol consistency
  for (const symbol of inputAlphabet) {
    if (!tapeAlphabet.includes(symbol)) {
      throw new Error(`Input symbol '${symbol}' must be in tape alphabet`);
    }
  }

  if (!tapeAlphabet.includes(inputData.blankSymbol)) {
    throw new Error(`Blank symbol '${inputData.blankSymbol}' must be in tape alphabet`);
  }

  // 5. Build transition map
  const transitionFunction: TransitionFunction = {};
  const transitionKeys = new Set<string>();

  for (const transition of inputData.transitions) {
    // Validate transition data
    if (!transition.currentState) {
      throw new Error('Transition current state is required');
    }

    if (!transition.readSymbol) {
      throw new Error('Transition read symbol is required');
    }

    if (!transition.writeSymbol) {
      throw new Error('Transition write symbol is required');
    }

    if (!transition.nextState) {
      throw new Error('Transition next state is required');
    }

    // Validate transition references
    if (!states.includes(transition.currentState)) {
      throw new Error(`Transition current state '${transition.currentState}' must be in states list`);
    }

    if (!states.includes(transition.nextState)) {
      throw new Error(`Transition next state '${transition.nextState}' must be in states list`);
    }

    if (!tapeAlphabet.includes(transition.readSymbol)) {
      throw new Error(`Transition read symbol '${transition.readSymbol}' must be in tape alphabet`);
    }

    if (!tapeAlphabet.includes(transition.writeSymbol)) {
      throw new Error(`Transition write symbol '${transition.writeSymbol}' must be in tape alphabet`);
    }

    // Build transition key and check for duplicates
    const key = `${transition.currentState},${transition.readSymbol}`;
    
    if (transitionKeys.has(key)) {
      throw new Error(`Duplicate transition found for state '${transition.currentState}' reading symbol '${transition.readSymbol}'`);
    }

    transitionKeys.add(key);

    // Add to transition function
    const transitionValue: TransitionValue = {
      write: transition.writeSymbol,
      move: transition.move,
      nextState: transition.nextState
    };

    transitionFunction[key] = transitionValue;
  }

  // 6. Build final machine object
  const machine: TuringMachine = {
    states,
    inputAlphabet,
    tapeAlphabet,
    blankSymbol: inputData.blankSymbol,
    startState: inputData.startState,
    acceptState: inputData.acceptState,
    rejectState: inputData.rejectState,
    transitions: transitionFunction
  };

  return machine;
}

/**
 * Helper function to validate machine completeness
 * @param machine - TuringMachine to validate
 * @returns Array of validation warnings
 */
export function validateMachine(machine: TuringMachine): string[] {
  const warnings: string[] = [];

  // Check for unreachable states (simplified check)
  const reachableStates = new Set([machine.startState]);
  let changed = true;

  while (changed) {
    changed = false;
    for (const [key, transition] of Object.entries(machine.transitions)) {
      const [currentState] = key.split(',');
      if (reachableStates.has(currentState)) {
        if (!reachableStates.has(transition.nextState)) {
          reachableStates.add(transition.nextState);
          changed = true;
        }
      }
    }
  }

  // Find unreachable states
  for (const state of machine.states) {
    if (!reachableStates.has(state) && state !== machine.acceptState && state !== machine.rejectState) {
      warnings.push(`State '${state}' may be unreachable`);
    }
  }

  // Check for missing transitions
  for (const state of machine.states) {
    for (const symbol of machine.tapeAlphabet) {
      const key = `${state},${symbol}`;
      if (!machine.transitions[key]) {
        warnings.push(`Missing transition for state '${state}' reading symbol '${symbol}'`);
      }
    }
  }

  return warnings;
}
