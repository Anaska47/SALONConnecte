
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface ChartData {
  name: string;
  value: number;
}

interface CustomChartProps {
  data: ChartData[];
  title: string;
  dataKey: string;
  fillColor: string;
}

const CustomBarChart: React.FC<CustomChartProps> = ({ data, title, dataKey, fillColor }) => {
  return (
    <div>
      <h3 className="text-lg font-semibold text-gray-700 mb-4">{title}</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip formatter={(value: number) => `${value.toFixed(2)}€`} />
          <Legend />
          <Bar dataKey={dataKey} fill={fillColor} name={title} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default CustomBarChart;
