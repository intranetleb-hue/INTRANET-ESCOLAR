
import React from 'react';
import { Home, AlertTriangle, Database, Lock } from 'lucide-react';
import { manualAdminRecords } from '../data/manualAdminData';

interface ManualAdminViewProps {
    onHome: () => void;
    isAdminMode: boolean;
}

const ManualAdminView: React.FC<ManualAdminViewProps> = ({ onHome, isAdminMode }) => {
    
    // El enlace del Google Form, preparado para ser embebido.
    const GOOGLE_FORM_EMBED_LINK = "https://docs.google.com/forms/d/e/1FAIpQLSc_24nS3Y1z-M-3h5bF8dC9g_wQ-f4zY5rX_zJ9cVdY9aU-b/viewform?embedded=true";

    return (
        <div className="space-y-8 animate-fade-in">
             {/* Home Button */}
            <div className="mb-2">
                <button onClick={onHome} className="flex items-center space-x-2 text-liceo-blue hover:text-liceo-light-blue font-semibold transition-colors">
                    <Home size={18} />
                    <span>Volver al Panel Principal</span>
                </button>
            </div>

            {/* Header and Form Section */}
            <div className="bg-white p-6 rounded-2xl shadow-lg">
                <div className="flex items-center space-x-4 mb-4">
                    <Database className="w-10 h-10 text-liceo-blue" />
                    <div>
                        <h1 className="text-2xl font-bold text-liceo-blue">Gestión Administrativa Manual del Estudiante</h1>
                        <p className="text-gray-500">Registro de movimientos excepcionales que no alteran la base de datos principal.</p>
                    </div>
                </div>

                <div className="bg-yellow-50 border-l-4 border-yellow-400 text-yellow-800 p-4 rounded-md text-sm flex items-start space-x-3 mb-6">
                    <AlertTriangle size={24} className="flex-shrink-0 mt-0.5 text-yellow-500" />
                    <div>
                        <h3 className="font-bold">SECCIÓN DE USO ADMINISTRATIVO RESTRINGIDO</h3>
                        <p>La información aquí registrada documenta movimientos excepcionales y no reemplaza los datos oficiales del sistema principal. Cada registro es auditable.</p>
                    </div>
                </div>

                {isAdminMode ? (
                    <div className="border-t pt-6">
                        <h2 className="text-xl font-bold text-liceo-blue mb-4">Formulario de Ingreso de Movimiento</h2>
                        <iframe
                            src={GOOGLE_FORM_EMBED_LINK}
                            width="100%"
                            height="800"
                            frameBorder="0"
                            className="rounded-lg shadow-inner border border-gray-200"
                        >
                            Cargando formulario…
                        </iframe>
                    </div>
                ) : (
                    <div className="border-t pt-6 text-center text-gray-500 p-8 bg-gray-50 rounded-lg">
                        <Lock size={24} className="mx-auto mb-2 text-gray-400" />
                        <p className="font-semibold">El formulario de ingreso manual solo está visible en el Modo Administrador.</p>
                        <p className="text-sm">Active el modo administrador para continuar.</p>
                    </div>
                )}
            </div>

            {/* Historial Table */}
            <div className="bg-white p-6 rounded-2xl shadow-lg">
                <h2 className="text-xl font-bold text-liceo-blue mb-4">Historial de Registros Administrativos</h2>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-gray-700">
                        <thead className="text-xs text-gray-800 uppercase bg-gray-100">
                            <tr>
                                <th scope="col" className="px-4 py-3">Fecha Registro</th>
                                <th scope="col" className="px-4 py-3">Estudiante</th>
                                <th scope="col" className="px-4 py-3">Acción</th>
                                <th scope="col" className="px-4 py-3">Motivo</th>
                                <th scope="col" className="px-4 py-3">Responsable</th>
                            </tr>
                        </thead>
                        <tbody>
                            {manualAdminRecords.map((record, index) => (
                                <tr key={index} className="bg-white border-b hover:bg-gray-50">
                                    <td className="px-4 py-4 text-gray-600 whitespace-nowrap">
                                        {new Date(record.timestamp).toLocaleDateString('es-CL')}
                                        <br/>
                                        <span className="text-xs">{new Date(record.timestamp).toLocaleTimeString('es-CL')}</span>
                                    </td>
                                    <td className="px-4 py-4">
                                        <p className="font-semibold text-gray-900">{record.studentName}</p>
                                        <p className="text-xs">{record.rut} ({record.course})</p>
                                    </td>
                                    <td className="px-4 py-4">
                                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                                            record.actionType === 'Retiro' ? 'bg-red-100 text-red-800' :
                                            record.actionType === 'Cambio de Curso' ? 'bg-yellow-100 text-yellow-800' :
                                            'bg-blue-100 text-blue-800'
                                        }`}>
                                            {record.actionType}
                                        </span>
                                        <p className="text-xs mt-1">Efectiva: {new Date(record.effectiveDate).toLocaleDateString('es-CL')}</p>
                                    </td>
                                    <td className="px-4 py-4 text-gray-600 max-w-xs truncate" title={record.reason}>{record.reason}</td>
                                    <td className="px-4 py-4">
                                        <p className="font-semibold text-gray-900">{record.responsible}</p>
                                        <p className="text-xs text-gray-500">{record.email}</p>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

        </div>
    );
};

export default ManualAdminView;