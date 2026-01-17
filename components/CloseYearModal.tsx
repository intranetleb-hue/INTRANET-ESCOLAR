
import React from 'react';
import { X, AlertTriangle, Archive } from 'lucide-react';

interface CloseYearModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    currentYear: number;
}

const CloseYearModal: React.FC<CloseYearModalProps> = ({ isOpen, onClose, onConfirm, currentYear }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in" onClick={onClose}>
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-8 m-4 transform transition-all" onClick={e => e.stopPropagation()}>
                <div className="flex items-start space-x-4">
                    <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-yellow-100 sm:mx-0 sm:h-10 sm:w-10">
                        <Archive className="h-6 w-6 text-yellow-600" aria-hidden="true" />
                    </div>
                    <div className="flex-1">
                        <h3 className="text-lg leading-6 font-bold text-gray-900" id="modal-title">
                            ¿Finalizar y Archivar el Año Escolar {currentYear}?
                        </h3>
                        <div className="mt-2">
                            <p className="text-sm text-gray-600">
                                Está a punto de realizar una acción crítica. Por favor, lea con atención:
                            </p>
                            <ul className="mt-3 list-disc list-inside space-y-1 text-sm text-gray-500">
                                <li><strong>Los datos del año {currentYear} serán archivados permanentemente.</strong> No se borrará ninguna información.</li>
                                <li>El sistema avanzará al año escolar <strong>{currentYear + 1}</strong>.</li>
                                <li>La plataforma se limpiará para recibir la nueva nómina de estudiantes.</li>
                                <li>Esta acción es irreversible y prepara la intranet para el siguiente ciclo.</li>
                            </ul>
                        </div>
                    </div>
                </div>
                <div className="mt-6 sm:mt-8 sm:flex sm:flex-row-reverse">
                    <button
                        type="button"
                        className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-liceo-blue hover:bg-liceo-light-blue text-base font-medium text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-liceo-blue sm:ml-3 sm:w-auto sm:text-sm"
                        onClick={onConfirm}
                    >
                        Sí, Archivar Año y Continuar
                    </button>
                    <button
                        type="button"
                        className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:w-auto sm:text-sm"
                        onClick={onClose}
                    >
                        Cancelar
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CloseYearModal;
