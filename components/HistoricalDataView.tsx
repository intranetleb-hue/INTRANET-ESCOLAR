

import React, { useState, useMemo } from 'react';
import { Student, LevelAnalyticsData, SubjectGrade, HistoricalYearData } from '../types';
import { historicalData as initialHistoricalData } from '../data/historicalData';
import { Calendar, Edit, Save, XCircle, PlusCircle, TrendingUp, BarChart as BarChartIcon, Home, Download } from 'lucide-react';
import LevelAnalytics from './LevelAnalytics';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { generateHistoricalIndicatorsPDF } from '../utils/pdfGenerator';

interface HistoricalDataViewProps {
    students: Student[];
    isAdminMode: boolean;
    onHome: () => void;
}

const HistoricalDataView: React.FC<HistoricalDataViewProps> = ({ students, isAdminMode, onHome }) => {
    const currentYear = new Date().getFullYear();
    const [selectedYearForAnalysis, setSelectedYearForAnalysis] = useState<number>(currentYear - 1);
    
    // State for high-level historical data
    const [historicalStats, setHistoricalStats] = useState<HistoricalYearData[]>(initialHistoricalData);
    const [editingStats, setEditingStats] = useState<HistoricalYearData[] | null>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [isChartReady, setIsChartReady] = useState(false);

    React.useEffect(() => {
        const timer = setTimeout(() => setIsChartReady(true), 100);
        return () => clearTimeout(timer);
    }, []);

    // --- Logic for High-level historical data ---
    const handleEdit = () => {
        setEditingStats(JSON.parse(JSON.stringify(historicalStats)));
        setIsEditing(true);
    };
    const handleCancel = () => {
        setEditingStats(null);
        setIsEditing(false);
    };
    const handleSave = () => {
        if (editingStats) {
            const isValid = editingStats.every(d => d.year > 1900 && d.totalEnrollment >= 0 && d.averageAttendance >= 0 && d.averageAttendance <= 100 && d.graduationPercentage >= 0 && d.graduationPercentage <= 100);
            if (!isValid) {
                alert("Por favor, ingrese datos válidos. Los porcentajes deben estar entre 0 y 100.");
                return;
            }
            setHistoricalStats(editingStats.sort((a, b) => a.year - b.year));
        }
        setIsEditing(false);
        setEditingStats(null);
    };
    const handleInputChange = (index: number, field: keyof HistoricalYearData | 'simce_language' | 'simce_math', value: string) => {
        if (!editingStats) return;
        const updatedData = [...editingStats];
        const numValue = Number(value);
        if (field === 'simce_language') updatedData[index].simceScores.language = numValue;
        else if (field === 'simce_math') updatedData[index].simceScores.math = numValue;
        else if (['year', 'totalEnrollment', 'averageAttendance', 'graduationPercentage'].includes(field)) {
             (updatedData[index] as any)[field] = numValue;
        }
        setEditingStats(updatedData);
    };
    const handleAddRow = () => {
        if(!editingStats) return;
        const lastYear = editingStats.length > 0 ? editingStats[editingStats.length - 1].year : new Date().getFullYear() - 1;
        const newRow: HistoricalYearData = {
            year: lastYear + 1, totalEnrollment: 0, averageAttendance: 0, graduationPercentage: 0, simceScores: { language: 0, math: 0 }
        };
        setEditingStats([...editingStats, newRow]);
    };
    const sortedHistoricalStats = [...historicalStats].sort((a, b) => a.year - b.year);

    // --- Logic for per-level analysis ---
    const availableYears = useMemo(() => {
        const years = new Set<number>();
        students.forEach(s => s.academicHistory.forEach(h => years.add(h.year)));
        return Array.from(years).sort((a, b) => b - a);
    }, [students]);

    const analysisByLevel = useMemo(() => {
        const dataForYear: { [level: string]: { allSubjects: SubjectGrade[], studentCount: number } } = {};
        const studentRutsPerLevel: { [level: string]: Set<string> } = {};

        students.forEach(student => {
            const recordForYear = student.academicHistory.find(h => h.year === selectedYearForAnalysis);
            if (recordForYear && recordForYear.subjects.length > 0) {
                const level = recordForYear.level;
                if (!dataForYear[level]) {
                    dataForYear[level] = { allSubjects: [], studentCount: 0 };
                    studentRutsPerLevel[level] = new Set();
                }
                dataForYear[level].allSubjects.push(...recordForYear.subjects);
                studentRutsPerLevel[level].add(student.rut);
            }
        });
        
        Object.keys(dataForYear).forEach(level => {
            dataForYear[level].studentCount = studentRutsPerLevel[level].size;
        });

        const result: LevelAnalyticsData[] = Object.entries(dataForYear).map(([level, data]) => {
            const { allSubjects, studentCount } = data;
            if (studentCount === 0 || allSubjects.length === 0) return null;
            
            const allGrades = allSubjects.map(s => s.finalGrade);
            const levelAverage = allGrades.reduce((sum, grade) => sum + grade, 0) / allGrades.length;
            
            let failingStudentsCount = 0;
            let highAchieverStudentsCount = 0;
            
            studentRutsPerLevel[level].forEach(rut => {
                const student = students.find(s => s.rut === rut);
                 const record = student?.academicHistory.find(h => h.year === selectedYearForAnalysis && h.level === level);
                if(record && record.subjects.length > 0) {
                    const studentAverage = record.subjects.reduce((sum, s) => sum + s.finalGrade, 0) / record.subjects.length;
                    if (studentAverage < 4.0) failingStudentsCount++;
                    if (studentAverage >= 6.0) highAchieverStudentsCount++;
                }
            });
            
            const failingPercentage = (failingStudentsCount / studentCount) * 100;
            const highAchieverPercentage = (highAchieverStudentsCount / studentCount) * 100;
            
            const subjectGrades: { [name: string]: number[] } = {};
            allSubjects.forEach(subject => {
                if (!subjectGrades[subject.name]) {
                    subjectGrades[subject.name] = [];
                }
                subjectGrades[subject.name].push(subject.finalGrade);
            });
            
            const subjectAverages: SubjectGrade[] = Object.entries(subjectGrades).map(([name, grades]) => ({
                name,
                finalGrade: grades.reduce((sum, g) => sum + g, 0) / grades.length,
            })).sort((a,b) => b.finalGrade - a.finalGrade);
            
            return {
                level, studentCount, levelAverage, failingPercentage, highAchieverPercentage, subjectAverages,
            };
        }).filter((item): item is LevelAnalyticsData => item !== null);
        
        const levelOrder = ["7° Básico", "8° Básico", "1° Medio", "2° Medio", "3° Medio", "4° Medio", "1 Nivel", "2 Nivel"];
        result.sort((a, b) => {
            const indexA = levelOrder.indexOf(a.level); const indexB = levelOrder.indexOf(b.level);
            if (indexA !== -1 && indexB !== -1) return indexA - indexB; if (indexA !== -1) return -1; if (indexB !== -1) return 1;
            return a.level.localeCompare(b.level);
        });
        return result;
    }, [students, selectedYearForAnalysis]);
    
    return (
        <div className="animate-fade-in space-y-8">
            {/* Home Button */}
            <div className="mb-2">
                <button onClick={onHome} className="flex items-center space-x-2 text-liceo-blue hover:text-liceo-light-blue font-semibold transition-colors">
                    <Home size={18} />
                    <span>Volver al Panel Principal</span>
                </button>
            </div>

            {/* Section 1: High Level Manual Data */}
            <div className="bg-white p-6 rounded-2xl shadow-lg">
                <div className="flex items-center space-x-4 mb-4">
                    <TrendingUp className="w-10 h-10 text-liceo-blue" />
                    <div>
                        <h1 className="text-2xl font-bold text-liceo-blue">Indicadores Históricos Anuales (Gestión)</h1>
                        <p className="text-gray-500">Evolución de los indicadores clave del establecimiento.</p>
                    </div>
                </div>
                
                <div className="relative w-full h-[350px] bg-gray-50 p-4 rounded-lg border border-gray-200 mb-8 min-w-0">
                    {isChartReady ? (
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={sortedHistoricalStats} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="year" />
                                <YAxis yAxisId="left" />
                                <YAxis yAxisId="right" orientation="right" unit="%" domain={[50, 100]} />
                                <Tooltip />
                                <Legend />
                                <Bar yAxisId="left" dataKey="totalEnrollment" name="Matrícula Total" fill="#003366" />
                                <Bar yAxisId="right" dataKey="averageAttendance" name="Asistencia Prom." fill="#0055A4" />
                                <Bar yAxisId="right" dataKey="graduationPercentage" name="% Egresados" fill="#DAA520" />
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                         <div className="flex items-center justify-center h-full"><p className="text-liceo-blue animate-pulse">Cargando gráfico...</p></div>
                    )}
                </div>

                <div className="mt-8">
                     <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-bold text-liceo-blue">Tabla de Datos</h2>
                        <div className="flex space-x-2">
                            <button
                                onClick={() => generateHistoricalIndicatorsPDF(sortedHistoricalStats)}
                                disabled={isEditing}
                                className="flex items-center space-x-2 bg-red-600 text-white px-3 py-2 rounded-lg text-sm font-semibold hover:bg-red-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                                title="Descargar tabla en PDF"
                            >
                                <Download size={16} />
                                <span>PDF</span>
                            </button>
                            {isAdminMode && (
                                <>
                                    {isEditing ? (
                                        <>
                                            <button onClick={handleSave} className="flex items-center space-x-2 bg-green-600 text-white px-3 py-2 rounded-lg text-sm font-semibold hover:bg-green-700"><Save size={16} /><span>Guardar</span></button>
                                            <button onClick={handleCancel} className="flex items-center space-x-2 bg-gray-500 text-white px-3 py-2 rounded-lg text-sm font-semibold hover:bg-gray-600"><XCircle size={16} /><span>Cancelar</span></button>
                                        </>
                                    ) : (
                                        <button onClick={handleEdit} className="flex items-center space-x-2 bg-liceo-blue text-white px-3 py-2 rounded-lg text-sm font-semibold hover:bg-liceo-light-blue"><Edit size={16} /><span>Editar Datos</span></button>
                                    )}
                                </>
                            )}
                        </div>
                    </div>
                     <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left text-gray-500">
                            <thead className="text-xs text-gray-700 uppercase bg-gray-100">
                                <tr>
                                    <th scope="col" className="px-6 py-3">Año</th>
                                    <th scope="col" className="px-6 py-3">Matrícula Total</th>
                                    <th scope="col" className="px-6 py-3">Asistencia Prom.</th>
                                    <th scope="col" className="px-6 py-3">Porcentaje de Egresados</th>
                                    <th scope="col" className="px-6 py-3">SIMCE Lenguaje</th>
                                    <th scope="col" className="px-6 py-3">SIMCE Matemática</th>
                                </tr>
                            </thead>
                            <tbody>
                                {(isEditing ? editingStats : sortedHistoricalStats)?.map((item, index) => (
                                    <tr key={index} className="bg-white border-b hover:bg-gray-50">
                                        {isEditing ? (
                                            <>
                                                <td className="px-2 py-2"><input type="number" value={item.year} onChange={(e) => handleInputChange(index, 'year', e.target.value)} className="w-20 p-1 border rounded" /></td>
                                                <td className="px-2 py-2"><input type="number" value={item.totalEnrollment} onChange={(e) => handleInputChange(index, 'totalEnrollment', e.target.value)} className="w-24 p-1 border rounded" /></td>
                                                <td className="px-2 py-2"><input type="number" value={item.averageAttendance} onChange={(e) => handleInputChange(index, 'averageAttendance', e.target.value)} className="w-24 p-1 border rounded" />%</td>
                                                <td className="px-2 py-2"><input type="number" value={item.graduationPercentage} onChange={(e) => handleInputChange(index, 'graduationPercentage', e.target.value)} className="w-24 p-1 border rounded" />%</td>
                                                <td className="px-2 py-2"><input type="number" value={item.simceScores.language} onChange={(e) => handleInputChange(index, 'simce_language', e.target.value)} className="w-24 p-1 border rounded" /></td>
                                                <td className="px-2 py-2"><input type="number" value={item.simceScores.math} onChange={(e) => handleInputChange(index, 'simce_math', e.target.value)} className="w-24 p-1 border rounded" /></td>
                                            </>
                                        ) : (
                                            <>
                                                <th scope="row" className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">{item.year}</th>
                                                <td className="px-6 py-4">{item.totalEnrollment}</td>
                                                <td className="px-6 py-4">{item.averageAttendance}%</td>
                                                <td className="px-6 py-4">{item.graduationPercentage}%</td>
                                                <td className="px-6 py-4">{item.simceScores.language}</td>
                                                <td className="px-6 py-4">{item.simceScores.math}</td>
                                            </>
                                        )}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                         {isEditing && (
                            <button onClick={handleAddRow} className="mt-4 flex items-center space-x-2 text-sm text-liceo-blue font-semibold hover:text-liceo-light-blue"><PlusCircle size={16} /><span>Agregar Año</span></button>
                        )}
                     </div>
                </div>
            </div>

            {/* Section 2: Per Level analysis */}
             <div className="bg-white p-6 rounded-2xl shadow-lg">
                <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-6">
                    <div className="flex items-center space-x-4">
                        <BarChartIcon className="w-10 h-10 text-liceo-blue" />
                        <div>
                            <h1 className="text-2xl font-bold text-liceo-blue">Análisis de Rendimiento por Nivel</h1>
                            <p className="text-gray-500">Rendimiento académico por nivel para un año escolar específico.</p>
                        </div>
                    </div>
                    <div className="flex items-center space-x-2">
                        <Calendar className="w-5 h-5 text-gray-500" />
                        <label htmlFor="year-select-analysis" className="font-semibold text-gray-700">Año:</label>
                        <select id="year-select-analysis" value={selectedYearForAnalysis} onChange={(e) => setSelectedYearForAnalysis(Number(e.target.value))} className="border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-liceo-light-blue">
                            {availableYears.map(year => <option key={year} value={year}>{year}</option>)}
                        </select>
                    </div>
                </div>

                {analysisByLevel.length > 0 ? (
                    <div>{analysisByLevel.map(levelData => (<LevelAnalytics key={levelData.level} data={levelData} />))}</div>
                ) : (
                    <div className="text-center py-16">
                        <h2 className="text-xl font-bold text-liceo-blue mb-2">Sin Datos Disponibles</h2>
                        <p className="text-gray-600 max-w-md mx-auto">No se encontraron datos académicos para el año {selectedYearForAnalysis} en los registros de los estudiantes.</p>
                    </div>
                )}
             </div>
        </div>
    );
};

export default HistoricalDataView;