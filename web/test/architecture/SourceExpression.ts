/** An expression that the view rules look at: something a view computes rather than renders. */
export interface SourceExpression {
    /**
     * "call" (name is the called method or function, such as sort or toLocaleDateString), "new"
     * (name is the constructed class, such as Date), "template literal" or "concatenation" (a + or +=).
     */
    readonly kind: string;
    /** The called method, function or class; null for other kinds, or a call whose callee is computed. */
    readonly name: string | null;
    /** The 1-based line where the expression starts. */
    readonly line: number;
}
