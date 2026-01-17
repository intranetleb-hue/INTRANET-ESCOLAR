

import React, { useMemo, useState, useEffect } from 'react';
import { Student, Alert, AlertLevel, Role } from '../types';
import AlertIndicator from './AlertIndicator';
import AcademicHistory from './AcademicHistory';
import AttendanceChart from './charts/AttendanceChart';
import VocationalGuidance from './VocationalGuidance';
import PersonalInfo from './PersonalInfo';
import { generateAcademicHistoryPDF, generateAttendancePDF, generateInterviewsPDF, generateSummaryPDF, generateVocationalPDF, generateSocialWorkPDF, generateCompletePDF } from '../utils/pdfGenerator';
import { generateAcademicHistoryExcel, generateAttendanceExcel, generateInterviewsExcel, generateSummaryExcel, generateVocationalExcel, generateSocialWorkExcel } from '../utils/excelGenerator';
import AcademicEvolutionChart from './charts/AcademicEvolutionChart';
import AtrasosLog from './AtrasosLog';
import MedicalJustifications from './MedicalJustifications';
import AttendanceTable from './AttendanceTable';
import EntrevistasPsicosociales from './EntrevistasPsicosociales';
import DownloadButton from './DownloadButton';
import AsistenciaSocial from './AsistenciaSocial';
import { Download, ShieldCheck, AlertTriangle, Home } from 'lucide-react';

interface StudentProfileProps {
    student: Student;
    onUpdateStudent: (student: Student) => void;
    isAdminMode: boolean;
    onHome: () => void;
    currentUserRole: Role;
}

const getAlerts = (student: Student): Alert[] => {
    const alerts: Alert[] = [];
    
    // Academic Alert
    const lastYearHistory = student.academicHistory[student.academicHistory.length - 1];
    if (lastYearHistory) {
        const grades = lastYearHistory.subjects.map(s => s.finalGrade);
        const average = grades.length > 0 ? grades.reduce((a, b) => a + b, 0) / grades.length : 0;
        const failingGrades = grades.filter(g => g < 4.0).length;

        if (average < 4.5 || failingGrades >= 2) {
            alerts.push({ type: 'Académico', level: AlertLevel.Alto, message: `Promedio bajo (${average.toFixed(1)}) y/o ${failingGrades} ramo(s) reprobado(s).` });
        } else if (average < 5.0 || failingGrades === 1) {
            alerts.push({ type: 'Académico', level: AlertLevel.Medio, message: `Rendimiento descendido. Promedio ${average.toFixed(1)}.` });
        }
    }
    
    // Attendance Alert
    const lastAttendance = student.attendance[student.attendance.length - 1];
    if (lastAttendance) {
        if (lastAttendance.percentage < 85) {
            alerts.push({ type: 'Asistencia', level: AlertLevel.Alto, message: `Asistencia inferior al 85% (${lastAttendance.percentage}%). Riesgo de repitencia.` });
        } else if (lastAttendance.percentage < 90) {
            alerts.push({ type: 'Asistencia', level: AlertLevel.Medio, message: `Asistencia bajo el 90% (${lastAttendance.percentage}%).` });
        }
    }

    // Psychosocial Alert
    const hasNegativeObservation = student.observations.some(obs => obs.toLowerCase().includes('conflicto') || obs.toLowerCase().includes('dificultades'));
    if (hasNegativeObservation || student.entrevistas.length > 0 || student.asistenciaSocial.length > 0) {
        alerts.push({ type: 'Psicosocial', level: AlertLevel.Medio, message: 'Se registran observaciones o intervenciones psicosociales/sociales.' });
    }

    // Administrative Alerts (separate)
    if (student.aulaSegura) {
        alerts.push({
            type: 'Administrativo',
            level: AlertLevel.Alto,
            subtype: 'aulaSegura',
            message: 'Estudiante con Aula Segura. NO ELIMINAR del SIGE MINEDUC.'
        });
    }
    if (student.cierreAnticipado) {
        alerts.push({
            type: 'Administrativo',
            level: AlertLevel.Alto,
            subtype: 'cierreAnticipado',
            message: 'Estudiante con Cierre Anticipado de Año. NO ELIMINAR del SIGE MINEDUC.'
        });
    }


    if (alerts.length === 0) {
      alerts.push({type: 'Académico', level: AlertLevel.Bajo, message: 'Sin alertas significativas. Rendimiento y asistencia adecuados.'})
    }

    return alerts;
};

