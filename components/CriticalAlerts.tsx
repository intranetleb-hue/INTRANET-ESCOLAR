
import React from 'react';
import { Student } from '../types';
import { Siren, Lock } from 'lucide-react';

interface CriticalAlertsProps {
    students: Student[];
}

const CriticalAlerts: React.FC<CriticalAlertsProps> = ({ students }) => {
    const aulaSeguraStudents = students.filter(s => s.aulaSegura);
    const cierreAnticipadoStudents = students.filter(s => s.cierreAnticipado);

    if (aulaSeguraStudents.length === 0 && cierreAnticipadoStudents.length === 0) {
        return null;
    }

    return (
        <div className="space-y-4">
            {aulaSeguraStudents.length > 0 && (
                <div role="alert" className="bg-orange-100 border-l-4 border-orange-500 text-orange-800 p-4 rounded-r-lg shadow-md animate-fade-in">
                    <div className="flex items-start space-x-3">
                        <Siren className="w-6 h-6 text-orange-600 flex-shrink-0 mt-0.5" />
                        <div>
                            <h2 className="font-bold text-base mb-1">Alerta Administrativa: Aula Segura</h2>
                            <p className="text-sm font-medium mb-2">
                                Los siguientes estudiantes tienen aplicada la medida de Aula Segura. <strong>NO RETIRAR DEL SIGE MINEDUC.</strong>
                            </p>
                            <ul className="list-disc list-inside space-y-1 text-sm">
                                {aulaSeguraStudents.map(student => (
                                    <li key={student.id}>
                                        <span className="font-semibold">{student.name}</span> ({student.course})
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
            )}
            {cierreAnticipadoStudents.length > 0 && (
                <div role="alert" className="bg-purple-100 border-l-4 border-purple-500 text-purple-800 p-4 rounded-r-lg shadow-md animate-fade-in">
                    <div className="flex items-start space-x-3">
                        <Lock className="w-6 h-6 text-purple-600 flex-shrink-0 mt-0.5" />
                        <div>
                            <h2 className="font-bold text-base mb-1">Alerta Administrativa: Cierre Anticipado</h2>
                            <p className="text-sm font-medium mb-2">
                                Los siguientes estudiantes tienen Cierre Anticipado de Año Escolar. <strong>NO RETIRAR DEL SIGE MINEDUC.</strong>
                            </p>
                            <ul className="list-disc list-inside space-y-1 text-sm">
                                {cierreAnticipadoStudents.map(student => (
                                    <li key={student.id}>
                                        <span className="font-semibold">{student.name}</span> ({student.course})
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CriticalAlerts;