
export interface ManualAdminRecord {
    timestamp: string;
    rut: string;
    studentName: string;
    course: string;
    actionType: 'Retiro' | 'Cambio de Curso' | 'Suspensión' | 'Corrección' | 'Otro';
    effectiveDate: string;
    reason: string;
    responsible: string;
    email: string;
}

export const manualAdminRecords: ManualAdminRecord[] = [
    {
        timestamp: '2024-07-15 10:30:15',
        rut: '20.123.987-K',
        studentName: 'Sofía Antonia Muñoz Rojas',
        course: '2° Medio A',
        actionType: 'Cambio de Curso',
        effectiveDate: '2024-04-02',
        reason: 'Ajuste por especialidad. Se mueve al curso 2° Medio D.',
        responsible: 'Jefe UTP',
        email: 'jefe.utp@eduardodelabarra.cl'
    },
    {
        timestamp: '2024-06-20 14:05:00',
        rut: '27.345.678-1',
        studentName: 'Emilia Andrea Rojas Díaz',
        course: '8° Básico A',
        actionType: 'Corrección',
        effectiveDate: '2024-05-10',
        reason: 'Corrección de nombre legal según certificado de nacimiento actualizado.',
        responsible: 'Administrador',
        email: 'admin@eduardodelabarra.cl'
    },
    {
        timestamp: '2024-08-01 09:00:21',
        rut: '20.345.678-9',
        studentName: 'Benjamín Andrés Soto Muñoz',
        course: '3° Medio A',
        actionType: 'Retiro',
        effectiveDate: '2024-07-31',
        reason: 'Retiro por cambio de domicilio a otra región. Se entregan documentos.',
        responsible: 'Inspector General',
        email: 'inspector.general@eduardodelabarra.cl'
    }
];