import "../components/TransactionsTable/TransactionsTable.css";

export const MonthRangeControls = ({ startOffset, onChange }) => {
    const handleOlder = () => {
        onChange(startOffset + 3); // go 3 months further back
    };

    const handleNewer = () => {
        onChange(Math.max(startOffset - 3, 0)); // move forward, but not past current
    };

    return (
        <div>
            <button onClick={handleOlder} disabled={startOffset >= 10}>
                &larr;
            </button>
            <span style={{ margin: "0 15px" }}>
                Showing months {startOffset} – {startOffset + 2} ago
            </span>
            <button onClick={handleNewer} disabled={startOffset === 1}>
                &rarr;
            </button>
        </div>
    );
};
