
import React, { useMemo } from 'react';
import { X, Users, UserPlus, PieChart, AlertTriangle, CheckCircle, Download } from 'lucide-react';
import { Student } from '../types';
import { daySchoolStructure, nightSchoolStructure } from '../data/schoolStructure';

declare const jspdf: any;

interface AvailableSpotsModalProps {
    isOpen: boolean;
    onClose: () => void;
    students: Student[];
}

const MAX_CAPACITY_PER_COURSE = 33;
const MIN_ENROLLMENT_FOR_2026 = 30;

const SummaryCard: React.FC<{ icon: React.ReactNode; title: string; value: number }> = ({ icon, title, value }) => (
    <div className="bg-gray-50 p-4 rounded-lg flex items-center space-x-3">
        {icon}
        <div>
            <p className="text-sm text-gray-600">{title}</p>
            <p className="text-2xl font-bold text-liceo-blue">{value}</p>
        </div>
    </div>
);

const AvailableSpotsModal: React.FC<AvailableSpotsModalProps> = ({ isOpen, onClose, students }) => {

    const enrollmentByCourse = useMemo(() => {
        return students.reduce((acc, student) => {
            acc[student.course] = (acc[student.course] || 0) + 1;
            return acc;
        }, {} as { [course: string]: number });
    }, [students]);

    const allCourses = useMemo(() => {
        const dayCourses = Object.entries(daySchoolStructure).flatMap(([level, courses]) => courses.map(c => `${level} ${c}`));
        const nightCourses = Object.entries(nightSchoolStructure).flatMap(([level, courses]) => courses.map(c => `${level} ${c}`));
        return [...dayCourses, ...nightCourses];
    }, []);

    const totalCapacity = allCourses.length * MAX_CAPACITY_PER_COURSE;
    const currentEnrollment = students.length;
    const availableSpots = totalCapacity - currentEnrollment;

    if (!isOpen) return null;
    
    const handleDownloadPDF = () => {
        const { jsPDF } = jspdf;
        const doc = new jsPDF();
        
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(18);
        doc.setTextColor('#003366');
        doc.text('Reporte de Cupos Disponibles', 14, 22);
        
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(11);
        doc.setTextColor('#333333');
        const dateStr = `Generado el: ${new Date().toLocaleDateString('es-CL')}`;
        doc.text(dateStr, 14, 30);

        const summary = [
            ['Capacidad Total', totalCapacity],
            ['Matrícula Actual', currentEnrollment],
            ['Cupos Disponibles', availableSpots],
        ];
        doc.autoTable({
            body: summary,
            startY: 35,
            theme: 'plain',
            styles: { fontSize: 11, cellPadding: 2 },
            columnStyles: { 0: { fontStyle: 'bold' } }
        });
        
        const tableBody = allCourses.map(course => {
            const enrolled = enrollmentByCourse[course] || 0;
            const available = MAX_CAPACITY_PER_COURSE - enrolled;
            const status = enrolled < MIN_ENROLLMENT_FOR_2026 ? `Bajo el mínimo (${MIN_ENROLLMENT_FOR_2026})` : 'Óptimo';
            return [course, `${enrolled} / ${MAX_CAPACITY_PER_COURSE}`, available, status];
        });

        doc.autoTable({
            head: [['Curso', 'Matrícula', 'Cupos Libres', 'Estado para 2026']],
            body: tableBody,
            startY: doc.autoTable.previous.finalY + 5,
            theme: 'grid',
            headStyles: { fillColor: '#0055A4' },
            willDrawCell: (data) => {
                if (data.column.index === 3 && data.cell.section === 'body') {
                    if (data.cell.text[0].includes('Bajo')) {
                        doc.setTextColor(192, 57, 43); // red
                    } else {
                         doc.setTextColor(39, 174, 96); // green
                    }
                }
            },
            didDrawCell: () => {
                doc.setTextColor(44, 62, 80); // Reset to default color
            }
        });

        doc.save(`reporte_cupos_${new Date().toISOString().slice(0, 10)}.pdf`);
    };

    const renderLevelRows = (structure: { [level: string]: string[] }) => {
        return Object.entries(structure).map(([level, courses]) => (
            <React.Fragment key={level}>
                <tr className="bg-gray-100">
                    <th colSpan={4} className="p-2 text-left font-semibold text-liceo-blue">{level}</th>
                </tr>
                {courses.map(courseLetter => {
                    const courseName = `${level} ${courseLetter}`;
                    const enrolled = enrollmentByCourse[courseName] || 0;
                    const spots = MAX_CAPACITY_PER_COURSE - enrolled;
                    const percentage = (enrolled / MAX_CAPACITY_PER_COURSE) * 100;
                    const isBelowMin = enrolled < MIN_ENROLLMENT_FOR_2026;

                    return (
                        <tr key={courseName} className="border-b border-gray-200 hover:bg-gray-50">
                            <td className="p-3 font-semibold text-gray-700">{courseName}</td>
                            <td className="p-3">
                                <div className="flex items-center">
                                    <span className="font-bold text-liceo-blue w-12">{enrolled} / {MAX_CAPACITY_PER_COURSE}</span>
                                    <div className="w-full bg-gray-200 rounded-full h-2.5 ml-2">
                                        <div 
                                            className={`h-2.5 rounded-full ${percentage > 90 ? 'bg-red-500' : percentage > 75 ? 'bg-yellow-400' : 'bg-green-500'}`}
                                            style={{ width: `${percentage}%` }}
                                        ></div>
                                    </div>
                                </div>
                            </td>
                            <td className="p-3 text-center font-bold text-lg text-blue-600">{spots}</td>
                            <td className="p-3">
                                {isBelowMin ? (
                                    <div className="flex items-center text-red-600 text-xs">
                                        <AlertTriangle size={14} className="mr-1.5"/>
                                        <span>Riesgo de no apertura 2026</span>
                                    </div>
                                ) : (
                                    <div className="flex items-center text-green-600 text-xs">
                                        <CheckCircle size={14} className="mr-1.5"/>
                                        <span>Óptimo para apertura</span>
                                    </div>
                                )}
                            </td>
                        </tr>
                    );
                })}
            </React.Fragment>
        ));
    };

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in" onClick={onClose}>
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl p-6 sm:p-8 m-4 transform transition-all" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-start mb-4">
                     <div>
                        <h2 className="text-2xl font-bold text-liceo-blue">Gestión de Cupos Disponibles</h2>
                        <p className="text-gray-600">Estado actual de la matrícula por curso y proyección para 2026.</p>
                     </div>
                     <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-2 rounded-full hover:bg-gray-100 transition-colors">
                        <X size={24} />
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                    <SummaryCard icon={<PieChart className="w-8 h-8 text-liceo-light-blue" />} title="Capacidad Total" value={totalCapacity} />
                    <SummaryCard icon={<Users className="w-8 h-8 text-green-500" />} title="Matrícula Actual" value={currentEnrollment} />
                    <SummaryCard icon={<UserPlus className="w-8 h-8 text-blue-500" />} title="Cupos Disponibles" value={availableSpots} />
                    <button 
                        onClick={handleDownloadPDF} 
                        className="w-full bg-liceo-blue hover:bg-liceo-light-blue text-white font-bold rounded-lg flex flex-col items-center justify-center space-y-1 transition-colors"
                    >
                        <Download size={24}/>
                        <span className="text-sm">Descargar PDF</span>
                    </button>
                </div>

                <div className="max-h-[50vh] overflow-y-auto pr-2 sm:pr-4">
                    <table className="w-full table-auto border-collapse text-sm">
                         <thead className="sticky top-0 bg-white z-10 shadow-sm">
                            <tr>
                                <th className="p-3 text-left font-semibold text-liceo-blue border-b-2 border-liceo-blue w-1/4">Curso</th>
                                <th className="p-3 text-left font-semibold text-liceo-blue border-b-2 border-liceo-blue w-1/3">Matrícula</th>
                                <th className="p-3 text-center font-semibold text-liceo-blue border-b-2 border-liceo-blue">Cupos Libres</th>
                                <th className="p-3 text-left font-semibold text-liceo-blue border-b-2 border-liceo-blue">Estado 2026</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr className="bg-gray-200">
                                <th colSpan={4} className="p-2 text-center font-bold text-liceo-blue">Jornada Diurna</th>
                            </tr>
                            {renderLevelRows(daySchoolStructure)}
                            <tr className="bg-gray-200">
                                <th colSpan={4} className="p-2 text-center font-bold text-liceo-blue">Jornada Nocturna</th>
                            </tr>
                            {renderLevelRows(nightSchoolStructure)}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AvailableSpotsModal;
