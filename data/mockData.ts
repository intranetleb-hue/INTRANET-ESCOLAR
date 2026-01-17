
import { Student, SchoolMetrics } from '../types';

const maleNames = ['Benjamín', 'Vicente', 'Martín', 'Matías', 'Joaquín', 'Agustín', 'Lucas', 'Maximiliano', 'Tomás', 'Gabriel', 'Diego', 'Sebastián', 'Nicolás', 'Daniel', 'Felipe'];
const femaleNames = ['Sofía', 'Isidora', 'Emilia', 'Florencia', 'Martina', 'Antonella', 'Valentina', 'Catalina', 'Antonia', 'Josefa', 'Javiera', 'Camila', 'Constanza', 'Francisca', 'Daniela'];
const surnames = ['González', 'Muñoz', 'Rojas', 'Díaz', 'Pérez', 'Soto', 'Contreras', 'Silva', 'Martínez', 'Sepúlveda', 'Morales', 'Rodríguez', 'López', 'Fuentes', 'Hernández'];

const subjectsByLevel = {
    basica: ['Lenguaje', 'Matemáticas', 'Historia', 'Ciencias Naturales', 'Inglés', 'Artes Visuales', 'Música', 'Ed. Física'],
    media: ['Lenguaje', 'Matemáticas', 'Historia', 'Física', 'Química', 'Biología', 'Inglés', 'Filosofía'],
    nocturna: ['Lenguaje y Com.', 'Matemáticas', 'Estudios Sociales', 'Ciencias Naturales', 'Inglés'],
};

const getRandomItem = (arr: string[]) => arr[Math.floor(Math.random() * arr.length)];
const generateName = (gender: 'M' | 'F') => `${getRandomItem(gender === 'M' ? maleNames : femaleNames)} ${getRandomItem(surnames)} ${getRandomItem(surnames)}`;
const generateRut = (id: number) => `2${Math.floor(7 - id / 1000)}.${String(id * 123).slice(0, 3)}.${String(id * 321).slice(0, 3)}-${Math.random() > 0.5 ? Math.floor(Math.random() * 10) : 'K'}`;

let studentIdCounter = 1;

const generateStudentsForCourse = (course: string, levelType: 'basica' | 'media' | 'nocturna', count: number, withdrawnCount: number, failingCount: number): Student[] => {
    const courseStudents: Student[] = [];
    for (let i = 0; i < count; i++) {
        const id = studentIdCounter++;
        const gender = Math.random() > 0.5 ? 'M' : 'F';
        const isWithdrawn = i < withdrawnCount;
        const hasFailingGrades = !isWithdrawn && i < (withdrawnCount + failingCount);
        
        // Simular que algunos estudiantes entran después del inicio oficial (4 de Marzo)
        const isNewEnrollment = Math.random() < 0.15; 
        const enrollmentDate = isNewEnrollment 
            ? `2024-0${Math.floor(Math.random() * 2) + 4}-${Math.floor(Math.random() * 25) + 1}` // Abril o Mayo
            : `2024-03-01`; // Prematrícula o inicio

        const subjects = subjectsByLevel[levelType];
        const academicHistory = [{
            year: 2023,
            level: course.split(' ').slice(0, -1).join(' '),
            subjects: subjects.map(name => {
                let finalGrade: number;
                if (hasFailingGrades && Math.random() < 0.4) {
                    finalGrade = parseFloat((Math.random() * (3.9 - 2.5) + 2.5).toFixed(1));
                } else if (isWithdrawn) {
                    finalGrade = parseFloat((Math.random() * (5.5 - 4.0) + 4.0).toFixed(1));
                } else {
                    finalGrade = parseFloat((Math.random() * (7.0 - 4.0) + 4.0).toFixed(1));
                }
                return { name, finalGrade };
            })
        }];

        const student: Student = {
            id,
            rut: generateRut(id),
            name: generateName(gender),
            photoUrl: `https://picsum.photos/seed/${id}/200/200`,
            course,
            gender,
            isRepeating: Math.random() < 0.1,
            status: isWithdrawn ? 'retirado' : 'activo',
            withdrawalReason: isWithdrawn ? 'Cambio de domicilio' : undefined,
            withdrawalDate: isWithdrawn ? `2024-0${Math.floor(Math.random() * 3) + 3}-${Math.floor(Math.random() * 28) + 1}` : undefined,
            enrollmentDate,
            isNewEnrollment,
            personalInfo: {
                address: 'Calle Ficticia 123, Comuna',
                contactName: `Apoderado ${surnames[i % surnames.length]}`,
                contactPhone: `+56 9 ${String(Math.random()).slice(2, 10)}`,
                email: `apoderado${id}@email.com`
            },
            academicHistory,
            attendance: [
                { year: 2024, month: 'Mar', percentage: Math.floor(Math.random() * (100 - 80) + 80) },
                { year: 2024, month: 'Abr', percentage: Math.floor(Math.random() * (100 - 75) + 75) },
                { year: 2024, month: 'May', percentage: Math.floor(Math.random() * (100 - 82) + 82) },
            ],
            observations: [],
            justificativos: [],
            atrasos: [],
            entrevistas: [],
            asistenciaSocial: [],
        };
        courseStudents.push(student);
    }
    return courseStudents;
};

