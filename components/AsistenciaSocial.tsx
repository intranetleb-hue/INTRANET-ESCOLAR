
import React, { useState } from 'react';
import { AsistenciaSocial as AsistenciaSocialType } from '../types';
import { ClipboardList, PlusCircle, Calendar as CalendarIcon } from 'lucide-react';

interface AsistenciaSocialProps {
    initialAsistenciaSocial: AsistenciaSocialType[];
}

const tiposDeAccion = [
    "Entrevista Apoderado",
    "Visita a Terreno",
    "Derivación a Red de Apoyo",
    "Gestión de Beneficios (JUNAEB, etc.)",
    "Seguimiento de Caso",
    "Citación Apoderado",
    "Otro"
];

const AsistenciaSocial: React.FC<AsistenciaSocialProps> = ({ initialAsistenciaSocial }) => {
    const [registros, setRegistros] = useState<AsistenciaSocialType[]>(initialAsistenciaSocial);
    const [formData, setFormData] = useState({
        date: '',
        type: '',
        summary: ''
    });

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.date || !formData.type || !formData.summary) return;

        const newRegistro: AsistenciaSocialType = { ...formData };
        const sortedRegistros = [...registros, newRegistro].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        
        setRegistros(sortedRegistros);
        setFormData({ date: '', type: '', summary: '' });
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fade-in">
            {/* Columna de Formulario */}
            <div className="lg:col-span-1 p-4 bg-gray-50 rounded-lg">
                <h3 className="text-xl font-bold text-liceo-blue mb-4 flex items-center">
                    <PlusCircle className="w-6 h-6 mr-2" />
                    Registrar Intervención Social
                </h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-1">Fecha</label>
                        <input type="date" name="date" id="date" value={formData.date} onChange={handleInputChange} required className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-liceo-light-blue" />
                    </div>
                    <div>
                        <label htmlFor="type" className="block text-sm font-medium text-gray-700 mb-1">Tipo de Acción</label>
                         <select name="type" id="type" value={formData.type} onChange={handleInputChange} required className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-liceo-light-blue">
                            <option value="">Seleccionar...</option>
                            {tiposDeAccion.map(tipo => <option key={tipo} value={tipo}>{tipo}</option>)}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="summary" className="block text-sm font-medium text-gray-700 mb-1">Resumen y Gestiones</label>
                        <textarea name="summary" id="summary" value={formData.summary} onChange={handleInputChange} required rows={5} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-liceo-light-blue" placeholder="Detalle de la entrevista, visita, derivación, etc..."></textarea>
                    </div>
                    <button type="submit" className="w-full bg-liceo-blue hover:bg-liceo-light-blue text-white font-semibold py-2 px-4 rounded-md flex items-center justify-center space-x-2 transition-colors">
                        <span>Guardar Registro</span>
                    </button>
                </form>
            </div>

            {/* Columna de Historial */}
            <div className="lg:col-span-2 p-4 bg-gray-50 rounded-lg">
                <h3 className="text-xl font-bold text-liceo-blue mb-4 flex items-center">
                    <ClipboardList className="w-6 h-6 mr-2" />
                    Historial de Asistencia Social
                </h3>
                <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
                    {registros.length > 0 ? registros.map((registro, index) => (
                        <div key={index} className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-liceo-blue">
                            <div className="flex justify-between items-start mb-2">
                                <div>
                                    <p className="font-bold text-gray-800">{new Date(registro.date).toLocaleDateString('es-CL', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                                    <p className="text-sm text-gray-600 font-semibold">{registro.type}</p>
                                </div>
                            </div>
                            <p className="text-gray-700 text-sm whitespace-pre-wrap">{registro.summary}</p>
                        </div>
                    )) : (
                        <div className="text-center py-10">
                            <p className="text-gray-500">No hay registros de Asistencia Social para este estudiante.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AsistenciaSocial;
