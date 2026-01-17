
import React from 'react';
import { Student } from '../types';

interface StudentListProps {
    students: Student[];
    onSelectStudent: (student: Student) => void;
}

const StudentList: React.FC<StudentListProps> = ({ students, onSelectStudent }) => {
    if (students.length === 0) {
        return <p className="text-gray-500 text-center">No se encontraron estudiantes.</p>;
    }

    return (
        <div className="space-y-3">
            {students.map(student => (
                <div
                    key={student.id}
                    onClick={() => onSelectStudent(student)}
                    className="group flex items-center p-3 bg-gray-50 hover:bg-liceo-light-blue rounded-lg cursor-pointer transition-colors duration-200"
                >
                    <div className="flex-grow">
                        <p className="font-bold text-lg text-black group-hover:text-liceo-gold transition-colors">{student.name}</p>
                        <p className="text-sm text-black group-hover:text-white transition-colors">RUT: {student.rut}</p>
                    </div>
                    <span className="text-sm font-medium bg-liceo-gold text-liceo-blue px-3 py-1 rounded-full group-hover:bg-white group-hover:text-liceo-blue transition-colors">{student.course}</span>
                </div>
            ))}
        </div>
    );
};

export default StudentList;
