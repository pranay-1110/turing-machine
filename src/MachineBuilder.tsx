import React, { useState } from 'react';
import type { TuringMachine, TransitionFunction } from './turing-machine';

type MachineBuilderProps = {
  onBuild: (machine: TuringMachine, input: string) => void;
};
// Transition row type
type TransitionRow = {
  currentState: string;
  readSymbol: string;
  writeSymbol: string;
  move: 'L' | 'R' | 'S';
  nextState: string;
  id: string;
};

// Builder output type
type BuilderOutput = {
  machine: TuringMachine;
  input: string;
};

export const MachineBuilder: React.FC<MachineBuilderProps> = ({ onBuild }) => {
  // Form state
  const [states, setStates] = useState('q0,q_accept');
  const [inputAlphabet, setInputAlphabet] = useState('0,1');
  const [tapeAlphabet, setTapeAlphabet] = useState('0,1,_');
  const [blankSymbol, setBlankSymbol] = useState('_');
  const [startState, setStartState] = useState('q0');
  const [acceptState, setAcceptState] = useState('q_accept');
  const [rejectState, setRejectState] = useState('q_reject');
  const [inputString, setInputString] = useState('00101');
  const [transitions, setTransitions] = useState<TransitionRow[]>([
    {
      id: '1',
      currentState: 'q0',
      readSymbol: '0',
      writeSymbol: '1',
      move: 'R',
      nextState: 'q0'
    }
  ]);

  // Validation
  const validateInputs = (): string[] => {
    const errors: string[] = [];
    
    if (!states.trim()) errors.push('States are required');
    if (!inputAlphabet.trim()) errors.push('Input alphabet is required');
    if (!tapeAlphabet.trim()) errors.push('Tape alphabet is required');
    if (!blankSymbol.trim()) errors.push('Blank symbol is required');
    if (!startState.trim()) errors.push('Start state is required');
    if (!acceptState.trim()) errors.push('Accept state is required');
    if (!rejectState.trim()) errors.push('Reject state is required');
    
    const stateList = states.split(',').map(s => s.trim());
    if (!stateList.includes(startState)) errors.push('Start state must be in states list');
    if (!stateList.includes(acceptState)) errors.push('Accept state must be in states list');
    if (!stateList.includes(rejectState)) errors.push('Reject state must be in states list');
    
    return errors;
  };

  // Add transition
  const addTransition = () => {
    const newTransition: TransitionRow = {
      id: Date.now().toString(),
      currentState: '',
      readSymbol: '',
      writeSymbol: '',
      move: 'R',
      nextState: ''
    };
    setTransitions([...transitions, newTransition]);
  };

  // Remove transition
  const removeTransition = (id: string) => {
    setTransitions(transitions.filter(t => t.id !== id));
  };

  // Update transition
  const updateTransition = (id: string, field: keyof TransitionRow, value: any) => {
    setTransitions(transitions.map(t => 
      t.id === id ? { ...t, [field]: value } : t
    ));
  };

  // Build machine object
  const buildMachine = (): BuilderOutput | null => {
    const errors = validateInputs();
    if (errors.length > 0) {
      alert('Please fix validation errors:\n' + errors.join('\n'));
      return null;
    }

    const stateList = states.split(',').map(s => s.trim());
    const inputAlphaList = inputAlphabet.split(',').map(s => s.trim());
    const tapeAlphaList = tapeAlphabet.split(',').map(s => s.trim());

    const transitionFunction: TransitionFunction = {};
    transitions.forEach(t => {
      if (t.currentState && t.readSymbol) {
        const key = `${t.currentState},${t.readSymbol}`;
        transitionFunction[key] = {
          write: t.writeSymbol,
          move: t.move,
          nextState: t.nextState
        };
      }
    });

    const machine: TuringMachine = {
      states: stateList,
      inputAlphabet: inputAlphaList,
      tapeAlphabet: tapeAlphaList,
      blankSymbol,
      startState,
      acceptState,
      rejectState,
      transitions: transitionFunction
    };

    return { machine, input: inputString };
  };

  // Submit handler
  const handleSubmit = () => {
    const output = buildMachine();
    if (output && onBuild) {
      onBuild(output.machine, output.input);
    }
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>Turing Machine Builder</h2>
      
      {/* Basic Configuration */}
      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>Machine Configuration</h3>
        <div style={styles.formGrid}>
          <div style={styles.field}>
            <label style={styles.label}>States (comma-separated):</label>
            <input
              style={styles.input}
              value={states}
              onChange={(e) => setStates(e.target.value)}
              placeholder="q0,q_accept,q_reject"
            />
          </div>
          
          <div style={styles.field}>
            <label style={styles.label}>Input Alphabet:</label>
            <input
              style={styles.input}
              value={inputAlphabet}
              onChange={(e) => setInputAlphabet(e.target.value)}
              placeholder="0,1"
            />
          </div>
          
          <div style={styles.field}>
            <label style={styles.label}>Tape Alphabet:</label>
            <input
              style={styles.input}
              value={tapeAlphabet}
              onChange={(e) => setTapeAlphabet(e.target.value)}
              placeholder="0,1,_"
            />
          </div>
          
          <div style={styles.field}>
            <label style={styles.label}>Blank Symbol:</label>
            <input
              style={styles.input}
              value={blankSymbol}
              onChange={(e) => setBlankSymbol(e.target.value)}
              placeholder="_"
            />
          </div>
          
          <div style={styles.field}>
            <label style={styles.label}>Start State:</label>
            <input
              style={styles.input}
              value={startState}
              onChange={(e) => setStartState(e.target.value)}
              placeholder="q0"
            />
          </div>
          
          <div style={styles.field}>
            <label style={styles.label}>Accept State:</label>
            <input
              style={styles.input}
              value={acceptState}
              onChange={(e) => setAcceptState(e.target.value)}
              placeholder="q_accept"
            />
          </div>
          
          <div style={styles.field}>
            <label style={styles.label}>Reject State:</label>
            <input
              style={styles.input}
              value={rejectState}
              onChange={(e) => setRejectState(e.target.value)}
              placeholder="q_reject"
            />
          </div>
          
          <div style={styles.field}>
            <label style={styles.label}>Input String:</label>
            <input
              style={styles.input}
              value={inputString}
              onChange={(e) => setInputString(e.target.value)}
              placeholder="00101"
            />
          </div>
        </div>
      </div>

      {/* Transition Table */}
      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>Transition Table</h3>
        <div style={styles.transitionHeader}>
          <div style={styles.headerCell}>Current State</div>
          <div style={styles.headerCell}>Read Symbol</div>
          <div style={styles.headerCell}>Write Symbol</div>
          <div style={styles.headerCell}>Move</div>
          <div style={styles.headerCell}>Next State</div>
          <div style={styles.headerCell}>Actions</div>
        </div>
        
        {transitions.map((transition) => (
          <div key={transition.id} style={styles.transitionRow}>
            <div style={styles.cell}>
              <input
                style={styles.cellInput}
                value={transition.currentState}
                onChange={(e) => updateTransition(transition.id, 'currentState', e.target.value)}
                placeholder="q0"
              />
            </div>
            <div style={styles.cell}>
              <input
                style={styles.cellInput}
                value={transition.readSymbol}
                onChange={(e) => updateTransition(transition.id, 'readSymbol', e.target.value)}
                placeholder="0"
              />
            </div>
            <div style={styles.cell}>
              <input
                style={styles.cellInput}
                value={transition.writeSymbol}
                onChange={(e) => updateTransition(transition.id, 'writeSymbol', e.target.value)}
                placeholder="1"
              />
            </div>
            <div style={styles.cell}>
              <select
                style={styles.select}
                value={transition.move}
                onChange={(e) => updateTransition(transition.id, 'move', e.target.value)}
              >
                <option value="L">L (Left)</option>
                <option value="R">R (Right)</option>
                <option value="S">S (Stay)</option>
              </select>
            </div>
            <div style={styles.cell}>
              <input
                style={styles.cellInput}
                value={transition.nextState}
                onChange={(e) => updateTransition(transition.id, 'nextState', e.target.value)}
                placeholder="q1"
              />
            </div>
            <div style={styles.cell}>
              <button
                style={styles.removeButton}
                onClick={() => removeTransition(transition.id)}
              >
                Remove
              </button>
            </div>
          </div>
        ))}
        
        <button style={styles.addButton} onClick={addTransition}>
          + Add Transition
        </button>
      </div>

      {/* Submit Button */}
      <div style={styles.section}>
        <button style={styles.submitButton} onClick={handleSubmit}>
          Build Machine
        </button>
      </div>
    </div>
  );
};

