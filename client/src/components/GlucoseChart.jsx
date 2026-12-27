import { useEffect, useState } from "react";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import api from "../services/api.js";

export default function GlucoseChart({ date, onLogout }) {
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function fetchChartData() {
      try {
        setLoading(true);
        setError("");

        const { data } = await api.get("/readings", {
          signal: controller.signal,
        });

        // Get first day of selected month
        const startDate = date.slice(0, 7) + "-01";

        // Filter month-to-date readings
        const readings = data.readings.filter(
          (reading) =>
            reading.readingDate >= startDate &&
            reading.readingDate <= date
        );

        // Group readings by date
        const grouped = {};

        readings.forEach((reading) => {
          const day = reading.readingDate;

          if (!grouped[day]) {
            grouped[day] = [];
          }

          grouped[day].push(reading.glucoseMgDl);
        });

        // Calculate daily averages
        const formattedData = Object.keys(grouped)
          .sort()
          .map((day) => {
            const values = grouped[day];

            const total = values.reduce(
              (sum, value) => sum + value,
              0
            );

            return {
              day: Number(day.slice(8, 10)),
              date: day,
              average: Number(
                (total / values.length).toFixed(1)
              ),
            };
          });

        if (!controller.signal.aborted) {
          setChartData(formattedData);
        }
      } catch (err) {
        if (controller.signal.aborted) return;

        if (err.response?.status === 401) {
          return onLogout();
        }

        setError("Could not load glucose trends.");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchChartData();

    return () => controller.abort();
  }, [date, onLogout]);

  return (
    <section className="chart-card">
      <div className="chart-heading">
        <h2>Glucose trends</h2>
        <p>Daily average · Month to date</p>
      </div>

      {loading ? (
        <p role="status">Loading chart...</p>
      ) : error ? (
        <p role="alert">{error}</p>
      ) : chartData.length === 0 ? (
        <p>No readings available for this period.</p>
      ) : (
        <ResponsiveContainer width="100%" height={290}>
          <AreaChart
            data={chartData}
            margin={{
              top: 15,
              right: 15,
              left: 0,
              bottom: 10,
            }}
          >
            <defs>
              <linearGradient
                id="glucoseGradient"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="5%"
                  stopColor="#0d9488"
                  stopOpacity={0.3}
                />

                <stop
                  offset="95%"
                  stopColor="#0d9488"
                  stopOpacity={0.02}
                />
              </linearGradient>
            </defs>

            <CartesianGrid
              strokeDasharray="4 4"
              vertical={false}
              stroke="#e0ece9"
            />

            <XAxis
              dataKey="day"
              type="number"
              domain={[1, Math.max(2, Number(date.slice(8)))]}
              allowDecimals={false}
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#64748b", fontSize: 12 }}
            />

            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#64748b", fontSize: 12 }}
              width={45}
            />

            <Tooltip
              formatter={(value) => [
                `${value} mg/dL`,
                "Average",
              ]}
              labelFormatter={(day) => `Day ${day}`}
              contentStyle={{
                borderRadius: "12px",
                border: "1px solid #dcebe7",
                boxShadow: "0 4px 16px #00000010",
              }}
            />

            <Area
              type="monotone"
              dataKey="average"
              stroke="#087f70"
              strokeWidth={3}
              fill="url(#glucoseGradient)"
              dot={{
                r: 4,
                fill: "#087f70",
                stroke: "#ffffff",
                strokeWidth: 2,
              }}
              activeDot={{ r: 7 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </section>
  );
}