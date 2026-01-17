
import React from 'react';
import { ArrowRight } from 'lucide-react';

interface MetricCardProps {
    title: string;
    value: number | string;
    icon: React.ReactNode;
    onClick?: () => void;
}

const MetricCard: React.FC<MetricCardProps> = ({ title, value, icon, onClick }) => {
    const isClickable = !!onClick;

    return (
        <div 
            onClick={onClick}
            className={`bg-white p-5 rounded-xl border border-gray-200/80 relative group transition-all duration-300 ease-in-out ${isClickable ? 'cursor-pointer hover:shadow-lg hover:border-liceo-blue/50' : ''}`}
        >
            {isClickable && (
                 <div className="absolute top-4 right-4 bg-liceo-blue text-white text-xs font-bold px-2.5 py-1.5 rounded-full flex items-center space-x-1 group-hover:bg-liceo-light-blue transition-colors shadow-sm">
                    <span>VER</span>
                    <ArrowRight size={14}/>
                </div>
            )}
            <div className="flex items-center space-x-4">
                <div className="flex-shrink-0">
                    {icon}
                </div>
                <div className="flex flex-col">
                    <p className="text-lg font-bold text-gray-500 uppercase tracking-wider">{title}</p>
                    <p className="text-4xl font-bold text-liceo-blue">{value}</p>
                </div>
            </div>
        </div>
    );
};

export default MetricCard;
