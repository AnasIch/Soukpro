package ma.soukpro.api.util;

import java.util.List;
import java.util.Map;

/** Static reference lists matching frontend/src/data/auth.js, categories.js, supplierProfile.js, contact.js. */
public final class ReferenceData {

    public record CategoryGroupInfo(String id, String label, String description, String tone, int order) {}

    public static final List<CategoryGroupInfo> CATEGORY_GROUPS = List.of(
            new CategoryGroupInfo("mode-accessoires", "Mode et accessoires", "Prêt-à-porter, maroquinerie, montres et bijoux.", "primary", 1),
            new CategoryGroupInfo("high-tech", "High-tech", "Informatique, téléphonie et accessoires.", "info", 2),
            new CategoryGroupInfo("maison-beaute", "Maison et beauté", "Décoration, soins et cosmétiques.", "accent", 3),
            new CategoryGroupInfo("professionnel", "Professionnel", "Bureau, emballage et entretien pour votre activité.", "success", 4)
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
            "vetements-mode",
            "electronique-informatique",
            "telephonie-accessoires",
            "maison-deco",
            "beaute-soins",
            "accessoires-divers"
    );

    private ReferenceData() {}

    public static CategoryGroupInfo findGroup(String groupId) {
        return CATEGORY_GROUPS.stream()
                .filter(g -> g.id().equals(groupId))
                .findFirst()
                .orElse(null);
    }
}
