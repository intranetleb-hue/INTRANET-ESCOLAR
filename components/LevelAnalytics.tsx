
import React from 'react';
import { LevelAnalyticsData } from '../types';
import { Users, Star, TrendingDown, Award } from 'lucide-react';
import LevelSubjectAveragesChart from './charts/LevelSubjectAveragesChart';

interface LevelAnalyticsProps {
    data: LevelAnalyticsData;
}

const StatCard: React.FC<{ icon: React.ReactNode, label: string, value: string | number, unit?: string, color: string }> = ({ icon, label, value, unit, color }) => (
    <div className="bg-white p-4 rounded-lg shadow-sm flex items-center space-x-3 border-l-4" style={{ borderColor: color }}>
        <div className="p-2 rounded-full" style={{ backgroundColor: `${color}1A` }}>
            {React.isValidElement(icon) ? React.cloneElement(icon as React.ReactElement<any>, { size: 24, color: color }) : icon}
        </div>
        <div>
            <p className="text-sm text-gray-600">{label}</p>
            <p className="text-2xl font-bold text-gray-800">{value}{unit && <span className="text-base font-medium">{unit}</span>}</p>
        </div>
    </div>
);

const LevelAnalytics: React.FC<LevelAnalyticsProps> = ({ data }) => {
    return (
        <div className="bg-gray-50 p-6 rounded-2xl shadow-md mb-8">
            <h3 className="text-2xl font-bold text-liceo-blue mb-4">{data.level}</h3>
            
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <StatCard icon={<Users />} label="N° de Estudiantes" value={data.studentCount} color="#0055A4" />
                <StatCard icon={<Star />} label="Promedio del Nivel" value={data.levelAverage.toFixed(1)} color="#DAA520" />
                <StatCard icon={<TrendingDown />} label="Alumnos con Prom. Rojo" value={data.failingPercentage.toFixed(1)} unit="%" color="#ef4444" />
                <StatCard icon={<Award />} label="Alumnos Destacados (Prom &ge; 6.0)" value={data.highAchieverPercentage.toFixed(1)} unit="%" color="#22c55e" />
            </div>

            <div className="bg-white p-4 rounded-lg shadow-sm">
                <h4 className="font-bold text-lg text-liceo-blue mb-4">Promedio del Nivel por Asignatura</h4>
                <div className="relative w-full h-[350px] min-w-0">
                    <LevelSubjectAveragesChart data={data.subjectAverages} />
                </div>
            </div>
        </div>
    );
};

export default LevelAnalytics;
