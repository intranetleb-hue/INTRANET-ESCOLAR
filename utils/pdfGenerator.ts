
import { Student, CourseChange, Alert, EntrevistaPsicosocial, AnnualSummaryData, LevelAnalyticsData, HistoricalYearData } from '../types';
import { getVocationalProfile } from '../components/VocationalGuidance';

declare const jspdf: any;
declare const html2canvas: any;

// --- HELPERS ---
const docHeader = (doc: any, title: string, student: Student) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.setTextColor('#003366');
    doc.text(title, 14, 22);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    doc.setTextColor('#333333');

    // FIX: Safely access student properties to prevent errors if the object is malformed.
    // This ensures that student data (name, RUT, course) is always displayed correctly
    // in the header of all downloadable PDF reports.
    const studentName = student?.name ?? 'Dato no disponible';
    const studentRut = student?.rut ?? 'Dato no disponible';
    const studentCourse = student?.course ?? 'Dato no disponible';

    doc.text(`Estudiante: ${studentName}`, 14, 32);
    doc.text(`RUT: ${studentRut}`, 14, 38);
    doc.text(`Curso Actual: ${studentCourse}`, 14, 44);
    
    const dateStr = `Generado el: ${new Date().toLocaleDateString('es-CL')}`;
    doc.text(dateStr, 200, 22, { align: 'right' });
};

const getFileName = (studentName: string, prefix: string) => {
    return `${prefix}_${studentName.replace(/\s/g, '_')}_${new Date().toISOString().slice(0, 10)}.pdf`;
};

const checkPageBreak = (doc: any, currentY: number) => {
    if (currentY > 260) {
        doc.addPage();
        return 22;
    }
    return currentY;
};


// --- EXPORT FUNCTIONS PER TAB ---

export const generateSummaryPDF = (student: Student, alerts: Alert[]) => {
    const { jsPDF } = jspdf;
    const doc = new jsPDF();
    let finalY = 55;

    docHeader(doc, 'Ficha de Resumen del Estudiante', student);

    // Alertas
    if (alerts.length > 0) {
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text('Alertas Tempranas', 14, finalY);
        finalY += 7;

        const alertsBody = alerts.map(a => [a.type, a.level.toUpperCase(), a.message]);
        doc.autoTable({
            head: [['Tipo', 'Nivel', 'Mensaje']],
            body: alertsBody,
            startY: finalY,
            theme: 'grid',
            headStyles: { fillColor: '#0055A4' },
        });
        finalY = doc.autoTable.previous.finalY + 15;
    }

    // Información Personal
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Información Personal y de Contacto', 14, finalY);
    finalY += 7;
    const personalInfoBody = [
        ['Dirección', student.personalInfo.address],
        ['Apoderado', student.personalInfo.contactName],
        ['Teléfono Apoderado', student.personalInfo.contactPhone],
        ['Email Apoderado', student.personalInfo.email],
    ];
    doc.autoTable({
        body: personalInfoBody,
        startY: finalY,
        theme: 'plain'
    });
    finalY = doc.autoTable.previous.finalY + 15;

    // Evolución de Promedios
    if (student.academicHistory.length > 0) {
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text('Evolución de Promedios Anuales', 14, finalY);
        finalY += 7;
        const evolutionBody = student.academicHistory.map(record => {
             const total = record.subjects.reduce((sum, subject) => sum + subject.finalGrade, 0);
             const average = record.subjects.length > 0 ? (total / record.subjects.length).toFixed(1) : 'N/A';
             return [record.year, record.level, average];
        });
        doc.autoTable({
            head: [['Año', 'Nivel', 'Promedio General']],
            body: evolutionBody,
            startY: finalY,
            theme: 'grid'
        });
    }

    doc.save(getFileName(student.name, 'Resumen'));
};