type Tab = 'resumen' | 'academico' | 'asistencia' | 'entrevistas' | 'social' | 'vocacional';

const StudentProfile: React.FC<StudentProfileProps> = ({ student, onUpdateStudent, isAdminMode, onHome, currentUserRole }) => {
    const [activeTab, setActiveTab] = useState<Tab>('resumen');
    const [editedStudent, setEditedStudent] = useState<Student>(student);
    const [isEditingInfo, setIsEditingInfo] = useState(false);

    useEffect(() => {
        setEditedStudent(student);
        // Ensure editing mode is turned off when student changes
        setIsEditingInfo(false);
    }, [student]);
    
    const alerts = useMemo(() => getAlerts(editedStudent), [editedStudent]);

    const hasSpecialPermissions = useMemo(() => {
        const allowedRoles: Role[] = ['admin', 'director', 'subdirectorAcademico', 'subdirectorConvivencia'];
        return allowedRoles.includes(currentUserRole);
    }, [currentUserRole]);

    const handleToggle = (field: 'aulaSegura' | 'cierreAnticipado') => {
        if (!hasSpecialPermissions) return;
        const updatedStudent = { ...editedStudent, [field]: !editedStudent[field] };
        setEditedStudent(updatedStudent);
        onUpdateStudent(updatedStudent); // Save immediately
    };

    const handleInfoChange = (field: string, value: string) => {
        setEditedStudent(prev => {
            const keys = field.split('.');
            if (keys.length > 1 && keys[0] === 'personalInfo') {
                return {
                    ...prev,
                    personalInfo: {
                        ...prev.personalInfo,
                        [keys[1]]: value,
                    }
                };
            }
            return { ...prev, [field]: value };
        });
    };
    
    const handleSaveInfo = () => {
        let finalStudentData = { ...editedStudent };

        // Check for RUT change and create history
        if (editedStudent.rut !== student.rut) {
            finalStudentData.rutHistory = {
                previousRut: student.rut,
                changeDate: new Date().toISOString().split('T')[0], // YYYY-MM-DD format
            };
        }

        // Check for Name change and create history
        if (editedStudent.name !== student.name) {
            finalStudentData.lastNameChange = {
                previousName: student.name,
                changeDate: new Date().toISOString().split('T')[0], // YYYY-MM-DD format
            };
        }

        onUpdateStudent(finalStudentData);
        setIsEditingInfo(false);
    };


    const handleCancelEdit = () => {
        setEditedStudent(student); // Revert changes
        setIsEditingInfo(false);
    };


    const handleDownloadPDF = () => {
        switch (activeTab) {
            case 'resumen':
                generateSummaryPDF(editedStudent, alerts);
                break;
            case 'academico':
                generateAcademicHistoryPDF(editedStudent);
                break;
            case 'asistencia':
                generateAttendancePDF(editedStudent);
                break;
            case 'entrevistas':
                generateInterviewsPDF(editedStudent);
                break;
            case 'social':
                generateSocialWorkPDF(editedStudent);
                break;
            case 'vocacional':
                generateVocationalPDF(editedStudent);
                break;
        }
    };

    const handleDownloadExcel = () => {
        switch (activeTab) {
             case 'resumen':
                generateSummaryExcel(editedStudent, alerts);
                break;
            case 'academico':
                generateAcademicHistoryExcel(editedStudent);
                break;
            case 'asistencia':
                generateAttendanceExcel(editedStudent);
                break;
            case 'entrevistas':
                generateInterviewsExcel(editedStudent);
                break;
            case 'social':
                generateSocialWorkExcel(editedStudent);
                break;
            case 'vocacional':
                generateVocationalExcel(editedStudent);
                break;
        }
    };
    
    const handleDownloadCompletePDF = () => {
        generateCompletePDF(editedStudent, alerts);
    };


    const TabButton = ({ tab, label }: { tab: Tab; label: string }) => (
        <button
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 text-sm font-semibold rounded-full transition-colors duration-300 ${
                activeTab === tab 
                ? 'bg-liceo-blue text-white shadow' 
                : 'text-gray-600 hover:bg-gray-200'
            }`}
        >
            {label}
        </button>
    );

    const originalCourseParts = editedStudent.course.split(' ');
    const finalPart = originalCourseParts[originalCourseParts.length - 1];
    let courseLevelDisplay, courseLetterDisplay;

    if (originalCourseParts.length > 1 && finalPart.length === 1 && finalPart.match(/[A-Z]/i)) {
        courseLevelDisplay = originalCourseParts.slice(0, -1).join(' ');
        courseLetterDisplay = finalPart;
    } else {
        courseLevelDisplay = editedStudent.course;
        courseLetterDisplay = '';
    }

    const ToggleSwitch: React.FC<{ label: string; isEnabled: boolean; onToggle: () => void; }> = ({ label, isEnabled, onToggle }) => (
        <div className="flex items-center justify-between">
            <span className="text-gray-700">{label}</span>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" checked={isEnabled} onChange={onToggle} className="sr-only peer" />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-liceo-blue"></div>
            </label>
        </div>
    );
    
    const ChangeHistoryAlert: React.FC<{ message: React.ReactNode }> = ({ message }) => (
        <div className="bg-yellow-50 border-l-4 border-yellow-400 text-yellow-800 p-3 rounded-md text-sm flex items-start space-x-2">
            <AlertTriangle size={18} className="flex-shrink-0 mt-0.5 text-yellow-500" />
            <div>{message}</div>
        </div>
    );


    return (
        <div className="bg-white p-6 rounded-2xl shadow-lg animate-fade-in">
            {/* Header */}
            <div className="mb-4">
                <button onClick={onHome} className="flex items-center space-x-2 text-liceo-blue hover:text-liceo-light-blue font-semibold transition-colors">
                    <Home size={18} />
                    <span>Volver al Panel Principal</span>
                </button>
            </div>

            <div className="flex flex-col md:flex-row items-center md:items-start border-b pb-6 mb-6">
                <div className="w-32 h-32 rounded-full bg-liceo-blue flex flex-col items-center justify-center text-center p-2 mr-0 md:mr-6 mb-4 md:mb-0 border-4 border-liceo-gold shadow-md">
                    <span className="text-white text-lg font-semibold leading-tight">{courseLevelDisplay}</span>
                    {courseLetterDisplay && <span className="text-liceo-gold text-5xl font-bold">{courseLetterDisplay}</span>}
                </div>
                <div className="flex-1 text-center md:text-left">
                    <h2 className="text-3xl font-bold text-liceo-blue">{editedStudent.name}</h2>
                    {editedStudent.personalInfo.socialName && (
                        <p className="text-xl text-gray-700 font-semibold">(Nombre Social: {editedStudent.personalInfo.socialName})</p>
                    )}
                    <p className="text-lg text-gray-600 mt-1">RUT: {editedStudent.rut}</p>
                </div>
                 <button
                    onClick={handleDownloadCompletePDF}
                    className="mt-4 md:mt-0 bg-liceo-blue text-white py-2 px-4 rounded-lg hover:bg-liceo-light-blue transition-colors flex items-center space-x-2"
                    title="Descargar Informe de Evolución Académica"
                >
                    <Download size={18} />
                    <span>Descargar Ficha Completa</span>
                </button>
            </div>

            {/* Tab Navigation & Download */}
            <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 bg-gray-100 p-1 rounded-full w-full md:w-auto">
                    <TabButton tab="resumen" label="Resumen" />
                    <TabButton tab="academico" label="Académico" />
                    <TabButton tab="asistencia" label="Asistencia y Atrasos" />
                    <TabButton tab="entrevistas" label="Entrevistas" />
                    <TabButton tab="social" label="Asistencia Social" />
                    <TabButton tab="vocacional" label="Orientación Vocacional" />
                </div>
                <DownloadButton onDownloadPDF={handleDownloadPDF} onDownloadExcel={handleDownloadExcel} />
            </div>


            {/* Tab Content */}
            <div className="min-h-[400px]">
                {activeTab === 'resumen' && (
                    <div className="space-y-6 animate-fade-in">
                        <div className="space-y-3">
                            {editedStudent.rutHistory && (
                                <ChangeHistoryAlert message={
                                    <>
                                        <strong>Cambio de RUT registrado:</strong> El RUT fue actualizado de <strong>{editedStudent.rutHistory.previousRut}</strong> al actual el {new Date(editedStudent.rutHistory.changeDate).toLocaleDateString('es-CL')}.
                                    </>
                                } />
                            )}
                            {editedStudent.lastNameChange && (
                                <ChangeHistoryAlert message={
                                    <>
                                        <strong>Cambio de Nombre Legal registrado:</strong> El nombre fue actualizado de "<strong>{editedStudent.lastNameChange.previousName}</strong>" al actual el {new Date(editedStudent.lastNameChange.changeDate).toLocaleDateString('es-CL')}.
                                    </>
                                } />
                            )}
                        </div>
                        <div>
                             <h3 className="text-xl font-bold text-liceo-blue mb-3">Alertas Tempranas</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {alerts.map((alert, index) => <AlertIndicator key={`${alert.type}-${index}`} alert={alert} />)}
                            </div>
                        </div>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                             <div className="p-4 bg-gray-50 rounded-lg">
                                <PersonalInfo 
                                    studentData={editedStudent}
                                    isEditing={isEditingInfo}
                                    onEdit={() => setIsEditingInfo(true)}
                                    onSave={handleSaveInfo}
                                    onCancel={handleCancelEdit}
                                    onInfoChange={handleInfoChange}
                                    isAdminMode={isAdminMode}
                                />
                            </div>
                            <div className="p-4 bg-gray-50 rounded-lg">
                                <h3 className="text-xl font-bold text-liceo-blue mb-3">Evolución de Promedios (Años Aprobados)</h3>
                                <div className="relative w-full h-[350px] min-w-0">
                                    <AcademicEvolutionChart academicHistory={editedStudent.academicHistory} />
                                </div>
                            </div>
                            {hasSpecialPermissions && (
                                <div className="p-4 bg-gray-50 rounded-lg lg:col-span-2">
                                    <h3 className="text-xl font-bold text-liceo-blue mb-4 flex items-center"><ShieldCheck className="w-6 h-6 mr-2 text-liceo-gold"/>Situación Especial (Registro Manual)</h3>
                                    <div className="space-y-4 max-w-md">
                                        <ToggleSwitch
                                            label="Aplicación de Aula Segura"
                                            isEnabled={!!editedStudent.aulaSegura}
                                            onToggle={() => handleToggle('aulaSegura')}
                                        />
                                        <ToggleSwitch
                                            label="Cierre Anticipado de Año Escolar"
                                            isEnabled={!!editedStudent.cierreAnticipado}
                                            onToggle={() => handleToggle('cierreAnticipado')}
                                        />
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}
                {activeTab === 'academico' && <AcademicHistory academicHistory={editedStudent.academicHistory} />}
                {activeTab === 'asistencia' && (
                    <div className="space-y-6 animate-fade-in">
                        <div className="p-4 bg-gray-50 rounded-lg">
                            <h3 className="text-xl font-bold text-liceo-blue mb-1">Evolución de Asistencia Mensual</h3>
                             <p className="text-sm text-gray-500 mb-3">Corresponde al año en curso</p>
                            <div className="relative w-full h-[350px] min-w-0">
                                <AttendanceChart attendance={editedStudent.attendance} />
                            </div>
                            <div className="mt-6 border-t pt-4">
                                <h3 className="text-lg font-bold text-liceo-blue mb-2">Registro Detallado de Asistencia</h3>
                                <AttendanceTable attendance={editedStudent.attendance} />
                            </div>
                        </div>
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <AtrasosLog initialAtrasos={editedStudent.atrasos} />
                            <MedicalJustifications initialJustificativos={editedStudent.justificativos} />
                        </div>
                    </div>
                )}
                {activeTab === 'entrevistas' && <EntrevistasPsicosociales initialEntrevistas={editedStudent.entrevistas} />}
                {activeTab === 'social' && <AsistenciaSocial initialAsistenciaSocial={editedStudent.asistenciaSocial} />}
                {activeTab === 'vocacional' && <VocationalGuidance student={editedStudent} />}
            </div>
        </div>
    );
};

export default StudentProfile;
