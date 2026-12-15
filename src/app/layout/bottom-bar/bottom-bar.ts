/**
 * Classes da barra de ações fixa no rodapé do celular, abaixo de 640 px.
 *
 * Aplicada ao contêiner das ações principais da tela (Nova tarefa, os botões
 * do detalhe, Cancelar e Salvar do formulário). Em telas maiores não muda nada,
 * e as ações ficam onde o layout as coloca. A página precisa reservar espaço
 * embaixo com `PHONE_BOTTOM_BAR_SPACE`, para a barra não cobrir o conteúdo.
 *
 * @example
 * ```html
 * <div [class]="bottomBar"><a appButton class="max-sm:flex-1" routerLink="/tasks/new">Nova tarefa</a></div>
 * ```
 */
export const PHONE_BOTTOM_BAR =
  'max-sm:fixed max-sm:inset-x-0 max-sm:bottom-0 max-sm:z-10 max-sm:flex max-sm:gap-2 max-sm:rounded-none max-sm:border-t max-sm:border-line max-sm:bg-surface max-sm:px-4 max-sm:pt-3 max-sm:pb-[calc(0.75rem+env(safe-area-inset-bottom))]';

/** Espaço reservado no fim da página para a `PHONE_BOTTOM_BAR`. */
export const PHONE_BOTTOM_BAR_SPACE = 'max-sm:pb-28';
