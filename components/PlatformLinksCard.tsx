
import React from 'react';
import { ExternalLink, Link as LinkIcon } from 'lucide-react';

const PlatformLinksCard: React.FC = () => {
    return (
        <div className="bg-white p-4 rounded-2xl shadow-md flex flex-col justify-center space-y-3 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 h-full">
            <div className="flex items-center space-x-3 mb-1">
                <div className="flex-shrink-0 p-3 bg-slate-100 rounded-full">
                    <LinkIcon className="w-8 h-8 text-liceo-blue" />
                </div>
                <h3 className="text-lg text-gray-700 font-medium uppercase tracking-wider">Plataformas</h3>
            </div>
            <div className="flex flex-col space-y-2">
                <a 
                    href="https://sige.mineduc.cl/Sige/Login" 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="flex items-center justify-center space-x-2 w-full text-center bg-liceo-blue hover:bg-liceo-light-blue text-white font-semibold py-2 px-3 rounded-lg transition-colors"
                >
                    <span>SIGE MINEDUC</span>
                    <ExternalLink size={16} />
                </a>
                <a 
                    href="https://www.miaula.cl/" 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="flex items-center justify-center space-x-2 w-full text-center bg-gray-600 hover:bg-gray-700 text-white font-semibold py-2 px-3 rounded-lg transition-colors"
                >
                    <span>MIAULA</span>
                    <ExternalLink size={16} />
                </a>
            </div>
        </div>
    );
};

export default PlatformLinksCard;
