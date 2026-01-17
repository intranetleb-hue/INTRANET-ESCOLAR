







import React, { useState, useMemo, useEffect } from 'react';
import { Student, SchoolMetrics, HistoricalArchive, YearlyDataSnapshot, User, Role } from './types';
import LoginScreen from './components/LoginScreen';
import Dashboard from './components/Dashboard';
import StudentProfile from './components/StudentProfile';
import DataManagementModal from './components/DataManagementModal';
import EnrollmentDetailModal from './components/EnrollmentDetailModal';
import WithdrawalDetailModal from './components/WithdrawalDetailModal';
import AvailableSpotsModal from './components/AvailableSpotsModal';
import InitialEnrollmentModal from './components/InitialEnrollmentModal';
import CourseChangesModal from './components/CourseChangesModal';
import NewEnrollmentsView from './components/NewEnrollmentsView';
import HistoricalDataView from './components/HistoricalDataView';
import RealTimeClock from './components/RealTimeClock';
import WelcomeMessage from './components/WelcomeMessage';
import CourseLevelStats from './components/CourseLevelStats';
import CloseYearModal from './components/CloseYearModal';
import ArchiveView from './components/ArchiveView';
import UserManagementView from './components/UserManagementView';
import { students as mockStudents, schoolMetrics as initialMetrics } from './data/mockData';
import { courseChangesData } from './data/courseChangesData';
import { daySchoolStructure, nightSchoolStructure } from './data/schoolStructure';
import { Database, Pencil, Check, LayoutDashboard, BookMarked, LogOut, BarChart2, UserPlus, ClipboardEdit, CalendarCheck, Archive, DatabaseBackup, User as UserIcon, Users } from 'lucide-react';
import { View } from './types';
import { getUsers, addUser, removeUser, updateUser } from './data/authData';
import { roleDisplayNames } from './data/roleData';

