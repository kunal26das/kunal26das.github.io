/**
 * The platform stack record (record/platformStack.ts). Each layer's id is the id of the experience
 * group that states the same figure; layers are listed from the top of the stack down, and each
 * says whether Kunal built it or runs it.
 */
export interface PlatformStackRecord {
    readonly features: readonly string[];
    readonly layers: readonly { readonly id: string; readonly name: string; readonly proof: string; readonly work: 'built' | 'ran' }[];
    readonly runtimes: readonly string[];
}
