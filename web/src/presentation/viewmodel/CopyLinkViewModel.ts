import type { CopyText } from '../../application/usecase/CopyText.ts';
import { ViewModel } from '../common/ViewModel.ts';
import type { CopyLinkState } from './state/CopyLinkState.ts';

/**
 * A button that copies a fixed address, such as an article's link or the feed's. It stays hidden
 * until start(), because it cannot work without JavaScript. copy() reports the outcome: the
 * confirmation it was given, or the address itself to copy by hand when the clipboard refuses.
 */
export class CopyLinkViewModel extends ViewModel<CopyLinkState> {
    private readonly copyText: CopyText;
    private readonly value: string;
    private readonly copied: string;

    /** The label names the action; the value is the address copied; copied confirms it. */
    constructor(copyText: CopyText, link: { readonly label: string; readonly value: string; readonly copied: string }) {
        super({ label: link.label, hidden: true, busy: false, status: '' });
        this.copyText = copyText;
        this.value = link.value;
        this.copied = link.copied;
    }

    /** Copies the address; resolves once the status says how it went. */
    async copy(): Promise<void> {
        this.update({ busy: true });
        const copied = await this.copyText.execute(this.value);
        this.update({ busy: false, status: copied ? this.copied : `Copy this address: ${this.value}` });
    }

    protected override onStart(): void {
        this.update({ hidden: false });
    }
}
