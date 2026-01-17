
import React from 'react';
import { Student, CourseChange } from '../types';
import { Download, CheckCircle, UserX, ArrowRightLeft } from 'lucide-react';
import { generateCourseListPdf } from '../utils/pdfGenerator';

interface CourseViewProps {
    courseName: string;
    students: Student[];
    courseChanges: CourseChange[];
}

const CourseView: React.FC<CourseViewProps> = ({ courseName, students, courseChanges }) => {
    
    const handleDownload = () => {
        generateCourseListPdf(students, courseName, courseChanges);
    };

    if (students.length === 0) {
        return <p className="text-gray-500 text-center">No se encontraron estudiantes para este curso.</p>;
    }

    return (
        <div className="animate-fade-in">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-3">
                <h2 className="text-xl font-bold text-liceo-blue">Listado del Curso: <span className="text-liceo-light-blue">{courseName}</span></h2>
                <button
                    onClick={handleDownload}
                    className="bg-liceo-blue hover:bg-liceo-light-blue text-white font-bold py-2 px-4 rounded-lg flex items-center space-x-2 transition-colors self-end sm:self-center"
                >
                    <Download size={18} />
                    <span>Descargar PDF</span>
                </button>
            </div>
            <div className="space-y-3">
                {students.map(student => {
                    let statusElement;
                    const changeInfo = courseChanges.find(c => c.studentId === student.id && c.fromCourse.toLowerCase() === courseName.toLowerCase().trim());

                    if (changeInfo) {
                        statusElement = (
                            <div className="flex items-center space-x-2 text-sm text-yellow-800 bg-yellow-100 px-2 py-1 rounded-full">
                                <ArrowRightLeft size={16} />
                                <span>Cambiado a {changeInfo.toCourse} el {new Date(changeInfo.changeDate).toLocaleDateString('es-CL')}</span>
                            </div>
                        );
                    } else if (student.status === 'retirado') {
                        statusElement = (
                             <div className="flex items-center space-x-2 text-sm text-red-800 bg-red-100 px-2 py-1 rounded-full">
                                <UserX size={16} />
                                <span>Retirado el {student.withdrawalDate ? new Date(student.withdrawalDate).toLocaleDateString('es-CL') : 'N/A'}</span>
                            </div>
                        );
                    } else {
                         statusElement = (
                             <div className="flex items-center space-x-2 text-sm text-green-800 bg-green-100 px-2 py-1 rounded-full">
                                <CheckCircle size={16} />
                                <span>Activo en el curso</span>
                            </div>
                        );
                    }
                    
                    return (
                        <div key={student.id} className="flex flex-col sm:flex-row items-start sm:items-center p-3 bg-gray-50 rounded-lg gap-2">
                           <div className="flex-grow">
                                <p className="font-bold text-lg text-black">{student.name}</p>
                                <p className="text-sm text-gray-600">RUT: {student.rut}</p>
                           </div>
                           <div className="flex-shrink-0">
                                {statusElement}
                           </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default CourseView;