export const generateAcademicHistoryPDF = (student: Student) => {
    const { jsPDF } = jspdf;
    const doc = new jsPDF();
    let finalY = 55;
    
    docHeader(doc, 'Informe Historial Académico', student);

    student.academicHistory.forEach(record => {
        if (finalY > 250) { // Page break logic
            doc.addPage();
            finalY = 22;
        }
        
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(14);
        doc.text(`Desglose Académico Año ${record.year} - ${record.level}`, 14, finalY);
        finalY += 7;

        const total = record.subjects.reduce((sum, subject) => sum + subject.finalGrade, 0);
        const yearAverage = record.subjects.length > 0 ? (total / record.subjects.length).toFixed(1) : 'N/A';

        const tableBody: any[] = record.subjects.map(s => [s.name, s.finalGrade.toFixed(1)]);
        tableBody.push([{ content: 'Promedio General', colSpan: 1, styles: { halign: 'right', fontStyle: 'bold' } }, { content: yearAverage, styles: { fontStyle: 'bold' } }]);

        doc.autoTable({
            head: [['Asignatura', 'Nota Final']],
            body: tableBody,
            startY: finalY,
            theme: 'grid',
            headStyles: { fillColor: '#0055A4' },
        });
        finalY = doc.autoTable.previous.finalY + 15;
    });

    doc.save(getFileName(student.name, 'Historial_Academico'));
};

export const generateAttendancePDF = (student: Student) => {
    const { jsPDF } = jspdf;
    const doc = new jsPDF();
    let finalY = 55;

    docHeader(doc, 'Informe de Asistencia y Atrasos', student);

    // Asistencia
    if (student.attendance.length > 0) {
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text('Resumen de Asistencia (Año en Curso)', 14, finalY);
        finalY += 7;
        const attendanceBody = student.attendance.map(a => [a.year, a.month, `${a.percentage}%`]);
        doc.autoTable({ head: [['Año', 'Mes', 'Porcentaje']], body: attendanceBody, startY: finalY, theme: 'grid' });
        finalY = doc.autoTable.previous.finalY + 15;
    }
    
    // Atrasos
    if (student.atrasos.length > 0) {
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text('Registro de Atrasos', 14, finalY);
        finalY += 7;
        const atrasosBody = student.atrasos.map(a => [new Date(a.date).toLocaleDateString('es-CL'), a.reason]);
        doc.autoTable({ head: [['Fecha', 'Motivo']], body: atrasosBody, startY: finalY, theme: 'grid' });
        finalY = doc.autoTable.previous.finalY + 15;
    }

    // Justificativos
    if (student.justificativos.length > 0) {
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text('Justificativos Médicos', 14, finalY);
        finalY += 7;
        const justiBody = student.justificativos.map(j => [new Date(j.date).toLocaleDateString('es-CL'), j.reason]);
        doc.autoTable({ head: [['Fecha', 'Motivo/Diagnóstico']], body: justiBody, startY: finalY, theme: 'grid' });
    }
    
    doc.save(getFileName(student.name, 'Asistencia_Atrasos'));
};

export const generateInterviewsPDF = (student: Student) => {
    const { jsPDF } = jspdf;
    const doc = new jsPDF();
    
    docHeader(doc, 'Historial de Entrevistas Psicosociales', student);

    if (student.entrevistas.length > 0) {
        const body = student.entrevistas.map(e => [
            new Date(e.date).toLocaleDateString('es-CL'),
            e.interviewer,
            e.type,
            e.causal,
            e.summary
        ]);
        doc.autoTable({
            head: [['Fecha', 'Profesional', 'Tipo', 'Causal', 'Resumen y Acuerdos']],
            body: body,
            startY: 55,
            theme: 'grid'
        });
    } else {
        doc.text('No hay entrevistas registradas para este estudiante.', 14, 60);
    }
    
    doc.save(getFileName(student.name, 'Entrevistas_Psicosociales'));
};

export const generateSocialWorkPDF = (student: Student) => {
    const { jsPDF } = jspdf;
    const doc = new jsPDF();
    
    docHeader(doc, 'Historial de Asistencia Social', student);

    if (student.asistenciaSocial.length > 0) {
        const body = student.asistenciaSocial.map(e => [
            new Date(e.date).toLocaleDateString('es-CL'),
            e.type,
            e.summary
        ]);
        doc.autoTable({
            head: [['Fecha', 'Tipo de Acción', 'Resumen / Gestiones']],
            body: body,
            startY: 55,
            theme: 'grid'
        });
    } else {
        doc.text('No hay registros de Asistencia Social para este estudiante.', 14, 60);
    }
    
    doc.save(getFileName(student.name, 'Asistencia_Social'));
};


