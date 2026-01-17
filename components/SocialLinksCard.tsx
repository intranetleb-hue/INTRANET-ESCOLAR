
import React from 'react';
import { ExternalLink, Globe, Instagram } from 'lucide-react';

const SocialLinksCard: React.FC = () => {
    return (
        <div className="bg-white p-4 rounded-2xl shadow-md flex flex-col justify-center space-y-3 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 h-full border border-gray-100">
            <div className="flex items-center space-x-3 mb-1">
                <div className="flex-shrink-0 p-3 bg-slate-100 rounded-full">
                    <Globe className="w-8 h-8 text-liceo-blue" />
                </div>
                <h3 className="text-lg text-gray-700 font-medium uppercase tracking-wider">Redes y Web</h3>
            </div>
            <div className="flex flex-col space-y-2">
                <a 
                    href="http://www.eduardodelabarra.cl/" 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="flex items-center justify-center space-x-2 w-full text-center bg-liceo-blue hover:bg-liceo-light-blue text-white font-semibold py-2 px-3 rounded-lg transition-colors"
                >
                    <Globe size={16} />
                    <span>Sitio Web Oficial</span>
                    <ExternalLink size={14} />
                </a>
                <a 
                    href="https://www.instagram.com/liceo_eduardodelabarra/" 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="flex items-center justify-center space-x-2 w-full text-center bg-pink-600 hover:bg-pink-700 text-white font-semibold py-2 px-3 rounded-lg transition-colors"
                >
                    <Instagram size={16} />
                    <span>Instagram</span>
                    <ExternalLink size={14} />
                </a>
            </div>
        </div>
    );
};

export default SocialLinksCard;
