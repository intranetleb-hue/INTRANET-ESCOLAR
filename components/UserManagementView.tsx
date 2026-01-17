import React, { useState, useEffect } from 'react';
import { Home, Users, Shield, UserCheck, PlusCircle, Eye, EyeOff, Edit, Save, XCircle, Trash2, AlertCircle } from 'lucide-react';
import { User, Role, View } from '../types';
import { permissionsByRole } from '../data/authData';
import { roleColors, roleDisplayNames } from '../data/roleData';

interface UserManagementViewProps {
    users: User[];
    currentUser: User;
    onUpdateUser: (originalUsername: string, newUsername: string, permissions: View[], role: Role, password?: string) => { success: boolean, message?: string };
    onCreateUser: (username: string, password: string, role: Role, permissions: View[]) => { success: boolean, message?: string };
    onDeleteUser: (username: string) => void;
    onHome: () => void;
}

const allManageableViews: View[] = ['dashboard', 'newEnrollments', 'statistics', 'historical', 'archive'];
const dashboardPermissions: View[] = ['matriculaInicial', 'matriculaActual', 'nuevasMatriculas', 'retiros', 'cambiosDeCurso', 'cuposDisponibles'];

const viewLabels: Record<View, string> = {
    dashboard: 'Panel Principal (Vista)',
    newEnrollments: 'Mov. Matrícula',
    statistics: 'Estadísticas',
    historical: 'Histórico MINEDUC',
    archive: 'Archivo Histórico',
    userManagement: 'Gestión Usuarios',
    matriculaInicial: 'Matrícula Inicial',
    matriculaActual: 'Matrícula Actual',
    nuevasMatriculas: 'Nuevas Matrículas',
    retiros: 'Retiros',
    cambiosDeCurso: 'Cambios de Curso',
    cuposDisponibles: 'Cupos Disponibles'
};

