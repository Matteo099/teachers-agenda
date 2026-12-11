import type { Student } from '@/models/model';
import { StudentRepository } from '@/models/repositories/student-repository';
import { StudentService } from '@/models/services/student-service';
import { afterEach, describe, expect, it, vi } from 'vitest';

afterEach(() => vi.restoreAllMocks());

describe('caricamento studenti per ID', () => {
    it('suddivide oltre 30 ID in query valide, senza duplicare gli studenti', async () => {
        const ids = Array.from({ length: 65 }, (_, index) => `student-${index}`);
        const getAll = vi.spyOn(StudentRepository.instance, 'getAll').mockImplementation(async (...constraints) => {
            const batch = (constraints[1] as unknown as { _value: string[] })._value;
            expect(batch.length).toBeLessThanOrEqual(30);
            return batch.map(id => ({ id, schoolId: 'school' }) as Student).reverse();
        });

        const students = await StudentService.instance.getStudentsOfSchoolWithIds('school', [...ids, ids[0]!]);

        expect(getAll).toHaveBeenCalledTimes(3);
        expect(students.map(student => student.id)).toEqual(ids);
    });

    it('non esegue query quando non ci sono ID', async () => {
        const getAll = vi.spyOn(StudentRepository.instance, 'getAll');

        expect(await StudentService.instance.getStudentsOfSchoolWithIds('school', [])).toEqual([]);
        expect(getAll).not.toHaveBeenCalled();
    });
});
