import { Student, Alert, AnnualSummaryData, LevelAnalyticsData } from '../types';
import { getVocationalProfile } from '../components/VocationalGuidance';

declare const XLSX: any;

const getFileName = (studentName: string, prefix: string) => {
    return `${prefix}_${studentName.replace(/\s/g, '_')}_${new Date().toISOString().slice(0, 10)}.xlsx`;
};

const getConceptualGrade = (grade: number) => {
    if (grade >= 6.0) return 'MB';
    if (grade >= 5.0) return 'B';
    if (grade >= 4.0) return 'S';
    return 'I';
};

export const generateSummaryExcel = (student: Student, alerts: Alert[]) => {
    const wb = XLSX.utils.book_new();

    // Alertas
    const alertsData = alerts.map(a => ({
        Tipo: a.type,
        Nivel: a.level.toUpperCase(),
        Mensaje: a.message
    }));
    const alertsWs = XLSX.utils.json_to_sheet(alertsData);
    XLSX.utils.book_append_sheet(wb, alertsWs, 'Alertas Tempranas');

    // Info Personal
    const personalInfoData = [
        { Campo: 'Dirección', Valor: student.personalInfo.address },
        { Campo: 'Apoderado', Valor: student.personalInfo.contactName },
        { Campo: 'Teléfono', Valor: student.personalInfo.contactPhone },
        { Campo: 'Email', Valor: student.personalInfo.email },
    ];
    const personalWs = XLSX.utils.json_to_sheet(personalInfoData);
    XLSX.utils.book_append_sheet(wb, personalWs, 'Información Personal');

    // Promedios
    const evolutionData = student.academicHistory.map(record => {
         const total = record.subjects.reduce((sum, subject) => sum + subject.finalGrade, 0);
         const average = record.subjects.length > 0 ? (total / record.subjects.length).toFixed(1) : 'N/A';
         return { Año: record.year, Nivel: record.level, 'Promedio General': average };
    });
    const evolutionWs = XLSX.utils.json_to_sheet(evolutionData);
    XLSX.utils.book_append_sheet(wb, evolutionWs, 'Evolución de Promedios');

    XLSX.writeFile(wb, getFileName(student.name, 'Resumen'));
};

export const generateAcademicHistoryExcel = (student: Student) => {
    const wb = XLSX.utils.book_new();
    student.academicHistory.forEach(record => {
        const data = record.subjects.map(s => ({
            Asignatura: s.name,
            'Nota Final': s.finalGrade.toFixed(1)
        }));
        const ws = XLSX.utils.json_to_sheet(data);
        XLSX.utils.book_append_sheet(wb, ws, `Notas ${record.year}`);
    });
    XLSX.writeFile(wb, getFileName(student.name, 'Historial_Academico'));
};