// Generar datos de ejemplo para varios cursos
const students7BasicoA = generateStudentsForCourse('7° Básico A', 'basica', 30, 3, 5);
const students8BasicoA = generateStudentsForCourse('8° Básico A', 'basica', 28, 1, 3);
const students1MedioA = generateStudentsForCourse('1° Medio A', 'media', 30, 2, 4);
const students2MedioC = generateStudentsForCourse('2° Medio C', 'media', 32, 2, 5);
const students3MedioA = generateStudentsForCourse('3° Medio A', 'media', 30, 4, 6);
const students4MedioB = generateStudentsForCourse('4° Medio B', 'media', 29, 3, 4);
const students1NivelA = generateStudentsForCourse('1 Nivel A', 'nocturna', 30, 5, 7);
const students2NivelA = generateStudentsForCourse('2 Nivel A', 'nocturna', 25, 2, 6);


export const students: Student[] = [
    ...students7BasicoA,
    ...students8BasicoA,
    ...students1MedioA,
    ...students2MedioC,
    ...students3MedioA,
    ...students4MedioB,
    ...students1NivelA,
    ...students2NivelA,
];

// Add special cases for new features
const studentWithSocialName = students.find(s => s.id === 1);
if (studentWithSocialName) {
    studentWithSocialName.personalInfo.socialName = 'Javi';
}

const studentWithHistory = students.find(s => s.id === 2);
if(studentWithHistory) {
    const originalName = studentWithHistory.name;
    const originalRut = studentWithHistory.rut;
    studentWithHistory.name = "Emilia Andrea Rojas Díaz";
    studentWithHistory.rut = "27.345.678-1";
    studentWithHistory.lastNameChange = {
        previousName: originalName,
        changeDate: '2024-05-10',
    };
    studentWithHistory.rutHistory = {
        previousRut: originalRut,
        changeDate: '2024-03-18',
    };
}

const vicente = students.find(s => s.course === '7° Básico A' && s.name.startsWith('Vicente'));
if (vicente) {
    vicente.name = 'Vicente Muñoz Rojas';
    vicente.personalInfo.socialName = 'Vicho';
    const originalRut = vicente.rut;
    vicente.rut = '27.456.789-K'; // New national RUT
    vicente.rutHistory = {
        previousRut: originalRut, // This was the old provisional RUT
        changeDate: '2024-10-27',
    };
}

const activeStudents = students.filter(s => s.status === 'activo');
const withdrawnStudents = students.filter(s => s.status === 'retirado');
const newEnrollments = students.filter(s => s.isNewEnrollment);

export const schoolMetrics: SchoolMetrics = {
    initialEnrollment: students.length - newEnrollments.length,
    currentEnrollment: activeStudents.length,
    newEnrollments: newEnrollments.length,
    withdrawals: withdrawnStudents.length,
    courseChanges: 2, 
    availableSpots: 0, 
};
