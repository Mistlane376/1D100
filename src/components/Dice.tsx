import { useState } from 'react';
const Q_Dice = [2, 4, 6, 8, 12, 16, 20, 100];

export default function Dice() {
    const [result, setResult] = useState<number | null>(null);
    const [sides, setSides] = useState(100);
    const [history, setHistory] = useState<number[]>([]);

    function handleRoll() {
        const roll = Math.floor(Math.random() * sides) + 1;
        setResult(roll);
        setHistory([roll, ...history]);
    }

    return (
        <div>
            {Q_Dice.map((n) => (
                <button key={n} onClick={() => setSides(n)}>D{n}</button>
            ))};
            <button onClick={() => handleRoll()}>点我掷骰</button>
            <p>{result === null ? "点击掷骰" : `点数为${result}`}</p>
            <p>已掷 {history.length} 次</p>
            <ul>
                {history.map((roll, i) => (
                    <li key={i}>{roll}</li>
                ))}
            </ul>
        </div>
    );
}