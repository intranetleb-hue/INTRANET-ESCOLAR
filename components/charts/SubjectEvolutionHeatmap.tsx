
import React, { useMemo } from 'react';
import { AcademicRecord } from '../../types';

interface SubjectEvolutionHeatmapProps {
    academicHistory: AcademicRecord[];
}

const getGradeColorClass = (grade: number | undefined): string => {
    if (grade === undefined) {
        return 'bg-gray-100 text-gray-400';
    }
    if (grade < 4.0) {
        return 'bg-red-100 text-red-800 font-bold';
    }
    if (grade < 5.0) {
        return 'bg-yellow-100 text-yellow-800 font-semibold';
    }
    if (grade < 6.0) {
        return 'bg-green-100 text-green-800';
    }
    return 'bg-green-200 text-green-900 font-bold';
};


const SubjectEvolutionHeatmap: React.FC<SubjectEvolutionHeatmapProps> = ({ academicHistory }) => {
    
    const { years, subjects, gridData } = useMemo(() => {
        if (!academicHistory || academicHistory.length === 0) {
            return { years: [], subjects: [], gridData: new Map() };
        }

        // FIX: Specify types for sort comparison to fix arithmetic operation errors.
        const allYears = Array.from(new Set(academicHistory.map(r => r.year))).sort((a: number, b: number) => a - b);
        const allSubjects = Array.from(new Set(academicHistory.flatMap(r => r.subjects.map(s => s.name)))).sort();
        
        const grid = new Map<string, Map<number, number>>();

        academicHistory.forEach(record => {
            record.subjects.forEach(subject => {
                if (!grid.has(subject.name)) {
                    grid.set(subject.name, new Map());
                }
                grid.get(subject.name)!.set(record.year, subject.finalGrade);
            });
        });
        
        return { years: allYears, subjects: allSubjects, gridData: grid };
    }, [academicHistory]);

    if (subjects.length === 0) {
        return <div className="flex items-center justify-center h-[350px] text-center text-gray-500">No hay datos históricos para mostrar.</div>;
    }

    return (
        <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
                <thead>
                    <tr className="bg-gray-50">
                        <th className="p-3 text-left font-semibold text-liceo-blue border-b-2 border-liceo-blue sticky left-0 bg-gray-50 z-10">Asignatura</th>
                        {years.map(year => (
                            <th key={year} className="p-3 font-semibold text-liceo-blue border-b-2 border-liceo-blue text-center">{year}</th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {subjects.map(subject => (
                        <tr key={subject} className="border-b border-gray-200 hover:bg-gray-50">
                            <td className="p-3 font-medium text-gray-800 sticky left-0 bg-white hover:bg-gray-50 z-10">{subject}</td>
                            {years.map(year => {
                                const grade = gridData.get(subject)?.get(year);
                                return (
                                    <td key={year} className={`p-3 text-center transition-colors ${getGradeColorClass(grade)}`}>
                                        {grade ? grade.toFixed(1) : '-'}
                                    </td>
                                );
                            })}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default SubjectEvolutionHeatmap;
