import { Role } from '../types';

export const roleDisplayNames: Record<Role, string> = {
    admin: 'Administrador/a',
    director: 'Director/a',
    subdirectorAcademico: 'Subdirector/a Académico/a',
    subdirectorConvivencia: 'Subdirector/a de Convivencia',
    inspectorGeneral: 'Inspector/a General',
    utp: 'UTP',
    profesorJefe: 'Profesor/a Jefe',
    asistenteSocial: 'Asistente Social',
    psicologo: 'Psicólogo/a',
    periodista: 'Periodista',
    asistenteEducacion: 'Asistente de la Educación',
    apoyoAcademico: 'Apoyo Académico',
    educadorDiferencialPIE: 'Educador/a Diferencial PIE',
    fonoaudiologoPIE: 'Fonoaudiólogo/a PIE',
    psicologoPIE: 'Psicólogo/a PIE',
    asistenteSocialPIE: 'Asistente Social PIE',
};

export const roleColors: Record<Role, string> = {
    admin: 'bg-red-100 text-red-800',
    director: 'bg-emerald-100 text-emerald-800',
    subdirectorAcademico: 'bg-green-100 text-green-800',
    subdirectorConvivencia: 'bg-teal-100 text-teal-800',
    inspectorGeneral: 'bg-cyan-100 text-cyan-800',
    utp: 'bg-lime-100 text-lime-800',
    profesorJefe: 'bg-blue-100 text-blue-800',
    asistenteSocial: 'bg-yellow-100 text-yellow-800',
    psicologo: 'bg-amber-100 text-amber-800',
    periodista: 'bg-gray-100 text-gray-800',
    asistenteEducacion: 'bg-sky-100 text-sky-800',
    apoyoAcademico: 'bg-indigo-100 text-indigo-800',
    educadorDiferencialPIE: 'bg-purple-100 text-purple-800',
    fonoaudiologoPIE: 'bg-violet-100 text-violet-800',
    psicologoPIE: 'bg-fuchsia-100 text-fuchsia-800',
    asistenteSocialPIE: 'bg-pink-100 text-pink-800',
};
