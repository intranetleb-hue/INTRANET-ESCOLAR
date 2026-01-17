
import React, { useState, useRef, useEffect } from 'react';
import { Download, FileText, FileSpreadsheet } from 'lucide-react';

interface DownloadButtonProps {
    onDownloadPDF: () => void;
    onDownloadExcel: () => void;
}

const DownloadButton: React.FC<DownloadButtonProps> = ({ onDownloadPDF, onDownloadExcel }) => {
    const [isOpen, setIsOpen] = useState(false);
    const wrapperRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [wrapperRef]);

    return (
        <div className="relative inline-block text-left" ref={wrapperRef}>
            <div>
                <button
                    type="button"
                    className="inline-flex justify-center w-full rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-liceo-light-blue"
                    onClick={() => setIsOpen(!isOpen)}
                >
                    <Download className="-ml-1 mr-2 h-5 w-5" aria-hidden="true" />
                    Descargar Ficha
                </button>
            </div>

            {isOpen && (
                <div className="origin-top-right absolute right-0 mt-2 w-56 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 z-10">
                    <div className="py-1" role="menu" aria-orientation="vertical" aria-labelledby="options-menu">
                        <button
                            onClick={() => { onDownloadPDF(); setIsOpen(false); }}
                            className="w-full text-left flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                            role="menuitem"
                        >
                            <FileText className="mr-3 h-5 w-5 text-red-500" aria-hidden="true" />
                            Exportar a PDF
                        </button>
                        <button
                            onClick={() => { onDownloadExcel(); setIsOpen(false); }}
                            className="w-full text-left flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                            role="menuitem"
                        >
                            <FileSpreadsheet className="mr-3 h-5 w-5 text-green-600" aria-hidden="true" />
                            Exportar a Excel
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DownloadButton;
