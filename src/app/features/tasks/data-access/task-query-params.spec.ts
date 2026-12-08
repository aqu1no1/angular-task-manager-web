import { convertToParamMap } from '@angular/router';

import {
  DEFAULT_FILTERS,
  LIST_PAGE_SIZE,
  hasActiveFilters,
  parseTaskListParams,
  toTaskListParams,
  toTaskListQuery,
} from './task-query-params';

describe('parâmetros da lista na URL', () => {
  it('sem parâmetros usa os padrões', () => {
    expect(parseTaskListParams(convertToParamMap({}))).toEqual(DEFAULT_FILTERS);
  });

  it('lê todos os filtros', () => {
    const filters = parseTaskListParams(
      convertToParamMap({
        page: '2',
        status: 'InProgress',
        priority: 'High',
        search: '  docker ',
        overdue: 'true',
        sort: 'DueDate',
      }),
    );

    expect(filters).toEqual({
      page: 2,
      status: 'InProgress',
      priority: 'High',
      search: 'docker',
      overdue: true,
      sort: 'DueDate',
    });
  });

  it('ignora valores inválidos', () => {
    const filters = parseTaskListParams(
      convertToParamMap({
        page: '-1',
        status: 'Done',
        priority: '2',
        overdue: 'yes',
        sort: 'CompletedAt',
      }),
    );

    expect(filters).toEqual(DEFAULT_FILTERS);
  });

  it('corta a busca em 100 caracteres', () => {
    const filters = parseTaskListParams(convertToParamMap({ search: 'a'.repeat(150) }));

    expect(filters.search).toHaveLength(100);
  });

  it('escreve só o que difere do padrão', () => {
    expect(toTaskListParams(DEFAULT_FILTERS)).toEqual({});
    expect(
      toTaskListParams({
        ...DEFAULT_FILTERS,
        page: 3,
        status: 'Pending',
        overdue: true,
        search: ' x ',
      }),
    ).toEqual({ page: 3, status: 'Pending', overdue: 'true', search: 'x' });
  });

  it('ida e volta pela URL preserva os filtros', () => {
    const filters = {
      page: 2,
      status: 'Completed' as const,
      priority: 'Low' as const,
      search: 'api',
      overdue: true,
      sort: 'DueDate' as const,
    };

    const params = convertToParamMap(
      Object.fromEntries(Object.entries(toTaskListParams(filters)).map(([k, v]) => [k, String(v)])),
    );

    expect(parseTaskListParams(params)).toEqual(filters);
  });

  it('vira a consulta da API, sempre das ativas e com o tamanho da página da lista', () => {
    expect(toTaskListQuery({ ...DEFAULT_FILTERS, priority: 'High', search: ' ' })).toEqual({
      page: 1,
      pageSize: LIST_PAGE_SIZE,
      status: undefined,
      priority: 'High',
      search: undefined,
      overdue: false,
      archived: false,
      sort: 'Newest',
    });
  });

  it('ordenação e página não contam como filtro ativo', () => {
    expect(hasActiveFilters({ ...DEFAULT_FILTERS, sort: 'DueDate', page: 2 })).toBe(false);
    expect(hasActiveFilters({ ...DEFAULT_FILTERS, overdue: true })).toBe(true);
  });
});
