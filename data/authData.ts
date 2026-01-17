import { User, Role, View } from '../types';

// El tipo para un usuario en la "base de datos"
type UserRecord = {
    username: string;
    hashedPassword: string;
    role: Role;
    permissions: View[];
};

// --- Gestión de usuarios basada en localStorage ---

const USERS_DB_KEY = 'intranet_users_db';

const defaultAdminUser: UserRecord = {
    username: 'admin',
    hashedPassword: 'intranet24_hashed',
    role: 'admin',
    permissions: [
        'dashboard', 'historical', 'statistics', 'newEnrollments', 'archive', 'userManagement',
        'matriculaInicial', 'matriculaActual', 'nuevasMatriculas', 'retiros', 'cambiosDeCurso', 'cuposDisponibles'
    ],
};

// Esta es la caché en memoria, sincronizada con localStorage
let users: UserRecord[];

// Guarda el estado actual de `users` en localStorage
const saveUsersToStorage = () => {
    try {
        localStorage.setItem(USERS_DB_KEY, JSON.stringify(users));
    } catch (e) {
        console.error("Error al guardar usuarios en localStorage", e);
    }
};

// Carga los usuarios desde localStorage o inicializa con el admin por defecto
const loadUsersFromStorage = () => {
    try {
        const storedUsers = localStorage.getItem(USERS_DB_KEY);
        if (storedUsers) {
            const parsedUsers = JSON.parse(storedUsers);
            // Validación básica para asegurar que los datos son correctos
            if (Array.isArray(parsedUsers) && parsedUsers.length > 0 && parsedUsers.every(u => u.username && u.hashedPassword)) {
                users = parsedUsers;
                return;
            }
        }
    } catch (e) {
        console.error("Error al cargar o parsear usuarios desde localStorage", e);
    }
    // Si algo falla, inicializa con el admin por defecto y guarda
    users = [defaultAdminUser];
    saveUsersToStorage();
};

// Carga inicial de usuarios al momento de importar el módulo
loadUsersFromStorage();


// --- Configuración de permisos por rol ---

export const permissionsByRole: Record<Role, View[]> = {
    admin: [
        'dashboard', 'historical', 'statistics', 'newEnrollments', 'archive', 'userManagement',
        'matriculaInicial', 'matriculaActual', 'nuevasMatriculas', 'retiros', 'cambiosDeCurso', 'cuposDisponibles'
    ],
    director: ['dashboard', 'historical', 'statistics', 'newEnrollments', 'archive'],
    subdirectorAcademico: ['dashboard', 'historical', 'statistics'],
    subdirectorConvivencia: ['dashboard', 'newEnrollments', 'statistics'],
    inspectorGeneral: ['dashboard', 'newEnrollments', 'statistics'],
    utp: ['dashboard', 'historical', 'statistics'],
    profesorJefe: ['dashboard'],
    asistenteSocial: ['dashboard', 'statistics'],
    psicologo: ['dashboard', 'statistics'],
    periodista: ['dashboard'],
    asistenteEducacion: ['dashboard'],
    apoyoAcademico: ['dashboard', 'statistics'],
    educadorDiferencialPIE: ['dashboard', 'statistics'],
    fonoaudiologoPIE: ['dashboard', 'statistics'],
    psicologoPIE: ['dashboard', 'statistics'],
    asistenteSocialPIE: ['dashboard', 'statistics'],
};

// Función de "hashing" simulada
const fakeHash = (password: string): string => `${password}_hashed`;


// --- Funciones exportadas para interactuar con los datos de usuario ---

// Devuelve una copia del array de usuarios
export const getUsers = (): UserRecord[] => [...users];

// Agrega un nuevo usuario
export const addUser = (newUser: UserRecord): boolean => {
    if (users.some(u => u.username.toLowerCase() === newUser.username.toLowerCase())) {
        return false; // El usuario ya existe
    }
    users.push(newUser);
    saveUsersToStorage();
    return true;
};

// Elimina un usuario por su nombre de usuario
export const removeUser = (username: string): boolean => {
    // For security, explicitly prevent the admin user from being deleted at the data layer.
    if (username.toLowerCase() === 'admin') {
        return false;
    }
    const userIndex = users.findIndex(u => u.username.toLowerCase() === username.toLowerCase());
    if (userIndex !== -1) {
        users.splice(userIndex, 1);
        saveUsersToStorage();
        return true;
    }
    return false; // Usuario no encontrado
};

// Actualiza un usuario existente
export const updateUser = (
    originalUsername: string,
    newUsername: string,
    newPermissions: View[],
    newRole: Role,
    newPassword?: string
): { success: boolean, message?: string } => {
    if (originalUsername.toLowerCase() !== newUsername.toLowerCase() && users.some(u => u.username.toLowerCase() === newUsername.toLowerCase())) {
        return { success: false, message: 'El nuevo nombre de usuario ya existe.' };
    }
    
    const user = users.find(u => u.username.toLowerCase() === originalUsername.toLowerCase());
    if (user) {
        user.username = newUsername;
        user.permissions = newPermissions;
        user.role = newRole;
        if (newPassword) {
            user.hashedPassword = fakeHash(newPassword);
        }
        saveUsersToStorage();
        return { success: true };
    }
    return { success: false, message: 'Usuario original no encontrado.' };
};

// Autentica a un usuario
export const authenticateUser = (username: string, password: string): Promise<User | null> => {
    return new Promise((resolve) => {
        setTimeout(() => {
            const userRecord = users.find(u => u.username.toLowerCase() === username.toLowerCase());

            if (userRecord && userRecord.hashedPassword === fakeHash(password)) {
                const user: User = {
                    username: userRecord.username,
                    role: userRecord.role,
                    permissions: userRecord.permissions,
                };
                resolve(user);
            } else {
                resolve(null);
            }
        }, 500); // Simula latencia de red
    });
};