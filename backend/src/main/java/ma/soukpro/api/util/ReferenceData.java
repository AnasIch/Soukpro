package ma.soukpro.api.util;

import java.util.List;
import java.util.Map;

/** Static reference lists matching frontend/src/data/auth.js, categories.js, supplierProfile.js, contact.js. */
public final class ReferenceData {

    public record CategoryGroupInfo(String id, String label, String description, String tone, int order) {}

    public static final List<CategoryGroupInfo> CATEGORY_GROUPS = List.of(
            new CategoryGroupInfo("alimentation", "Alimentation", "L'épicerie de base : huiles, épices, céréales et produits frais.", "accent", 1),
            new CategoryGroupInfo("boissons", "Boissons", "Thé, café et boissons fraîches pour cafés et épiceries.", "primary", 2),
            new CategoryGroupInfo("maison-entretien", "Maison et entretien", "Produits d'entretien et emballages pour le commerce au quotidien.", "info", 3),
            new CategoryGroupInfo("hygiene-beaute", "Hygiène et beauté", "Soins et cosmétiques, dont des fabricants marocains.", "success", 4),
            new CategoryGroupInfo("bureau-scolaire", "Bureau et scolaire", "Fournitures en lots pour papeteries et librairies.", "primary", 5)
    );

    public static final Map<String, String> CITY_REGIONS = Map.ofEntries(
            Map.entry("Agadir", "Souss-Massa"),
            Map.entry("Béni Mellal", "Béni Mellal-Khénifra"),
            Map.entry("Casablanca", "Casablanca-Settat"),
            Map.entry("El Jadida", "Casablanca-Settat"),
            Map.entry("Fès", "Fès-Meknès"),
            Map.entry("Ifrane", "Fès-Meknès"),
            Map.entry("Kénitra", "Rabat-Salé-Kénitra"),
            Map.entry("Laâyoune", "Laâyoune-Sakia El Hamra"),
            Map.entry("Marrakech", "Marrakech-Safi"),
            Map.entry("Meknès", "Fès-Meknès"),
            Map.entry("Mohammedia", "Casablanca-Settat"),
            Map.entry("Nador", "Oriental"),
            Map.entry("Oujda", "Oriental"),
            Map.entry("Rabat", "Rabat-Salé-Kénitra"),
            Map.entry("Safi", "Marrakech-Safi"),
            Map.entry("Salé", "Rabat-Salé-Kénitra"),
            Map.entry("Settat", "Casablanca-Settat"),
            Map.entry("Tanger", "Tanger-Tétouan-Al Hoceïma"),
            Map.entry("Tétouan", "Tanger-Tétouan-Al Hoceïma")
    );

    public static final List<String> RESPONSE_TIMES = List.of(
            "< 1 h", "< 2 h", "< 3 h", "< 4 h", "< 6 h", "< 8 h", "< 12 h", "< 24 h", "< 48 h"
    );

    public static final List<String> LOGO_COLORS = List.of("primary", "accent", "success", "info");

    public static final List<String> CONTACT_PROFILES = List.of("commercant", "fournisseur", "autre");

    public static final List<String> CONTACT_SUBJECTS = List.of("commande", "litige", "compte", "vendre", "autre");

    public static final List<String> POPULAR_CATEGORY_SLUGS = List.of(
            "huiles-condiments",
            "the-cafe-sucre",
            "epices-conserves",
            "entretien-hygiene",
            "fournitures-scolaires",
            "boissons"
    );

    private ReferenceData() {}

    public static CategoryGroupInfo findGroup(String groupId) {
        return CATEGORY_GROUPS.stream()
                .filter(g -> g.id().equals(groupId))
                .findFirst()
                .orElse(null);
    }
}