export const generateVocationalPDF = (student: Student) => {
    const { jsPDF } = jspdf;
    const doc = new jsPDF();
    const profile = getVocationalProfile(student);
    
    docHeader(doc, 'Informe de Orientación Vocacional', student);
    
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Perfil Vocacional Sugerido', 14, 60);
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text(`Perfil: ${profile.profile}`, 14, 70);
    
    const descriptionLines = doc.splitTextToSize(profile.description, 180);
    doc.text(descriptionLines, 14, 80);
    
    doc.setFontSize(9);
    doc.setTextColor(150);
    doc.text('Este es un análisis preliminar generado por el sistema basado en el rendimiento académico.', 14, 100);

    doc.save(getFileName(student.name, 'Orientacion_Vocacional'));
};

// --- COMPLETE PDF ---
export const generateCompletePDF = (student: Student, alerts: Alert[]) => {
    const { jsPDF } = jspdf;
    const doc = new jsPDF();
    let finalY = 55;

    docHeader(doc, 'Ficha Completa del Estudiante', student);

    // --- 1. Resumen ---
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('1. Resumen General y Alertas', 14, finalY);
    finalY += 7;

    // Alertas
    if (alerts.length > 0) {
        const alertsBody = alerts.map(a => [a.type, a.level.toUpperCase(), a.message]);
        doc.autoTable({ head: [['Tipo Alerta', 'Nivel', 'Mensaje']], body: alertsBody, startY: finalY, theme: 'grid', headStyles: { fillColor: '#0055A4' } });
        finalY = doc.autoTable.previous.finalY + 10;
    }
     // Información Personal
    const personalInfoBody = [['Dirección', student.personalInfo.address], ['Apoderado', student.personalInfo.contactName], ['Teléfono', student.personalInfo.contactPhone], ['Email', student.personalInfo.email]];
    doc.autoTable({ head: [['Información de Contacto']], body: personalInfoBody, startY: finalY, theme: 'grid' });
    finalY = doc.autoTable.previous.finalY + 15;
    
    finalY = checkPageBreak(doc, finalY);

    // --- 2. Académico ---
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('2. Situación Académica', 14, finalY);
    finalY += 7;
    const lastRecord = student.academicHistory[student.academicHistory.length - 1];
    if (lastRecord) {
        const academicBody: any[][] = lastRecord.subjects.map(s => [s.name, s.finalGrade.toFixed(1)]);
        const avg = lastRecord.subjects.length > 0 ? (lastRecord.subjects.reduce((sum, s) => sum + s.finalGrade, 0) / lastRecord.subjects.length).toFixed(1) : 'N/A';
        academicBody.push([{ content: 'Promedio General', styles: { fontStyle: 'bold' } }, { content: avg, styles: { fontStyle: 'bold' } }]);
        doc.autoTable({ head: [[`Calificaciones Finales ${lastRecord.year}`]], body: academicBody, startY: finalY, theme: 'grid' });
        finalY = doc.autoTable.previous.finalY + 15;
    }

    finalY = checkPageBreak(doc, finalY);

    // --- 3. Asistencia ---
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('3. Asistencia y Atrasos (Año en curso)', 14, finalY);
    finalY += 7;
    const attendanceBody = student.attendance.map(a => [a.month, `${a.percentage}%`]);
    if (attendanceBody.length > 0) {
        doc.autoTable({ head: [['Mes', '% Asistencia']], body: attendanceBody, startY: finalY, theme: 'grid' });
        finalY = doc.autoTable.previous.finalY + 10;
    }
     const atrasosBody = student.atrasos.map(a => [new Date(a.date).toLocaleDateString('es-CL'), a.reason]);
    if (atrasosBody.length > 0) {
        doc.autoTable({ head: [['Fecha Atraso', 'Motivo']], body: atrasosBody, startY: finalY, theme: 'grid' });
        finalY = doc.autoTable.previous.finalY + 15;
    }

    finalY = checkPageBreak(doc, finalY);
    
    // --- 4. Historial de Reuniones, Entrevistas y Acuerdos ---
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('4. Historial de Reuniones, Entrevistas y Acuerdos', 14, finalY);
    finalY += 7;

    if (student.entrevistas.length > 0) {
        const interviewsBody = student.entrevistas.map(e => [
            new Date(e.date).toLocaleDateString('es-CL'),
            e.interviewer,
            e.type,
            e.causal,
            e.summary
        ]);
        doc.autoTable({ 
            head: [['Fecha', 'Profesional', 'Participantes', 'Causal', 'Resumen y Acuerdos']], 
            body: interviewsBody, 
            startY: finalY, 
            theme: 'grid',
            columnStyles: {
                4: { cellWidth: 70 } // Dar más espacio a la columna de acuerdos
            }
        });
        finalY = doc.autoTable.previous.finalY + 15;
    } else {
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text('No hay registros de entrevistas o reuniones.', 14, finalY);
        finalY += 15;
    }

    finalY = checkPageBreak(doc, finalY);

    // --- 5. Registro de Intervenciones y Asistencia Social ---
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('5. Registro de Intervenciones y Asistencia Social', 14, finalY);
    finalY += 7;

    if (student.asistenciaSocial.length > 0) {
        const socialBody = student.asistenciaSocial.map(e => [
            new Date(e.date).toLocaleDateString('es-CL'),
            e.type,
            e.summary
        ]);
        doc.autoTable({ 
            head: [['Fecha', 'Tipo de Acción', 'Resumen y Gestiones Realizadas']], 
            body: socialBody, 
            startY: finalY, 
            theme: 'grid',
            columnStyles: {
                2: { cellWidth: 100 }
            }
        });
        finalY = doc.autoTable.previous.finalY + 15;
    } else {
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text('No hay registros de asistencia social.', 14, finalY);
        finalY += 15;
    }

    finalY = checkPageBreak(doc, finalY);

    // --- 6. Orientación Vocacional ---
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('6. Orientación Vocacional', 14, finalY);
    finalY += 7;
    const profile = getVocationalProfile(student);
    const vocationalBody = [
        ['Perfil Sugerido', profile.profile],
        ['Descripción de Perfil', { content: profile.description, styles: { cellWidth: 'auto' } }],
    ];
    doc.autoTable({ body: vocationalBody, startY: finalY, theme: 'plain' });

    doc.save(getFileName(student.name, 'Ficha_Completa'));
};


