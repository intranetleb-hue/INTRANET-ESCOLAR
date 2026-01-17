
import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import { Home, BarChart as BarChartIcon } from 'lucide-react';

// Static data for the chart
const data = [
  { name: 'Reprobados', value: 45, fill: '#ef4444' }, // red-500
  { name: 'Suficiente', value: 120, fill: '#f59e0b' }, // amber-500
  { name: 'Bueno', value: 250, fill: '#10b981' }, // emerald-500
  { name: 'Destacado', value: 85, fill: '#3b82f6' }, // blue-500
];

interface SimpleStatsChartProps {
    onHome: () => void;
}

const SimpleStatsChart: React.FC<SimpleStatsChartProps> = ({ onHome }) => {
    const [isLoading, setIsLoading] = useState(true);

    // Simulate data loading to ensure container is ready before rendering
    useEffect(() => {
        const timer = setTimeout(() => {
            setIsLoading(false);
        }, 500); // A small delay is enough

        return () => clearTimeout(timer);
    }, []);

    return (
        <div className="bg-white p-6 rounded-2xl shadow-lg animate-fade-in space-y-6">
            <div className="flex justify-between items-center">
                 <div className="flex items-center space-x-4">
                    <BarChartIcon className="w-10 h-10 text-liceo-blue" />
                    <div>
                        <h1 className="text-2xl font-bold text-liceo-blue">Gráfico Estadístico Simple</h1>
                        <p className="text-gray-500">Distribución de rendimiento de estudiantes.</p>
                    </div>
                </div>
                <button onClick={onHome} className="flex items-center space-x-2 text-liceo-blue hover:text-liceo-light-blue font-semibold transition-colors">
                    <Home size={18} />
                    <span>Volver al Panel</span>
                </button>
            </div>
            
            {/* 
              This is the container for the chart.
              - `position: relative` (the `relative` class) is crucial. It creates a positioning context
                for the ResponsiveContainer, which positions itself absolutely within this div.
              - A fixed height (`h-[350px]`) is applied to ensure the container has a defined size
                when the chart renders.
              - `min-w-0` is added as a good practice for flex/grid items to prevent overflow issues.
            */}
            <div className="relative w-full h-[350px] min-w-0">
                {isLoading ? (
                    <div className="absolute inset-0 flex items-center justify-center bg-gray-50/50 rounded-lg">
                        <p className="text-liceo-blue animate-pulse">Cargando gráfico...</p>
                    </div>
                ) : (
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                            data={data}
                            margin={{
                                top: 5,
                                right: 30,
                                left: 20,
                                bottom: 5,
                            }}
                        >
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" />
                            <YAxis />
                            <Tooltip
                                contentStyle={{ borderRadius: '0.5rem', border: '1px solid #e2e8f0' }}
                                labelStyle={{ color: '#003366', fontWeight: 'bold' }}
                            />
                            <Legend />
                            <Bar dataKey="value" name="Nº de Estudiantes">
                                {data.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.fill} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                )}
            </div>
        </div>
    );
};

export default SimpleStatsChart;
