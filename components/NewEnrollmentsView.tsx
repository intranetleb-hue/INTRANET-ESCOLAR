
import React, { useMemo, useState } from 'react';
import { Student } from '../types';
import { UserPlus, UserMinus, BarChart, Calendar, TrendingUp, TrendingDown, Layers, Users, Info, Download, Home } from 'lucide-react';
import { BarChart as ReChartsBarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

declare const jspdf: any;

interface NewEnrollmentsViewProps {
    students: Student[];
    onHome: () => void;
}

type TimeFrame = 'weekly' | 'monthly' | 'yearly';

const NewEnrollmentsView: React.FC<NewEnrollmentsViewProps> = ({ students, onHome }) => {
    const [genderTimeFrame, setGenderTimeFrame] = useState<TimeFrame>('monthly');
    const [isChartReady, setIsChartReady] = useState(false);

    React.useEffect(() => {
        const timer = setTimeout(() => setIsChartReady(true), 100);
        return () => clearTimeout(timer);
    }, []);

    // Helper para obtener el número de semana
    const getWeekNumber = (d: Date) => {
        const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
        date.setUTCDate(date.getUTCDate() + 4 - (date.getUTCDay() || 7));
        const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
        const weekNo = Math.ceil((((date.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
        return weekNo;
    };

    // 1. Desglose por Nivel
    const levelMovementData = useMemo(() => {
        const levels = ["7° Básico", "8° Básico", "1° Medio", "2° Medio", "3° Medio", "4° Medio", "1 Nivel", "2 Nivel"];
        const movement: { [level: string]: { enrollments: number; withdrawals: number } } = {};

        levels.forEach(l => movement[l] = { enrollments: 0, withdrawals: 0 });

        students.forEach(s => {
            const level = levels.find(l => s.course.startsWith(l)) || "Otros";
            if (!movement[level]) movement[level] = { enrollments: 0, withdrawals: 0 };

            if (s.isNewEnrollment) movement[level].enrollments++;
            if (s.status === 'retirado') movement[level].withdrawals++;
        });

        return Object.entries(movement).map(([level, data]) => ({
            level,
            ...data,
            net: data.enrollments - data.withdrawals
        }));
    }, [students]);

    // 2. Análisis por Género y Temporalidad
    const genderTrendData = useMemo(() => {
        const stats: any = {
            weekly: {} as any,
            monthly: {} as any,
            yearly: { '2024': { enrollments: { M: 0, F: 0, total: 0 }, withdrawals: { M: 0, F: 0, total: 0 } } }
        };

        students.forEach(s => {
            // Matrículas Nuevas
            if (s.isNewEnrollment && s.enrollmentDate) {
                const date = new Date(s.enrollmentDate);
                const week = `Semana ${getWeekNumber(date)}`;
                const month = date.toLocaleString('es-CL', { month: 'short' });
                const gender = s.gender;

                // Weekly logic
                if (!stats.weekly[week]) stats.weekly[week] = { enrollments: { M: 0, F: 0, total: 0 }, withdrawals: { M: 0, F: 0, total: 0 } };
                stats.weekly[week].enrollments[gender]++;
                stats.weekly[week].enrollments.total++;

                // Monthly logic
                if (!stats.monthly[month]) stats.monthly[month] = { enrollments: { M: 0, F: 0, total: 0 }, withdrawals: { M: 0, F: 0, total: 0 } };
                stats.monthly[month].enrollments[gender]++;
                stats.monthly[month].enrollments.total++;

                // Yearly logic
                stats.yearly['2024'].enrollments[gender]++;
                stats.yearly['2024'].enrollments.total++;
            }

            // Retiros
            if (s.status === 'retirado' && s.withdrawalDate) {
                const date = new Date(s.withdrawalDate);
                const week = `Semana ${getWeekNumber(date)}`;
                const month = date.toLocaleString('es-CL', { month: 'short' });
                const gender = s.gender;

                if (!stats.weekly[week]) stats.weekly[week] = { enrollments: { M: 0, F: 0, total: 0 }, withdrawals: { M: 0, F: 0, total: 0 } };
                stats.weekly[week].withdrawals[gender]++;
                stats.weekly[week].withdrawals.total++;

                if (!stats.monthly[month]) stats.monthly[month] = { enrollments: { M: 0, F: 0, total: 0 }, withdrawals: { M: 0, F: 0, total: 0 } };
                stats.monthly[month].withdrawals[gender]++;
                stats.monthly[month].withdrawals.total++;

                stats.yearly['2024'].withdrawals[gender]++;
                stats.yearly['2024'].withdrawals.total++;
            }
        });

        return stats;
    }, [students]);

    const activeGenderData = useMemo(() => {
        const data = genderTrendData[genderTimeFrame];
        return Object.entries(data).map(([period, values]: [string, any]) => ({
            period,
            ...values
        })).sort((a, b) => {
            if (genderTimeFrame === 'monthly') {
                const months = ["ene.", "feb.", "mar.", "abr.", "may.", "jun.", "jul.", "ago.", "sep.", "oct.", "nov.", "dic."];
                return months.indexOf(a.period) - months.indexOf(b.period);
            }
            return a.period.localeCompare(b.period, undefined, { numeric: true });
        });
    }, [genderTrendData, genderTimeFrame]);

    const totals = useMemo(() => {
        return levelMovementData.reduce((acc, curr) => {
            acc.enrollments += curr.enrollments;
            acc.withdrawals += curr.withdrawals;
            return acc;
        }, { enrollments: 0, withdrawals: 0 });
    }, [levelMovementData]);

    const balanceNeto = totals.enrollments - totals.withdrawals;

    const handleDownloadPDF = () => {
        const { jsPDF } = jspdf;
        const doc = new jsPDF();
        const dateStr = new Date().toLocaleDateString('es-CL');

        // Header
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(20);
        doc.setTextColor('#003366');
        doc.text('Reporte de Movimientos de Matrícula', 14, 22);

        doc.setFontSize(10);
        doc.setTextColor('#666666');
        doc.setFont('helvetica', 'normal');
        doc.text(`Fecha de emisión: ${dateStr}`, 14, 30);
        doc.text(`Periodo de análisis: Año Escolar 2024`, 14, 35);

        // Summary Section
        doc.setFontSize(14);
        doc.setTextColor('#003366');
        doc.setFont('helvetica', 'bold');
        doc.text('1. Resumen de Movimientos Totales', 14, 48);

        const summaryData = [
            ['Categoría', 'Cantidad'],
            ['Nuevas Matrículas (+)', totals.enrollments],
            ['Total de Retiros (-)', totals.withdrawals],
            ['Balance Neto Final', balanceNeto > 0 ? `+${balanceNeto}` : balanceNeto]
        ];

        doc.autoTable({
            startY: 52,
            head: [summaryData[0]],
            body: summaryData.slice(1),
            theme: 'grid',
            headStyles: { fillColor: '#0055A4' },
            styles: { fontSize: 11, cellPadding: 3 }
        });

        // Gender Trend Section
        const nextY = doc.autoTable.previous.finalY + 15;
        doc.text(`2. Tendencia por Género (${genderTimeFrame === 'weekly' ? 'Semanal' : genderTimeFrame === 'monthly' ? 'Mensual' : 'Anual'})`, 14, nextY);

        const genderHead = [['Periodo', 'Matr. M', 'Matr. F', 'Retiro M', 'Retiro F', 'Total']];
        const genderBody = activeGenderData.map(row => [
            row.period,
            `${row.enrollments.M} (${((row.enrollments.M / (row.enrollments.total || 1)) * 100).toFixed(0)}%)`,
            `${row.enrollments.F} (${((row.enrollments.F / (row.enrollments.total || 1)) * 100).toFixed(0)}%)`,
            `${row.withdrawals.M} (${((row.withdrawals.M / (row.withdrawals.total || 1)) * 100).toFixed(0)}%)`,
            `${row.withdrawals.F} (${((row.withdrawals.F / (row.withdrawals.total || 1)) * 100).toFixed(0)}%)`,
            row.enrollments.total + row.withdrawals.total
        ]);

        doc.autoTable({
            startY: nextY + 5,
            head: genderHead,
            body: genderBody,
            theme: 'striped',
            headStyles: { fillColor: '#003366' },
            styles: { fontSize: 9 }
        });

        // Level Balance Section
        const lastY = doc.autoTable.previous.finalY + 15;
        if (lastY > 240) doc.addPage();
        const finalTableY = lastY > 240 ? 25 : lastY;

        doc.text('3. Balance Detallado por Nivel Académico', 14, finalTableY);

        const levelHead = [['Nivel', 'Ingresos (+)', 'Egresos (-)', 'Balance Neto']];
        const levelBody = levelMovementData.map(row => [
            row.level,
            row.enrollments,
            row.withdrawals,
            row.net > 0 ? `+${row.net}` : row.net
        ]);

        doc.autoTable({
            startY: finalTableY + 5,
            head: levelHead,
            body: levelBody,
            theme: 'grid',
            headStyles: { fillColor: '#DAA520', textColor: '#003366' },
            styles: { fontSize: 10 }
        });

        doc.save(`reporte_matricula_electiva_${dateStr.replace(/\//g, '-')}.pdf`);
    };

    return (
        <div className="space-y-8 animate-fade-in">
            {/* Home Button */}
            <div className="mb-2">
                <button onClick={onHome} className="flex items-center space-x-2 text-liceo-blue hover:text-liceo-light-blue font-semibold transition-colors">
                    <Home size={18} />
                    <span>Volver al Panel Principal</span>
                </button>
            </div>

            {/* Header / Summary */}
            <div className="bg-white p-6 rounded-2xl shadow-lg border-l-4 border-indigo-600">
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center space-x-4">
                        <Layers className="w-10 h-10 text-indigo-600" />
                        <div>
                            <h1 className="text-2xl font-bold text-liceo-blue">Movimientos de Matrícula Electiva</h1>
                            <p className="text-gray-500">Seguimiento de incorporación de alumnos nuevos y retiros anuales.</p>
                        </div>
                    </div>
                    <button
                        onClick={handleDownloadPDF}
                        className="flex items-center space-x-2 bg-liceo-blue hover:bg-liceo-light-blue text-white font-bold py-2.5 px-5 rounded-xl transition-all shadow-md active:scale-95"
                    >
                        <Download size={20} />
                        <span>Descargar Reporte PDF</span>
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-indigo-50 p-5 rounded-xl border border-indigo-100 flex items-center space-x-4">
                        <div className="p-3 bg-indigo-600 rounded-lg text-white"><UserPlus size={28} /></div>
                        <div>
                            <p className="text-sm text-indigo-700 font-bold uppercase tracking-wider">Matrículas Nuevas</p>
                            <p className="text-5xl font-black text-indigo-900">{totals.enrollments}</p>
                        </div>
                    </div>
                    <div className="bg-red-50 p-5 rounded-xl border border-red-100 flex items-center space-x-4">
                        <div className="p-3 bg-red-600 rounded-lg text-white"><UserMinus size={28} /></div>
                        <div>
                            <p className="text-sm text-red-700 font-bold uppercase tracking-wider">Total Retiros</p>
                            <p className="text-5xl font-black text-red-900">{totals.withdrawals}</p>
                        </div>
                    </div>
                    <div className={`p-5 rounded-xl border flex items-center space-x-4 ${balanceNeto >= 0 ? 'bg-emerald-100 border-emerald-200' : 'bg-rose-100 border-rose-200'}`}>
                        <div className={`p-3 rounded-lg text-white ${balanceNeto >= 0 ? 'bg-emerald-700' : 'bg-rose-700'}`}>
                            {balanceNeto >= 0 ? <TrendingUp size={28} /> : <TrendingDown size={28} />}
                        </div>
                        <div>
                            <p className={`text-sm font-bold uppercase tracking-wider ${balanceNeto >= 0 ? 'text-emerald-800' : 'text-rose-800'}`}>Balance Neto</p>
                            <p className={`text-5xl font-black ${balanceNeto >= 0 ? 'text-emerald-900' : 'text-rose-900'}`}>
                                {balanceNeto > 0 ? `+${balanceNeto}` : balanceNeto}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Nueva Sección: Tendencias por Género */}
            <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                    <div className="flex items-center space-x-3">
                        <Users className="w-7 h-7 text-indigo-600" />
                        <h3 className="text-xl font-bold text-liceo-blue">Tendencia por Género</h3>
                    </div>
                    <div className="flex bg-gray-100 p-1 rounded-lg">
                        {(['weekly', 'monthly', 'yearly'] as TimeFrame[]).map((tf) => (
                            <button
                                key={tf}
                                onClick={() => setGenderTimeFrame(tf)}
                                className={`px-4 py-1.5 text-sm font-bold rounded-md transition-all ${genderTimeFrame === tf ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                            >
                                {tf === 'weekly' ? 'Semanal' : tf === 'monthly' ? 'Mensual' : 'Anual'}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-base">
                        <thead className="bg-slate-50 text-slate-600 uppercase text-[12px] font-black tracking-widest border-y border-slate-100">
                            <tr>
                                <th className="px-4 py-4 text-left">Periodo</th>
                                <th className="px-4 py-4 text-center bg-indigo-50/30">Matrículas M</th>
                                <th className="px-4 py-4 text-center bg-indigo-50/30">Matrículas F</th>
                                <th className="px-4 py-4 text-center bg-rose-50/30">Retiros M</th>
                                <th className="px-4 py-4 text-center bg-rose-50/30">Retiros F</th>
                                <th className="px-4 py-4 text-center">Total Mov.</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {activeGenderData.map((row) => {
                                const totalPeriod = row.enrollments.total + row.withdrawals.total;
                                const getPerc = (val: number, total: number) => total > 0 ? `(${((val/total)*100).toFixed(0)}%)` : '(0%)';

                                return (
                                    <tr key={row.period} className="hover:bg-slate-50/50 transition-colors">
                                        <td className="px-4 py-5 font-bold text-slate-700 text-lg">{row.period}</td>
                                        <td className="px-4 py-5 text-center">
                                            <span className="text-indigo-600 font-bold text-2xl">{row.enrollments.M}</span>
                                            <span className="text-gray-600 text-sm ml-2 font-semibold">{getPerc(row.enrollments.M, row.enrollments.total)}</span>
                                        </td>
                                        <td className="px-4 py-5 text-center">
                                            <span className="text-indigo-600 font-bold text-2xl">{row.enrollments.F}</span>
                                            <span className="text-gray-600 text-sm ml-2 font-semibold">{getPerc(row.enrollments.F, row.enrollments.total)}</span>
                                        </td>
                                        <td className="px-4 py-5 text-center">
                                            <span className="text-rose-600 font-bold text-2xl">{row.withdrawals.M}</span>
                                            <span className="text-gray-600 text-sm ml-2 font-semibold">{getPerc(row.withdrawals.M, row.withdrawals.total)}</span>
                                        </td>
                                        <td className="px-4 py-5 text-center">
                                            <span className="text-rose-600 font-bold text-2xl">{row.withdrawals.F}</span>
                                            <span className="text-gray-600 text-sm ml-2 font-semibold">{getPerc(row.withdrawals.F, row.withdrawals.total)}</span>
                                        </td>
                                        <td className="px-4 py-5 text-center font-black text-slate-800 bg-slate-50/30 text-2xl">
                                            {totalPeriod}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
                <div className="mt-4 flex items-center space-x-2 text-sm text-gray-500 italic">
                    <Info size={16} />
                    <span>Los porcentajes (%) se calculan sobre el total de la categoría (Matrícula o Retiro) en dicho periodo.</span>
                </div>
            </div>

            {/* Sección Inferior: Comparativa por Nivel y Gráfico */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Cuadro Comparativo por Nivel */}
                <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100">
                    <h3 className="text-xl font-bold text-liceo-blue mb-4 flex items-center">
                        <BarChart className="w-6 h-6 mr-2 text-indigo-600" />
                        Balance por Nivel Académico
                    </h3>
                    <div className="overflow-x-auto">
                        <table className="w-full text-lg text-left">
                            <thead className="bg-gray-50 text-gray-600 uppercase text-[12px] font-black tracking-wider">
                                <tr>
                                    <th className="px-4 py-3">Nivel</th>
                                    <th className="px-4 py-3 text-center">Ingresos (+)</th>
                                    <th className="px-4 py-3 text-center">Egresos (-)</th>
                                    <th className="px-4 py-3 text-center">Estado</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {levelMovementData.map((row) => (
                                    <tr key={row.level} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-4 py-4 font-semibold text-gray-800">{row.level}</td>
                                        <td className="px-4 py-4 text-center text-indigo-600 font-black text-2xl">{row.enrollments}</td>
                                        <td className="px-4 py-4 text-center text-rose-600 font-black text-2xl">{row.withdrawals}</td>
                                        <td className="px-4 py-4 text-center">
                                            <span className={`px-4 py-1.5 rounded text-base font-black ${row.net >= 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                                                {row.net > 0 ? `+${row.net}` : row.net}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Gráfico Mensual */}
                <div className="bg-white p-6 rounded-2xl shadow-lg flex flex-col border border-gray-100">
                    <h3 className="text-xl font-bold text-liceo-blue mb-4 flex items-center">
                        <Calendar className="w-6 h-6 mr-2 text-indigo-600" />
                        Dinámica Mensual de Matrícula
                    </h3>
                    <div className="relative w-full h-[350px] min-w-0">
                        {isChartReady ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <ReChartsBarChart data={activeGenderData.filter(d => genderTimeFrame === 'monthly' || genderTimeFrame === 'weekly')}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                    <XAxis dataKey="period" fontSize={14} tick={{fill: '#64748b'}} axisLine={false} tickLine={false} />
                                    <YAxis fontSize={14} tick={{fill: '#64748b'}} axisLine={false} tickLine={false} />
                                    <Tooltip 
                                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '16px' }}
                                        cursor={{fill: '#f8fafc'}}
                                    />
                                    <Legend verticalAlign="top" align="right" iconType="circle" wrapperStyle={{ paddingBottom: '30px', fontSize: '14px' }} />
                                    <Bar dataKey="enrollments.total" name="Entradas" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                                    <Bar dataKey="withdrawals.total" name="Salidas" fill="#ef4444" radius={[4, 4, 0, 0]} />
                                </ReChartsBarChart>
                            </ResponsiveContainer>
                        ) : (
                             <div className="flex items-center justify-center h-full"><p className="text-liceo-blue animate-pulse">Cargando gráfico...</p></div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default NewEnrollmentsView;