import React from 'react';

const WelcomeMessage: React.FC = () => {
    return (
        <div className="text-center mb-8 animate-fade-in">
            <h2 className="text-2xl font-bold text-liceo-blue mb-2">Bienvenido al Sistema de Gestión</h2>
            <p className="text-gray-600 max-w-lg mx-auto">Use la barra de búsqueda para encontrar un estudiante por RUT, nombre o curso.</p>
        </div>
    );
};

export default WelcomeMessage;
