
import React, { useState, useMemo } from 'react';
import { Justificativo } from '../types';
import { FileText, PlusCircle, Calendar as CalendarIcon, MessageSquare, HeartPulse } from 'lucide-react';

interface MedicalJustificationsProps {
    initialJustificativos: Justificativo[];
}

const motivosJustificativo = [
    "Enfermedad común (resfrío, gripe)",
    "Control médico / Examen",
    "Licencia médica (enfermedad prolongada)",
    "Accidente / Lesión",
    "Salud mental (psicólogo, psiquiatra)",
    "Situación familiar médica",
    "Otro"
];

const MedicalJustifications: React.FC<MedicalJustificationsProps> = ({ initialJustificativos }) => {
    const [justificativos, setJustificativos] = useState<Justificativo[]>(initialJustificativos);
    const [newDate, setNewDate] = useState('');
    const [newReason, setNewReason] = useState('');
    const [newLicenseDays, setNewLicenseDays] = useState<string>('');

    const stats = useMemo(() => {
        const currentYear = new Date().getFullYear();
        const yearJustificativos = justificativos.filter(j => {
            const date = new Date(j.date);
            return !isNaN(date.getTime()) && date.getFullYear() === currentYear;
        });

        const firstSemesterCount = yearJustificativos.filter(j => {
            const month = new Date(j.date).getMonth(); // 0-11 (Marzo es 2, Junio es 5)
            return month >= 2 && month <= 5;
        }).length;

        const secondSemesterCount = yearJustificativos.filter(j => {
            const month = new Date(j.date).getMonth(); // 0-11 (Julio es 6, Diciembre es 11)
            return month >= 6 && month <= 11;
        }).length;
        
        return {
            totalYear: yearJustificativos.length,
            firstSemester: firstSemesterCount,
            secondSemester: secondSemesterCount
        };
    }, [justificativos]);

    const handleAddJustificativo = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newDate || !newReason) return;

        const newJustificativo: Justificativo = {
            date: newDate,
            reason: newReason,
            licenseDays: newLicenseDays ? parseInt(newLicenseDays, 10) : undefined
        };

        const sortedJustificativos = [...justificativos, newJustificativo].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        
        setJustificativos(sortedJustificativos);
        setNewDate('');
        setNewReason('');
        setNewLicenseDays('');
    };

    return (
        <div className="p-4 bg-gray-50 rounded-lg h-full">
            <h3 className="text-xl font-bold text-liceo-blue mb-3 flex items-center">
                <FileText className="w-6 h-6 mr-2" />
                Justificativos Médicos
            </h3>

            <div className="grid grid-cols-3 gap-2 text-center mb-4">
                <div className="bg-white p-2 rounded-lg shadow-sm">
                    <p className="text-xs text-gray-600">Total Anual</p>
                    <p className="text-2xl font-bold text-liceo-blue">{stats.totalYear}</p>
                </div>
                <div className="bg-white p-2 rounded-lg shadow-sm">
                    <p className="text-xs text-gray-600">1er Semestre</p>
                    <p className="text-2xl font-bold text-liceo-blue">{stats.firstSemester}</p>
                </div>
                <div className="bg-white p-2 rounded-lg shadow-sm">
                    <p className="text-xs text-gray-600">2do Semestre</p>
                    <p className="text-2xl font-bold text-liceo-blue">{stats.secondSemester}</p>
                </div>
            </div>
            
            <form onSubmit={handleAddJustificativo} className="space-y-3 mb-4">
                 <div className="relative">
                     <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
                     <input
                        type="date"
                        value={newDate}
                        onChange={(e) => setNewDate(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-liceo-light-blue"
                        required
                    />
                </div>
                 <div className="relative">
                    <MessageSquare className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <select
                        value={newReason}
                        onChange={(e) => setNewReason(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-liceo-light-blue appearance-none"
                        required
                    >
                        <option value="">Seleccionar motivo...</option>
                        {motivosJustificativo.map((motivo, index) => (
                            <option key={index} value={motivo}>{motivo}</option>
                        ))}
                    </select>
                </div>
                 <div className="relative">
                    <HeartPulse className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <input
                        type="number"
                        placeholder="Días de licencia (si aplica)"
                        value={newLicenseDays}
                        onChange={(e) => setNewLicenseDays(e.target.value)}
                        min="0"
                        className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-liceo-light-blue"
                    />
                </div>
                <button type="submit" className="w-full bg-liceo-gold hover:bg-yellow-500 text-liceo-blue font-semibold py-2 px-4 rounded-md flex items-center justify-center space-x-2 transition-colors text-sm">
                    <PlusCircle size={16} />
                    <span>Agregar Justificativo</span>
                </button>
            </form>

            <div className="space-y-2 max-h-28 overflow-y-auto pr-2">
                {justificativos.length > 0 ? justificativos.map((justificativo, index) => (
                    <div key={index} className="bg-white p-2 rounded-md text-sm">
                        <p className="font-semibold text-gray-800">{new Date(justificativo.date).toLocaleDateString('es-CL', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                        <p className="text-gray-600">
                            {justificativo.reason}
                            {justificativo.licenseDays && justificativo.licenseDays > 0 && (
                                <span className="ml-2 font-bold text-liceo-blue">({justificativo.licenseDays} {justificativo.licenseDays === 1 ? 'día' : 'días'})</span>
                            )}
                        </p>
                    </div>
                )) : (
                    <p className="text-center text-gray-500 text-sm py-4">No hay justificativos registrados.</p>
                )}
            </div>
        </div>
    );
};

export default MedicalJustifications;