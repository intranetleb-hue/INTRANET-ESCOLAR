
import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, Legend, ResponsiveContainer } from 'recharts';
import { AttendanceRecord } from '../../types';

interface AttendanceChartProps {
    attendance: AttendanceRecord[];
}

const AttendanceChart: React.FC<AttendanceChartProps> = ({ attendance }) => {
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => setIsClient(true), 100);
        return () => clearTimeout(timer);
    }, []);

    if (!attendance || attendance.length === 0) {
        return (
            <div className="flex items-center justify-center h-full text-center text-gray-500">
                No hay datos de asistencia para mostrar.
            </div>
        );
    }

    if (!isClient) {
        return <div className="flex items-center justify-center h-full text-center text-gray-500 animate-pulse">Cargando gráfico...</div>;
    }
    
    return (
        <ResponsiveContainer width="100%" height="100%">
            <LineChart data={attendance} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis domain={[70, 100]} unit="%" />
                <Tooltip formatter={(value: number) => `${value}%`} />
                <Legend />
                <Line type="monotone" dataKey="percentage" name="Asistencia" stroke="#0055A4" strokeWidth={2} activeDot={{ r: 8 }} />
            </LineChart>
        </ResponsiveContainer>
    );
};

export default AttendanceChart;