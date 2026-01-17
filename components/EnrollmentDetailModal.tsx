
import React from 'react';
import { X, Download } from 'lucide-react';
import { daySchoolStructure, nightSchoolStructure } from '../data/schoolStructure';

declare const jspdf: any;

interface EnrollmentBreakdown {
    [level: string]: {
        courses: { [course: string]: number };
        total: number;
    };
}

interface EnrollmentDetailModalProps {
    isOpen: boolean;
    onClose: () => void;
    breakdown: EnrollmentBreakdown;
}

const EnrollmentDetailModal: React.FC<EnrollmentDetailModalProps> = ({ isOpen, onClose, breakdown }) => {
    if (!isOpen) return null;

    // FIX: Cast Object.values results to fix 'Property total does not exist on type unknown' error.
    const totalStudents = (Object.values(breakdown) as EnrollmentBreakdown[string][]).reduce((sum, level) => sum + level.total, 0);

    const calculateTotalForStructure = (structure: { [level: string]: string[] }) => {
        return Object.keys(structure).reduce((sum, level) => {
            return sum + (breakdown[level]?.total || 0);
        }, 0);
    };

    const daySchoolTotal = calculateTotalForStructure(daySchoolStructure);
    const nightSchoolTotal = calculateTotalForStructure(nightSchoolStructure);

    const handleDownloadPDF = () => {
        const { jsPDF } = jspdf;
        const doc = new jsPDF();

        // Title
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(18);
        doc.setTextColor('#003366');
        doc.text('Reporte de Desglose de Matrícula', 14, 22);

        // Sub-header with date
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(11);
        doc.setTextColor('#333333');
        const dateStr = `Generado el: ${new Date().toLocaleDateString('es-CL')}`;
        doc.text(dateStr, 14, 30);
        doc.text(`Total Estudiantes: ${totalStudents}`, 195, 30, { align: 'right' });
        
        const tableBody: any[] = [];

        // Day shift section
        tableBody.push([{ content: 'Jornada Diurna', colSpan: 3, styles: { halign: 'center', fillColor: '#E5E7EB', fontStyle: 'bold' } }]);
        Object.entries(daySchoolStructure).forEach(([level, courses]) => {
            const levelData = breakdown[level] || { courses: {}, total: 0 };
            courses.forEach((courseLetter, index) => {
                tableBody.push([
                    index === 0 ? level : '',
                    `Curso ${courseLetter}`,
                    levelData.courses[courseLetter] || 0,
                ]);
            });
             if (courses.length > 0 && levelData.total > 0) {
                 tableBody.push([{content: `Total ${level}`, colSpan: 2, styles: {halign: 'right', fontStyle: 'italic'}}, {content: levelData.total, styles: {fontStyle: 'bold'}}]);
            }
        });
        tableBody.push([{ content: 'Total Jornada Diurna', colSpan: 2, styles: { halign: 'right', fontStyle: 'bold', fillColor: '#D1D5DB' } }, { content: daySchoolTotal, styles: { fontStyle: 'bold', fillColor: '#D1D5DB' } }]);

        // Night shift section
        tableBody.push([{ content: 'Jornada Nocturna', colSpan: 3, styles: { halign: 'center', fillColor: '#E5E7EB', fontStyle: 'bold' } }]);
        Object.entries(nightSchoolStructure).forEach(([level, courses]) => {
            const levelData = breakdown[level] || { courses: {}, total: 0 };
            courses.forEach((courseLetter, index) => {
                tableBody.push([
                    index === 0 ? level : '',
                    `Curso ${courseLetter}`,
                    levelData.courses[courseLetter] || 0,
                ]);
            });
            if (courses.length > 0 && levelData.total > 0) {
                 tableBody.push([{content: `Total ${level}`, colSpan: 2, styles: {halign: 'right', fontStyle: 'italic'}}, {content: levelData.total, styles: {fontStyle: 'bold'}}]);
            }
        });
        tableBody.push([{ content: 'Total Jornada Nocturna', colSpan: 2, styles: { halign: 'right', fontStyle: 'bold', fillColor: '#D1D5DB' } }, { content: nightSchoolTotal, styles: { fontStyle: 'bold', fillColor: '#D1D5DB' } }]);

        doc.autoTable({
            head: [['Nivel', 'Curso', 'N° Estudiantes']],
            body: tableBody,
            startY: 40,
            theme: 'grid',
            headStyles: { fillColor: '#0055A4' },
        });

        // Grand Total
        doc.autoTable({
            body: [[{ content: 'Total General', colSpan: 2, styles: { halign: 'right', fontStyle: 'bold', fontSize: 12 } }, { content: totalStudents, styles: { fontStyle: 'bold', fontSize: 12 } }]],
            startY: doc.autoTable.previous.finalY,
            theme: 'grid',
            styles: { fillColor: '#003366', textColor: '#FFFFFF' }
        });


        doc.save(`reporte_matricula_${new Date().toISOString().slice(0, 10)}.pdf`);
    };


    const renderLevelRows = (structure: { [level: string]: string[] }) => {
        return Object.entries(structure).map(([level, courses]) => {
            const levelData = breakdown[level] || { courses: {}, total: 0 };
            return (
                <tr key={level} className="border-b border-gray-200">
                    <td className="p-3 font-semibold text-gray-700 align-top">{level}</td>
                    <td className="p-3">
                        <div className="flex flex-col gap-1">
                            {courses.map(courseLetter => (
                                <div key={courseLetter} className="flex justify-between items-center text-gray-700 bg-gray-50 hover:bg-gray-200 px-2 py-1 rounded-md text-xs transition-colors">
                                    <span>Curso {courseLetter}</span>
                                    <span className="font-bold text-liceo-blue ml-2">{levelData.courses[courseLetter] || 0}</span>
                                </div>
                            ))}
                        </div>
                    </td>
                    <td className="p-3 text-center font-bold text-lg text-liceo-light-blue align-top">{levelData.total}</td>
                </tr>
            );
        });
    }

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in" onClick={onClose}>
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl p-6 sm:p-8 m-4 transform transition-all" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-start mb-6">
                    <div className="flex items-center space-x-4">
                        <div>
                            <h2 className="text-2xl font-bold text-liceo-blue">Desglose de Matrícula Actual</h2>
                            <p className="text-gray-600">Total de Estudiantes: <span className="font-bold">{totalStudents}</span></p>
                        </div>
                        <button 
                            onClick={handleDownloadPDF} 
                            className="bg-liceo-blue text-white p-2 rounded-full hover:bg-liceo-light-blue transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                            title="Descargar reporte en PDF"
                            disabled={totalStudents === 0}
                        >
                            <Download size={20} />
                        </button>
                    </div>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-2 rounded-full hover:bg-gray-100 transition-colors">
                        <X size={24} />
                    </button>
                </div>

                <div className="max-h-[60vh] overflow-y-auto pr-2 sm:pr-4">
                    <table className="w-full table-auto border-collapse text-sm">
                        <thead className="sticky top-0 bg-white z-10">
                            <tr>
                                <th className="p-3 text-left font-semibold text-liceo-blue border-b-2 border-liceo-blue">Nivel</th>
                                <th className="p-3 text-left font-semibold text-liceo-blue border-b-2 border-liceo-blue">Cursos</th>
                                <th className="p-3 text-center font-semibold text-liceo-blue border-b-2 border-liceo-blue w-24">Total Nivel</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr className="bg-gray-200">
                                <th colSpan={3} className="p-2 text-left font-semibold text-liceo-blue">Jornada Diurna</th>
                            </tr>
                            {renderLevelRows(daySchoolStructure)}
                            <tr className="bg-gray-100 font-bold border-b-2 border-gray-300">
                                <td colSpan={2} className="p-3 text-right text-liceo-blue">Total Jornada Diurna</td>
                                <td className="p-3 text-center text-lg text-liceo-blue">{daySchoolTotal}</td>
                            </tr>
                            <tr className="bg-gray-200">
                                <th colSpan={3} className="p-2 text-left font-semibold text-liceo-blue">Jornada Nocturna</th>
                            </tr>
                            {renderLevelRows(nightSchoolStructure)}
                             <tr className="bg-gray-100 font-bold">
                                <td colSpan={2} className="p-3 text-right text-liceo-blue">Total Jornada Nocturna</td>
                                <td className="p-3 text-center text-lg text-liceo-blue">{nightSchoolTotal}</td>
                            </tr>
                        </tbody>
                        <tfoot className="sticky bottom-0 bg-white z-10">
                             <tr className="bg-liceo-blue text-white font-bold border-t-2 border-liceo-gold">
                                <td colSpan={2} className="p-3 text-right text-base">Total General de Estudiantes</td>
                                <td className="p-3 text-center text-xl">{totalStudents}</td>
                            </tr>
                        </tfoot>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default EnrollmentDetailModal;
