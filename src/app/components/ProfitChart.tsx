import React, { useState, useEffect } from "react";
import { Chart } from "react-google-charts";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

const ProfitChart = () => {
  // Default start date is the first day of the current year, end date is today
  const currentDate = new Date();
  const startOfYear = new Date(currentDate.getFullYear(), 0, 1); // January 1st of the current year

  const [startTime, setStartTime] = useState<Date | null>(startOfYear);
  const [endTime, setEndTime] = useState<Date | null>(currentDate);
  const [loading, setLoading] = useState(false);
  const [chartData, setChartData] = useState<[Date, number][]>([]);
  const [dateRange, setDateRange] = useState<{ start: Date | null; end: Date | null }>({
    start: startOfYear,
    end: currentDate,
  });

  const options = {
    title: "Profit Over Time",
    hAxis: {
      title: "Date",
      format: "yyyy-MM-dd",
      gridlines: {
        units: {
          days: { format: ["d"] },
        },
      },
      // Dynamically adjust the ticks based on the data range
      ticks: chartData.map(([date]) => date),
    },
    vAxis: { title: "Profit" },
    legend: { position: "bottom" },
  };

  const dataPoints: [Date, number][] = [];

  const fetchProfitData = async (start: Date | null, end: Date | null) => {
    if (!start || !end) return;

    setLoading(true);

    try {
      const response = await fetch(
        `/api/admin/transaction/profit?startTime=${start.toISOString()}&endTime=${end.toISOString()}`
      );

      if (!response.ok) throw new Error("Failed to fetch profit data");

      const result = await response.json();

      result.profitOvertime.forEach((element: { date: string; profit: number }) => {
        const date = new Date(element.date);
        const profit = element.profit;
        dataPoints.push([date, profit]);
      });

      setChartData(dataPoints);
      setDateRange({ start, end });
    } catch (error) {
      console.error("Error fetching profit data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (startTime && endTime) {
      fetchProfitData(startTime, endTime);
    }
  }, [startTime, endTime]);

  return (
    <div className="p-6 font-sans">
      <h1 className="text-2xl font-bold mb-4">Profit Over Time</h1>
      <div className="flex items-center gap-4 mb-6">
        <div className="flex flex-col">
          <label htmlFor="start-date" className="font-semibold mb-1">
            Start Date:
          </label>
          <DatePicker
            id="start-date"
            selected={startTime}
            onChange={(date) => setStartTime(date)}
            dateFormat="yyyy-MM-dd"
            placeholderText="Select start date"
            className="p-2 border-2 border-green-500 rounded-md text-lg focus:outline-none focus:ring focus:ring-green-300"
          />
        </div>
        <div className="flex flex-col">
          <label htmlFor="end-date" className="font-semibold mb-1">
            End Date:
          </label>
          <DatePicker
            id="end-date"
            selected={endTime}
            onChange={(date) => setEndTime(date)}
            dateFormat="yyyy-MM-dd"
            placeholderText="Select end date"
            className="p-2 border-2 border-blue-500 rounded-md text-lg focus:outline-none focus:ring focus:ring-blue-300"
          />
        </div>
      </div>
      {loading ? (
        <p className="text-gray-500">Loading chart...</p>
      ) : (
        <Chart
          chartType="LineChart"
          width="100%"
          height="400px"
          columns={[
            { type: "date", label: "Day" },
            { type: "number", label: "Profit" },
          ]}
          rows={chartData}
          options={options}
        />
      )}
    </div>
  );
};

export default ProfitChart;
