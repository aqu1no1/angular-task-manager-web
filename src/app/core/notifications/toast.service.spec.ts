import { TestBed } from '@angular/core/testing';

import { ERROR_TOAST_DURATION, MAX_TOASTS, TOAST_DURATION, ToastService } from './toast.service';

describe('ToastService', () => {
  let service: ToastService;

  beforeEach(() => {
    vi.useFakeTimers();
    service = TestBed.inject(ToastService);
  });

  afterEach(() => vi.useRealTimers());

  it('some sozinho depois do tempo padrão', () => {
    service.success('Tarefa criada como Pendente');

    vi.advanceTimersByTime(TOAST_DURATION - 1);
    expect(service.toasts()).toHaveLength(1);

    vi.advanceTimersByTime(1);
    expect(service.toasts()).toHaveLength(0);
  });

  it('erro fica mais tempo na tela', () => {
    service.error('Transição não permitida', 'Uma tarefa cancelada não pode ser concluída.');

    vi.advanceTimersByTime(TOAST_DURATION);
    expect(service.toasts()).toHaveLength(1);
    expect(service.toasts()[0].tone).toBe('error');

    vi.advanceTimersByTime(ERROR_TOAST_DURATION - TOAST_DURATION);
    expect(service.toasts()).toHaveLength(0);
  });

  it('duração 0 mantém o toast até fechar', () => {
    const id = service.show({ message: 'Fixo', duration: 0 });

    vi.advanceTimersByTime(60_000);
    expect(service.toasts()).toHaveLength(1);

    service.dismiss(id);
    expect(service.toasts()).toHaveLength(0);
  });

  it('a ação roda uma vez e fecha o toast', () => {
    const undo = vi.fn<() => void>();
    const id = service.success('Tarefa arquivada', { label: 'Desfazer', run: undo });

    service.runAction(id);
    service.runAction(id);

    expect(undo).toHaveBeenCalledTimes(1);
    expect(service.toasts()).toHaveLength(0);
  });

  it(`mantém no máximo ${MAX_TOASTS} toasts, saindo os mais antigos`, () => {
    for (const n of [1, 2, 3, 4]) service.success(`Toast ${n}`);

    expect(service.toasts().map((toast) => toast.message)).toEqual([
      'Toast 2',
      'Toast 3',
      'Toast 4',
    ]);
  });
});
