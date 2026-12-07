import { Employee } from '../models/employee.model';
import { GROUPS } from './employee-options';

const firstNames = [
  'Aditya',
  'Nadia',
  'Rizky',
  'Sinta',
  'Bima',
  'Dewi',
  'Farhan',
  'Maya',
  'Gilang',
  'Tania',
];
const lastNames = [
  'Pratama',
  'Putri',
  'Maulana',
  'Maharani',
  'Saputra',
  'Anggraini',
  'Hakim',
  'Lestari',
  'Ramadhan',
  'Kurnia',
];

export const DEMO_EMPLOYEES: Employee[] = Array.from({ length: 100 }, (_, index) => {
  const firstName = firstNames[index % firstNames.length];
  const lastName = lastNames[Math.floor(index / firstNames.length)];
  const username = `${firstName}.${lastName}`.toLowerCase();
  return {
    id: index + 1,
    username,
    firstName,
    lastName,
    email: `${username}@example.com`,
    birthDate: new Date(1985 + (index % 16), index % 12, 1 + (index % 27), 9, 0),
    basicSalary: 4500000 + (index % 12) * 750000,
    status: index % 7 === 0 ? 'Inactive' : 'Active',
    group: GROUPS[index % GROUPS.length],
    description: `Bertugas di tim ${GROUPS[index % GROUPS.length]} dan mendukung operasional sehari-hari.`,
  };
});
