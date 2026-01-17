
export const daySchoolStructure: { [level: string]: string[] } = {
    "7° Básico": Array.from({ length: 2 }, (_, i) => String.fromCharCode(65 + i)), // A, B
    "8° Básico": Array.from({ length: 2 }, (_, i) => String.fromCharCode(65 + i)), // A, B
    "1° Medio": Array.from({ length: 9 }, (_, i) => String.fromCharCode(65 + i)), // A-I
    "2° Medio": Array.from({ length: 9 }, (_, i) => String.fromCharCode(65 + i)), // A-I
    "3° Medio": Array.from({ length: 9 }, (_, i) => String.fromCharCode(65 + i)), // A-I
    "4° Medio": Array.from({ length: 9 }, (_, i) => String.fromCharCode(65 + i)), // A-I
};

export const nightSchoolStructure: { [level: string]: string[] } = {
    "1 Nivel": ["A"],
    "2 Nivel": ["A"],
};
