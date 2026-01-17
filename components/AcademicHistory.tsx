
import React, { useState, useMemo } from 'react';
import { AcademicRecord } from '../types';
import SubjectGradesChart from './charts/SubjectGradesChart';
import SubjectEvolutionHeatmap from './charts/SubjectEvolutionHeatmap';

interface AcademicHistoryProps {
    academicHistory: AcademicRecord[];
}

const AcademicHistory: React.FC<AcademicHistoryProps> = ({ academicHistory }) => {
    const [selectedYear, setSelectedYear] = useState(academicHistory[academicHistory.length - 1]?.year || new Date().getFullYear());

    const selectedRecord = academicHistory.find(record => record.year === selectedYear);

    const getGradeIndicatorColor = (grade: number) => {
        if (grade < 4.0) return 'bg-red-500';
        if (grade < 5.0) return 'bg-yellow-400';
        return 'bg-green-500';
    };
    
    const getGradeTextColor = (grade: number) => {
        if (grade < 4.0) return 'text-red-600 font-bold';
        if (grade >= 6.0) return 'text-green-700 font-bold';
        return 'text-gray-800';
    };

    const yearAverage = useMemo(() => {
        if (!selectedRecord) return 0;
        const total = selectedRecord.subjects.reduce((sum, subject) => sum + subject.finalGrade, 0);
        const average = total / selectedRecord.subjects.length;
        return average ? average.toFixed(1) : 'N/A';
    }, [selectedRecord]);

    return (
        <div className="space-y-8 animate-fade-in">
            {/* Vista por año */}
            <div className="p-4 bg-gray-50 rounded-lg">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
                    <h3 className="text-xl font-bold text-liceo-blue mb-2 sm:mb-0">Historial Académico por Año</h3>
                    <div className="flex items-center space-x-3">
                        <select
                            value={selectedYear}
                            onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                            className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-liceo-light-blue"
                        >
                            {academicHistory.map(record => (
                                <option key={record.year} value={record.year}>{record.level} ({record.year})</option>
                            )).reverse()}
                        </select>
                    </div>
                </div>

                {selectedRecord ? (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* Columna de Calificaciones */}
                        <div className="bg-white p-4 rounded-lg shadow-sm">
                            <h4 className="font-bold text-lg text-liceo-blue mb-4">Calificaciones Finales</h4>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead className="border-b-2 border-gray-200">
                                        <tr>
                                            <th className="pb-2 font-semibold text-gray-600">Asignatura</th>
                                            <th className="pb-2 font-semibold text-gray-600 text-right">Nota Final</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {selectedRecord.subjects.map(subject => (
                                            <tr key={subject.name} className="border-b border-gray-100">
                                                <td className="py-3 pr-4 text-gray-800">{subject.name}</td>
                                                <td className={`py-3 text-right ${getGradeTextColor(subject.finalGrade)}`}>
                                                    <div className="flex items-center justify-end">
                                                        <span className={`w-2.5 h-2.5 rounded-full mr-2 ${getGradeIndicatorColor(subject.finalGrade)}`}></span>
                                                        {subject.finalGrade.toFixed(1)}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                    <tfoot className="border-t-2 border-gray-300">
                                        <tr>
                                            <td className="pt-3 font-bold text-liceo-blue text-right">Promedio General:</td>
                                            <td className="pt-3 font-bold text-xl text-liceo-blue text-right">{yearAverage}</td>
                                        </tr>
                                    </tfoot>
                                </table>
                            </div>
                        </div>
                        {/* Columna de Gráfico */}
                        <div className="bg-white p-4 rounded-lg shadow-sm">
                            <h4 className="font-bold text-lg text-liceo-blue mb-4">Rendimiento por Asignatura</h4>
                            <div className="relative w-full h-[350px] min-w-0">
                                <SubjectGradesChart subjects={selectedRecord.subjects} />
                            </div>
                        </div>
                    </div>
                ) : (
                    <p className="text-center text-gray-500 py-10">No hay datos académicos para el año seleccionado.</p>
                )}
            </div>
            
            {/* Vista de Evolución */}
            <div className="p-4 bg-gray-50 rounded-lg">
                 <h3 className="text-xl font-bold text-liceo-blue mb-4">Rendimiento Histórico por Asignatura</h3>
                 <div className="bg-white p-4 rounded-lg shadow-sm">
                    <SubjectEvolutionHeatmap academicHistory={academicHistory} />
                 </div>
            </div>
        </div>
    );
};

export default AcademicHistory;
