
import React from 'react';
import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Tooltip, Legend } from 'recharts';
import { SubjectGrade } from '../../types';

interface AcademicRadarChartProps {
    data: SubjectGrade[];
}

const AcademicRadarChart: React.FC<AcademicRadarChartProps> = ({ data }) => {
    if (!data || data.length === 0) {
        return (
            <div className="flex items-center justify-center h-full text-center text-gray-500">
                No hay datos de calificaciones para mostrar en el gráfico.
            </div>
        );
    }

    const chartData = data.map(subject => ({
        subject: subject.name,
        grade: subject.finalGrade,
    }));

    return (
        <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="80%" data={chartData}>
                <PolarGrid />
                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 12 }} />
                <PolarRadiusAxis angle={30} domain={[1, 7]} />
                <Tooltip 
                    formatter={(value: number) => [value.toFixed(1), 'Promedio']}
                    labelStyle={{ color: '#003366', fontWeight: 'bold' }}
                />
                <Legend />
                <Radar 
                    name="Promedio Nivel" 
                    dataKey="grade" 
                    stroke="#0055A4" 
                    fill="#0055A4" 
                    fillOpacity={0.6} 
                />
            </RadarChart>
        </ResponsiveContainer>
    );
};

export default AcademicRadarChart;