// --- PDF PARA LISTADO DE CURSO ---
export const generateCourseListPdf = (students: Student[], courseName: string, courseChanges: CourseChange[]) => {
    const { jsPDF } = jspdf;
    const doc = new jsPDF();
    
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.setTextColor('#003366');
    doc.text(`Listado de Curso: ${courseName}`, 14, 22);

    const dateStr = `Generado el: ${new Date().toLocaleDateString('es-CL')}`;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    doc.setTextColor('#333333');
    doc.text(dateStr, 14, 30);
    doc.text(`Total Estudiantes en Lista: ${students.length}`, 200, 30, { align: 'right' });
    
    const tableBody = students.map(student => {
        let status = 'Activo';
        let details = '';

        const changeInfo = courseChanges.find(c => c.studentId === student.id && c.fromCourse.toLowerCase() === courseName.toLowerCase().trim());

        if (changeInfo) {
            status = 'Cambiado';
            details = `A ${changeInfo.toCourse} el ${new Date(changeInfo.changeDate).toLocaleDateString('es-CL')}`;
        } else if (student.status === 'retirado') {
            status = 'Retirado';
            details = student.withdrawalDate ? `El ${new Date(student.withdrawalDate).toLocaleDateString('es-CL')}` : '';
            if(student.withdrawalReason) details += ` (${student.withdrawalReason})`;
        }
        
        return [student.name, student.rut, status, details.trim()];
    });

    doc.autoTable({
        head: [['Nombre Completo', 'RUT', 'Estado', 'Detalles']],
        body: tableBody,
        startY: 40,
        theme: 'grid',
        headStyles: { fillColor: '#0055A4' },
    });

    doc.save(`listado_curso_${courseName.replace(/ /g, '_')}_${new Date().toISOString().slice(0, 10)}.pdf`);
};

export const generateAnnualSummaryPDF = (summaryData: AnnualSummaryData, year: number) => {
    const { jsPDF } = jspdf;
    const doc = new jsPDF('landscape');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.setTextColor('#003366');
    doc.text(`Cuadro Anual de Calificaciones - ${year}`, 14, 22);

    const dateStr = `Generado el: ${new Date().toLocaleDateString('es-CL')}`;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    doc.setTextColor('#333333');
    doc.text(dateStr, 280, 22, { align: 'right' });

    let finalY = 30;

    summaryData.courses.forEach(course => {
        const tableHead = [['Estudiante', 'RUT', ...summaryData.allSubjects, 'Promedio']];
        const tableBody = course.students.map(student => {
            const grades = summaryData.allSubjects.map(subject => student.grades[subject] || '-');
            return [student.name, student.rut, ...grades, student.average];
        });

        if (finalY > 180) { // Check for page break
            doc.addPage();
            finalY = 22;
        }

        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text(course.name, 14, finalY);
        finalY += 7;
        
        doc.autoTable({
            head: tableHead,
            body: tableBody,
            startY: finalY,
            theme: 'grid',
            headStyles: { fillColor: '#0055A4', fontSize: 8 },
            styles: { fontSize: 7 },
            columnStyles: {
                0: { cellWidth: 50 }, // Estudiante
                1: { cellWidth: 25 }, // RUT
            }
        });
        finalY = doc.autoTable.previous.finalY + 10;
    });

    doc.save(`Cuadro_Anual_Calificaciones_${year}_${new Date().toISOString().slice(0, 10)}.pdf`);
};

