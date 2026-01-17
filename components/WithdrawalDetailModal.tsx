

import React, { useMemo } from 'react';
import { X, UserX, ListChecks, Users, Download } from 'lucide-react';
import { Student } from '../types';

declare const jspdf: any;

interface WithdrawalDetailModalProps {
    isOpen: boolean;
    onClose: () => void;
    students: Student[];
}

type GroupedStudents = {
    [level: string]: {
        [course: string]: Student[];
    };
};

const WithdrawalDetailModal: React.FC<WithdrawalDetailModalProps> = ({ isOpen, onClose, students }) => {
    if (!isOpen) return null;

    const groupedByLevelAndCourse = useMemo<GroupedStudents>(() => {
        // FIX: Explicitly type acc in reduce to avoid 'Untyped function calls' error.
        return students.reduce((acc: GroupedStudents, student) => {
            const lastSpaceIndex = student.course.lastIndexOf(' ');
            const level = lastSpaceIndex > 0 ? student.course.substring(0, lastSpaceIndex) : 'Nivel no especificado';
            const course = student.course;

            if (!acc[level]) {
                acc[level] = {};
            }
            if (!acc[level][course]) {
                acc[level][course] = [];
            }
            acc[level][course].push(student);
            return acc;
        }, {});
    }, [students]);

    const levelOrder = ["7° Básico", "8° Básico", "1° Medio", "2° Medio", "3° Medio", "4° Medio", "1 Nivel", "2 Nivel"];
    const sortedLevels = Object.keys(groupedByLevelAndCourse).sort((a, b) => {
        const indexA = levelOrder.indexOf(a);
        const indexB = levelOrder.indexOf(b);
        if (indexA !== -1 && indexB !== -1) return indexA - indexB;
        if (indexA !== -1) return -1;
        if (indexB !== -1) return 1;
        return a.localeCompare(b);
    });

    const handleDownloadPDF = () => {
        const { jsPDF } = jspdf;
        const doc = new jsPDF();

        // Title
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(18);
        doc.setTextColor('#003366');
        doc.text('Reporte de Estudiantes Retirados', 14, 22);

        // Sub-header with date
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(11);
        doc.setTextColor('#333333');
        const dateStr = `Generado el: ${new Date().toLocaleDateString('es-CL')}`;
        doc.text(dateStr, 14, 30);
        doc.text(`Total Retiros: ${students.length}`, 195, 30, { align: 'right' });

        // Summary Table
        const summaryBody = sortedLevels.flatMap(level => {
            // FIX: Cast Object.values to Student[][] to fix 'unknown' and 'length' property errors.
            const levelTotal = (Object.values(groupedByLevelAndCourse[level]) as Student[][]).reduce((sum, studentsInCourse) => sum + studentsInCourse.length, 0);
            const courseRows: any[][] = Object.entries(groupedByLevelAndCourse[level]).map(([course, courseStudents]) => [
                '', // Placeholder for level
                course,
                // FIX: Cast courseStudents to fix 'unknown' property error.
                (courseStudents as Student[]).length.toString()
            ]);
            // Add level name to the first row of its group
            if (courseRows.length > 0) {
                 courseRows[0][0] = level;
            } else {
                 return [[level, 'Sin retiros en cursos', '0']];
            }
             courseRows.push([{ content: `Total ${level}`, colSpan: 2, styles: { halign: 'right', fontStyle: 'bold' } }, { content: levelTotal, styles: { fontStyle: 'bold' } }]);

            return courseRows;
        });

        doc.autoTable({
            head: [['Resumen de Retiros por Nivel y Curso']],
            startY: 40,
            theme: 'grid',
            headStyles: { fillColor: '#003366' },
        });

        doc.autoTable({
            head: [['Nivel', 'Curso', 'N° Retirados']],
            body: summaryBody,
            startY: doc.autoTable.previous.finalY,
            theme: 'striped',
            headStyles: { fillColor: '#0055A4' },
            didDrawCell: (data: any) => {
                if (data.row.raw[0] && (data.row.raw[0] as any).content && (data.row.raw[0] as any).content.toString().startsWith('Total')) {
                    doc.setFillColor(240, 242, 245);
                }
            },
        });

        // Detailed List Table
        const detailBody = students.map(s => [
            s.name,
            s.rut,
            s.course,
            s.withdrawalDate ? new Date(s.withdrawalDate).toLocaleDateString('es-CL') : 'N/A'
        ]);

        doc.autoTable({
            head: [['Listado Detallado de Estudiantes']],
            startY: doc.autoTable.previous.finalY + 10,
            theme: 'grid',
            headStyles: { fillColor: '#003366' },
        });

        doc.autoTable({
            head: [['Nombre Completo', 'RUT', 'Curso', 'Fecha de Retiro']],
            body: detailBody,
            startY: doc.autoTable.previous.finalY,
            theme: 'striped',
            headStyles: { fillColor: '#0055A4' },
        });

        doc.save(`reporte_retiros_${new Date().toISOString().slice(0, 10)}.pdf`);
    };

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in" onClick={onClose}>
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl p-6 sm:p-8 m-4 transform transition-all" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-start mb-6">
                    <div className="flex items-center space-x-4">
                        <div>
                            <h2 className="text-2xl font-bold text-liceo-blue">Detalle de Estudiantes Retirados</h2>
                            <p className="text-gray-600">Total de Retiros a la fecha: <span className="font-bold">{students.length}</span></p>
                        </div>
                        <button 
                            onClick={handleDownloadPDF} 
                            className="bg-liceo-blue text-white p-2 rounded-full hover:bg-liceo-light-blue transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                            title="Descargar reporte en PDF"
                            disabled={students.length === 0}
                        >
                            <Download size={20} />
                        </button>
                    </div>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-2 rounded-full hover:bg-gray-100 transition-colors">
                        <X size={24} />
                    </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                     {students.length > 0 ? (
                        <>
                            {/* Columna Izquierda: Resumen */}
                            <div className="max-h-[60vh] overflow-y-auto pr-2 sm:pr-4 border-r-0 lg:border-r lg:border-gray-200">
                                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                                    <h3 className="text-lg font-bold text-liceo-blue mb-3 flex items-center"><ListChecks className="w-5 h-5 mr-2"/>Resumen de Retiros</h3>
                                    <div className="space-y-4">
                                        {sortedLevels.map(level => {
                                            // FIX: Cast Object.values to Student[][] to fix 'length' property error.
                                            const levelTotal = (Object.values(groupedByLevelAndCourse[level]) as Student[][]).reduce((sum, studentsInCourse) => sum + studentsInCourse.length, 0);
                                            return (
                                                <div key={level}>
                                                    <div className="flex justify-between items-center bg-gray-200 p-2 rounded-t-md">
                                                        <h4 className="font-bold text-liceo-blue">{level}</h4>
                                                        <span className="font-bold text-liceo-blue bg-white px-2 py-0.5 rounded-full text-sm">Total: {levelTotal}</span>
                                                    </div>
                                                    <div className="border border-t-0 border-gray-200 rounded-b-md p-2 space-y-1">
                                                        {Object.entries(groupedByLevelAndCourse[level]).map(([course, courseStudents]) => (
                                                            <div key={course} className="flex justify-between text-sm text-gray-700 px-1">
                                                                <span>{course}</span>
                                                                {/* FIX: Cast courseStudents to fix 'length' property error. */}
                                                                <span className="font-semibold">{(courseStudents as Student[]).length} retirado(s)</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )
                                        })}
                                    </div>
                                </div>
                            </div>
                            
                            {/* Columna Derecha: Listado Detallado */}
                            <div className="max-h-[60vh] overflow-y-auto pr-2 sm:pr-4">
                                <h3 className="text-lg font-bold text-liceo-blue mb-3 flex items-center"><Users className="w-5 h-5 mr-2"/>Listado Detallado</h3>
                                <div className="space-y-6">
                                {sortedLevels.map(level => (
                                    <div key={level}>
                                        <h4 className="font-semibold text-gray-800 border-b border-gray-300 pb-1 mb-3">{level}</h4>
                                        {Object.entries(groupedByLevelAndCourse[level]).map(([course, courseStudents]) => (
                                            <div key={course} className="mb-4 pl-2">
                                                {/* FIX: Cast courseStudents to fix 'length' property error. */}
                                                <p className="text-sm font-semibold text-gray-600 mb-2">{course} ({(courseStudents as Student[]).length} retirados)</p>
                                                <ul className="space-y-2">
                                                    {/* FIX: Cast courseStudents to fix 'map' property error. */}
                                                    {(courseStudents as Student[]).map(student => (
                                                        <li key={student.id} className="flex items-center p-2 bg-gray-50 rounded-md">
                                                            <UserX className="w-5 h-5 text-red-500 mr-3 flex-shrink-0" />
                                                            <div className="flex-grow">
                                                                <p className="font-medium text-gray-800">{student.name}</p>
                                                                <div className="flex justify-between items-center">
                                                                    <p className="text-xs text-gray-500">RUT: {student.rut}</p>
                                                                    {student.withdrawalDate && (
                                                                        <p className="text-xs text-red-700 font-semibold">
                                                                            Retiro: {new Date(student.withdrawalDate).toLocaleDateString('es-CL')}
                                                                        </p>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        ))}
                                    </div>
                                ))}
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="text-center py-10 lg:col-span-2">
                            <p className="text-gray-500">No hay estudiantes retirados registrados.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default WithdrawalDetailModal;
