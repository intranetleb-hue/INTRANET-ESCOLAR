import React from 'react';
import { Alert, AlertLevel } from '../types';
import { CheckCircle2, AlertTriangle, XCircle, Siren, Lock } from 'lucide-react';

interface AlertIndicatorProps {
    alert: Alert;
}

const alertStyles: { [key: string]: { bgColor: string, borderColor: string, textColor: string, icon: React.ReactNode } } = {
    [AlertLevel.Bajo]: {
        bgColor: 'bg-green-100',
        borderColor: 'border-green-400',
        textColor: 'text-green-800',
        icon: <CheckCircle2 className="w-6 h-6 text-green-500" />
    },
    [AlertLevel.Medio]: {
        bgColor: 'bg-yellow-100',
        borderColor: 'border-yellow-400',
        textColor: 'text-yellow-800',
        icon: <AlertTriangle className="w-6 h-6 text-yellow-500" />
    },
    [AlertLevel.Alto]: {
        bgColor: 'bg-red-100',
        borderColor: 'border-red-400',
        textColor: 'text-red-800',
        icon: <XCircle className="w-6 h-6 text-red-500" />
    },
    aulaSegura: {
        bgColor: 'bg-orange-100',
        borderColor: 'border-orange-400',
        textColor: 'text-orange-800',
        icon: <Siren className="w-6 h-6 text-orange-500" />
    },
    cierreAnticipado: {
        bgColor: 'bg-purple-100',
        borderColor: 'border-purple-400',
        textColor: 'text-purple-800',
        icon: <Lock className="w-6 h-6 text-purple-500" />
    }
};

const AlertIndicator: React.FC<AlertIndicatorProps> = ({ alert }) => {
    const styles = (alert.subtype && alertStyles[alert.subtype]) 
        ? alertStyles[alert.subtype] 
        : alertStyles[alert.level];

    return (
        <div className={`p-4 rounded-lg border-l-4 ${styles.bgColor} ${styles.borderColor} flex items-start space-x-3`}>
            <div className="flex-shrink-0">{styles.icon}</div>
            <div className={`${styles.textColor}`}>
                <p className="font-bold">{alert.type}</p>
                <p className="text-sm">{alert.message}</p>
            </div>
        </div>
    );
};

export default AlertIndicator;