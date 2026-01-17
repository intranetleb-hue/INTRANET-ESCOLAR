
import React, { useState, useEffect } from 'react';
import { SchoolMetrics, Student, User, View } from '../types';
import MetricCard from './MetricCard';
import SearchBar from './SearchBar';
import StudentList from './StudentList';
import EnrollmentDetailCard from './EnrollmentDetailCard';
import PlatformLinksCard from './PlatformLinksCard';
import SocialLinksCard from './SocialLinksCard';
import WithdrawalDetailCard from './WithdrawalDetailCard';
import CourseView from './CourseView';
import CriticalAlerts from './CriticalAlerts';
import { courseChangesData } from '../data/courseChangesData';
import { ArrowRightLeftIcon, UserPlusIcon, SchoolIcon, CalendarDays, Pencil, Check, UserPlus } from 'lucide-react';

interface DashboardProps {
    metrics: SchoolMetrics;
    searchQuery: string;
    setSearchQuery: (query: string) => void;
    students: Student[];
    allActiveStudents: Student[];
    onSelectStudent: (student: Student) => void;
    onInitialEnrollmentCardClick: () => void;
    onEnrollmentCardClick: () => void;
    onWithdrawalCardClick: () => void;
    onAvailableSpotsCardClick: () => void;
    onCourseChangesCardClick: () => void;
    onNewEnrollmentClick: () => void;
    withdrawnStudents: Student[];
    dayShiftTotal: number;
    nightShiftTotal: number;
    schoolYear: number;
    schoolStartDate: string;
    setSchoolStartDate: (date: string) => void;
    enrollmentAlertThreshold: number;
    setEnrollmentAlertThreshold: (threshold: number) => void;
    isAdminMode: boolean;
    isCourseSearch: boolean;
    currentUser: User;
}

