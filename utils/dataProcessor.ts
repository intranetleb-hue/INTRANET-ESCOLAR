
import { Student, AcademicRecord, SubjectGrade, AttendanceRecord } from '../types';

declare const XLSX: any; // Declara que XLSX existirá en el scope global (cargado desde el CDN)

const SHEETS = {
    STUDENTS: 'Ficha_Estudiante',
    GRADES: 'Calificaciones',
    ATTENDANCE: 'Asistencia',
    OBSERVATIONS: 'Observaciones',
};

// --- GENERADOR DE PLANTILLA ---

export const generateAndDownloadTemplate = () => {
    // 1. Crear las hojas de cálculo con datos de ejemplo
    const studentsSheet = XLSX.utils.json_to_sheet([
        // FIX: Added GENERO and FECHA_MATRICULA columns to provide required fields.
        { ID_ESTUDIANTE: 1, RUT: '20123456-7', NOMBRE_COMPLETO: 'Javiera Paz González López', GENERO: 'F', CURSO: '3° Medio A', ESTADO: 'Activo', MOTIVO_RETIRO: '', DIRECCION: 'Av. Providencia 123', NOMBRE_APODERADO: 'María López', FONO_APODERADO: '+56987654321', EMAIL_APODERADO: 'maria.lopez@email.com', FECHA_MATRICULA: '2024-03-01' },
        { ID_ESTUDIANTE: 2, RUT: '20345678-9', NOMBRE_COMPLETO: 'Benjamín Andrés Soto Muñoz', GENERO: 'M', CURSO: '3° Medio A', ESTADO: 'Retirado', MOTIVO_RETIRO: 'Cambio de domicilio', DIRECCION: 'Calle Falsa 123', NOMBRE_APODERADO: 'Carlos Soto', FONO_APODERADO: '+56912345678', EMAIL_APODERADO: 'carlos.soto@email.com', FECHA_MATRICULA: '2024-03-01' }
    ]);
    const gradesSheet = XLSX.utils.json_to_sheet([
        { RUT: '20123456-7', AÑO: 2023, NIVEL: '2° Medio', 'Cod. Subsector': 310, 'Desc Subsector': 'LENGUA Y LITERATURA', ASIGNATURA: 'Lenguaje', NOTA_1: 6.2, NOTA_2: 6.8, NOTA_3: 6.5, NOTA_4: 6.3, PROMEDIO_FINAL: 6.5 },
        { RUT: '20123456-7', AÑO: 2023, NIVEL: '2° Medio', 'Cod. Subsector': 330, 'Desc Subsector': 'MATEMATICA', ASIGNATURA: 'Matemáticas', NOTA_1: 7.0, NOTA_2: 6.5, NOTA_3: 6.8, NOTA_4: 7.0, PROMEDIO_FINAL: 6.8 },
        { RUT: '20345678-9', AÑO: 2023, NIVEL: '2° Medio', 'Cod. Subsector': 310, 'Desc Subsector': 'LENGUA Y LITERATURA', ASIGNATURA: 'Lenguaje', NOTA_1: 5.0, NOTA_2: 5.5, NOTA_3: 6.0, NOTA_4: 5.8, PROMEDIO_FINAL: 5.6 },
        { RUT: '20345678-9', AÑO: 2023, NIVEL: '2° Medio', 'Cod. Subsector': 330, 'Desc Subsector': 'MATEMATICA', ASIGNATURA: 'Matemáticas', NOTA_1: 3.5, NOTA_2: 4.0, NOTA_3: 4.2, NOTA_4: 3.8, PROMEDIO_FINAL: 3.9 }
    ]);
    const attendanceSheet = XLSX.utils.json_to_sheet([
        { RUT: '20123456-7', NOMBRE_COMPLETO: 'Javiera Paz González López', AÑO: 2024, MES: 'Mar', DIAS_HABILES: 21, DIAS_ASISTIDOS: 21 },
        { RUT: '20123456-7', NOMBRE_COMPLETO: 'Javiera Paz González López', AÑO: 2024, MES: 'Abr', DIAS_HABILES: 22, DIAS_ASISTIDOS: 21 },
        { RUT: '20123456-7', NOMBRE_COMPLETO: 'Javiera Paz González López', AÑO: 2023, MES: 'Mar', DIAS_HABILES: 23, DIAS_ASISTIDOS: 22 },
        { RUT: '20345678-9', NOMBRE_COMPLETO: 'Benjamín Andrés Soto Muñoz', AÑO: 2024, MES: 'Mar', DIAS_HABILES: 21, DIAS_ASISTIDOS: 19 },
        { RUT: '20345678-9', NOMBRE_COMPLETO: 'Benjamín Andrés Soto Muñoz', AÑO: 2024, MES: 'Abr', DIAS_HABILES: 22, DIAS_ASISTIDOS: 18 }
    ]);
    const observationsSheet = XLSX.utils.json_to_sheet([
        { RUT: '20123456-7', NOMBRE_COMPLETO: 'Javiera Paz González López', OBSERVACION: 'Muestra gran interés en ciencias exactas.' },
        { RUT: '20345678-9', NOMBRE_COMPLETO: 'Benjamín Andrés Soto Muñoz', OBSERVACION: 'Presenta dificultades en Matemáticas. Se recomienda apoyo pedagógico.' }
    ]);
    
    // 2. Crear un nuevo libro de trabajo
    const workbook = XLSX.utils.book_new();

    // 3. Añadir las hojas al libro
    XLSX.utils.book_append_sheet(workbook, studentsSheet, SHEETS.STUDENTS);
    XLSX.utils.book_append_sheet(workbook, gradesSheet, SHEETS.GRADES);
    XLSX.utils.book_append_sheet(workbook, attendanceSheet, SHEETS.ATTENDANCE);
    XLSX.utils.book_append_sheet(workbook, observationsSheet, SHEETS.OBSERVATIONS);

    // 4. Descargar el archivo
    XLSX.writeFile(workbook, 'Plantilla_Completa.xlsx');
};


