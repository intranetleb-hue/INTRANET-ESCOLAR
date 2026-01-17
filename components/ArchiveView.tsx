
import React from 'react';
import { HistoricalArchive } from '../types';
import { Archive, Home, DownloadCloud, Database, Users, UserMinus } from 'lucide-react';

interface ArchiveViewProps {
    archive: HistoricalArchive;
    isAdminMode: boolean;
    onHome: () => void;
}

const ArchiveView: React.FC<ArchiveViewProps> = ({ archive, isAdminMode, onHome }) => {

    const handleDownloadBackup = (year: number) => {
        const data = archive[year];
        if (!data) return;

        const jsonData = JSON.stringify(data, null, 2);
        const blob = new Blob([jsonData], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `respaldo_completo_${year}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const sortedYears = Object.keys(archive).map(Number).sort((a, b) => b - a);

    return (
        <div className="space-y-8 animate-fade-in">
            {/* Home Button */}
            <div className="mb-2">
                <button onClick={onHome} className="flex items-center space-x-2 text-liceo-blue hover:text-liceo-light-blue font-semibold transition-colors">
                    <Home size={18} />
                    <span>Volver al Panel Principal</span>
                </button>
            </div>

            {/* Header */}
            <div className="bg-white p-6 rounded-2xl shadow-lg">
                <div className="flex items-center space-x-4 mb-4">
                    <Archive className="w-10 h-10 text-liceo-blue" />
                    <div>
                        <h1 className="text-2xl font-bold text-liceo-blue">Archivo Histórico de Datos</h1>
                        <p className="text-gray-500">Consulta y descarga los respaldos de años escolares finalizados.</p>
                    </div>
                </div>

                {!isAdminMode && (
                    <div className="bg-yellow-50 border-l-4 border-yellow-400 text-yellow-800 p-4 rounded-md text-sm">
                        <p>Esta sección es de carácter administrativo. La descarga de respaldos está habilitada únicamente en el <strong>Modo Administrador</strong>.</p>
                    </div>
                )}
            </div>

            {/* Archived Years List */}
            <div className="space-y-6">
                {sortedYears.length > 0 ? (
                    sortedYears.map(year => {
                        const data = archive[year];
                        return (
                            <div key={year} className="bg-white p-6 rounded-2xl shadow-lg border border-gray-200/80">
                                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                                    <div>
                                        <h2 className="text-2xl font-bold text-liceo-light-blue">Año Escolar {year}</h2>
                                        <div className="flex flex-wrap gap-x-6 gap-y-2 mt-3 text-sm text-gray-600">
                                            <div className="flex items-center space-x-2">
                                                <Database size={16} className="text-gray-400" />
                                                <span><strong>Mat. Inicial:</strong> {data.metrics.initialEnrollment}</span>
                                            </div>
                                            <div className="flex items-center space-x-2">
                                                <Users size={16} className="text-gray-400" />
                                                <span><strong>Mat. Final:</strong> {data.metrics.currentEnrollment}</span>
                                            </div>
                                            <div className="flex items-center space-x-2">
                                                <UserMinus size={16} className="text-gray-400" />
                                                <span><strong>Retiros:</strong> {data.metrics.withdrawals}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => handleDownloadBackup(year)}
                                        disabled={!isAdminMode}
                                        className="bg-liceo-gold hover:bg-yellow-500 text-liceo-blue font-bold py-2 px-4 rounded-lg flex items-center space-x-2 transition-colors disabled:bg-gray-300 disabled:text-gray-500 disabled:cursor-not-allowed w-full md:w-auto"
                                    >
                                        <DownloadCloud size={20} />
                                        <span>Descargar Respaldo Completo (.json)</span>
                                    </button>
                                </div>
                            </div>
                        );
                    })
                ) : (
                    <div className="text-center py-16 bg-white rounded-2xl shadow-lg">
                        <h2 className="text-xl font-bold text-liceo-blue mb-2">Aún no hay años archivados</h2>
                        <p className="text-gray-600 max-w-md mx-auto">
                            Cuando finalices un año escolar desde el panel de administrador, sus datos aparecerán aquí para su consulta y respaldo.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ArchiveView;