const Dashboard: React.FC<DashboardProps> = ({ metrics, searchQuery, setSearchQuery, students, allActiveStudents, onSelectStudent, onInitialEnrollmentCardClick, onEnrollmentCardClick, onWithdrawalCardClick, onAvailableSpotsCardClick, onCourseChangesCardClick, onNewEnrollmentClick, withdrawnStudents, dayShiftTotal, nightShiftTotal, schoolYear, schoolStartDate, setSchoolStartDate, enrollmentAlertThreshold, setEnrollmentAlertThreshold, isAdminMode, isCourseSearch, currentUser }) => {

    const [isEditingStartDate, setIsEditingStartDate] = useState(false);
    const [tempStartDate, setTempStartDate] = useState(schoolStartDate);

    useEffect(() => {
        setTempStartDate(schoolStartDate);
    }, [schoolStartDate]);

    const handleStartDateSave = () => {
        setSchoolStartDate(tempStartDate);
        setIsEditingStartDate(false);
    };

    const handleStartDateKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            handleStartDateSave();
        } else if (e.key === 'Escape') {
            setIsEditingStartDate(false);
            setTempStartDate(schoolStartDate);
        }
    };
    
    const hasPermission = (permission: View) => currentUser.permissions.includes(permission);

    return (
        <div className="space-y-8">
            <CriticalAlerts students={allActiveStudents} />
            
            <div className="bg-white/90 backdrop-blur-lg p-6 rounded-2xl shadow-lg">
                <h2 className="text-xl font-bold text-liceo-blue mb-4">Búsqueda de Estudiante o Curso</h2>
                <SearchBar searchQuery={searchQuery} setSearchQuery={setSearchQuery} />
                {searchQuery && (
                    <div className="mt-6 border-t border-gray-200 pt-6">
                        {isCourseSearch ? (
                            <CourseView 
                                courseName={searchQuery} 
                                students={students}
                                courseChanges={courseChangesData}
                            />
                        ) : (
                            <>
                                <h2 className="text-xl font-bold text-liceo-blue mb-4">Resultados de la Búsqueda</h2>
                                <StudentList students={students} onSelectStudent={onSelectStudent} />
                            </>
                        )}
                    </div>
                )}
            </div>

            <div className="bg-white p-4 rounded-2xl shadow-md flex items-center space-x-3 text-liceo-blue border-l-4 border-liceo-gold group">
                <CalendarDays className="w-6 h-6 text-liceo-light-blue flex-shrink-0" />
                {isEditingStartDate ? (
                     <div className="flex items-center space-x-2 w-full text-sm sm:text-base">
                        <span className="font-semibold whitespace-nowrap">Inicio Año Escolar {schoolYear} (Fin Prematrícula):</span>
                        <input
                            type="text"
                            value={tempStartDate}
                            onChange={(e) => setTempStartDate(e.target.value)}
                            onKeyDown={handleStartDateKeyDown}
                            className="flex-grow bg-gray-100 border border-gray-300 rounded-md px-2 py-1 focus:outline-none focus:ring-2 focus:ring-liceo-gold"
                            autoFocus
                        />
                        <button onClick={handleStartDateSave} className="text-green-600 hover:text-green-800 transition-colors p-1 rounded-full hover:bg-green-100">
                            <Check size={20} />
                        </button>
                    </div>
                ) : (
                    <div 
                        className={`flex items-center justify-between w-full ${isAdminMode ? 'cursor-pointer' : 'cursor-default'}`} 
                        onClick={isAdminMode ? () => setIsEditingStartDate(true) : undefined}
                    >
                        <p className="text-sm sm:text-base"><span className="font-semibold">Inicio del Año Escolar {schoolYear} (Fin Prematrícula):</span> {schoolStartDate}</p>
                        {isAdminMode && <button className="text-gray-400 hover:text-liceo-blue transition-colors opacity-0 group-hover:opacity-100" onClick={(e) => { e.stopPropagation(); setIsEditingStartDate(true); }}><Pencil size={18} /></button>}
                    </div>
                )}
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {hasPermission('matriculaInicial') && <MetricCard 
                    title="Matrícula Inicial" 
                    value={metrics.initialEnrollment} 
                    icon={<SchoolIcon className="w-8 h-8 text-liceo-blue" />}
                    onClick={onInitialEnrollmentCardClick}
                />}
                {hasPermission('matriculaActual') && <EnrollmentDetailCard 
                    totalEnrollment={metrics.currentEnrollment} 
                    dayShiftTotal={dayShiftTotal}
                    nightShiftTotal={nightShiftTotal}
                    onClick={onEnrollmentCardClick} 
                    alertThreshold={enrollmentAlertThreshold}
                    // FIX: Pass the correct prop `setEnrollmentAlertThreshold` instead of the undefined `setAlertThreshold`.
                    setAlertThreshold={setEnrollmentAlertThreshold}
                    isAdminMode={isAdminMode}
                />}
                 {hasPermission('nuevasMatriculas') && <MetricCard 
                    title="Nuevas Matrículas" 
                    value={metrics.newEnrollments} 
                    icon={<UserPlus className="w-8 h-8 text-indigo-600" />} 
                    onClick={onNewEnrollmentClick}
                />}
                {hasPermission('retiros') && <WithdrawalDetailCard 
                    students={withdrawnStudents}
                    onClick={onWithdrawalCardClick}
                />}
                {hasPermission('cambiosDeCurso') && <MetricCard 
                    title="Cambios de Curso" 
                    value={metrics.courseChanges} 
                    icon={<ArrowRightLeftIcon className="w-8 h-8 text-yellow-500" />} 
                    onClick={onCourseChangesCardClick}
                />}
                {hasPermission('cuposDisponibles') && <MetricCard 
                    title="Cupos Disponibles" 
                    value={metrics.availableSpots} 
                    icon={<UserPlusIcon className="w-8 h-8 text-blue-500" />} 
                    onClick={onAvailableSpotsCardClick}
                />}
                <PlatformLinksCard />
                <SocialLinksCard />
            </div>
        </div>
    );
};

export default Dashboard;