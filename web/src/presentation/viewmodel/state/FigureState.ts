/** A figure ready to render: the figure, the words that read on from it, and its width for --fit. */
export interface FigureState {
    readonly value: string;
    readonly text: string;
    /**
     * The width in ems the figure's size is worked out from: the widest figure in its row, so the
     * figures of one row render at one size.
     */
    readonly fit: number;
}
