import React, { useState } from 'react';
import { EntrevistaPsicosocial } from '../types';
import { Users, PlusCircle, Calendar as CalendarIcon, User, MessageSquare, ClipboardList } from 'lucide-react';

interface EntrevistasPsicosocialesProps {
    initialEntrevistas: EntrevistaPsicosocial[];
}

const causales = [
    "Bajo rendimiento académico",
    "Dificultades de conducta",
    "Conflictos con pares",
    "Inasistencia o atrasos reiterados",
    "Sospecha de vulneración de derechos",
    "Situación familiar compleja",
    "Dificultades de adaptación",
    "Ansiedad o estrés",
    "Bajo estado de ánimo o desmotivación",
    "Seguimiento de caso anterior"
];

const EntrevistasPsicosociales: React.FC<EntrevistasPsicosocialesProps> = ({ initialEntrevistas }) => {
    const [entrevistas, setEntrevistas] = useState<EntrevistaPsicosocial[]>(initialEntrevistas);
    const [formData, setFormData] = useState({
        date: '',
        interviewer: '',
        type: '',
        causal: '',
        summary: ''
    });

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.date || !formData.interviewer || !formData.type || !formData.causal) return;

        const newEntrevista: EntrevistaPsicosocial = { ...formData };
        const sortedEntrevistas = [...entrevistas, newEntrevista].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        
        setEntrevistas(sortedEntrevistas);
        setFormData({ date: '', interviewer: '', type: '', causal: '', summary: '' });
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fade-in">
            {/* Columna de Formulario */}
            <div className="lg:col-span-1 p-4 bg-gray-50 rounded-lg">
                <h3 className="text-xl font-bold text-liceo-blue mb-4 flex items-center">
                    <PlusCircle className="w-6 h-6 mr-2" />
                    Registrar Nueva Entrevista
                </h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-1">Fecha</label>
                        <input type="date" name="date" id="date" value={formData.date} onChange={handleInputChange} required className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-liceo-light-blue" />
                    </div>
                    <div>
                        <label htmlFor="interviewer" className="block text-sm font-medium text-gray-700 mb-1">Profesional</label>
                        <select name="interviewer" id="interviewer" value={formData.interviewer} onChange={handleInputChange} required className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-liceo-light-blue">
                            <option value="">Seleccionar...</option>
                            <option value="Psicólogo/a">Psicólogo/a</option>
                            <option value="Trabajador/a Social">Trabajador/a Social</option>
                            <option value="Orientador/a">Orientador/a</option>
                            <option value="Inspector/a General">Inspector/a General</option>
                            <option value="UTP">UTP</option>
                            <option value="Diferencial PIE">Diferencial PIE</option>
                            <option value="Fonoaudiologo/a PIE">Fonoaudiologo/a PIE</option>
                            <option value="Psicologa PIE">Psicologa PIE</option>
                            <option value="Asistente social PIE">Asistente social PIE</option>
                        </select>
                    </div>
                    <div>
                        <label htmlFor="type" className="block text-sm font-medium text-gray-700 mb-1">Tipo de Entrevista</label>
                         <select name="type" id="type" value={formData.type} onChange={handleInputChange} required className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-liceo-light-blue">
                            <option value="">Seleccionar...</option>
                            <option value="Con Estudiante">Con Estudiante</option>
                            <option value="Con Apoderado">Con Apoderado</option>
                            <option value="Derivación">Derivación</option>
                            <option value="Seguimiento">Seguimiento</option>
                        </select>
                    </div>
                    <div>
                        <label htmlFor="causal" className="block text-sm font-medium text-gray-700 mb-1">Causal Principal</label>
                        <select name="causal" id="causal" value={formData.causal} onChange={handleInputChange} required className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-liceo-light-blue">
                            <option value="">Seleccionar causal...</option>
                            {causales.map(causal => <option key={causal} value={causal}>{causal}</option>)}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="summary" className="block text-sm font-medium text-gray-700 mb-1">Resumen y Acuerdos (Opcional)</label>
                        <textarea name="summary" id="summary" value={formData.summary} onChange={handleInputChange} rows={4} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-liceo-light-blue" placeholder="Anotaciones, acuerdos y seguimientos..."></textarea>
                    </div>
                    <button type="submit" className="w-full bg-liceo-blue hover:bg-liceo-light-blue text-white font-semibold py-2 px-4 rounded-md flex items-center justify-center space-x-2 transition-colors">
                        <span>Guardar Entrevista</span>
                    </button>
                </form>
            </div>

            {/* Columna de Historial */}
            <div className="lg:col-span-2 p-4 bg-gray-50 rounded-lg">
                <h3 className="text-xl font-bold text-liceo-blue mb-4 flex items-center">
                    <Users className="w-6 h-6 mr-2" />
                    Historial de Entrevistas
                </h3>
                <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
                    {entrevistas.length > 0 ? entrevistas.map((entrevista, index) => (
                        <div key={index} className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-liceo-gold">
                            <div className="flex justify-between items-start mb-2">
                                <div>
                                    <p className="font-bold text-gray-800">{new Date(entrevista.date).toLocaleDateString('es-CL', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                                    <p className="text-sm text-gray-500">
                                        <span className="font-semibold">{entrevista.interviewer}</span> - <span>{entrevista.type}</span>
                                    </p>
                                </div>
                            </div>
                            <div className="mb-2">
                                <span className="inline-block bg-gray-200 rounded-full px-3 py-1 text-xs font-semibold text-gray-700">
                                    Causal: {entrevista.causal}
                                </span>
                            </div>
                            {entrevista.summary && <p className="text-gray-700 text-sm whitespace-pre-wrap">{entrevista.summary}</p>}
                        </div>
                    )) : (
                        <div className="text-center py-10">
                            <p className="text-gray-500">No hay entrevistas psicosociales registradas para este estudiante.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default EntrevistasPsicosociales;