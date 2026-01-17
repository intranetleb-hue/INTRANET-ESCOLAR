
import { AnnualSummaryData, CourseSummaryData, StudentSummaryData } from '../types';

declare const XLSX: any;

const readFile = (file: File): Promise<any[]> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = e.target?.result;
                const workbook = XLSX.read(data, { type: 'array' });
                const sheetName = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[sheetName];
                const json = XLSX.utils.sheet_to_json(worksheet);
                resolve(json);
            } catch (error) {
                reject(new Error('Error al leer o parsear el archivo Excel.'));
            }
        };
        reader.onerror = (error) => reject(new Error('No se pudo leer el archivo.'));
        reader.readAsArrayBuffer(file);
    });
};

const normalizeRut = (rut: any): string => {
    if (!rut) return '';
    return String(rut).replace(/[^0-9kK-]/g, "").toUpperCase();
};

const formatCourseName = (nivel: any, letra: any): string => {
    let levelName = String(nivel || '').trim();
    const letter = String(letra || '').trim();

    const levelMap: { [key: string]: string } = {
        '1': '1° Básico', '2': '2° Básico', '3': '3° Básico', '4': '4° Básico',
        '5': '5° Básico', '6': '6° Básico', '7': '7° Básico', '8': '8° Básico',
        '101': '1° Medio', '102': '2° Medio', '103': '3° Medio', '104': '4° Medio',
        '201': '1 Nivel', '202': '2 Nivel'
    };
    
    // Check if levelName is a key in levelMap
    if(levelMap[levelName]) {
      levelName = levelMap[levelName];
    }

    return `${levelName} ${letter}`;
};

export const generateAnnualSummary = async (nominaFile: File, calificacionesFile: File): Promise<AnnualSummaryData> => {
    const nominaData = await readFile(nominaFile);
    const calificacionesData = await readFile(calificacionesFile);

    if (nominaData.length === 0) throw new Error('El archivo de nómina está vacío o no tiene el formato correcto.');
    if (calificacionesData.length === 0) throw new Error('El archivo de calificaciones está vacío o no tiene el formato correcto.');

    const studentsByRut: { [rut: string]: StudentSummaryData & { course: string } } = {};
    const allSubjectsSet = new Set<string>();

    // 1. Proceso Nómina de Alumnos
    nominaData.forEach(row => {
        const rut = normalizeRut(row['RUN ALUMNO']);
        if (!rut) return;
        
        studentsByRut[rut] = {
            rut: rut,
            name: row['NOMBRE ALUMNO'] || 'Sin Nombre',
            course: formatCourseName(row['COD GRADO'], row['LETRA CURSO']),
            grades: {},
            average: 'S/N',
        };
    });

    // 2. Proceso Calificaciones
    calificacionesData.forEach(row => {
        const rut = normalizeRut(row['RUN ALUMNO']);
        const student = studentsByRut[rut];
        if (!student) return; // Opcional: manejar estudiantes en calificaciones pero no en nómina

        const subject = String(row['ASIGNATURA'] || 'Desconocida').trim();
        const finalGradeStr = String(row['PROM GRAL'] || '').replace(',', '.');
        const finalGrade = parseFloat(finalGradeStr);

        if (!isNaN(finalGrade)) {
            student.grades[subject] = finalGrade;
            allSubjectsSet.add(subject);
        }
    });

    // 3. Calcular promedios
    Object.values(studentsByRut).forEach(student => {
        const grades = Object.values(student.grades).filter(g => typeof g === 'number') as number[];
        if (grades.length > 0) {
            const sum = grades.reduce((acc, grade) => acc + grade, 0);
            student.average = parseFloat((sum / grades.length).toFixed(1));
        }
    });

    // 4. Agrupar por curso
    const courses: { [courseName: string]: CourseSummaryData } = {};
    Object.values(studentsByRut).forEach(student => {
        const { course, ...studentData } = student;
        if (!courses[course]) {
            courses[course] = { name: course, students: [] };
        }
        courses[course].students.push(studentData);
    });

    // 5. Ordenar
    const allSubjects = Array.from(allSubjectsSet).sort();
    const sortedCourses = Object.values(courses).sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
    sortedCourses.forEach(course => {
        course.students.sort((a, b) => a.name.localeCompare(b.name));
    });

    return {
        courses: sortedCourses,
        allSubjects,
    };
};