const App: React.FC = () => {
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [allUsers, setAllUsers] = useState<User[]>(() => getUsers());
    const [activeSessions, setActiveSessions] = useState<string[]>([]);
    const [students, setStudents] = useState<Student[]>([]);
    const [initialStudents, setInitialStudents] = useState<Student[]>([]);
    const [metrics, setMetrics] = useState<SchoolMetrics>(initialMetrics);
    const [historicalArchive, setHistoricalArchive] = useState<HistoricalArchive>({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isDataManagementModalOpen, setIsDataManagementModalOpen] = useState(false);
    const [isEnrollmentDetailModalOpen, setIsEnrollmentDetailModalOpen] = useState(false);
    const [isWithdrawalDetailModalOpen, setIsWithdrawalDetailModalOpen] = useState(false);
    const [isAvailableSpotsModalOpen, setIsAvailableSpotsModalOpen] = useState(false);
    const [isInitialEnrollmentModalOpen, setIsInitialEnrollmentModalOpen] = useState(false);
    const [isCourseChangesModalOpen, setIsCourseChangesModalOpen] = useState(false);
    const [isCloseYearModalOpen, setIsCloseYearModalOpen] = useState(false);
    const [schoolYear, setSchoolYear] = useState<number>(2026);
    const [isEditingYear, setIsEditingYear] = useState(false);
    const [schoolStartDate, setSchoolStartDate] = useState<string>('02 de Marzo de 2026');
    const [enrollmentAlertThreshold, setEnrollmentAlertThreshold] = useState<number>(1200);
    
    const [intranetName, setIntranetName] = useState<string>('INTRANET');
    const [isEditingName, setIsEditingName] = useState(false);

    const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [currentView, setCurrentView] = useState<View>('dashboard');
    
    const isAdminMode = currentUser?.role === 'admin';
    
    // --- Eliminación programática de usuario 'donoso' ---
    useEffect(() => {
        const userToDelete = 'donoso';
        const userExists = getUsers().some(u => u.username.toLowerCase() === userToDelete.toLowerCase());
        
        if (userExists) {
            console.log(`Ejecutando eliminación programática para el usuario: ${userToDelete}`);
            const success = removeUser(userToDelete);
            if (success) {
                setAllUsers(getUsers()); // Actualiza el estado para reflejar la eliminación en la UI
                console.log(`Usuario ${userToDelete} eliminado exitosamente.`);
            } else {
                 console.error(`Fallo al eliminar programáticamente al usuario: ${userToDelete}`);
            }
        }
    }, []); // El array vacío asegura que esto se ejecute solo una vez.

    // --- Auth & Session Management ---
    useEffect(() => {
        try {
            const savedUser = sessionStorage.getItem('currentUser');
            if (savedUser) {
                setCurrentUser(JSON.parse(savedUser));
            }
        } catch (e) {
            console.error("Failed to parse user from session storage", e);
            sessionStorage.removeItem('currentUser');
        }
    }, []);

     // Effect to sync active sessions across tabs
    useEffect(() => {
        const handleStorageChange = (e: StorageEvent) => {
            if (e.key === 'activeIntranetUsers' && e.newValue) {
                try {
                    const newSessions = JSON.parse(e.newValue);
                    if (Array.isArray(newSessions)) {
                        setActiveSessions(newSessions);
                    }
                } catch (err) {
                    console.error("Could not parse new sessions from storage event", err);
                }
            } else if (e.key === 'activeIntranetUsers' && !e.newValue) {
                setActiveSessions([]);
            }
        };

        // Initial load
        try {
            const currentSessions = JSON.parse(localStorage.getItem('activeIntranetUsers') || '[]');
            if (Array.isArray(currentSessions)) {
                setActiveSessions(currentSessions);
            }
        } catch (err) {
            console.error("Could not parse initial sessions from localStorage", err);
        }

        window.addEventListener('storage', handleStorageChange);
        return () => {
            window.removeEventListener('storage', handleStorageChange);
        };
    }, []);

    // Effect to handle cleanup on tab close
    useEffect(() => {
        const handleBeforeUnload = () => {
            if (currentUser) {
                try {
                    const currentSessions: string[] = JSON.parse(localStorage.getItem('activeIntranetUsers') || '[]');
                    if (Array.isArray(currentSessions)) {
                        const newSessions = currentSessions.filter(u => u !== currentUser.username);
                        localStorage.setItem('activeIntranetUsers', JSON.stringify(newSessions));
                    }
                } catch (e) { console.error(e); }
            }
        };
        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => {
            window.removeEventListener('beforeunload', handleBeforeUnload);
        }
    }, [currentUser]);

    const handleLoginSuccess = (user: User) => {
        setCurrentUser(user);
        sessionStorage.setItem('currentUser', JSON.stringify(user));

        // Update active sessions
        let currentSessions: string[] = [];
        try {
            currentSessions = JSON.parse(localStorage.getItem('activeIntranetUsers') || '[]');
            if (!Array.isArray(currentSessions)) currentSessions = [];
        } catch (e) {
            console.error("Failed to parse active sessions from localStorage", e);
            currentSessions = [];
        }

        if (!currentSessions.includes(user.username)) {
            const newSessions = [...currentSessions, user.username];
            localStorage.setItem('activeIntranetUsers', JSON.stringify(newSessions));
            setActiveSessions(newSessions); // Update state for current tab
        }
    };

    const handleLogout = () => {
        if (currentUser) {
            let currentSessions: string[] = [];
            try {
                currentSessions = JSON.parse(localStorage.getItem('activeIntranetUsers') || '[]');
                if (!Array.isArray(currentSessions)) currentSessions = [];
            } catch(e) { console.error(e); }

            const newSessions = currentSessions.filter(u => u !== currentUser.username);
            localStorage.setItem('activeIntranetUsers', JSON.stringify(newSessions));
            setActiveSessions(newSessions); // Update state for current tab
        }
        
        setCurrentUser(null);
        sessionStorage.removeItem('currentUser');
        // Reset view to default
        setCurrentView('dashboard');
        setSelectedStudent(null);
        setSearchQuery('');
    };

    const handleUpdateUser = (
        originalUsername: string,
        newUsername: string,
        newPermissions: View[],
        newRole: Role,
        newPassword?: string
    ): { success: boolean, message?: string } => {
        const result = updateUser(originalUsername, newUsername, newPermissions, newRole, newPassword);

        if (result.success) {
            setAllUsers(getUsers()); // Refetch all users to ensure consistency

            if (currentUser && currentUser.username.toLowerCase() === originalUsername.toLowerCase()) {
                const updatedCurrentUser = {
                    ...currentUser,
                    username: newUsername,
                    permissions: newPermissions,
                    role: newRole,
                };
                setCurrentUser(updatedCurrentUser);
                sessionStorage.setItem('currentUser', JSON.stringify(updatedCurrentUser));
            }
        }
        
        return result;
    };

    const handleCreateUser = (username: string, password: string, role: Role, permissions: View[]): { success: boolean, message?: string } => {
        if (allUsers.some(u => u.username.toLowerCase() === username.toLowerCase())) {
            return { success: false, message: 'El nombre de usuario ya existe.' };
        }

        const newUser = {
            username,
            hashedPassword: `${password}_hashed`,
            role,
            permissions,
        };

        const success = addUser(newUser);

        if (success) {
            setAllUsers(getUsers()); // Refetch all users to ensure consistency
            return { success: true };
        } else {
            return { success: false, message: 'Error al crear el usuario. Es posible que ya exista.' };
        }
    };

    const handleDeleteUser = (usernameToDelete: string) => {
        const success = removeUser(usernameToDelete);
        if (success) {
            // This is a more robust way to update state in React.
            // It filters the existing state array instead of re-fetching,
            // guaranteeing the UI updates correctly after the data source is changed.
            setAllUsers(prevUsers => 
                prevUsers.filter(user => user.username.toLowerCase() !== usernameToDelete.toLowerCase())
            );
        }
    };


    // --- Data Loading ---
    useEffect(() => {
        setStudents(mockStudents);
        setInitialStudents(mockStudents.filter(s => !s.isNewEnrollment));
        setLoading(false);
    }, []);
    
    const activeStudents = useMemo(() => students.filter(s => s.status === 'activo'), [students]);
    const withdrawnStudents = useMemo(() => students.filter(s => s.status === 'retirado'), [students]);
    const newEnrollments = useMemo(() => students.filter(s => s.isNewEnrollment), [students]);

    useEffect(() => {
        const initialCount = initialStudents.length;
        const currentCount = activeStudents.length;
        const withdrawalsCount = withdrawnStudents.length;
        const newEnrollmentsCount = newEnrollments.length;
        const courseChangesCount = courseChangesData.length;

        const totalCourses = Object.values(daySchoolStructure).flat().length + Object.values(nightSchoolStructure).flat().length;
        const totalCapacity = totalCourses * 33;
        const availableSpots = Math.max(0, totalCapacity - currentCount);
        
        setMetrics({
            initialEnrollment: initialCount,
            currentEnrollment: currentCount,
            newEnrollments: newEnrollmentsCount,
            withdrawals: withdrawalsCount,
            availableSpots,
            courseChanges: courseChangesCount,
        });
    }, [students, activeStudents, withdrawnStudents, initialStudents, newEnrollments]);

    const handleDataUploaded = (newStudents: Student[]) => {
        setStudents(newStudents);
        setInitialStudents(newStudents.filter(s => !s.isNewEnrollment));
        setIsDataManagementModalOpen(false);
    };

    const handleUpdateStudent = (updatedStudent: Student) => {
        setStudents(prevStudents => 
            prevStudents.map(s => s.id === updatedStudent.id ? updatedStudent : s)
        );
        if(selectedStudent && selectedStudent.id === updatedStudent.id) {
            setSelectedStudent(updatedStudent);
        }
    };

    const handleCloseSchoolYear = () => {
        if (!isAdminMode) return;
        // 1. Crear un snapshot del año actual y archivarlo
        const currentYearSnapshot: YearlyDataSnapshot = {
            students: JSON.parse(JSON.stringify(students)),
            metrics: JSON.parse(JSON.stringify(metrics)),
        };
        setHistoricalArchive(prev => ({
            ...prev,
            [schoolYear]: currentYearSnapshot,
        }));

        // 2. Avanzar al siguiente año escolar
        setSchoolYear(prevYear => prevYear + 1);

        // 3. Resetear los datos para el nuevo año
        setStudents([]);
        setInitialStudents([]);
        
        // 4. Resetear UI state
        setSelectedStudent(null);
        setSearchQuery('');
        setCurrentView('dashboard');
        
        // 5. Cerrar el modal de confirmación y abrir el de carga de datos
        setIsCloseYearModalOpen(false);
        setIsDataManagementModalOpen(true);
    };

    const handleDownloadCurrentYearBackup = () => {
        if (!isAdminMode) return;

        const backupData = {
            schoolYear,
            metrics,
            students,
            courseChanges: courseChangesData
        };

        const jsonData = JSON.stringify(backupData, null, 2);
        const blob = new Blob([jsonData], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `respaldo_intranet_${schoolYear}_${new Date().toISOString().slice(0, 10)}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };


    const switchView = (view: View) => {
        if (view !== currentView) {
            setSelectedStudent(null);
            setSearchQuery('');
            setCurrentView(view);
        }
    };

    const handleResetToHome = () => {
        setSelectedStudent(null);
        setSearchQuery('');
        setCurrentView('dashboard');
    };

    const { searchResults, isCourseSearch } = useMemo(() => {
        if (!searchQuery) {
            return { searchResults: [], isCourseSearch: false };
        }
        const lowerCaseQuery = searchQuery.toLowerCase().trim();
    
        const allCourses = [
            ...Object.entries(daySchoolStructure).flatMap(([level, courses]) => courses.map(c => `${level} ${c}`)),
            ...Object.entries(nightSchoolStructure).flatMap(([level, courses]) => courses.map(c => `${level} ${c}`))
        ];
    
        const matchedCourse = allCourses.find(c => c.toLowerCase() === lowerCaseQuery);
    
        if (matchedCourse) {
            const studentsCurrentlyInCourse = students.filter(s => s.course === matchedCourse);
            const studentsMovedFromCourse = courseChangesData
                .filter(c => c.fromCourse === matchedCourse)
                .map(change => students.find(s => s.id === change.studentId))
                .filter((s): s is Student => s !== undefined);
            
            const combined = [...studentsCurrentlyInCourse, ...studentsMovedFromCourse];
            const uniqueStudents = Array.from(new Map(combined.map(item => [item.id, item])).values());
            
            const results = uniqueStudents.sort((a, b) => a.name.localeCompare(b.name));
            return { searchResults: results, isCourseSearch: true };
        } else {
            const results = students.filter(student =>
                student.status === 'activo' &&
                (student.name.toLowerCase().includes(lowerCaseQuery) ||
                student.rut.toLowerCase().includes(lowerCaseQuery) ||
                student.course.toLowerCase().includes(lowerCaseQuery))
            );
            return { searchResults: results, isCourseSearch: false };
        }
    }, [searchQuery, students]);


    const enrollmentBreakdown = useMemo(() => {
        const breakdown: { [level: string]: { courses: { [course: string]: number }; total: number } } = {};

        activeStudents.forEach(student => {
            const lastSpaceIndex = student.course.lastIndexOf(' ');
            if (lastSpaceIndex > 0) {
                const level = student.course.substring(0, lastSpaceIndex);
                const courseLetter = student.course.substring(lastSpaceIndex + 1);

                if (courseLetter.length === 1 && courseLetter.match(/[A-Z]/)) {
                    if (!breakdown[level]) {
                        breakdown[level] = { courses: {}, total: 0 };
                    }
                    breakdown[level].courses[courseLetter] = (breakdown[level].courses[courseLetter] || 0) + 1;
                    breakdown[level].total += 1;
                }
            }
        });
        
        const levelOrder = ["7° Básico", "8° Básico", "1° Medio", "2° Medio", "3° Medio", "4° Medio", "1 Nivel", "2 Nivel"];
        const sortedBreakdown: { [level: string]: { courses: { [course: string]: number }; total: number } } = {};
        
        levelOrder.forEach(level => {
            if (breakdown[level]) {
                sortedBreakdown[level] = breakdown[level];
            }
        });

        Object.keys(breakdown).forEach(level => {
            if (!sortedBreakdown[level]) {
                sortedBreakdown[level] = breakdown[level];
            }
        });
        
        return sortedBreakdown;
    }, [activeStudents]);
    
    const initialEnrollmentBreakdown = useMemo(() => {
        const breakdown: { [level: string]: { courses: { [course: string]: number }; total: number } } = {};

        initialStudents.forEach(student => {
            const lastSpaceIndex = student.course.lastIndexOf(' ');
            if (lastSpaceIndex > 0) {
                const level = student.course.substring(0, lastSpaceIndex);
                const courseLetter = student.course.substring(lastSpaceIndex + 1);

                if (courseLetter.length === 1 && courseLetter.match(/[A-Z]/)) {
                    if (!breakdown[level]) {
                        breakdown[level] = { courses: {}, total: 0 };
                    }
                    breakdown[level].courses[courseLetter] = (breakdown[level].courses[courseLetter] || 0) + 1;
                    breakdown[level].total += 1;
                }
            }
        });
        
        const levelOrder = ["7° Básico", "8° Básico", "1° Medio", "2° Medio", "3° Medio", "4° Medio", "1 Nivel", "2 Nivel"];
        const sortedBreakdown: { [level: string]: { courses: { [course: string]: number }; total: number } } = {};
        
        levelOrder.forEach(level => {
            if (breakdown[level]) {
                sortedBreakdown[level] = breakdown[level];
            }
        });

        Object.keys(breakdown).forEach(level => {
            if (!sortedBreakdown[level]) {
                sortedBreakdown[level] = breakdown[level];
            }
        });
        
        return sortedBreakdown;
    }, [initialStudents]);

    const { dayShiftTotal, nightShiftTotal } = useMemo(() => {
        return activeStudents.reduce((acc, student) => {
            if (student.course.includes('Nivel')) {
                acc.nightShiftTotal++;
            } else {
                acc.dayShiftTotal++;
            }
            return acc;
        }, { dayShiftTotal: 0, nightShiftTotal: 0 });
    }, [activeStudents]);

    const handleSelectStudent = (student: Student) => {
        setSelectedStudent(student);
    };

    const renderContent = () => {
        if (loading) {
            return <div className="flex items-center justify-center h-64"><p className="text-xl text-liceo-blue animate-pulse">Cargando datos iniciales...</p></div>;
        }

        if (error) {
            return <div className="flex items-center justify-center h-64"><p className="text-xl text-red-600 bg-red-100 p-4 rounded-lg">{error}</p></div>;
        }
        
        if (currentView === 'historical') {
            return <HistoricalDataView students={students} isAdminMode={isAdminMode} onHome={handleResetToHome} />;
        }
        
        if (currentView === 'statistics') {
            return <CourseLevelStats students={students} onHome={handleResetToHome} />;
        }

        if (currentView === 'newEnrollments') {
            return <NewEnrollmentsView students={students} onHome={handleResetToHome} />;
        }
        
        if (currentView === 'archive') {
            return <ArchiveView archive={historicalArchive} isAdminMode={isAdminMode} onHome={handleResetToHome} />;
        }

        if (currentView === 'userManagement' && currentUser) {
            return <UserManagementView 
                users={allUsers} 
                currentUser={currentUser} 
                onUpdateUser={handleUpdateUser}
                onCreateUser={handleCreateUser}
                onDeleteUser={handleDeleteUser}
                onHome={handleResetToHome} 
            />;
        }

        return selectedStudent ? (
            <StudentProfile 
                student={selectedStudent} 
                onUpdateStudent={handleUpdateStudent}
                isAdminMode={isAdminMode}
                onHome={handleResetToHome}
                currentUserRole={currentUser.role}
            />
        ) : (
            <Dashboard
                metrics={metrics}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                students={searchResults}
                allActiveStudents={activeStudents}
                onSelectStudent={handleSelectStudent}
                onInitialEnrollmentCardClick={() => setIsInitialEnrollmentModalOpen(true)}
                onEnrollmentCardClick={() => setIsEnrollmentDetailModalOpen(true)}
                onWithdrawalCardClick={() => setIsWithdrawalDetailModalOpen(true)}
                onAvailableSpotsCardClick={() => setIsAvailableSpotsModalOpen(true)}
                onCourseChangesCardClick={() => setIsCourseChangesModalOpen(true)}
                onNewEnrollmentClick={() => setCurrentView('newEnrollments')}
                withdrawnStudents={withdrawnStudents}
                dayShiftTotal={dayShiftTotal}
                nightShiftTotal={nightShiftTotal}
                schoolYear={schoolYear}
                schoolStartDate={schoolStartDate}
                setSchoolStartDate={setSchoolStartDate}
                enrollmentAlertThreshold={enrollmentAlertThreshold}
                setEnrollmentAlertThreshold={setEnrollmentAlertThreshold}
                isAdminMode={isAdminMode}
                isCourseSearch={isCourseSearch}
                currentUser={currentUser!}
            />
        );
    }
    
    if (!currentUser) {
        return <LoginScreen onLoginSuccess={handleLoginSuccess} />;
    }

    const availableNavs = ([
        { view: 'dashboard', label: 'Panel Actual', icon: <LayoutDashboard size={16} /> },
        { view: 'newEnrollments', label: 'Mov. Matrícula', icon: <UserPlus size={16} /> },
        { view: 'statistics', label: 'Estadísticas', icon: <BarChart2 size={16} /> },
        { view: 'historical', label: 'Histórico Mineduc', icon: <BookMarked size={16} /> },
        { view: 'archive', label: 'Archivo Histórico', icon: <Archive size={16} /> },
        { view: 'userManagement', label: 'Gestión Usuarios', icon: <Users size={16} /> },
    ] as const).filter(nav => currentUser.permissions.includes(nav.view));

    return (
        <div className="min-h-screen bg-liceo-gray font-sans">
            <header className="bg-liceo-blue/90 backdrop-blur-lg shadow-md sticky top-0 z-20">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-3 flex justify-between items-center max-w-6xl">
                    <div className="flex flex-col items-start">
                        <div className="flex items-center space-x-3">
                            {isEditingName ? (
                                <>
                                    <input
                                        type="text"
                                        value={intranetName}
                                        onChange={(e) => setIntranetName(e.target.value)}
                                        className="text-4xl font-bold bg-black/20 text-white rounded-md px-2 w-64 border border-white/50 focus:outline-none focus:ring-2 focus:ring-white"
                                        onBlur={() => setIsEditingName(false)}
                                        onKeyDown={(e) => { if (e.key === 'Enter') setIsEditingName(false); }}
                                        autoFocus
                                    />
                                    <button onClick={() => setIsEditingName(false)} className="text-white/70 hover:text-white transition-colors">
                                        <Check size={28} />
                                    </button>
                                </>
                            ) : (
                                <>
                                    <h1 className="text-4xl font-bold text-white">{intranetName}</h1>
                                    {isAdminMode && (
                                        <button onClick={() => setIsEditingName(true)} className="text-white/70 hover:text-white transition-colors pt-1">
                                            <Pencil size={22} />
                                        </button>
                                    )}
                                </>
                            )}
                        </div>
                        <div className="text-xl font-calibri font-bold text-white hidden sm:flex items-center space-x-2 -mt-1 uppercase">
                            {isEditingYear ? (
                                <>
                                    <span>AÑO ESCOLAR</span>
                                    <input type="number" value={schoolYear} onChange={(e) => setSchoolYear(Number(e.target.value))} className="w-28 text-xl bg-black/20 text-white text-center rounded-md px-1 border border-white/50 focus:outline-none focus:ring-2 focus:ring-white font-calibri font-bold" onBlur={() => setIsEditingYear(false)} onKeyDown={(e) => e.key === 'Enter' && setIsEditingYear(false)} autoFocus />
                                    <button onClick={() => setIsEditingYear(false)} className="text-white/70 hover:text-white transition-colors"><Check size={22} /></button>
                                </>
                            ) : (
                                <>
                                    <span>AÑO ESCOLAR {schoolYear}</span>
                                    {isAdminMode && (
                                        <>
                                            <button onClick={() => setIsEditingYear(true)} className="text-white/70 hover:text-white transition-colors" title="Editar año escolar"><Pencil size={20} /></button>
                                            <button onClick={() => setIsCloseYearModalOpen(true)} className="text-red-300 hover:text-red-500 transition-colors" title="Finalizar Año Escolar"><CalendarCheck size={20} /></button>
                                        </>
                                    )}
                                </>
                            )}
                        </div>
                    </div>
                    <div className="flex items-center space-x-2 sm:space-x-4">
                         <div className="text-right">
                             <div className="flex items-center space-x-2">
                                {isAdminMode && (
                                    <div className="relative group flex items-center space-x-1.5 bg-black/20 text-white text-xs font-semibold px-2 py-0.5 rounded-full cursor-pointer" title="Usuarios conectados">
                                        <Users size={12}/>
                                        <span>{activeSessions.length}</span>
                                        {/* Tooltip with connected users */}
                                        <div className="absolute top-full right-0 mt-2 w-48 bg-white rounded-lg shadow-xl p-2 text-black opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none group-hover:pointer-events-auto z-30">
                                            <h4 className="font-bold text-sm text-liceo-blue border-b pb-1 mb-1">Conectados</h4>
                                            {activeSessions.length > 0 ? (
                                                <ul className="text-sm space-y-1 max-h-48 overflow-y-auto">
                                                    {activeSessions.map(username => (
                                                        <li key={username} className="capitalize flex items-center">
                                                            <span className="h-2 w-2 bg-green-500 rounded-full mr-2 flex-shrink-0"></span>
                                                            <span className="truncate">{username}</span>
                                                        </li>
                                                    ))}
                                                </ul>
                                            ) : (
                                                <p className="text-xs text-gray-500">Nadie está conectado.</p>
                                            )}
                                        </div>
                                    </div>
                                )}
                                <UserIcon size={16} className="text-white/80" />
                                <span className="text-sm font-semibold text-white capitalize">{currentUser.username}</span>
                             </div>
                             <span className="text-xs text-white/60">{roleDisplayNames[currentUser.role]}</span>
                         </div>
                         <button onClick={handleLogout} className="bg-red-500 hover:bg-red-600 text-white font-bold p-2.5 rounded-lg transition duration-300 flex items-center" title="Cerrar Sesión">
                            <LogOut size={18} />
                        </button>
                    </div>
                </div>
            </header>
            <div className="bg-white/80 backdrop-blur-lg border-b border-gray-200 shadow-sm">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-1 flex justify-center">
                    <RealTimeClock />
                </div>
            </div>
            <main className="container mx-auto p-4 sm:p-6 lg:px-8 max-w-6xl">
                <div className="flex justify-center mb-6">
                    <div className="bg-white/80 backdrop-blur-lg p-1 rounded-full flex items-center shadow-md border border-gray-200 flex-wrap justify-center">
{/* FIX: Inlined the NavButton component to resolve a TypeScript error with the 'key' prop. */}
                       {availableNavs.map(nav => (
                            <button
                                key={nav.view}
                                onClick={() => switchView(nav.view)}
                                className={`px-4 py-2 text-sm font-semibold rounded-full transition-all duration-200 flex items-center space-x-2 ${
                                    currentView === nav.view
                                    ? 'bg-liceo-blue text-white shadow-md'
                                    : 'text-gray-700 hover:bg-gray-200'
                                }`}
                            >
                                {nav.icon}
                                <span>{nav.label}</span>
                            </button>
                        ))}
                    </div>
                </div>
                {currentView === 'dashboard' && !selectedStudent && !searchQuery && <WelcomeMessage />}
                {renderContent()}
            </main>
            <footer className="relative text-center py-4 text-gray-500 text-sm">
                <p>&copy; 2026 YOAULA. Todos los derechos reservados.</p>
                 {isAdminMode && (
                     <div className="absolute bottom-2 right-4 flex items-center space-x-4">
                        <button onClick={() => setIsDataManagementModalOpen(true)} className="bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold py-2 px-3 rounded-lg transition duration-300 flex items-center space-x-2 text-xs" title="Gestionar Datos">
                            <Database size={14} />
                        </button>
                        <button 
                            onClick={handleDownloadCurrentYearBackup}
                            className="bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold py-2 px-3 rounded-lg transition duration-300 flex items-center space-x-2 text-xs"
                            title="Descargar respaldo completo del año en curso (.json)"
                        >
                            <DatabaseBackup size={14} />
                        </button>
                    </div>
                 )}
            </footer>
            
            <DataManagementModal 
                isOpen={isDataManagementModalOpen} 
                onClose={() => setIsDataManagementModalOpen(false)} 
                onDataUploaded={handleDataUploaded}
            />

            <InitialEnrollmentModal
                isOpen={isInitialEnrollmentModalOpen}
                onClose={() => setIsInitialEnrollmentModalOpen(false)}
                breakdown={initialEnrollmentBreakdown}
                totalStudents={initialStudents.length}
                schoolYear={schoolYear}
            />

            <EnrollmentDetailModal
                isOpen={isEnrollmentDetailModalOpen}
                onClose={() => setIsEnrollmentDetailModalOpen(false)}
                breakdown={enrollmentBreakdown}
            />

            <WithdrawalDetailModal
                isOpen={isWithdrawalDetailModalOpen}
                onClose={() => setIsWithdrawalDetailModalOpen(false)}
                students={withdrawnStudents}
                schoolStartDate={schoolStartDate}
            />

            <AvailableSpotsModal
                isOpen={isAvailableSpotsModalOpen}
                onClose={() => setIsAvailableSpotsModalOpen(false)}
                students={activeStudents}
            />
            
            <CourseChangesModal
                isOpen={isCourseChangesModalOpen}
                onClose={() => setIsCourseChangesModalOpen(false)}
                changes={courseChangesData}
                schoolYear={schoolYear}
            />
            
            <CloseYearModal
                isOpen={isCloseYearModalOpen}
                onClose={() => setIsCloseYearModalOpen(false)}
                onConfirm={handleCloseSchoolYear}
                currentYear={schoolYear}
            />
        </div>
    );
};

export default App;