// --- PROCESADOR DE ARCHIVO CARGADO ---

export const processUploadedFile = (file: File): Promise<Student[]> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = (e) => {
            try {
                const data = e.target?.result;
                const workbook = XLSX.read(data, { type: 'array' });
                
                // Validar que todas las hojas existan
                for (const sheetName of Object.values(SHEETS)) {
                    if (!workbook.SheetNames.includes(sheetName)) {
                        reject(new Error(`Falta la hoja requerida: "${sheetName}".`));
                        return;
                    }
                }

                // Extraer datos de cada hoja
                const studentData = XLSX.utils.sheet_to_json(workbook.Sheets[SHEETS.STUDENTS]);
                const gradesData = XLSX.utils.sheet_to_json(workbook.Sheets[SHEETS.GRADES]);
                const attendanceData = XLSX.utils.sheet_to_json(workbook.Sheets[SHEETS.ATTENDANCE]);
                const observationsData = XLSX.utils.sheet_to_json(workbook.Sheets[SHEETS.OBSERVATIONS]);
                
                const students = transformData(studentData, gradesData, attendanceData, observationsData);
                resolve(students);

            } catch (error) {
                console.error("Error processing file:", error);
                reject(new Error('El archivo no tiene el formato correcto o está dañado.'));
            }
        };

        reader.onerror = (error) => {
            reject(new Error('No se pudo leer el archivo.'));
        };

        reader.readAsArrayBuffer(file);
    });
};

// --- LÓGICA DE TRANSFORMACIÓN Y CONSOLIDACIÓN ---

function transformData(studentData: any[], gradesData: any[], attendanceData: any[], observationsData: any[]): Student[] {
    
    // Agrupar datos por RUT para fácil acceso
    const gradesByStudent = groupBy(gradesData, 'RUT');
    const attendanceByStudent = groupBy(attendanceData, 'RUT');
    const observationsByStudent = groupBy(observationsData, 'RUT');

    return studentData.map((s): Student => {
        const studentId = s.ID_ESTUDIANTE;
        const studentRut = s.RUT;
        // FIX: Process the 'GENERO' field from the uploaded file to satisfy the 'gender' property requirement.
        const rawGender = s.GENERO?.toString().toUpperCase();

        // Transformar historial académico
        const studentGrades = gradesByStudent[studentRut] || [];
        const academicHistoryByYear = groupBy(studentGrades, 'AÑO');
        const academicHistory: AcademicRecord[] = Object.entries(academicHistoryByYear).map(([year, grades]) => ({
            year: Number(year),
            level: (grades as any[])[0]?.NIVEL || '',
            subjects: (grades as any[]).map((g: any): SubjectGrade => ({
                name: g.ASIGNATURA,
                finalGrade: g.PROMEDIO_FINAL
            }))
        }));

        // Transformar asistencia
        const allAttendance = (attendanceByStudent[studentRut] || []) as any[];
        let attendance: AttendanceRecord[] = [];

        if (allAttendance.length > 0) {
            // Encuentra el año más reciente en los datos de asistencia
            const latestYear = allAttendance.reduce((max, a) => a.AÑO > max ? a.AÑO : max, 0);
            
            // Filtra por el año más reciente y mapea a la estructura requerida
            attendance = allAttendance
                .filter(a => a.AÑO === latestYear)
                .map((a: any) => {
                    const percentage = a.DIAS_HABILES > 0 
                        ? (a.DIAS_ASISTIDOS / a.DIAS_HABILES) * 100 
                        : 0;
                    return {
                        year: a.AÑO,
                        month: a.MES,
                        percentage: Math.round(percentage),
                    };
                });
        }

        // Transformar observaciones
        const observations: string[] = (observationsByStudent[studentRut] || []).map((o: any) => o.OBSERVACION);

        return {
            id: studentId,
            rut: s.RUT,
            name: s.NOMBRE_COMPLETO,
            photoUrl: `https://picsum.photos/seed/${studentId}/200/200`,
            course: s.CURSO,
            gender: rawGender === 'M' || rawGender === 'F' ? rawGender : 'F', // Default to 'F' if missing/invalid
            status: s.ESTADO?.toLowerCase() === 'retirado' ? 'retirado' : 'activo',
            withdrawalReason: s.MOTIVO_RETIRO || undefined,
            // FIX: Added missing enrollmentDate property.
            enrollmentDate: s.FECHA_MATRICULA || '2024-03-01',
            personalInfo: {
                address: s.DIRECCION,
                contactName: s.NOMBRE_APODERADO,
                contactPhone: s.FONO_APODERADO,
                email: s.EMAIL_APODERADO,
            },
            academicHistory,
            attendance,
            observations,
            justificativos: [],
            atrasos: [],
            entrevistas: [],
            asistenciaSocial: [],
            aulaSegura: false,
            cierreAnticipado: false,
        };
    });
}

function groupBy(array: any[], key: string): Record<string, any[]> {
    return array.reduce((result: Record<string, any[]>, currentValue) => {
        (result[currentValue[key]] = result[currentValue[key]] || []).push(currentValue);
        return result;
    }, {});
}
