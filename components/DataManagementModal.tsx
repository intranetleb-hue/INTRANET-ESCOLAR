
import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { generateAndDownloadTemplate, processUploadedFile } from '../utils/dataProcessor';
import { Student } from '../types';
import { UploadCloud, Download, FileCheck2, AlertCircle, Loader } from 'lucide-react';

interface DataManagementModalProps {
    isOpen: boolean;
    onClose: () => void;
    onDataUploaded: (students: Student[]) => void;
}

const DataManagementModal: React.FC<DataManagementModalProps> = ({ isOpen, onClose, onDataUploaded }) => {
    const [status, setStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');
    const [errorMessage, setErrorMessage] = useState('');

    const onDrop = useCallback(async (acceptedFiles: File[]) => {
        const file = acceptedFiles[0];
        if (!file) return;

        setStatus('processing');
        setErrorMessage('');

        try {
            const newStudents = await processUploadedFile(file);
            onDataUploaded(newStudents);
            setStatus('success');
            setTimeout(() => {
                onClose();
                setStatus('idle');
            }, 2000);
        } catch (error) {
            console.error(error);
            setErrorMessage((error as Error).message || 'Ocurrió un error desconocido.');
            setStatus('error');
        }
    }, [onDataUploaded, onClose]);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
        },
        maxFiles: 1
    });

    if (!isOpen) return null;

    const renderStatus = () => {
        switch(status) {
            case 'processing':
                return <div className="flex flex-col items-center text-liceo-blue"><Loader className="animate-spin h-12 w-12 mb-2" /><span>Procesando archivo...</span></div>;
            case 'success':
                return <div className="flex flex-col items-center text-green-600"><FileCheck2 className="h-12 w-12 mb-2" /><span>¡Datos actualizados correctamente!</span></div>;
            case 'error':
                return <div className="flex flex-col items-center text-red-600 text-center"><AlertCircle className="h-12 w-12 mb-2" /><span>Error al cargar</span><p className="text-sm mt-1">{errorMessage}</p></div>;
            default:
                return (
                    <div {...getRootProps()} className={`w-full p-10 border-2 border-dashed rounded-lg text-center cursor-pointer transition-colors ${isDragActive ? 'border-liceo-gold bg-yellow-50' : 'border-gray-300 hover:border-liceo-light-blue'}`}>
                        <input {...getInputProps()} />
                        <UploadCloud className="mx-auto h-12 w-12 text-gray-400" />
                        <p className="mt-2 text-gray-600">
                            {isDragActive ? 'Suelta el archivo aquí...' : 'Arrastra y suelta tu archivo .xlsx aquí, o haz clic para seleccionar.'}
                        </p>
                    </div>
                );
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in" onClick={onClose}>
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-8 m-4" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-2xl font-bold text-liceo-blue">Gestionar Datos de la Intranet</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600">&times;</button>
                </div>
                <p className="text-gray-600 mb-6">Sigue estos pasos para actualizar la información de la plataforma:</p>
                <div className="space-y-6">
                    <div className="flex items-center space-x-4">
                        <div className="flex-shrink-0 w-10 h-10 bg-liceo-blue text-white rounded-full flex items-center justify-center font-bold text-lg">1</div>
                        <div>
                            <h3 className="font-semibold text-gray-800">Descarga la Plantilla Completa</h3>
                            <p className="text-sm text-gray-500">Contiene hojas para Ficha, Calificaciones, Asistencia y Observaciones.</p>
                        </div>
                        <button onClick={generateAndDownloadTemplate} className="ml-auto bg-liceo-blue hover:bg-liceo-light-blue text-white font-bold py-2 px-4 rounded-lg flex items-center space-x-2 transition-colors">
                            <Download size={18}/>
                            <span>Descargar</span>
                        </button>
                    </div>
                     <div className="flex items-start space-x-4">
                        <div className="flex-shrink-0 w-10 h-10 bg-liceo-gold text-liceo-blue rounded-full flex items-center justify-center font-bold text-lg">2</div>
                        <div>
                            <h3 className="font-semibold text-gray-800">Sube el Archivo Completo</h3>
                            <p className="text-sm text-gray-500">Arrastra el archivo Excel (.xlsx) para cargar los nuevos datos.</p>
                        </div>
                    </div>
                    {renderStatus()}
                </div>
            </div>
        </div>
    );
};

export default DataManagementModal;
