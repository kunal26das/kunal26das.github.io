/**
 * The colour family an employer owns on the homepage: every tile of a role is in its family, and no
 * two roles share one. The domain names the family; how a family looks (its fill, deep shade and
 * tint) belongs to the presentation's stylesheet. Sky belongs to no employer (it marks libraries,
 * experiments and articles), so an employer's family is one of these six. There is exactly one
 * instance per family, so families can be compared with ===
 */
export class ColourFamily {
    static readonly COBALT: ColourFamily = new ColourFamily('cobalt');
    static readonly VIOLET: ColourFamily = new ColourFamily('violet');
    static readonly EMERALD: ColourFamily = new ColourFamily('emerald');
    static readonly PINK: ColourFamily = new ColourFamily('pink');
    static readonly TEAL: ColourFamily = new ColourFamily('teal');
    static readonly MAGENTA: ColourFamily = new ColourFamily('magenta');
    /** Every employer family, in the order the design lists them. */
    static readonly ALL: readonly ColourFamily[] = Object.freeze([
        ColourFamily.COBALT, ColourFamily.VIOLET, ColourFamily.EMERALD, ColourFamily.PINK, ColourFamily.TEAL, ColourFamily.MAGENTA,
    ]);

    readonly name: 'cobalt' | 'violet' | 'emerald' | 'pink' | 'teal' | 'magenta';

    private constructor(name: 'cobalt' | 'violet' | 'emerald' | 'pink' | 'teal' | 'magenta') {
        this.name = name;
        Object.freeze(this);
    }

    /** The family with this name; any other name is a RangeError naming the field. */
    static parse(name: string, field: string): ColourFamily {
        const family = ColourFamily.ALL.find(candidate => candidate.name === name);
        if (family === undefined) {
            throw new RangeError(`${field} must be one of ${ColourFamily.ALL.map(candidate => candidate.name).join(', ')}, not "${name}".`);
        }
        return family;
    }
}
