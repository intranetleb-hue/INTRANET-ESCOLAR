
import React, { useMemo, useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, Legend, ReferenceLine, ResponsiveContainer } from 'recharts';
import { AcademicRecord } from '../../types';

interface AcademicEvolutionChartProps {
    academicHistory: AcademicRecord[];
}

const AcademicEvolutionChart: React.FC<AcademicEvolutionChartProps> = ({ academicHistory }) => {
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => setIsClient(true), 100);
        return () => clearTimeout(timer);
    }, []);

    const approvedYearsData = useMemo(() => {
        return academicHistory
            .map(record => {
                const total = record.subjects.reduce((sum, subject) => sum + subject.finalGrade, 0);
                const average = record.subjects.length > 0 ? total / record.subjects.length : 0;
                return {
                    year: record.year,
                    promedio: parseFloat(average.toFixed(1))
                };
            })
            .filter(record => record.promedio >= 4.0)
            .sort((a, b) => a.year - b.year);
    }, [academicHistory]);

    if (approvedYearsData.length < 1) {
        return <div className="flex items-center justify-center h-full text-center text-gray-500">No hay suficientes datos de años aprobados para mostrar una evolución.</div>;
    }

    if (!isClient) {
        return <div className="flex items-center justify-center h-full text-center text-gray-500 animate-pulse">Cargando gráfico...</div>;
    }

    return (
        <ResponsiveContainer width="100%" height="100%">
            <LineChart data={approvedYearsData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="year" />
                <YAxis domain={[4, 7]} width={30}/>
                <Tooltip 
                    formatter={(value: number) => [value.toFixed(1), 'Promedio']}
                    labelStyle={{ color: '#003366', fontWeight: 'bold' }}
                />
                <Legend />
                <ReferenceLine y={4.0} label={{ value: "Aprobación", position: "insideTopLeft", fill: "#dc2626", fontSize: 10 }} stroke="#dc2626" strokeDasharray="3 3" />
                <Line type="monotone" dataKey="promedio" name="Promedio General" stroke="#0055A4" strokeWidth={3} activeDot={{ r: 8 }} />
            </LineChart>
        </ResponsiveContainer>
    );
};

export default AcademicEvolutionChart;