export const generateCourseStatsPDF = async (element: HTMLElement, courseName: string, year: number) => {
    const { jsPDF } = jspdf;
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const margin = 10;
    let y = margin;

    // 1. Add header text
    pdf.setFontSize(18);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor('#003366');
    pdf.text(`Estadísticas del Curso: ${courseName} - Año ${year}`, margin, y);
    y += 15;

    // 2. Capture the entire element as a single canvas
    // Optimization: Single call to html2canvas, reduced scale for performance.
    const canvas = await html2canvas(element, {
        scale: 1.5, // Reduced from 2 to balance quality and performance
        useCORS: true,
        logging: false, // Disable console logging for minor perf gain
    });

    // 3. Add the resulting image to the PDF
    const imgData = canvas.toDataURL('image/png');
    const imgProps = pdf.getImageProperties(imgData);
    const contentWidth = pdfWidth - margin * 2;
    const contentHeight = (imgProps.height * contentWidth) / imgProps.width;

    // jsPDF's addImage will handle pagination automatically if contentHeight exceeds page height
    pdf.addImage(imgData, 'PNG', margin, y, contentWidth, contentHeight);

    // 4. Save the file
    pdf.save(`Estadisticas_${courseName.replace(/\s/g, '_')}_${year}.pdf`);
};

export const generateLevelSummaryPDF = (analysisData: LevelAnalyticsData[], year: number) => {
    const { jsPDF } = jspdf;
    const doc = new jsPDF();

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.setTextColor('#003366');
    doc.text(`Resumen de Rendimiento por Nivel - ${year}`, 14, 22);

    const dateStr = `Generado el: ${new Date().toLocaleDateString('es-CL')}`;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    doc.setTextColor('#333333');
    doc.text(dateStr, 200, 22, { align: 'right' });

    const tableBody = analysisData.map(level => [
        level.level,
        level.studentCount,
        level.levelAverage.toFixed(1),
        `${level.failingPercentage.toFixed(1)}%`,
        `${level.highAchieverPercentage.toFixed(1)}%`
    ]);

    doc.autoTable({
        head: [['Nivel', 'N° Estudiantes', 'Promedio General', '% Prom. Rojo', '% Destacados (>=6.0)']],
        body: tableBody,
        startY: 35,
        theme: 'grid',
        headStyles: { fillColor: '#0055A4' },
    });

    doc.save(`Resumen_por_Nivel_${year}.pdf`);
};

export const generateHistoricalIndicatorsPDF = (data: HistoricalYearData[]) => {
    const { jsPDF } = jspdf;
    const doc = new jsPDF();

    // Title
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.setTextColor('#003366');
    doc.text('Reporte de Indicadores Históricos Anuales', 14, 22);

    // Sub-header with date
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    doc.setTextColor('#333333');
    const dateStr = `Generado el: ${new Date().toLocaleDateString('es-CL')}`;
    doc.text(dateStr, 14, 30);

    const tableHead = [['Año', 'Matrícula Total', 'Asistencia Prom.', 'Porcentaje de Egresados', 'SIMCE Lenguaje', 'SIMCE Matemática']];
    const tableBody = data.map(item => [
        item.year,
        item.totalEnrollment,
        `${item.averageAttendance}%`,
        `${item.graduationPercentage}%`,
        item.simceScores.language,
        item.simceScores.math,
    ]);

    doc.autoTable({
        head: tableHead,
        body: tableBody,
        startY: 40,
        theme: 'grid',
        headStyles: { fillColor: '#0055A4' },
    });

    doc.save(`reporte_indicadores_historicos_${new Date().toISOString().slice(0, 10)}.pdf`);
};
