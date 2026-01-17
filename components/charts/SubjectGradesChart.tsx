
import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Cell, ReferenceLine, ResponsiveContainer } from 'recharts';
import { SubjectGrade } from '../../types';

interface SubjectGradesChartProps {
    subjects: SubjectGrade[];
}

const SubjectGradesChart: React.FC<SubjectGradesChartProps> = ({ subjects }) => {
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => setIsClient(true), 100);
        return () => clearTimeout(timer);
    }, []);
    
    if (!subjects || subjects.length === 0) {
        return (
            <div className="flex items-center justify-center h-full text-center text-gray-500">
                No hay datos de calificaciones para mostrar en el gráfico.
            </div>
        );
    }

    if (!isClient) {
        return <div className="flex items-center justify-center h-full text-center text-gray-500 animate-pulse">Cargando gráfico...</div>;
    }

    const getColor = (grade: number) => {
        if (grade < 4.0) return '#ef4444'; // red-500
        if (grade < 5.0) return '#DAA520'; // liceo-gold
        return '#0055A4'; // liceo-light-blue
    };

    return (
        <ResponsiveContainer width="100%" height="100%">
            <BarChart data={subjects} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <XAxis type="number" domain={[1, 7]} ticks={[1, 2, 3, 4, 5, 6, 7]} />
                <YAxis type="category" dataKey="name" width={80} tick={{ fontSize: 12 }} interval={0} />
                <Tooltip 
                    cursor={{ fill: 'rgba(240, 242, 245, 0.5)' }}
                    formatter={(value: number) => [value.toFixed(1), 'Nota']}
                    labelStyle={{ color: '#003366', fontWeight: 'bold' }}
                />
                <ReferenceLine x={4.0} stroke="#dc2626" strokeDasharray="3 3" strokeWidth={2} />
                <Bar dataKey="finalGrade" name="Nota Final" barSize={20}>
                    {subjects.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={getColor(entry.finalGrade)} />
                    ))}
                </Bar>
            </BarChart>
        </ResponsiveContainer>
    );
};

export default SubjectGradesChart;