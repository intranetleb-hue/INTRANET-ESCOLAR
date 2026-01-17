
import React, { useMemo } from 'react';
import { UserMinus, ArrowRight } from 'lucide-react';
import { Student } from '../types';

interface WithdrawalDetailCardProps {
    students: Student[];
    onClick: () => void;
}

const WithdrawalDetailCard: React.FC<WithdrawalDetailCardProps> = ({ students, onClick }) => {
    const totalWithdrawals = students.length;

    const mostCommonReason = useMemo(() => {
        if (students.length === 0) {
            return 'N/A';
        }
        const reasons = students.map(s => s.withdrawalReason).filter(Boolean);
        if (reasons.length === 0) {
            return 'Sin especificar';
        }

        const reasonCounts = reasons.reduce((acc, reason) => {
            if (reason) acc[reason] = (acc[reason] || 0) + 1;
            return acc;
        }, {} as { [key: string]: number });

        // FIX: Cast Object.entries to fix arithmetic operation errors in sort.
        const [mostCommon] = (Object.entries(reasonCounts) as [string, number][]).sort((a, b) => b[1] - a[1])[0];
        return mostCommon;
    }, [students]);
    
    return (
        <div 
            onClick={onClick}
            className="bg-white p-5 rounded-xl border border-gray-200/80 relative group transition-all duration-300 ease-in-out cursor-pointer hover:shadow-lg hover:border-liceo-blue/50 flex flex-col h-full"
        >
            <div className="absolute top-4 right-4 bg-liceo-blue text-white text-xs font-bold px-2.5 py-1.5 rounded-full flex items-center space-x-1 group-hover:bg-liceo-light-blue transition-colors shadow-sm">
                <span>VER</span>
                <ArrowRight size={14}/>
            </div>
            
            <div className="flex items-center space-x-4">
                <div className="flex-shrink-0">
                    <UserMinus className="w-8 h-8 text-red-500" />
                </div>
                <div className="flex flex-col">
                    <p className="text-lg font-bold text-gray-500 uppercase tracking-wider">Retiros</p>
                    <p className="text-4xl font-bold text-liceo-blue">{totalWithdrawals}</p>
                </div>
            </div>

            <div className="border-t border-gray-100 mt-auto pt-2">
                <div className="text-xs text-gray-500 truncate">
                    <span>Motivo principal: <span className="font-semibold text-gray-700">{mostCommonReason}</span></span>
                </div>
            </div>
        </div>
    );
};

export default WithdrawalDetailCard;
