
import React, { useMemo } from 'react';
import { Student } from '../types';
import { GraduationCap, FlaskConical, Gavel, Palette, MessageSquare, Sparkles } from 'lucide-react';

interface VocationalGuidanceProps {
    student: Student;
}

export const getVocationalProfile = (student: Student) => {
    const lastYear = student.academicHistory[student.academicHistory.length - 1];
    if (!lastYear) return { profile: 'Indefinido', description: 'No hay suficientes datos.', icon: <GraduationCap/> };

    const grades = lastYear.subjects.reduce((acc, subject) => {
        acc[subject.name.toLowerCase()] = subject.finalGrade;
        return acc;
    }, {} as { [key: string]: number });

    const avgScience = ((grades['ciencias'] || grades['física'] || 0) + (grades['química'] || 0) + (grades['biología'] || 0)) / ( (grades['ciencias'] || grades['física'] ? 1 : 0) + (grades['química'] ? 1 : 0) + (grades['biología'] ? 1 : 0) ) || 0;
    const avgMath = grades['matemáticas'] || 0;
    const avgHumanities = ((grades['historia'] || 0) + (grades['filosofía'] || 0)) / 2 || 0;
    const avgLanguage = grades['lenguaje'] || 0;
    const avgArt = grades['artes'] || 0;
    
    if (avgMath > 6.0 && avgScience > 6.0) {
        return { profile: 'Perfil Científico-Matemático', description: 'Destaca en ciencias exactas y razonamiento lógico. Carreras sugeridas: Ingenierías, Física, Matemáticas, Geología.', icon: <FlaskConical /> };
    }
    if (avgHumanities > 6.5 && avgLanguage > 6.5) {
        return { profile: 'Perfil Humanista-Social', description: 'Fuerte en comprensión lectora, historia y ciencias sociales. Carreras sugeridas: Derecho, Periodismo, Sociología, Historia.', icon: <Gavel /> };
    }
    if(avgLanguage > 6.0 && avgHumanities > 6.0) {
        return { profile: 'Perfil Comunicador Social', description: 'Habilidades para la comunicación y relaciones interpersonales. Carreras sugeridas: Psicología, Trabajo Social, Publicidad.', icon: <MessageSquare />};
    }
    if (avgArt > 6.5) {
        return { profile: 'Perfil Artístico-Creativo', description: 'Sobresale en áreas que requieren creatividad y expresión. Carreras sugeridas: Diseño Gráfico, Arquitectura, Artes Visuales.', icon: <Palette /> };
    }
    
    return { profile: 'Perfil Equilibrado', description: 'Muestra un rendimiento balanceado en diversas áreas. Se recomienda explorar intereses personales para definir una vocación.', icon: <GraduationCap /> };
};


const VocationalGuidance: React.FC<VocationalGuidanceProps> = ({ student }) => {
    const profile = useMemo(() => getVocationalProfile(student), [student]);

    const iconColor = {
        'Perfil Científico-Matemático': 'text-blue-500',
        'Perfil Humanista-Social': 'text-amber-700',
        'Perfil Comunicador Social': 'text-teal-500',
        'Perfil Artístico-Creativo': 'text-purple-500',
        'Perfil Equilibrado': 'text-gray-500',
        'Indefinido': 'text-gray-400'
    }[profile.profile];

    return (
        <div className="p-1 bg-gradient-to-br from-liceo-light-blue to-liceo-blue rounded-2xl shadow-md animate-fade-in">
            <div className="bg-white rounded-xl p-6">
                 <div className="flex items-center justify-between mb-4">
                     <h3 className="text-xl font-bold text-liceo-blue">Análisis Vocacional Sugerido</h3>
                     <Sparkles className="w-6 h-6 text-liceo-gold" />
                 </div>
                <div className="flex items-start space-x-4">
                    <div className="flex-shrink-0 w-12 h-12 flex items-center justify-center rounded-full bg-gray-100">
                        {React.cloneElement(profile.icon, { className: iconColor, size: 28 })}
                    </div>
                    <div>
                        <h4 className="font-bold text-lg text-liceo-blue">{profile.profile}</h4>
                        <p className="text-gray-700">{profile.description}</p>
                    </div>
                </div>
                 <p className="text-xs text-gray-400 mt-4 text-right">Análisis generado por el sistema.</p>
            </div>
        </div>
    );
};

export default VocationalGuidance;
