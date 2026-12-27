package ma.soukpro.api.util;

import java.text.Normalizer;
import java.util.Collection;
import java.util.Locale;
import java.util.Set;
import java.util.regex.Pattern;

/** Normalization, slugs and French unit pluralization matching frontend utils/. */
public final class TextUtils {

    private static final Pattern COMBINING_MARKS = Pattern.compile("\\p{InCombiningDiacriticalMarks}+");
    private static final Pattern MULTI_WS = Pattern.compile("\\s+");
    private static final Pattern ORDINARY_WS = Pattern.compile("[ \\t\\r\\n]+");
    private static final Pattern NON_SLUG = Pattern.compile("[^a-z0-9]+");

    private TextUtils() {}

    /** Case-, accent- and space-insensitive key: "  Épices " -> "epices". */
    public static String normalizeName(String name) {
        if (name == null) return "";
        String decomposed = Normalizer.normalize(name, Normalizer.Form.NFD);
        String stripped = COMBINING_MARKS.matcher(decomposed).replaceAll("");
        return MULTI_WS.matcher(stripped).replaceAll(" ").trim().toLowerCase(Locale.ROOT);
    }

    /** Collapses ordinary spaces while keeping non-breaking spaces used in product names. */
    public static String collapseOrdinarySpaces(String value) {
        if (value == null) return "";
        return ORDINARY_WS.matcher(value.trim()).replaceAll(" ");
    }

    public static String slugify(String input) {
        String normalized = normalizeName(input);
        String slug = NON_SLUG.matcher(normalized).replaceAll("-");
        slug = slug.replaceAll("^-+|-+$", "");
        return slug.isEmpty() ? "item" : slug;
    }

    public static String uniqueSlug(String name, Collection<String> existingIds) {
        Set<String> taken = Set.copyOf(existingIds);
        String base = slugify(name);
        if (!taken.contains(base)) return base;
        int counter = 2;
        while (taken.contains(base + "-" + counter)) {
            counter++;
        }
        return base + "-" + counter;
    }

    /** French plural of a sales unit: kg stays, -s/-x/-z stay, -eau -> -eaux, else +s. */
    public static String pluralUnit(String unit) {
        if (unit == null || unit.isBlank()) return "";
        String u = unit.trim();
        if (u.equals("kg") || u.endsWith("s") || u.endsWith("x") || u.endsWith("z")) return u;
        if (u.endsWith("eau")) return u + "x";
        return u + "s";
    }
}
