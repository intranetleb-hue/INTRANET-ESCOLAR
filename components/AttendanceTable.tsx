
import React from 'react';
import { AttendanceRecord } from '../types';

interface AttendanceTableProps {
    attendance: AttendanceRecord[];
}

const AttendanceTable: React.FC<AttendanceTableProps> = ({ attendance }) => {
    if (!attendance || attendance.length === 0) {
        return <p className="text-center text-gray-500 py-4">No hay registros de asistencia para mostrar.</p>;
    }

    // Sort data by year and then by month order
    const monthOrder = ["Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
    const sortedAttendance = [...attendance].sort((a, b) => {
        if (a.year !== b.year) {
            return b.year - a.year; // Most recent year first
        }
        return monthOrder.indexOf(a.month) - monthOrder.indexOf(b.month);
    });

    const getPercentageColor = (percentage: number) => {
        if (percentage < 85) return 'text-red-600 font-bold';
        if (percentage < 90) return 'text-yellow-600 font-semibold';
        return 'text-green-700';
    };

    return (
        <div className="overflow-x-auto max-h-60">
            <table className="w-full text-left text-sm">
                <thead className="border-b-2 border-gray-200 bg-gray-50 sticky top-0">
                    <tr>
                        <th className="p-3 font-semibold text-gray-600">Año</th>
                        <th className="p-3 font-semibold text-gray-600">Mes</th>
                        <th className="p-3 font-semibold text-gray-600 text-right">Asistencia</th>
                    </tr>
                </thead>
                <tbody>
                    {sortedAttendance.map((record, index) => (
                        <tr key={`${record.year}-${record.month}-${index}`} className="border-b border-gray-100 hover:bg-gray-50">
                            <td className="p-3 text-gray-800">{record.year}</td>
                            <td className="p-3 text-gray-800">{record.month}</td>
                            <td className={`p-3 text-right ${getPercentageColor(record.percentage)}`}>
                                {record.percentage}%
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default AttendanceTable;