// Styles
const styles = {
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '20px',
    fontFamily: 'Arial, sans-serif',
    backgroundColor: '#fafafa',
    minHeight: '100vh'
  },
  
  title: {
    textAlign: 'center' as const,
    color: '#333',
    marginBottom: '30px',
    fontSize: '2em'
  },
  
  section: {
    marginBottom: '30px',
    padding: '20px',
    backgroundColor: 'white',
    borderRadius: '8px',
    border: '1px solid #ddd'
  },
  
  sectionTitle: {
    color: '#555',
    marginBottom: '15px',
    fontSize: '1.2em'
  },
  
  formGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '15px'
  },
  
  field: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '5px'
  },
  
  label: {
    fontWeight: 'bold' as const,
    color: '#333',
    fontSize: '14px'
  },
  
  input: {
    padding: '10px',
    border: '1px solid #ccc',
    borderRadius: '4px',
    fontSize: '14px',
    fontFamily: 'monospace'
  },
  
  transitionHeader: {
    display: 'grid',
    gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr 1fr 100px',
    gap: '10px',
    marginBottom: '10px',
    padding: '10px',
    backgroundColor: '#f5f5f5',
    borderRadius: '4px',
    fontWeight: 'bold' as const
  },
  
  headerCell: {
    padding: '10px',
    backgroundColor: '#e9ecef',
    borderRadius: '4px',
    fontSize: '14px',
    fontWeight: 'bold' as const
  },
  
  transitionRow: {
    display: 'grid',
    gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr 1fr 100px',
    gap: '10px',
    padding: '10px',
    border: '1px solid #eee',
    borderRadius: '4px',
    alignItems: 'center'
  },
  
  cell: {
    padding: '5px'
  },
  
  cellInput: {
    width: '100%',
    padding: '8px',
    border: '1px solid #ddd',
    borderRadius: '4px',
    fontSize: '14px',
    fontFamily: 'monospace'
  },
  
  select: {
    width: '100%',
    padding: '8px',
    border: '1px solid #ddd',
    borderRadius: '4px',
    fontSize: '14px',
    fontFamily: 'monospace'
  },
  
  removeButton: {
    padding: '8px 12px',
    backgroundColor: '#dc3545',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '12px'
  },
  
  addButton: {
    padding: '12px 20px',
    backgroundColor: '#28a745',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '14px',
    marginTop: '15px'
  },
  
  submitButton: {
    padding: '15px 30px',
    backgroundColor: '#007bff',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '16px',
    fontWeight: 'bold' as const
  }
};
