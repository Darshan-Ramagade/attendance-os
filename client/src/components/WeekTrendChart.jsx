import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export default function WeekTrendChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={200}>
      <LineChart data={data}>
        <XAxis dataKey="date" tick={{ fontSize: 12 }} stroke="currentColor" className="text-ink-muted" />
        <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} stroke="currentColor" className="text-ink-muted" />
        <Tooltip />
        <Line type="monotone" dataKey="percentage" stroke="#2E4374" strokeWidth={2} dot={{ r: 3 }} />
      </LineChart>
    </ResponsiveContainer>
  );
}