export const generateAttendanceExcel = (student: Student) => {
    const data = student.attendance.map(a => ({
        Año: a.year,
        Mes: a.month,
        'Porcentaje Asistencia': `${a.percentage}%`
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Asistencia');
    XLSX.writeFile(wb, getFileName(student.name, 'Asistencia'));
};

export const generateInterviewsExcel = (student: Student) => {
    const data = student.entrevistas.map(e => ({
        Fecha: new Date(e.date).toLocaleDateString('es-CL'),
        Profesional: e.interviewer,
        Tipo: e.type,
        Causal: e.causal,
        'Resumen y Acuerdos': e.summary
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Entrevistas');
    XLSX.writeFile(wb, getFileName(student.name, 'Entrevistas_Psicosociales'));
};

export const generateSocialWorkExcel = (student: Student) => {
     const data = student.asistenciaSocial.map(e => ({
        Fecha: new Date(e.date).toLocaleDateString('es-CL'),
        'Tipo de Acción': e.type,
        'Resumen / Gestiones': e.summary
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Asistencia Social');
    XLSX.writeFile(wb, getFileName(student.name, 'Asistencia_Social'));
};


export const generateVocationalExcel = (student: Student) => {
    const profile = getVocationalProfile(student);
    const data = [{
        'Perfil Sugerido': profile.profile,
        'Descripción': profile.description
    }];
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Orientación Vocacional');
    XLSX.writeFile(wb, getFileName(student.name, 'Orientacion_Vocacional'));
};

export const generateCourseStatsExcel = (studentData: any[], courseName: string, year: number) => {
    const wb = XLSX.utils.book_new();

    // --- Hoja 1: Listado General del Curso ---
    const listData = studentData.map((s, index) => ({
        'Nº': index + 1,
        'Nombre del estudiante': s.name,
        'RUT': s.rut,
        'Sexo': s.gender,
        ...s.grades,
        'Promedio Final': s.average,
        'Estado': s.status
    }));
    const listWs = XLSX.utils.json_to_sheet(listData);
    XLSX.utils.book_append_sheet(wb, listWs, 'Listado General');
    
    // --- Hoja 2: Resumen de Logro (General del Curso) ---
    const stats = { MB: {M:0, F:0}, B: {M:0, F:0}, S: {M:0, F:0}, I: {M:0, F:0} };
    const activeStudents = studentData.filter(s => s.status === 'activo');
    
    activeStudents.forEach(s => {
        const concept = getConceptualGrade(s.average) as keyof typeof stats;
        stats[concept][s.gender]++;
    });

    const mTotal = activeStudents.filter(s => s.gender === 'M').length;
    const fTotal = activeStudents.filter(s => s.gender === 'F').length;
    const grandTotal = activeStudents.length;

    // FIX: Explicitly type summaryData to allow 'Total' in the 'Concepto' field, resolving a type conflict.
    const summaryData: {
        'Concepto': string;
        'Masculino (Cant)': number;
        'Masculino (%)': string;
        'Femenino (Cant)': number;
        'Femenino (%)': string;
        'Total Estudiantes': number;
        '% Total': string;
    }[] = (['MB', 'B', 'S', 'I'] as const).map(concept => {
        const mCount = stats[concept].M;
        const fCount = stats[concept].F;
        const totalCount = mCount + fCount;
        return {
            'Concepto': concept,
            'Masculino (Cant)': mCount,
            'Masculino (%)': mTotal > 0 ? `${((mCount / mTotal) * 100).toFixed(0)}%` : '0%',
            'Femenino (Cant)': fCount,
            'Femenino (%)': fTotal > 0 ? `${((fCount / fTotal) * 100).toFixed(0)}%` : '0%',
            'Total Estudiantes': totalCount,
            '% Total': grandTotal > 0 ? `${((totalCount / grandTotal) * 100).toFixed(0)}%` : '0%',
        };
    });
    
    summaryData.push({
        'Concepto': 'Total',
        'Masculino (Cant)': mTotal,
        'Masculino (%)': mTotal > 0 ? '100%' : '0%',
        'Femenino (Cant)': fTotal,
        'Femenino (%)': fTotal > 0 ? '100%' : '0%',
        'Total Estudiantes': grandTotal,
        '% Total': grandTotal > 0 ? '100%' : '0%',
    });

    const summaryWs = XLSX.utils.json_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(wb, summaryWs, 'Resumen de Logro');

    XLSX.writeFile(wb, `Estadisticas_${courseName.replace(/\s/g, '_')}_${year}.xlsx`);
};

export const generateLevelSummaryExcel = (analysisData: LevelAnalyticsData[], year: number) => {
    const wb = XLSX.utils.book_new();

    const summaryData = analysisData.map(level => ({
        'Nivel': level.level,
        'N° Estudiantes': level.studentCount,
        'Promedio General': level.levelAverage.toFixed(1),
        '% Prom. Rojo': `${level.failingPercentage.toFixed(1)}%`,
        '% Destacados (>=6.0)': `${level.highAchieverPercentage.toFixed(1)}%`
    }));
    const summaryWs = XLSX.utils.json_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(wb, summaryWs, `Resumen Nivel ${year}`);
    
    analysisData.forEach(level => {
        const levelData = level.subjectAverages.map(subject => ({
            'Asignatura': subject.name,
            'Promedio Nivel': subject.finalGrade.toFixed(1)
        }));
        const levelWs = XLSX.utils.json_to_sheet(levelData);
        XLSX.utils.book_append_sheet(wb, levelWs, `Detalle ${level.level}`.substring(0, 31));
    });

    XLSX.writeFile(wb, `Resumen_por_Nivel_${year}.xlsx`);
};


export const generateYearlyDataTemplate = () => {
    const wb = XLSX.utils.book_new();

    // Hoja 1: Índice General de Cursos
    const coursesData = [
        { 'Año Escolar': 2024, 'Nivel': 'Media', 'Curso': '1° Medio', 'Letra': 'A', 'Profesor Jefe': 'Juan Pérez', 'Estado del Curso': 'Activo' },
        { 'Año Escolar': 2024, 'Nivel': 'Básica', 'Curso': '8° Básico', 'Letra': 'B', 'Profesor Jefe': 'Ana Rojas', 'Estado del Curso': 'Activo' }
    ];
    const coursesWs = XLSX.utils.json_to_sheet(coursesData);
    XLSX.utils.book_append_sheet(wb, coursesWs, 'ÍNDICE GENERAL DE CURSOS');
    
    // Hoja 2: Matrícula y Estudiantes
    const studentsData = [
        { 'Año Escolar': 2024, 'Curso': '1° Medio A', 'Nombre Estudiante': 'Sofía González', 'RUT': '20.123.456-7', 'Sexo': 'F', 'Estado del Estudiante': 'Activo', 'Fecha de Retiro': '', 'Observaciones': '' },
        { 'Año Escolar': 2024, 'Curso': '1° Medio A', 'Nombre Estudiante': 'Martín Muñoz', 'RUT': '20.321.654-K', 'Sexo': 'M', 'Estado del Estudiante': 'Retirado', 'Fecha de Retiro': '2024-04-15', 'Observaciones': 'Cambio de domicilio' }
    ];
    const studentsWs = XLSX.utils.json_to_sheet(studentsData);
    XLSX.utils.book_append_sheet(wb, studentsWs, 'MATRÍCULA Y ESTUDIANTES');

    // Hoja 3: Calificaciones Finales
    const gradesData = [
        { 'Año Escolar': 2024, 'Curso': '1° Medio A', 'Nombre Estudiante': 'Sofía González', 'Asignatura': 'Lenguaje', 'Nota Final': 6.5, 'Concepto': 'MB', 'Promedio Asignatura': 5.8, 'Aprobado': 'Sí', 'Docente': 'Carlos Soto', 'Observaciones': '' },
        { 'Año Escolar': 2024, 'Curso': '1° Medio A', 'Nombre Estudiante': 'Sofía González', 'Asignatura': 'Matemáticas', 'Nota Final': 5.9, 'Concepto': 'B', 'Promedio Asignatura': 5.5, 'Aprobado': 'Sí', 'Docente': 'Laura Díaz', 'Observaciones': '' }
    ];
    const gradesWs = XLSX.utils.json_to_sheet(gradesData);
    XLSX.utils.book_append_sheet(wb, gradesWs, 'CALIFICACIONES FINALES');
    
    // Hoja 4: Resumen Estadístico por Curso
    const summaryData = [
        { 'Año Escolar': 2024, 'Curso': '1° Medio A', 'Asignatura': 'Lenguaje', 'Concepto': 'MB', 'Masculino (Cantidad)': 5, 'Femenino (Cantidad)': 8, 'Total Estudiantes': 13, 'Porcentaje': '45%', 'Estudiantes sin Nota': 0 },
        { 'Año Escolar': 2024, 'Curso': '1° Medio A', 'Asignatura': 'Lenguaje', 'Concepto': 'B', 'Masculino (Cantidad)': 4, 'Femenino (Cantidad)': 6, 'Total Estudiantes': 10, 'Porcentaje': '34%', 'Estudiantes sin Nota': 0 }
    ];
    const summaryWs = XLSX.utils.json_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(wb, summaryWs, 'RESUMEN ESTADÍSTICO');

    XLSX.writeFile(wb, 'Plantilla_Carga_Anual.xlsx');
};

// FIX: Added missing function to generate annual summary Excel.
export const generateAnnualSummaryExcel = (summaryData: AnnualSummaryData, year: number) => {
    const wb = XLSX.utils.book_new();

    summaryData.courses.forEach(course => {
        const studentData = course.students.map(student => {
            const row: { [key: string]: string | number } = {
                'Estudiante': student.name,
                'RUT': student.rut,
            };
            summaryData.allSubjects.forEach(subject => {
                row[subject] = student.grades[subject] || '-';
            });
            row['Promedio'] = student.average;
            return row;
        });

        const ws = XLSX.utils.json_to_sheet(studentData);
        XLSX.utils.book_append_sheet(wb, ws, course.name.substring(0, 31));
    });

    XLSX.writeFile(wb, `Cuadro_Anual_Calificaciones_${year}.xlsx`);
};
