
import React, { useState } from 'react';
import { User, Shield, Eye, EyeOff } from 'lucide-react';
import { User as UserType } from '../types';
import { authenticateUser } from '../data/authData';

interface LoginScreenProps {
    onLoginSuccess: (user: UserType) => void;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ onLoginSuccess }) => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError(null);
        setIsLoading(true);

        try {
            const user = await authenticateUser(username, password);
            if (user) {
                onLoginSuccess(user);
            } else {
                setError('Usuario o contraseña incorrectos.');
            }
        } catch (err) {
            setError('Ocurrió un error al intentar iniciar sesión.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-liceo-gray">
            <div className="w-full max-w-sm p-8 space-y-8 bg-white rounded-2xl shadow-xl" style={{ minWidth: '360px' }}>
                <div className="text-center">
                    <h1 className="text-4xl font-bold text-liceo-blue">INTRANET</h1>
                    <p className="mt-2 text-gray-500">Acceso al sistema de gestión</p>
                </div>

                <form className="space-y-6" onSubmit={handleSubmit}>
                    <div className="relative">
                        <label htmlFor="username" className="sr-only">Usuario</label>
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input
                            id="username"
                            name="username"
                            type="text"
                            required
                            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-liceo-light-blue focus:border-transparent transition-colors"
                            placeholder="Usuario"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            disabled={isLoading}
                        />
                    </div>

                    <div className="relative">
                         <label htmlFor="password" className="sr-only">Contraseña</label>
                         <Shield className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                         <input
                            id="password"
                            name="password"
                            type={showPassword ? 'text' : 'password'}
                            required
                            className="w-full pl-10 pr-10 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-liceo-light-blue focus:border-transparent transition-colors"
                            placeholder="Contraseña"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            disabled={isLoading}
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                            aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                        >
                            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                    </div>

                    {error && (
                        <p className="text-sm text-center text-red-600 bg-red-50 p-2 rounded-md">{error}</p>
                    )}

                    <div>
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-liceo-blue hover:bg-liceo-light-blue focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-liceo-blue disabled:bg-gray-400 disabled:cursor-not-allowed transition-all"
                        >
                            {isLoading ? 'Ingresando...' : 'Ingresar'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default LoginScreen;
