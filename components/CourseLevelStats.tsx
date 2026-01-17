
import React, { useState, useMemo, useRef } from 'react';
import { Download, FileSpreadsheet, ListOrdered, BarChart as BarChartIcon, FileDown, Home } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, CartesianGrid, ResponsiveContainer } from 'recharts';
import { Student, LevelAnalyticsData, SubjectGrade } from '../types';
import { generateCourseStatsPDF, generateLevelSummaryPDF } from '../utils/pdfGenerator';
import { generateCourseStatsExcel, generateLevelSummaryExcel, generateYearlyDataTemplate } from '../utils/excelGenerator';
import LevelAnalytics from './LevelAnalytics';

// --- INTERFACES Y TIPOS ---
interface StudentData {
  id: number;
  name: string;
  rut: string;
  gender: 'M' | 'F';
  status: 'activo' | 'retirado';
  grades: { [key: string]: number };
  average: number;
}

// --- HELPERS ---
const getConceptualGrade = (grade: number) => {
    if (grade >= 6.0) return 'MB';
    if (grade >= 5.0) return 'B';
    if (grade >= 4.0) return 'S';
    return 'I';
};

// --- COMPONENTES DE LA VISTA ---

const Cuadro1: React.FC<{studentData: StudentData[], courseName: string, year: number}> = ({ studentData, courseName, year }) => {
    const activeStudents = studentData.filter(s => s.status === 'activo');
    const courseAverage = activeStudents.length > 0 ? (activeStudents.reduce((acc, s) => acc + s.average, 0) / activeStudents.length).toFixed(1) : 'N/A';
    const subjects = studentData.length > 0 ? Object.keys(studentData[0].grades).sort() : [];
    
    return (
        <div className="printable-section">
            <h2 className="text-xl font-bold text-black mb-4">CUADRO 1: LISTADO GENERAL DE ESTUDIANTES E NOTAS FINALES</h2>
            <p className="text-sm text-black mb-4">Curso: <strong>{courseName}</strong> - Año: <strong>{year}</strong></p>
            <div className="overflow-x-auto border border-gray-300 rounded-lg">
                <table className="w-full text-xs whitespace-nowrap">
                    <thead className="bg-gray-100">
                        <tr style={{ height: '20px' }}>
                            <th className="p-1 font-semibold text-black border" style={{ width: '40px' }}>Nº</th>
                            <th className="p-1 font-semibold text-black border" style={{ width: '250px' }}>Nombre del estudiante</th>
                            <th className="p-1 font-semibold text-black border" style={{ width: '100px' }}>RUT</th>
                            <th className="p-1 font-semibold text-black border text-center" style={{ width: '50px' }}>Sexo</th>
                            {subjects.map(s => <th key={s} className="p-1 font-semibold text-black border text-center" style={{ width: '65px' }}>{s}</th>)}
                            <th className="p-1 font-semibold text-black border text-center" style={{ width: '80px' }}>Promedio Final</th>
                        </tr>
                    </thead>
                    <tbody>
                        {studentData.map((s, index) => (
                            <tr key={s.id} className={`border-b ${s.status === 'retirado' ? 'bg-gray-300' : 'bg-white'}`} style={{ height: '20px' }}>
                                <td className="p-1 text-black text-center border">{index + 1}</td>
                                <td className="p-1 text-black border">{s.name} {s.status === 'retirado' && '(RETIRADO)'}</td>
                                <td className="p-1 text-black border">{s.rut}</td>
                                <td className="p-1 text-black text-center border">{s.gender}</td>
                                {subjects.map(sub => (
                                    <td key={sub} className={`p-1 text-center font-semibold text-black border`}>{s.grades[sub]?.toFixed(1) ?? '-'}</td>
                                ))}
                                <td className={`p-1 text-center font-bold text-black border`}>{s.average.toFixed(1)}</td>
                            </tr>
                        ))}
                        <tr className="bg-gray-100 font-bold" style={{ height: '20px' }}>
                            <td colSpan={4 + subjects.length} className="p-1 text-black border text-right">PROMEDIO GENERAL DEL CURSO</td>
                            <td className="p-1 text-center text-black border">{courseAverage}</td>
                        </tr>
                    </tbody>
                </table>
            </div>
            <p className="text-xs text-black mt-2">* Fila con fondo gris indica estudiante retirado.</p>
        </div>
    );
};

