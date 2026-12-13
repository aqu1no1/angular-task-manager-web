import { TaskStatus } from '@features/tasks/models/task';
import {
  allowedTransitions,
  canArchive,
  canDelete,
  canEdit,
  canTransition,
  canUnarchive,
  menuGroups,
  primaryAction,
} from './task-rules';

const active = (status: TaskStatus) => ({ status, isArchived: false });

describe('regras da tarefa', () => {
  it.each([
    ['Pending', ['InProgress', 'Completed', 'Cancelled']],
    ['InProgress', ['Completed', 'Cancelled']],
    ['Completed', []],
    ['Cancelled', []],
  ] as const)('%s pode ir para %j', (status, expected) => {
    expect(allowedTransitions(active(status))).toEqual(expected);
  });

  it('não permite voltar para pendente nem repetir o status', () => {
    expect(canTransition(active('InProgress'), 'Pending')).toBe(false);
    expect(canTransition(active('Pending'), 'Pending')).toBe(false);
    expect(canTransition(active('Cancelled'), 'Completed')).toBe(false);
  });

  it.each([
    ['Pending', true, false, true, 'start'],
    ['InProgress', true, false, true, 'complete'],
    ['Completed', false, true, true, 'archive'],
    ['Cancelled', false, false, true, null],
  ] as const)(
    '%s: editar %s, arquivar %s, excluir %s, ação principal %s',
    (status, edit, archive, remove, action) => {
      const task = active(status);

      expect(canEdit(task)).toBe(edit);
      expect(canArchive(task)).toBe(archive);
      expect(canDelete(task)).toBe(remove);
      expect(canUnarchive(task)).toBe(false);
      expect(primaryAction(task)).toBe(action);
    },
  );

  it('arquivada é somente leitura e só desarquiva', () => {
    const task = { status: 'Completed' as const, isArchived: true };

    expect(allowedTransitions(task)).toEqual([]);
    expect(canEdit(task)).toBe(false);
    expect(canArchive(task)).toBe(false);
    expect(canDelete(task)).toBe(false);
    expect(canUnarchive(task)).toBe(true);
    expect(primaryAction(task)).toBe('unarchive');
  });

  it.each([
    [
      'Pending',
      [
        ['complete', 'edit'],
        ['cancel', 'delete'],
      ],
    ],
    ['InProgress', [['cancel', 'edit'], ['delete']]],
    ['Completed', [['open'], ['delete']]],
    ['Cancelled', [['open'], ['delete']]],
  ] as const)('o menu de %s tem %j', (status, expected) => {
    expect(menuGroups(active(status))).toEqual(expected);
  });

  it('o menu de uma arquivada só abre', () => {
    expect(menuGroups({ status: 'Completed', isArchived: true })).toEqual([['open']]);
  });
});