const UserManagementView: React.FC<UserManagementViewProps> = ({ users, currentUser, onUpdateUser, onCreateUser, onDeleteUser, onHome }) => {
    // --- Create User State & Logic ---
    const [newUsername, setNewUsername] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [newRole, setNewRole] = useState<Role>('profesorJefe');
    const [newPermissions, setNewPermissions] = useState<Set<View>>(new Set(permissionsByRole.profesorJefe));
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');

    // --- Edit User State & Logic ---
    const [editingUsername, setEditingUsername] = useState<string | null>(null);
    const [editedUser, setEditedUser] = useState<User | null>(null);
    const [editedPassword, setEditedPassword] = useState('');
    const [showEditedPassword, setShowEditedPassword] = useState(false);
    const [editError, setEditError] = useState('');

    const handleNewRoleChange = (role: Role) => {
        setNewRole(role);
        setNewPermissions(new Set(permissionsByRole[role]));
    };

    const handleNewPermissionChange = (permission: View, checked: boolean) => {
        setNewPermissions(prev => {
            const newSet = new Set(prev);
            if (checked) newSet.add(permission);
            else newSet.delete(permission);
            return newSet;
        });
    };

    const handleCreate = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        if (!newUsername.trim() || !newPassword.trim()) {
            setError('Nombre de usuario y contraseña son requeridos.');
            return;
        }
        const result = onCreateUser(newUsername.trim(), newPassword.trim(), newRole, Array.from(newPermissions));
        if (result.success) {
            setNewUsername('');
            setNewPassword('');
            setNewRole('profesorJefe');
            setNewPermissions(new Set(permissionsByRole.profesorJefe));
        } else {
            setError(result.message || 'No se pudo crear el usuario.');
        }
    };

    const handleDelete = (username: string) => {
        if (window.confirm(`¿Estás seguro de que quieres eliminar al usuario "${username}"? Esta acción es irreversible.`)) {
            onDeleteUser(username);
            handleCancelEdit(); // Close the edit form after deletion
        }
    };

    const handleEdit = (user: User) => {
        setEditingUsername(user.username);
        setEditedUser(JSON.parse(JSON.stringify(user))); // Deep copy for editing
        setEditedPassword('');
        setShowEditedPassword(false);
        setEditError('');
    };

    const handleCancelEdit = () => {
        setEditingUsername(null);
        setEditedUser(null);
        setEditedPassword('');
        setShowEditedPassword(false);
        setEditError('');
    };

    const handleSaveEdit = () => {
        if (editedUser && editingUsername) {
            setEditError('');
            if (!editedUser.username.trim()) {
                setEditError('El nombre de usuario no puede estar vacío.');
                return;
            }
            const result = onUpdateUser(
                editingUsername,
                editedUser.username.trim(),
                editedUser.permissions,
                editedUser.role,
                editedPassword.trim() || undefined
            );

            if (result.success) {
                handleCancelEdit();
            } else {
                setEditError(result.message || 'No se pudo actualizar el usuario.');
            }
        }
    };
    
    const handleEditedPermissionChange = (permission: View, checked: boolean) => {
        if (!editedUser) return;

        // Security check: admin cannot remove their own userManagement permission
        if (currentUser.username === editedUser.username && permission === 'userManagement' && !checked) {
            return;
        }

        setEditedUser(prev => {
            if (!prev) return null;
            const newPermissions = new Set(prev.permissions);
            if (checked) newPermissions.add(permission);
            else newPermissions.delete(permission);
            return { ...prev, permissions: Array.from(newPermissions) };
        });
    };

    const handleEditedRoleChange = (role: Role) => {
        if (!editedUser) return;
        setEditedUser(prev => prev ? { ...prev, role, permissions: permissionsByRole[role] } : null);
    };

    const creatableRoles: Role[] = [
        'director',
        'subdirectorAcademico',
        'subdirectorConvivencia',
        'inspectorGeneral',
        'utp',
        'profesorJefe',
        'asistenteSocial',
        'psicologo',
        'periodista',
        'asistenteEducacion',
        'apoyoAcademico',
        'educadorDiferencialPIE',
        'fonoaudiologoPIE',
        'psicologoPIE',
        'asistenteSocialPIE',
    ];


    const renderPermissionsCheckboxes = (
        permissions: Set<View> | View[], 
        onChange: (permission: View, checked: boolean) => void,
        isEditing: boolean
    ) => {
        const hasPermission = (p: View) => Array.isArray(permissions) ? permissions.includes(p) : permissions.has(p);
        
        const checkboxGridClass = isEditing 
            ? 'space-y-2' 
            : 'grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-2';
        
        return (
            <>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Permisos de Vistas</label>
                    <div className={checkboxGridClass}>
                        {allManageableViews.map(view => (
                            <label key={view} className="flex items-center space-x-2 text-sm">
                                <input type="checkbox" checked={hasPermission(view)} onChange={e => onChange(view, e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-liceo-blue focus:ring-liceo-light-blue" />
                                <span className="text-black">{viewLabels[view]}</span>
                            </label>
                        ))}
                    </div>
                </div>
                <div className="border-t pt-3 mt-3">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Permisos del Panel (Métricas)</label>
                    <div className={checkboxGridClass}>
                        {dashboardPermissions.map(view => (
                            <label key={view} className="flex items-center space-x-2 text-sm">
                                <input type="checkbox" checked={hasPermission(view)} onChange={e => onChange(view, e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-liceo-blue focus:ring-liceo-light-blue" />
                                <span className="text-black">{viewLabels[view]}</span>
                            </label>
                        ))}
                    </div>
                </div>
            </>
        );
    };

    return (
        <div className="bg-white p-6 rounded-2xl shadow-lg animate-fade-in space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                 <div className="flex items-center space-x-4">
                    <Users className="w-10 h-10 text-liceo-blue" />
                    <div>
                        <h1 className="text-2xl font-bold text-liceo-blue">Gestión de Usuarios y Permisos</h1>
                        <p className="text-gray-500">Administra los niveles de acceso para cada usuario del sistema.</p>
                    </div>
                </div>
                <button onClick={onHome} className="flex items-center space-x-2 text-liceo-blue hover:text-liceo-light-blue font-semibold transition-colors self-end sm:self-auto">
                    <Home size={18} /><span>Volver al Panel Principal</span>
                </button>
            </div>

            {/* Create User Form */}
            <div className="border-t pt-6">
                <h2 className="text-xl font-bold text-liceo-blue mb-4">Crear Nuevo Usuario</h2>
                <form onSubmit={handleCreate} className="space-y-4 bg-gray-50 p-4 rounded-lg">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <input type="text" value={newUsername} onChange={e => setNewUsername(e.target.value)} placeholder="Nombre de usuario" required className="bg-white text-black border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-liceo-light-blue"/>
                        <div className="relative"><input type={showPassword ? 'text' : 'password'} value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="Contraseña" required className="w-full bg-white text-black border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-liceo-light-blue"/><button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></div>
                        <select value={newRole} onChange={e => handleNewRoleChange(e.target.value as Role)} className="bg-white text-black border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-liceo-light-blue">{creatableRoles.map(role => <option key={role} value={role}>{roleDisplayNames[role]}</option>)}</select>
                    </div>
                    {renderPermissionsCheckboxes(newPermissions, handleNewPermissionChange, false)}
                    <button type="submit" className="bg-liceo-blue hover:bg-liceo-light-blue text-white font-semibold py-2 px-4 rounded-md flex items-center justify-center space-x-2 transition-colors w-full md:w-auto"><PlusCircle size={18}/><span>Crear Usuario</span></button>
                </form>
                {error && <p className="text-red-600 text-sm mt-2">{error}</p>}
            </div>

            {/* Users Table */}
            <div className="overflow-x-auto border-t pt-6">
                <h2 className="text-xl font-bold text-liceo-blue mb-4">Usuarios Existentes</h2>
                <table className="w-full text-sm text-left text-gray-700">
                     <thead className="text-xs text-gray-800 uppercase bg-gray-100">
                        <tr>
                            <th className="px-4 py-3">Usuario</th>
                            <th className="px-4 py-3">Rol</th>
                            <th className="px-4 py-3">Permisos Habilitados</th>
                            <th className="px-4 py-3 text-right">Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map((user) => (
                            editingUsername === user.username && editedUser ? (
                                // --- EDITING ROW ---
                                <tr key={user.username + '-edit'}>
                                    <td colSpan={4} className="p-4 bg-yellow-50 border-b">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            {/* Left column: User details */}
                                            <div className="space-y-4">
                                                <div>
                                                    <label className="block text-xs font-bold text-gray-700 mb-1">Nombre de Usuario</label>
                                                    <input 
                                                        type="text" 
                                                        value={editedUser.username}
                                                        onChange={e => setEditedUser(prev => prev ? { ...prev, username: e.target.value } : null)}
                                                        className="bg-white text-black border border-gray-300 rounded-md px-2 py-1 text-sm w-full focus:ring-1 focus:ring-liceo-light-blue"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-xs font-bold text-gray-700 mb-1">Nueva Contraseña (opcional)</label>
                                                    <div className="relative">
                                                        <input 
                                                            type={showEditedPassword ? 'text' : 'password'}
                                                            value={editedPassword}
                                                            onChange={e => setEditedPassword(e.target.value)}
                                                            placeholder="Dejar en blanco para no cambiar"
                                                            className="w-full bg-white text-black border border-gray-300 rounded-md px-2 py-1 text-sm focus:ring-1 focus:ring-liceo-light-blue"
                                                        />
                                                        <button type="button" onClick={() => setShowEditedPassword(!showEditedPassword)} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                                                            {showEditedPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                                        </button>
                                                    </div>
                                                </div>
                                                <div>
                                                    <label className="block text-xs font-bold text-gray-700 mb-1">Rol</label>
                                                    <select 
                                                        value={editedUser.role} 
                                                        onChange={e => handleEditedRoleChange(e.target.value as Role)} 
                                                        className="bg-white text-black border border-gray-300 rounded-md px-2 py-1 text-sm w-full focus:ring-1 focus:ring-liceo-light-blue"
                                                    >
                                                        {creatableRoles.map(role => <option key={role} value={role}>{roleDisplayNames[role]}</option>)}
                                                    </select>
                                                </div>
                                            </div>

                                            {/* Right column: Permissions */}
                                            <div>
                                                {renderPermissionsCheckboxes(editedUser.permissions, handleEditedPermissionChange, true)}
                                            </div>
                                        </div>
                                        
                                        <div className="flex justify-between items-center mt-4 pt-4 border-t border-yellow-200">
                                            <div>
                                                <button
                                                    onClick={() => handleDelete(editingUsername!)}
                                                    className="flex items-center space-x-2 bg-red-600 text-white px-3 py-2 rounded-lg text-sm font-semibold hover:bg-red-700 transition-colors"
                                                >
                                                    <Trash2 size={16} />
                                                    <span>Eliminar Usuario</span>
                                                </button>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                {editError && <p className="text-red-600 text-sm font-semibold flex items-center"><AlertCircle size={16} className="mr-2"/>{editError}</p>}
                                                <div className="flex space-x-2">
                                                    <button onClick={handleCancelEdit} className="flex items-center space-x-2 bg-gray-500 text-white px-3 py-2 rounded-lg text-sm font-semibold hover:bg-gray-600"><XCircle size={16} /><span>Cancelar</span></button>
                                                    <button onClick={handleSaveEdit} className="flex items-center space-x-2 bg-green-600 text-white px-3 py-2 rounded-lg text-sm font-semibold hover:bg-green-700"><Save size={16} /><span>Guardar Cambios</span></button>
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                // --- DISPLAY ROW ---
                                <tr key={user.username} className="bg-white border-b hover:bg-gray-50">
                                    <td className="px-4 py-3 font-medium text-gray-900"><div className="flex items-center space-x-2"><UserCheck size={16} className={user.username === currentUser.username ? 'text-liceo-gold' : 'text-gray-400'} /><span>{user.username} {user.username === currentUser.username && '(Tú)'}</span></div></td>
                                    <td className="px-4 py-3"><span className={`px-2 py-1 text-xs font-semibold rounded-full ${roleColors[user.role]}`}>{roleDisplayNames[user.role]}</span></td>
                                    <td className="px-4 py-3"><div className="flex flex-wrap gap-1">{user.permissions.map(p => <span key={p} className="bg-gray-200 text-gray-700 px-2 py-0.5 rounded-full text-xs">{viewLabels[p] || p}</span>)}</div></td>
                                    <td className="px-4 py-3 text-right">
                                        <div className="flex justify-end space-x-1">
                                            <button onClick={() => handleEdit(user)} disabled={user.role === 'admin'} className="p-2 text-gray-500 hover:bg-gray-200 rounded-full disabled:text-gray-300 disabled:cursor-not-allowed disabled:hover:bg-transparent" title="Editar usuario"><Edit size={16} /></button>
                                        </div>
                                    </td>
                                </tr>
                            )
                        ))}
                    </tbody>
                </table>
                 <p className="text-xs text-gray-500 mt-4 px-1"><Shield size={14} className="inline mr-1.5" />Por seguridad, las cuentas con rol de Administrador no pueden ser editadas ni eliminadas.</p>
            </div>
        </div>
    );
};

export default UserManagementView;