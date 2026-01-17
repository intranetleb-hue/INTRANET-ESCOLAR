import React from 'react';
import { Mail, Phone, Home, User, Edit, Save, X, Smile, CreditCard, UserCheck } from 'lucide-react';
import { Student } from '../types';

interface PersonalInfoProps {
    studentData: Student;
    isEditing: boolean;
    onEdit: () => void;
    onSave: () => void;
    onCancel: () => void;
    onInfoChange: (field: string, value: string) => void;
    isAdminMode: boolean;
}

const InfoRow: React.FC<{ icon: React.ReactNode; label: string; value?: string }> = ({ icon, label, value }) => {
    if (!value) return null;
    return (
        <div className="flex items-start text-base">
            <div className="w-6 pt-1 text-gray-500">{icon}</div>
            <div className="flex-1">
                <span className="font-semibold text-gray-800">{label}:</span>
                <span className="ml-2 text-gray-600">{value}</span>
            </div>
        </div>
    );
};

const EditRow: React.FC<{ label: string; value: string; field: string; onChange: (field: string, value: string) => void }> = ({ label, value, field, onChange }) => (
    <div>
        <label className="block text-sm font-medium text-gray-700">{label}</label>
        <input 
            type="text"
            value={value}
            onChange={(e) => onChange(field, e.target.value)}
            className="mt-1 w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-liceo-light-blue"
        />
    </div>
);


const PersonalInfo: React.FC<PersonalInfoProps> = ({ studentData, isEditing, onEdit, onSave, onCancel, onInfoChange, isAdminMode }) => {
    return (
        <div>
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-liceo-blue">Información Personal</h3>
                {isAdminMode && !isEditing && (
                    <button onClick={onEdit} className="flex items-center space-x-2 text-sm bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold py-1 px-3 rounded-lg transition-colors">
                        <Edit size={14} />
                        <span>Editar</span>
                    </button>
                )}
            </div>
            
            {isEditing ? (
                <div className="space-y-4">
                    <EditRow label="Nombre Legal" value={studentData.name} field="name" onChange={onInfoChange} />
                    <EditRow label="Nombre Social" value={studentData.personalInfo.socialName || ''} field="personalInfo.socialName" onChange={onInfoChange} />
                    <EditRow label="RUT" value={studentData.rut} field="rut" onChange={onInfoChange} />
                    <hr/>
                    <EditRow label="Email Contacto" value={studentData.personalInfo.email} field="personalInfo.email" onChange={onInfoChange} />
                    <EditRow label="Dirección" value={studentData.personalInfo.address} field="personalInfo.address" onChange={onInfoChange} />
                    <EditRow label="Apoderado Titular" value={studentData.personalInfo.contactName} field="personalInfo.contactName" onChange={onInfoChange} />
                    <EditRow label="Teléfono Titular" value={studentData.personalInfo.contactPhone} field="personalInfo.contactPhone" onChange={onInfoChange} />
                    <div className="flex justify-end space-x-2 pt-2">
                        <button onClick={onCancel} className="flex items-center space-x-2 text-sm bg-gray-500 hover:bg-gray-600 text-white font-semibold py-2 px-4 rounded-lg transition-colors">
                            <X size={16} />
                            <span>Cancelar</span>
                        </button>
                        <button onClick={onSave} className="flex items-center space-x-2 text-sm bg-liceo-blue hover:bg-liceo-light-blue text-white font-semibold py-2 px-4 rounded-lg transition-colors">
                            <Save size={16} />
                            <span>Guardar</span>
                        </button>
                    </div>
                </div>
            ) : (
                <div className="space-y-5">
                    <InfoRow icon={<UserCheck size={16} />} label="Nombre Legal" value={studentData.name} />
                    <InfoRow icon={<Smile size={16} />} label="Nombre Social" value={studentData.personalInfo.socialName} />
                    <InfoRow icon={<CreditCard size={16} />} label="RUT" value={studentData.rut} />
                    <hr/>
                    <InfoRow icon={<Mail size={16} />} label="Email Contacto" value={studentData.personalInfo.email} />
                    <InfoRow icon={<Home size={16} />} label="Dirección" value={studentData.personalInfo.address} />
                    <InfoRow icon={<User size={16} />} label="Apoderado Titular" value={studentData.personalInfo.contactName} />
                    <InfoRow icon={<Phone size={16} />} label="Teléfono Titular" value={studentData.personalInfo.contactPhone} />
                </div>
            )}
        </div>
    );
};

export default PersonalInfo;