import React, { useEffect, useState } from "react";
import type { MachineConfig } from "./turing-machine";

// ================= CELL =================

const TapeCell: React.FC<{
  index: number;
  currentSymbol: string;
  previousSymbol: string;
  isHead: boolean;
}> = ({ index, currentSymbol, previousSymbol, isHead }) => {
  const [showOld, setShowOld] = useState(false);

  useEffect(() => {
    if (previousSymbol !== currentSymbol) {
      setShowOld(true);

      const t = setTimeout(() => {
        setShowOld(false);
      }, 500);

      return () => clearTimeout(t);
    }
  }, [currentSymbol, previousSymbol]);

  return (
    <div style={styles.cellContainer}>
      {isHead && <div style={styles.headPointer}>▼</div>}

      <div
        style={{
          ...styles.cell,
          ...(isHead ? styles.headCell : {}),
          ...(showOld ? styles.writingCell : {}),
        }}
      >
        {/* CURRENT SYMBOL (always correct) */}
        <span style={styles.symbolBase}>{currentSymbol}</span>

        {/* OLD SYMBOL (fade out) */}
        {showOld && (
          <span style={styles.symbolFade}>{previousSymbol}</span>
        )}

        <div style={styles.index}>{index}</div>
      </div>
    </div>
  );
};

// ================= HELPERS =================

function getVisibleCells(
  config: MachineConfig,
  previousConfig: MachineConfig | undefined,
  windowSize: number,
  blankSymbol: string
) {
  const cells = [];

  for (let i = config.head - windowSize; i <= config.head + windowSize; i++) {
    cells.push({
      index: i,
      currentSymbol: config.tape[i] ?? blankSymbol,
      previousSymbol: previousConfig?.tape[i] ?? blankSymbol,
      isHead: i === config.head,
    });
  }

  return cells;
}

// ================= MAIN =================

type TapeViewProps = {
  config: MachineConfig;
  previousConfig?: MachineConfig;
  windowSize?: number;
};

export const TapeView: React.FC<TapeViewProps> = ({
  config,
  previousConfig,
  windowSize = 10,
}) => {
  const cells = getVisibleCells(config, previousConfig, windowSize, "_");

  return (
    <div style={styles.tapeWrapper}>
      <div style={styles.tapeRow}>
        {cells.map((cell) => (
          <TapeCell
            key={cell.index}
            index={cell.index}
            currentSymbol={cell.currentSymbol}
            previousSymbol={cell.previousSymbol}
            isHead={cell.isHead}
          />
        ))}
      </div>
    </div>
  );
};

// ================= STYLES =================

// Replace ONLY styles with this

const styles = {
  tapeWrapper: {
    display: "flex",
    justifyContent: "center" as const,
    padding: "30px 10px",
    background: "#fafafa",
    borderRadius: "12px",
  },

  tapeRow: {
    display: "flex",
    alignItems: "center" as const,
    gap: "8px",
  },

  cellContainer: {
    display: "flex",
    flexDirection: "column" as const,
    alignItems: "center" as const,
  },

  headPointer: {
    fontSize: "14px",
    color: "red",
    marginBottom: "2px",
  },

  cell: {
    width: "52px",
    height: "60px",
    border: "2px solid #ccc",
    borderRadius: "8px",
    display: "flex",
    alignItems: "center" as const,
    justifyContent: "center" as const,
    background: "white",
    position: "relative" as const,
    transition: "all 0.3s ease",
  },

  headCell: {
    background: "#ffeb3b",
    transform: "scale(1.1)",
  },

  writingCell: {
    transform: "scale(1.2)",
    background: "#e6ffe6",
  },

  symbolBase: {
    position: "absolute" as const,
    fontSize: "18px",
    fontWeight: "bold" as const,
  },

  symbolFade: {
    position: "absolute" as const,
    fontSize: "18px",
    fontWeight: "bold" as const,
    animation: "fadeOut 0.4s forwards",
  },

  index: {
    position: "absolute" as const,
    bottom: "2px",
    fontSize: "10px",
  },
};