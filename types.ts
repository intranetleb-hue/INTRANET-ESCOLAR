export interface RutChange {
    previousRut: string;
    changeDate: string; // YYYY-MM-DD
}

export interface LastNameChange {
    previousName: string;
    changeDate: string; // YYYY-MM-DD
}

export interface Student {
    id: number;
    rut: string;
    rutHistory?: RutChange;
    name: string;
    lastNameChange?: LastNameChange;
    photoUrl: string;
    course: string;
    gender: 'M' | 'F';
    isRepeating?: boolean;
    status: 'activo' | 'retirado';
    withdrawalReason?: string;
    withdrawalDate?: string;
    enrollmentDate: string; // YYYY-MM-DD
    isNewEnrollment?: boolean; // True if enrolled after school start date
    personalInfo: {
        address: string;
        socialName?: string;
        contactName: string;
        contactPhone: string;
        email: string;
    };
    academicHistory: AcademicRecord[];
    attendance: AttendanceRecord[];
    observations: string[];
    justificativos: Justificativo[];
    atrasos: Atraso[];
    entrevistas: EntrevistaPsicosocial[];
    asistenciaSocial: AsistenciaSocial[];
    aulaSegura?: boolean;
    cierreAnticipado?: boolean;
}

export interface AcademicRecord {
    year: number;
    level: string; // e.g., '1° Medio'
    subjects: SubjectGrade[];
}

export interface SubjectGrade {
    name: string;
    finalGrade: number;
}

export interface AttendanceRecord {
    year: number;
    month: string;
    percentage: number;
}

export interface Justificativo {
    date: string; // YYYY-MM-DD
    reason: string;
    licenseDays?: number;
}

export interface Atraso {
    date: string; // YYYY-MM-DD
    reason: string;
}

export interface EntrevistaPsicosocial {
    date: string; // YYYY-MM-DD
    interviewer: string; // e.g., 'Psicólogo/a', 'Trabajador/a Social'
    type: string; // e.g., 'Con Estudiante', 'Con Apoderado', 'Derivación'
    causal: string;
    summary: string;
}

export interface AsistenciaSocial {
    date: string; // YYYY-MM-DD
    type: string; // e.g., 'Entrevista Apoderado', 'Visita a Terreno', 'Derivación a Red de Apoyo'
    summary: string;
}

export interface SchoolMetrics {
    initialEnrollment: number;
    currentEnrollment: number;
    newEnrollments: number; // Students added after school start date
    withdrawals: number;
    courseChanges: number;
    availableSpots: number;
}

export enum AlertLevel {
    Bajo = 'bajo',
    Medio = 'medio',
    Alto = 'alto',
}

export interface Alert {
    type: 'Académico' | 'Asistencia' | 'Psicosocial' | 'Administrativo';
    level: AlertLevel;
    message: string;
    subtype?: 'aulaSegura' | 'cierreAnticipado';
}

export interface HistoricalYearData {
    year: number;
    totalEnrollment: number;
    averageAttendance: number; // percentage
    graduationPercentage: number; // percentage
    simceScores: {
        language: number;
        math: number;
    };
}

export interface CourseChange {
    studentId: number;
    studentName: string;
    studentRut: string;
    fromCourse: string;
    toCourse: string;
    changeDate: string; // YYYY-MM-DD
}

// Tipos para la nueva vista de Análisis Histórico
export interface LevelAnalyticsData {
    level: string;
    studentCount: number;
    levelAverage: number;
    failingPercentage: number;
    highAchieverPercentage: number;
    subjectAverages: SubjectGrade[];
}

// Tipos para el generador de cuadro anual MINEDUC
export interface StudentSummaryData {
    rut: string;
    name: string;
    grades: { [subject: string]: number | string };
    average: number | string;
}

export interface CourseSummaryData {
    name: string;
    students: StudentSummaryData[];
}

export interface AnnualSummaryData {
    courses: CourseSummaryData[];
    allSubjects: string[];
}

// Tipos para el archivado de datos
export interface YearlyDataSnapshot {
    students: Student[];
    metrics: SchoolMetrics;
}

export interface HistoricalArchive {
    [year: number]: YearlyDataSnapshot;
}

// Tipos para Autenticación y Permisos
export type Role =
    | 'admin'
    | 'director'
    | 'subdirectorAcademico'
    | 'subdirectorConvivencia'
    | 'inspectorGeneral'
    | 'utp'
    | 'profesorJefe'
    | 'asistenteSocial'
    | 'psicologo'
    | 'periodista'
    | 'asistenteEducacion'
    | 'apoyoAcademico'
    | 'educadorDiferencialPIE'
    | 'fonoaudiologoPIE'
    | 'psicologoPIE'
    | 'asistenteSocialPIE';

export type View = 
    | 'dashboard' 
    | 'historical' 
    | 'statistics' 
    | 'newEnrollments' 
    | 'archive' 
    | 'userManagement'
    | 'matriculaInicial'
    | 'matriculaActual'
    | 'nuevasMatriculas'
    | 'retiros'
    | 'cambiosDeCurso'
    | 'cuposDisponibles';

export interface User {
    username: string;
    role: Role;
    permissions: View[];
}