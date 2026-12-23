import type { TableOfContentsViewModel } from '../viewmodel/TableOfContentsViewModel.ts';
import { ViewModelHook } from './ViewModelHook.ts';

/**
 * A page's contents, marking the section being read. Each page renders it twice: as a disclosure
 * for small screens and as a sticky sidebar for wide ones.
 */
export function TableOfContents({ viewModel }: { readonly viewModel: TableOfContentsViewModel }) {
    const state = ViewModelHook.useViewModel(viewModel);
    const list = (
        <ol>
            {state.items.map(item => (
                <li key={item.id}>
                    <a href={item.href} aria-current={item.current}>{item.label}</a>
                </li>
            ))}
        </ol>
    );
    return state.compact ? (
        <details className="toc-mobile">
            <summary>On this page</summary>
            <nav aria-label="On this page">{list}</nav>
        </details>
    ) : (
        <aside className="toc">
            <nav aria-label="On this page">
                <p className="toc-title">On this page</p>
                {list}
            </nav>
        </aside>
    );
}
