
import React, { useState } from 'react';
import { Users, ArrowRight, Pencil, Check } from 'lucide-react';

interface EnrollmentDetailCardProps {
    totalEnrollment: number;
    dayShiftTotal: number;
    nightShiftTotal: number;
    onClick: () => void;
    alertThreshold: number;
    setAlertThreshold: (threshold: number) => void;
    isAdminMode: boolean;
}

const EnrollmentDetailCard: React.FC<EnrollmentDetailCardProps> = ({ totalEnrollment, dayShiftTotal, nightShiftTotal, onClick, alertThreshold, setAlertThreshold, isAdminMode }) => {
    const [isEditingThreshold, setIsEditingThreshold] = useState(false);
    const [tempThreshold, setTempThreshold] = useState(alertThreshold);

    const handleThresholdSave = () => {
        setAlertThreshold(tempThreshold);
        setIsEditingThreshold(false);
    };

    const handleThresholdKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            handleThresholdSave();
        } else if (e.key === 'Escape') {
            setIsEditingThreshold(false);
            setTempThreshold(alertThreshold);
        }
    };

    return (
        <div 
            className="bg-white p-5 rounded-xl border border-gray-200/80 relative group transition-all duration-300 ease-in-out hover:shadow-lg hover:border-liceo-blue/50"
        >
            <div onClick={onClick} className="cursor-pointer">
                 <div className="absolute top-4 right-4 bg-liceo-blue text-white text-xs font-bold px-2.5 py-1.5 rounded-full flex items-center space-x-1 group-hover:bg-liceo-light-blue transition-colors shadow-sm">
                    <span>VER</span>
                    <ArrowRight size={14}/>
                </div>
                <div className="flex items-center space-x-4">
                    <div className="flex-shrink-0">
                        <Users className="w-8 h-8 text-green-500" />
                    </div>
                    <div className="flex flex-col">
                        <p className="text-lg font-bold text-gray-500 uppercase tracking-wider">Matrícula Actual</p>
                        <p className="text-4xl font-bold text-liceo-blue">{totalEnrollment}</p>
                    </div>
                </div>
            </div>
            
            <div className="border-t border-gray-100 mt-2 pt-2">
                <div className="text-xs text-gray-500 flex justify-between">
                    <span>Diurna: <span className="font-semibold text-gray-700">{dayShiftTotal}</span></span>
                    <span>Nocturna: <span className="font-semibold text-gray-700">{nightShiftTotal}</span></span>
                </div>
            </div>

            <div className="border-t border-gray-100 mt-2 pt-1">
                {isAdminMode ? (
                     isEditingThreshold ? (
                         <div className="flex items-center space-x-1 text-xs text-gray-500">
                            <span className="whitespace-nowrap">Alerta si &lt;</span>
                            <input
                                type="number"
                                value={tempThreshold}
                                onChange={(e) => setTempThreshold(Number(e.target.value))}
                                onKeyDown={handleThresholdKeyDown}
                                onBlur={handleThresholdSave}
                                className="w-full bg-gray-100 border border-gray-300 rounded-md px-1 py-0.5 focus:outline-none focus:ring-1 focus:ring-liceo-gold text-center font-semibold"
                                autoFocus
                            />
                        </div>
                     ) : (
                        <div 
                            onClick={() => setIsEditingThreshold(true)} 
                            className="text-xs text-gray-400 hover:text-gray-700 cursor-pointer flex items-center justify-center space-x-1 group/edit"
                        >
                             <span>Alerta si es menor a {alertThreshold}</span>
                             <Pencil size={12} className="opacity-0 group-hover/edit:opacity-100 transition-opacity" />
                        </div>
                     )
                ) : (
                    <div className="text-xs text-gray-500 text-center">
                        <span>Alerta si es menor a {alertThreshold}</span>
                    </div>
                )}
            </div>
        </div>
    );
};

export default EnrollmentDetailCard;
