
import React, { useState, useEffect } from 'react';

const RealTimeClock: React.FC = () => {
    const [currentTime, setCurrentTime] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentTime(new Date());
        }, 1000);

        return () => {
            clearInterval(timer);
        };
    }, []);

    const formattedDate = currentTime.toLocaleDateString('es-CL', {
        weekday: 'long',
        day: '2-digit',
        month: 'long',
        year: 'numeric',
    });

    const formattedTime = currentTime.toLocaleTimeString('es-CL', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
    });

    return (
        <div className="text-center">
            <p className="text-sm capitalize text-black">{formattedDate}</p>
            <p className="font-bold text-2xl text-liceo-blue">{formattedTime}</p>
        </div>
    );
};

export default RealTimeClock;
