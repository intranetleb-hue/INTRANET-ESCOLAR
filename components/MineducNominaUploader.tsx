
import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { generateAnnualSummary } from '../utils/mineducProcessor';
import { AnnualSummaryData } from '../types';
import AnnualSummaryTable from './AnnualSummaryTable';
import { UploadCloud, FileCheck2, AlertCircle, Loader, Users, BookCopy, Zap } from 'lucide-react';

interface DropzoneProps {
    rootProps: any;
    inputProps: any;
    isDragActive: boolean;
    file: File | null;
    icon: React.ReactNode;
    title: string;
    description: string;
}

const Dropzone: React.FC<DropzoneProps> = ({ rootProps, inputProps, isDragActive, file, icon, title, description }) => (
    <div {...rootProps()} className={`relative p-6 border-2 border-dashed rounded-lg text-center cursor-pointer transition-colors ${isDragActive ? 'border-liceo-gold bg-yellow-50' : 'border-gray-300 hover:border-liceo-light-blue'}`}>
        <input {...inputProps()} />
        {file ? (
            <div className="flex flex-col items-center text-green-600">
                <FileCheck2 className="w-10 h-10 mb-2" />
                <p className="font-semibold text-sm">{file.name}</p>
                <p className="text-xs text-gray-500">{(file.size / 1024).toFixed(1)} KB</p>
            </div>
        ) : (
            <div className="flex flex-col items-center text-gray-500">
                {icon}
                <p className="mt-2 font-semibold">{title}</p>
                <p className="text-xs">{description}</p>
            </div>
        )}
    </div>
);


const MineducNominaUploader: React.FC = () => {
    const [nominaFile, setNominaFile] = useState<File | null>(null);
    const [calificacionesFile, setCalificacionesFile] = useState<File | null>(null);
    const [summaryData, setSummaryData] = useState<AnnualSummaryData | null>(null);
    const [status, setStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');
    const [errorMessage, setErrorMessage] = useState('');
    const [year, setYear] = useState(new Date().getFullYear() - 1);

    const onDropNomina = useCallback((acceptedFiles: File[]) => {
        setNominaFile(acceptedFiles[0] || null);
    }, []);

    const onDropCalificaciones = useCallback((acceptedFiles: File[]) => {
        setCalificacionesFile(acceptedFiles[0] || null);
    }, []);

    const { getRootProps: getNominaRootProps, getInputProps: getNominaInputProps, isDragActive: isNominaDragActive } = useDropzone({ onDrop: onDropNomina, maxFiles: 1, accept: { 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'] } });
    const { getRootProps: getCalificacionesRootProps, getInputProps: getCalificacionesInputProps, isDragActive: isCalificacionesDragActive } = useDropzone({ onDrop: onDropCalificaciones, maxFiles: 1, accept: { 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'] } });

    const handleProcessFiles = async () => {
        if (!nominaFile || !calificacionesFile) return;

        setStatus('processing');
        setErrorMessage('');
        setSummaryData(null);

        try {
            const data = await generateAnnualSummary(nominaFile, calificacionesFile);
            setSummaryData(data);
            setStatus('success');
        } catch (error) {
            setErrorMessage((error as Error).message || 'Ocurrió un error desconocido.');
            setStatus('error');
        }
    };

    return (
        <div className="space-y-8 animate-fade-in">
            <div className="bg-white p-6 rounded-2xl shadow-lg">
                <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-6">
                    <div>
                        <h1 className="text-2xl font-bold text-liceo-blue">Generador de Cuadro Anual SIGE</h1>
                        <p className="text-gray-500">Sube las nóminas de alumnos y calificaciones para crear el informe consolidado.</p>
                    </div>
                    <div className="flex items-center space-x-2">
                         <label htmlFor="year-select" className="font-semibold text-gray-700">Año:</label>
                         <input type="number" id="year-select" value={year} onChange={(e) => setYear(Number(e.target.value))} className="w-24 border border-gray-300 rounded-md px-2 py-1 focus:ring-2 focus:ring-liceo-light-blue" />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <Dropzone 
                        rootProps={getNominaRootProps()}
                        inputProps={getNominaInputProps()}
                        isDragActive={isNominaDragActive}
                        file={nominaFile}
                        icon={<Users className="w-10 h-10 text-gray-400" />}
                        title="1. Nómina de Alumnos"
                        description="Arrastra aquí el archivo Excel con el listado de estudiantes."
                    />
                    <Dropzone
                        rootProps={getCalificacionesRootProps()}
                        inputProps={getCalificacionesInputProps()}
                        isDragActive={isCalificacionesDragActive}
                        file={calificacionesFile}
                        icon={<BookCopy className="w-10 h-10 text-gray-400" />}
                        title="2. Calificaciones Finales"
                        description="Arrastra aquí el archivo Excel con las notas finales."
                    />
                </div>

                <div className="text-center">
                    <button
                        onClick={handleProcessFiles}
                        disabled={!nominaFile || !calificacionesFile || status === 'processing'}
                        className="bg-liceo-blue hover:bg-liceo-light-blue text-white font-bold py-3 px-8 rounded-lg transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center space-x-2 mx-auto"
                    >
                        {status === 'processing' ? <Loader className="animate-spin w-5 h-5" /> : <Zap className="w-5 h-5" />}
                        <span>{status === 'processing' ? 'Procesando...' : 'Generar Cuadro Anual'}</span>
                    </button>
                </div>

                 {status === 'error' && (
                    <div className="mt-6 flex items-center justify-center text-red-600 bg-red-50 p-3 rounded-lg text-center">
                        <AlertCircle className="w-5 h-5 mr-2" />
                        <span className="text-sm">{errorMessage}</span>
                    </div>
                 )}
            </div>

            {status === 'success' && summaryData && (
                 <div className="bg-white p-6 rounded-2xl shadow-lg animate-fade-in">
                    <AnnualSummaryTable summaryData={summaryData} year={year} />
                 </div>
            )}
        </div>
    );
};

export default MineducNominaUploader;
