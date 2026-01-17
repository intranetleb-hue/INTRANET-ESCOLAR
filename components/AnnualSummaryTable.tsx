
import React from 'react';
import { AnnualSummaryData } from '../types';
import { Download, FileText, FileSpreadsheet, ListOrdered, CheckCircle } from 'lucide-react';
// FIX: Added missing imports for PDF and Excel generation functions.
import { generateAnnualSummaryPDF } from '../utils/pdfGenerator';
import { generateAnnualSummaryExcel } from '../utils/excelGenerator';

interface AnnualSummaryTableProps {
    summaryData: AnnualSummaryData;
    year: number;
}

const AnnualSummaryTable: React.FC<AnnualSummaryTableProps> = ({ summaryData, year }) => {
    
    const getGradeColor = (grade: number | string) => {
        if (typeof grade !== 'number') return 'text-gray-500';
        if (grade < 4.0) return 'text-red-600 font-bold';
        if (grade < 5.0) return 'text-yellow-600';
        return 'text-gray-800';
    };
    
    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-liceo-blue flex items-center">
                        <ListOrdered className="w-7 h-7 mr-3 text-liceo-light-blue" />
                        Cuadro Anual de Calificaciones - {year}
                    </h2>
                     <p className="text-green-600 flex items-center text-sm mt-1">
                        <CheckCircle className="w-4 h-4 mr-1.5" />
                        Archivos procesados y combinados correctamente.
                    </p>
                </div>
                <div className="flex items-center space-x-2 self-end md:self-center">
                     <button
                        onClick={() => generateAnnualSummaryPDF(summaryData, year)}
                        className="bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-3 rounded-lg flex items-center space-x-2 transition-colors text-sm"
                    >
                        <FileText size={16} />
                        <span>PDF</span>
                    </button>
                    <button
                        onClick={() => generateAnnualSummaryExcel(summaryData, year)}
                        className="bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-3 rounded-lg flex items-center space-x-2 transition-colors text-sm"
                    >
                        <FileSpreadsheet size={16} />
                        <span>Excel</span>
                    </button>
                </div>
            </div>

            <div className="space-y-8">
                {summaryData.courses.map(course => (
                    <div key={course.name} className="overflow-x-auto">
                        <h3 className="text-lg font-bold text-liceo-blue mb-2 bg-gray-100 p-2 rounded-t-lg">{course.name}</h3>
                        <table className="w-full border-collapse text-xs">
                            <thead className="bg-gray-50">
                                <tr className="text-left text-gray-600">
                                    <th className="p-2 border font-semibold sticky left-0 bg-gray-100 z-10 w-48">Estudiante</th>
                                    <th className="p-2 border font-semibold w-24">RUT</th>
                                    {summaryData.allSubjects.map(subject => (
                                        <th key={subject} className="p-2 border font-semibold min-w-[80px] text-center">{subject}</th>
                                    ))}
                                    <th className="p-2 border font-semibold bg-gray-100 min-w-[80px] text-center">Promedio</th>
                                </tr>
                            </thead>
                            <tbody>
                                {course.students.map(student => (
                                    <tr key={student.rut} className="border-b hover:bg-gray-50">
                                        <td className="p-2 border font-medium text-gray-800 sticky left-0 bg-white hover:bg-gray-50 z-10">{student.name}</td>
                                        <td className="p-2 border text-gray-600">{student.rut}</td>
                                        {summaryData.allSubjects.map(subject => (
                                            <td key={subject} className={`p-2 border text-center ${getGradeColor(student.grades[subject])}`}>
                                                {student.grades[subject] || '-'}
                                            </td>
                                        ))}
                                        <td className={`p-2 border text-center font-bold ${getGradeColor(student.average)} bg-gray-50`}>
                                            {student.average}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default AnnualSummaryTable;
