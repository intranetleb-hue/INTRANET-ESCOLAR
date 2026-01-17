
import React from 'react';
import { X, Download, ArrowRight } from 'lucide-react';
import { CourseChange } from '../types';

declare const jspdf: any;

interface CourseChangesModalProps {
    isOpen: boolean;
    onClose: () => void;
    changes: CourseChange[];
    schoolYear: number;
}

const CourseChangesModal: React.FC<CourseChangesModalProps> = ({ isOpen, onClose, changes, schoolYear }) => {
    if (!isOpen) return null;

    const handleDownloadPDF = () => {
        const { jsPDF } = jspdf;
        const doc = new jsPDF();

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(18);
        doc.setTextColor('#003366');
        doc.text(`Reporte de Cambios de Curso ${schoolYear}`, 14, 22);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(11);
        doc.setTextColor('#333333');
        const dateStr = `Generado el: ${new Date().toLocaleDateString('es-CL')}`;
        doc.text(dateStr, 14, 30);
        doc.text(`Total Cambios: ${changes.length}`, 195, 30, { align: 'right' });
        
        const tableBody = changes.map(change => [
            change.studentName,
            change.studentRut,
            change.fromCourse,
            change.toCourse,
            new Date(change.changeDate).toLocaleDateString('es-CL'),
        ]);

        doc.autoTable({
            head: [['Nombre Estudiante', 'RUT', 'Curso Anterior', 'Curso Nuevo', 'Fecha del Cambio']],
            body: tableBody,
            startY: 40,
            theme: 'grid',
            headStyles: { fillColor: '#0055A4' },
        });

        doc.save(`reporte_cambios_curso_${schoolYear}_${new Date().toISOString().slice(0, 10)}.pdf`);
    };

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in" onClick={onClose}>
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl p-6 sm:p-8 m-4 transform transition-all" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-start mb-6">
                    <div className="flex items-center space-x-4">
                        <div>
                            <h2 className="text-2xl font-bold text-liceo-blue">Detalle de Cambios de Curso</h2>
                            <p className="text-gray-600">Total de cambios en el año: <span className="font-bold">{changes.length}</span></p>
                        </div>
                        <button 
                            onClick={handleDownloadPDF} 
                            className="bg-liceo-blue text-white p-2 rounded-full hover:bg-liceo-light-blue transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                            title="Descargar reporte en PDF"
                            disabled={changes.length === 0}
                        >
                            <Download size={20} />
                        </button>
                    </div>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-2 rounded-full hover:bg-gray-100 transition-colors">
                        <X size={24} />
                    </button>
                </div>

                <div className="max-h-[60vh] overflow-y-auto pr-2 sm:pr-4">
                    {changes.length > 0 ? (
                        <table className="w-full table-fixed border-collapse text-sm">
                            <thead className="sticky top-0 bg-white z-10 shadow-sm">
                                <tr>
                                    <th className="p-3 w-2/5 text-left font-semibold text-liceo-blue border-b-2 border-liceo-blue">Estudiante</th>
                                    <th className="p-3 w-1/5 text-center font-semibold text-liceo-blue border-b-2 border-liceo-blue">Cambio Realizado</th>
                                    <th className="p-3 w-1/5 text-left font-semibold text-liceo-blue border-b-2 border-liceo-blue">Fecha</th>
                                </tr>
                            </thead>
                            <tbody>
                                {changes.map(change => (
                                    <tr key={change.studentId} className="border-b border-gray-200 hover:bg-gray-50">
                                        <td className="p-3">
                                            <p className="font-semibold text-gray-700">{change.studentName}</p>
                                            <p className="text-xs text-gray-500">{change.studentRut}</p>
                                        </td>
                                        <td className="p-3 text-center">
                                            <div className="flex items-center justify-center space-x-2">
                                                <span className="bg-red-100 text-red-800 px-2 py-1 rounded-full text-xs font-medium">{change.fromCourse}</span>
                                                <ArrowRight size={16} className="text-gray-400 flex-shrink-0" />
                                                <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-medium">{change.toCourse}</span>
                                            </div>
                                        </td>
                                        <td className="p-3 text-gray-600">{new Date(change.changeDate).toLocaleDateString('es-CL')}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <div className="text-center py-10">
                            <p className="text-gray-500">No se han registrado cambios de curso este año.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CourseChangesModal;