const Cuadro2yGrafico: React.FC<{ subject: string, studentData: StudentData[] }> = ({ subject, studentData }) => {
    const [isChartReady, setIsChartReady] = React.useState(false);

    React.useEffect(() => {
        const timer = setTimeout(() => setIsChartReady(true), 100);
        return () => clearTimeout(timer);
    }, []);

    const stats = { MB: {M:0, F:0}, B: {M:0, F:0}, S: {M:0, F:0}, I: {M:0, F:0} };
    const activeStudents = studentData.filter(s => s.status === 'activo' && s.grades[subject] !== undefined);
    
    activeStudents.forEach(s => {
        const grade = s.grades[subject];
        const concept = getConceptualGrade(grade) as keyof typeof stats;
        stats[concept][s.gender]++;
    });

    const mTotal = stats.MB.M + stats.B.M + stats.S.M + stats.I.M;
    const fTotal = stats.MB.F + stats.B.F + stats.S.F + stats.I.F;
    const grandTotal = mTotal + fTotal;

    const tableData = (['MB', 'B', 'S', 'I'] as const).map(concept => {
        const mCount = stats[concept].M;
        const fCount = stats[concept].F;
        const totalCount = mCount + fCount;
        return {
            concepto: concept,
            masculinoCant: mCount,
            masculinoPorc: mTotal > 0 ? ((mCount / mTotal) * 100).toFixed(0) + '%' : '0%',
            femeninoCant: fCount,
            femeninoPorc: fTotal > 0 ? ((fCount / fTotal) * 100).toFixed(0) + '%' : '0%',
            totalEstudiantes: totalCount,
            porcentajeTotal: grandTotal > 0 ? ((totalCount / grandTotal) * 100).toFixed(0) + '%' : '0%',
        };
    });

    const chartData = (['MB', 'B', 'S', 'I'] as const).map(concept => ({
        name: concept,
        Masculino: stats[concept].M,
        Femenino: stats[concept].F
    }));

    return (
        <div className="border-t-2 border-dashed border-gray-200 pt-8 printable-section">
            <h2 className="text-xl font-bold text-black mb-4">{`ANÁLISIS DE LOGRO POR ASIGNATURA: ${subject}`}</h2>
            
            <div className="w-full overflow-x-auto">
                <div className="border border-gray-300 rounded-lg">
                    <table className="w-full text-xs" style={{ minWidth: '600px' }}>
                         <thead className="bg-gray-100">
                            <tr style={{ height: '20px' }}>
                                {['Concepto', 'Masculino (Cant)', 'Masculino (%)', 'Femenino (Cant)', 'Femenino (%)', 'Total Estudiantes', '% Total', 'Sin Nota'].map(h => (
                                    <th key={h} className="p-1 font-semibold text-black border">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {tableData.map(d => (
                                <tr key={d.concepto} className="border-b bg-white" style={{ height: '20px' }}>
                                    <td className="p-1 text-center font-semibold text-black border">{d.concepto}</td>
                                    <td className="p-1 text-center text-black border">{d.masculinoCant}</td>
                                    <td className="p-1 text-center text-black border">{d.masculinoPorc}</td>
                                    <td className="p-1 text-center text-black border">{d.femeninoCant}</td>
                                    <td className="p-1 text-center text-black border">{d.femeninoPorc}</td>
                                    <td className="p-1 text-center text-black border">{d.totalEstudiantes}</td>
                                    <td className="p-1 text-center text-black border">{d.porcentajeTotal}</td>
                                    <td className="p-1 text-center text-black border">0</td>
                                </tr>
                            ))}
                            <tr className="bg-gray-100 font-bold" style={{ height: '20px' }}>
                                <td className="p-1 text-center text-black border">Total asignatura</td>
                                <td className="p-1 text-center text-black border">{mTotal}</td>
                                <td className="p-1 text-center text-black border">{mTotal > 0 ? '100%' : '0%'}</td>
                                <td className="p-1 text-center text-black border">{fTotal}</td>
                                <td className="p-1 text-center text-black border">{fTotal > 0 ? '100%' : '0%'}</td>
                                <td className="p-1 text-center text-black border">{grandTotal}</td>
                                <td className="p-1 text-center text-black border">{grandTotal > 0 ? '100%' : '0%'}</td>
                                <td className="p-1 text-center text-black border">0</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="relative mt-8 w-full h-[350px] bg-gray-50 p-4 rounded-lg border border-gray-300 min-w-0">
                {isChartReady ? (
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" />
                            <YAxis allowDecimals={false} />
                            <Tooltip />
                            <Legend />
                            <Bar dataKey="Masculino" fill="#3b82f6" />
                            <Bar dataKey="Femenino" fill="#ec4899" />
                        </BarChart>
                    </ResponsiveContainer>
                ) : (
                    <div className="flex items-center justify-center h-full">
                        <p className="text-liceo-blue animate-pulse">Cargando gráfico...</p>
                    </div>
                )}
            </div>
        </div>
    );
};

const BloqueDescarga: React.FC<{ onDownloadExcel: () => void, onDownloadPdf: () => void }> = ({ onDownloadExcel, onDownloadPdf }) => (
    <div className="border-t-2 border-dashed border-gray-200 pt-8 mt-12">
        <h2 className="text-xl font-bold text-black mb-4">Opciones de Descarga del Curso</h2>
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <button onClick={onDownloadExcel} className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-5 rounded-lg flex items-center space-x-3 transition-colors border border-green-700">
                <FileSpreadsheet size={20}/>
                <span>Descargar en Excel</span>
            </button>
             <button onClick={onDownloadPdf} className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-5 rounded-lg flex items-center space-x-3 transition-colors border border-red-700">
                <Download size={20}/>
                <span>Descargar en PDF</span>
            </button>
        </div>
    </div>
);

const LevelSummaryView: React.FC<{ analysisData: LevelAnalyticsData[], year: number, onDownloadPdf: () => void, onDownloadExcel: () => void }> = ({ analysisData, year, onDownloadPdf, onDownloadExcel }) => (
    <div className="animate-fade-in">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
            <div>
                <h2 className="text-2xl font-bold text-liceo-blue flex items-center">
                    <BarChartIcon className="w-7 h-7 mr-3 text-liceo-light-blue" />
                    Resumen de Rendimiento por Nivel - {year}
                </h2>
                <p className="text-gray-600 mt-1">Análisis consolidado del rendimiento académico para cada nivel en el año seleccionado.</p>
            </div>
            <div className="flex items-center space-x-2 self-end md:self-center">
                <button onClick={onDownloadExcel} className="bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-3 rounded-lg flex items-center space-x-2 transition-colors text-sm">
                    <FileSpreadsheet size={16} /><span>Excel</span>
                </button>
                <button onClick={onDownloadPdf} className="bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-3 rounded-lg flex items-center space-x-2 transition-colors text-sm">
                    <Download size={16} /><span>PDF</span>
                </button>
            </div>
        </div>
        <div className="space-y-8 mt-6">
            {analysisData.map(levelData => (
                <LevelAnalytics key={levelData.level} data={levelData} />
            ))}
        </div>
    </div>
);


const CourseLevelStats: React.FC<{ students: Student[], onHome: () => void }> = ({ students: allStudents, onHome }) => {
    const [selectedYear, setSelectedYear] = useState<string>('');
    const [selectedCourse, setSelectedCourse] = useState<string>('');
    const printableRef = useRef<HTMLDivElement>(null);

    const availableYears = useMemo(() => {
        const years = new Set<number>();
        allStudents.forEach(s => s.academicHistory.forEach(h => years.add(h.year)));
        return Array.from(years).sort((a, b) => b - a);
    }, [allStudents]);

    const studentsForSelectedYear = useMemo(() => {
        if (!selectedYear) return [];
        const yearNum = parseInt(selectedYear, 10);
        return allStudents.filter(s => s.academicHistory.some(h => h.year === yearNum));
    }, [allStudents, selectedYear]);

    const availableCourses = useMemo(() => {
        if (!selectedYear) return [];
        const courses = new Set<string>();
        studentsForSelectedYear.forEach(s => courses.add(s.course));
        return Array.from(courses).sort();
    }, [studentsForSelectedYear, selectedYear]);
    
    const analysisByLevel = useMemo((): LevelAnalyticsData[] => {
        if (!selectedYear || studentsForSelectedYear.length === 0) return [];

        const yearNum = parseInt(selectedYear, 10);
        const dataForYear: { [level: string]: { allSubjects: SubjectGrade[], studentRuts: Set<string> } } = {};

        studentsForSelectedYear.forEach(student => {
            const recordForYear = student.academicHistory.find(h => h.year === yearNum);
            if (recordForYear && recordForYear.subjects.length > 0) {
                const level = recordForYear.level;
                if (!dataForYear[level]) {
                    dataForYear[level] = { allSubjects: [], studentRuts: new Set() };
                }
                dataForYear[level].allSubjects.push(...recordForYear.subjects);
                dataForYear[level].studentRuts.add(student.rut);
            }
        });
        const result: LevelAnalyticsData[] = Object.entries(dataForYear).map(([level, data]) => {
            const { allSubjects, studentRuts } = data;
            const studentCount = studentRuts.size;

            if (studentCount === 0 || allSubjects.length === 0) return null;
            
            const allGrades = allSubjects.map(s => s.finalGrade);
            const levelAverage = allGrades.reduce((sum, grade) => sum + grade, 0) / allGrades.length;
            
            let failingStudents = 0;
            let highAchieverStudents = 0;

            studentRuts.forEach(rut => {
                const student = studentsForSelectedYear.find(s => s.rut === rut);
                const record = student?.academicHistory.find(h => h.year === yearNum && h.level === level);
                if(record && record.subjects.length > 0) {
                    const studentAverage = record.subjects.reduce((sum, s) => sum + s.finalGrade, 0) / record.subjects.length;
                    if (studentAverage < 4.0) failingStudents++;
                    if (studentAverage >= 6.0) highAchieverStudents++;
                }
            });
            
            const failingPercentage = (failingStudents / studentCount) * 100;
            const highAchieverPercentage = (highAchieverStudents / studentCount) * 100;
            
            const subjectGrades: { [name: string]: number[] } = {};
            allSubjects.forEach(subject => {
                if (!subjectGrades[subject.name]) subjectGrades[subject.name] = [];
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
    }, [studentsForSelectedYear, selectedYear]);

    const courseData: StudentData[] | null = useMemo(() => {
        if (!selectedYear || !selectedCourse) return null;
        
        const yearNum = parseInt(selectedYear, 10);
        return studentsForSelectedYear
            .filter(s => s.course === selectedCourse)
            .map(student => {
                const historyForYear = student.academicHistory.find(h => h.year === yearNum);
                const grades: { [key: string]: number } = {};
                let sum = 0;
                let count = 0;
                if (historyForYear) {
                    historyForYear.subjects.forEach(subject => {
                        grades[subject.name] = subject.finalGrade;
                        sum += subject.finalGrade;
                        count++;
                    });
                }
                return {
                    id: student.id, name: student.name, rut: student.rut, gender: student.gender, status: student.status,
                    grades, average: count > 0 ? parseFloat((sum / count).toFixed(1)) : 0,
                };
            }).sort((a,b) => a.name.localeCompare(b.name));
    }, [studentsForSelectedYear, selectedYear, selectedCourse]);

    const subjectsForCourse = useMemo(() => {
        if (!courseData || courseData.length === 0) return [];
        const subjects = new Set<string>();
        courseData.forEach(student => {
            Object.keys(student.grades).forEach(subject => subjects.add(subject));
        });
        return Array.from(subjects).sort();
    }, [courseData]);

    const handleYearChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setSelectedYear(e.target.value);
        setSelectedCourse('');
    };

    const handleDownloadCoursePdf = async () => {
        if (printableRef.current && selectedCourse && selectedYear) {
            await generateCourseStatsPDF(printableRef.current, selectedCourse, parseInt(selectedYear, 10));
        }
    };
    
    const handleDownloadCourseExcel = () => {
        if (courseData && selectedCourse && selectedYear && subjectsForCourse.length > 0) {
            generateCourseStatsExcel(courseData, selectedCourse, parseInt(selectedYear, 10));
        }
    };

    const handleDownloadLevelPdf = () => {
        if (analysisByLevel.length > 0 && selectedYear) {
            generateLevelSummaryPDF(analysisByLevel, parseInt(selectedYear, 10));
        }
    };
    
    const handleDownloadLevelExcel = () => {
        if (analysisByLevel.length > 0 && selectedYear) {
            generateLevelSummaryExcel(analysisByLevel, parseInt(selectedYear, 10));
        }
    };
    
    const renderContent = () => {
        if (selectedYear && !selectedCourse) {
             if (analysisByLevel.length > 0) {
                return <LevelSummaryView analysisData={analysisByLevel} year={parseInt(selectedYear, 10)} onDownloadPdf={handleDownloadLevelPdf} onDownloadExcel={handleDownloadLevelExcel} />;
            } else {
                 return (
                    <div className="text-center py-16">
                        <h2 className="text-xl font-bold text-liceo-blue mb-2">Sin Datos para el Año {selectedYear}</h2>
                        <p className="text-gray-600 max-w-md mx-auto">No se encontraron registros académicos para el año seleccionado. Verifique los datos cargados.</p>
                    </div>
                );
            }
        }
        if (selectedCourse && courseData) {
            return (
                <div className="animate-fade-in">
                    <div ref={printableRef} className="space-y-12 bg-white p-4">
                        <Cuadro1 studentData={courseData} courseName={selectedCourse} year={parseInt(selectedYear, 10)} />
                        {subjectsForCourse.map(subject => <Cuadro2yGrafico key={subject} subject={subject} studentData={courseData} />)}
                    </div>
                    <BloqueDescarga onDownloadExcel={handleDownloadCourseExcel} onDownloadPdf={handleDownloadCoursePdf} />
                </div>
            );
        }
        return (
            <div className="text-center py-16">
                <h2 className="text-xl font-bold text-liceo-blue mb-2">Seleccione un año y un curso</h2>
                <p className="text-gray-600 max-w-md mx-auto">Elija los filtros en la parte superior para cargar y visualizar las estadísticas académicas correspondientes.</p>
            </div>
        );
    }

    return (
        <div className="bg-white p-6 rounded-2xl shadow-lg mt-8 space-y-8">
            {/* Home Button */}
            <div className="mb-2">
                <button onClick={onHome} className="flex items-center space-x-2 text-liceo-blue hover:text-liceo-light-blue font-semibold transition-colors">
                    <Home size={18} />
                    <span>Volver al Panel Principal</span>
                </button>
            </div>

            <div className="bg-liceo-blue/5 p-4 rounded-lg border border-liceo-blue/20">
                <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                    <div>
                        <h3 className="text-lg font-bold text-liceo-blue flex items-center">
                            <FileDown className="w-5 h-5 mr-3" />
                            Plantilla de Carga Anual
                        </h3>
                        <p className="text-sm text-gray-600 mt-1">
                            Descarga esta plantilla para consolidar y analizar los datos de un año escolar completo.
                        </p>
                    </div>
                    <button
                        onClick={generateYearlyDataTemplate}
                        className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg flex items-center space-x-2 transition-colors shrink-0"
                    >
                        <FileSpreadsheet size={18} />
                        <span>Descargar Plantilla</span>
                    </button>
                </div>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4 pb-6 border-b border-gray-200">
                <div className="flex-1">
                    <label htmlFor="year-select" className="block text-sm font-bold text-gray-700 mb-1">1. Seleccionar Año</label>
                    <select id="year-select" value={selectedYear} onChange={handleYearChange} className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-liceo-light-blue">
                        <option value="">-- Año Escolar --</option>
                        {availableYears.map(year => <option key={year} value={year}>{year}</option>)}
                    </select>
                </div>
                <div className="flex-1">
                     <label htmlFor="course-select" className="block text-sm font-bold text-gray-700 mb-1">2. Seleccionar Curso (Opcional)</label>
                    <select id="course-select" value={selectedCourse} onChange={e => setSelectedCourse(e.target.value)} disabled={!selectedYear} className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-liceo-light-blue disabled:bg-gray-100">
                        <option value="">-- Ver Resumen por Nivel --</option>
                        {availableCourses.map(course => <option key={course} value={course}>{course}</option>)}
                    </select>
                </div>
            </div>
            {renderContent()}
        </div>
    );
};

export default CourseLevelStats;