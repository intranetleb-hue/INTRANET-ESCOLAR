
import React, { useState, useMemo } from 'react';
import { Atraso } from '../types';
import { Clock, PlusCircle, Calendar as CalendarIcon, MessageSquare } from 'lucide-react';

interface AtrasosLogProps {
    initialAtrasos: Atraso[];
}

const motivosAtraso = [
    "Problemas de locomoción",
    "Trámite personal / Cita médica",
    "Situación familiar",
    "Dificultad para despertar",
    "Otro"
];

const AtrasosLog: React.FC<AtrasosLogProps> = ({ initialAtrasos }) => {
    const [atrasos, setAtrasos] = useState<Atraso[]>(initialAtrasos);
    const [newDate, setNewDate] = useState('');
    const [newReason, setNewReason] = useState('');

    const stats = useMemo(() => {
        const now = new Date();
        const currentYear = now.getFullYear();
        const currentMonth = now.getMonth();
        
        const startOfWeek = new Date(now);
        const day = now.getDay() || 7;
        if (day !== 1) { 
            startOfWeek.setHours(-24 * (day - 1));
        }
        startOfWeek.setHours(0, 0, 0, 0);

        const yearAtrasos = atrasos.filter(a => {
            const date = new Date(a.date);
            return !isNaN(date.getTime()) && date.getFullYear() === currentYear;
        });

        const weekCount = yearAtrasos.filter(a => new Date(a.date) >= startOfWeek).length;
        const monthCount = yearAtrasos.filter(a => new Date(a.date).getMonth() === currentMonth).length;
        
        const firstSemesterCount = yearAtrasos.filter(a => {
            const month = new Date(a.date).getMonth(); // 0-11
            return month >= 2 && month <= 5; // March to June
        }).length;

        const secondSemesterCount = yearAtrasos.filter(a => {
            const month = new Date(a.date).getMonth(); // 0-11
            return month >= 6 && month <= 11; // July to December
        }).length;

        return {
            totalYear: yearAtrasos.length,
            thisWeek: weekCount,
            thisMonth: monthCount,
            firstSemester: firstSemesterCount,
            secondSemester: secondSemesterCount,
        };
    }, [atrasos]);

    const handleAddAtraso = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newDate || !newReason) return;

        const newAtraso: Atraso = {
            date: newDate,
            reason: newReason,
        };

        const sortedAtrasos = [...atrasos, newAtraso].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        
        setAtrasos(sortedAtrasos);
        setNewDate('');
        setNewReason('');
    };

    return (
        <div className="p-4 bg-gray-50 rounded-lg h-full">
            <h3 className="text-xl font-bold text-liceo-blue mb-3 flex items-center">
                <Clock className="w-6 h-6 mr-2" />
                Registro de Atrasos
            </h3>
            
            <div className="bg-white p-3 rounded-lg shadow-sm mb-4 text-center">
                <p className="text-sm text-gray-600">Atrasos en el Año ({new Date().getFullYear()})</p>
                <p className="text-4xl font-bold text-liceo-blue">{stats.totalYear}</p>
            </div>

            <div className="grid grid-cols-2 gap-2 text-center mb-4">
                <div className="bg-white p-2 rounded-lg shadow-sm">
                    <p className="text-xs text-gray-600">Esta Semana</p>
                    <p className="text-2xl font-bold text-liceo-blue">{stats.thisWeek}</p>
                </div>
                <div className="bg-white p-2 rounded-lg shadow-sm">
                    <p className="text-xs text-gray-600">Este Mes</p>
                    <p className="text-2xl font-bold text-liceo-blue">{stats.thisMonth}</p>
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
            
            <form onSubmit={handleAddAtraso} className="space-y-3 mb-4">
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
                        {motivosAtraso.map((motivo, index) => (
                            <option key={index} value={motivo}>{motivo}</option>
                        ))}
                    </select>
                </div>
                <button type="submit" className="w-full bg-liceo-blue hover:bg-liceo-light-blue text-white font-semibold py-2 px-4 rounded-md flex items-center justify-center space-x-2 transition-colors text-sm">
                    <PlusCircle size={16} />
                    <span>Agregar Atraso</span>
                </button>
            </form>

            <div className="space-y-2 max-h-28 overflow-y-auto pr-2">
                {atrasos.length > 0 ? atrasos.map((atraso, index) => (
                    <div key={index} className="bg-white p-2 rounded-md text-sm">
                        <p className="font-semibold text-gray-800">{new Date(atraso.date).toLocaleDateString('es-CL', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                        <p className="text-gray-600">{atraso.reason}</p>
                    </div>
                )) : (
                    <p className="text-center text-gray-500 text-sm py-4">No hay atrasos registrados.</p>
                )}
            </div>
        </div>
    );
};

export default AtrasosLog;