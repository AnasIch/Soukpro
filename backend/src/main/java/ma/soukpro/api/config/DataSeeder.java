package ma.soukpro.api.config;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.Instant;
import java.time.YearMonth;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;
import ma.soukpro.api.entity.Category;
import ma.soukpro.api.entity.Conversation;
import ma.soukpro.api.entity.DeliveryInfo;
import ma.soukpro.api.entity.Message;
import ma.soukpro.api.entity.Notification;
import ma.soukpro.api.entity.Order;
import ma.soukpro.api.entity.OrderItem;
import ma.soukpro.api.entity.Product;
import ma.soukpro.api.entity.StatusHistoryEntry;
import ma.soukpro.api.entity.Supplier;
import ma.soukpro.api.entity.User;
import ma.soukpro.api.enums.AccountStatus;
import ma.soukpro.api.enums.ConversationType;
import ma.soukpro.api.enums.MessageSenderType;
import ma.soukpro.api.enums.NotificationType;
import ma.soukpro.api.enums.OrderStatus;
import ma.soukpro.api.enums.PaymentMethod;
import ma.soukpro.api.enums.ProductStatus;
import ma.soukpro.api.enums.Role;
import ma.soukpro.api.enums.StockLevel;
import ma.soukpro.api.enums.SupplierStatus;
import ma.soukpro.api.repository.CategoryRepository;
import ma.soukpro.api.repository.ConversationRepository;
import ma.soukpro.api.repository.NotificationRepository;
import ma.soukpro.api.repository.OrderRepository;
import ma.soukpro.api.repository.ProductRepository;
import ma.soukpro.api.repository.SupplierRepository;
import ma.soukpro.api.repository.UserRepository;
import ma.soukpro.api.service.NotificationService;
import ma.soukpro.api.util.PriceUtils;
import ma.soukpro.api.util.TextUtils;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Seeds the database with the same realistic Moroccan B2B demo data as
 * frontend/src/services/mock/seed.js, only when the users table is empty.
 */
@Component
@ConditionalOnProperty(name = "soukpro.seed.enabled", havingValue = "true", matchIfMissing = true)
public class DataSeeder implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);
    private static final String DEMO_PASSWORD = "Demo2026!";
    private static final String ADMIN_PASSWORD = "Admin2026!";
    private static final String SHOWCASE_SUPPLIER = "derb-omar-distribution";

    private final CategoryRepository categoryRepository;
    private final SupplierRepository supplierRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;
    private final ConversationRepository conversationRepository;
    private final NotificationRepository notificationRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(CategoryRepository categoryRepository, SupplierRepository supplierRepository,
                      UserRepository userRepository, ProductRepository productRepository,
                      OrderRepository orderRepository, ConversationRepository conversationRepository,
                      NotificationRepository notificationRepository, PasswordEncoder passwordEncoder) {
        this.categoryRepository = categoryRepository;
        this.supplierRepository = supplierRepository;
        this.userRepository = userRepository;
        this.productRepository = productRepository;
        this.orderRepository = orderRepository;
        this.conversationRepository = conversationRepository;
        this.notificationRepository = notificationRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (userRepository.count() > 0) {
            return;
        }
        Instant now = Instant.now();
        String demoHash = passwordEncoder.encode(DEMO_PASSWORD);
        String adminHash = passwordEncoder.encode(ADMIN_PASSWORD);

        seedCategories(now);
        List<Supplier> suppliers = seedSuppliers(now);
        List<User> users = seedUsers(now, suppliers, demoHash, adminHash);
        List<Product> published = seedProducts(now);
        seedSubmittedProducts(now);
        List<Order> orders = seedOrders(now, suppliers, users, published);
        seedNotifications(now, suppliers, users);
        seedConversations(now, orders, published, users);

        log.info("SoukPro demo database seeded ({} users, {} suppliers, {} orders).",
                users.size(), suppliers.size(), orders.size());
    }

    private Instant daysAgo(Instant now, long days) {
        return now.minus(Duration.ofDays(days));
    }

    private void seedCategories(Instant now) {
        Instant created = daysAgo(now, 420);
        List<Category> cats = List.of(
                new Category("huiles-condiments", "huiles-condiments", "Huiles & Condiments",
                        "Huiles d'olive et d'argan, concentrés, jus de citron : l'essentiel de la cuisine marocaine.",
                        "Huiles d'olive et d'argan, concentrés et jus de citron", "alimentation", created),
                new Category("the-cafe-sucre", "the-cafe-sucre", "Thé, Café & Sucre",
                        "Thé vert gunpowder, cafés en grains et moulus, sachets et capsules pour cafés et épiceries.",
                        "Thé vert, cafés en grains et moulus, sachets et capsules", "boissons", created),
                new Category("epices-conserves", "epices-conserves", "Épices & Conserves",
                        "Épices en vrac et en sachets, légumineuses, conserves et miels de producteurs.",
                        "Épices en vrac, légumineuses, conserves et miels", "alimentation", created),
                new Category("entretien-hygiene", "entretien-hygiene", "Entretien & Hygiène",
                        "Nettoyants, lessives, savons, papier et gants pour les commerces et collectivités.",
                        "Nettoyants, lessives, savons, papier et gants", "maison-entretien", created),
                new Category("fournitures-scolaires", "fournitures-scolaires", "Fournitures scolaires",
                        "Cahiers, stylos, crayons et cartables en lots pour papeteries et librairies.",
                        "Cahiers, stylos, crayons et cartables en lots", "bureau-scolaire", created),
                new Category("boissons", "boissons", "Boissons",
                        "Eaux, jus, boissons gazeuses et thés glacés en packs et cartons.",
                        "Eaux, jus, sodas et thés glacés en packs et cartons", "boissons", created),
                new Category("cereales-farines", "cereales-farines", "Céréales & Farines",
                        "Farines, blé dur, riz et pâtes en sacs et cartons pour boulangeries et épiceries.",
                        "Farines, blé dur, riz et pâtes en sacs et cartons", "alimentation", created),
                new Category("produits-laitiers", "produits-laitiers", "Produits laitiers & Œufs",
                        "Lait UHT, lben, yaourts, beurre, fromages et œufs frais, livrés sous froid.",
                        "Lait UHT, lben, yaourts, beurre, fromages et œufs frais", "alimentation", created),
                new Category("cosmetiques-soins", "cosmetiques-soins", "Cosmétiques & Soins",
                        "Huile d'argan, savon noir, shampooings et crèmes de fabricants marocains.",
                        "Huile d'argan, savon noir, shampooings et crèmes", "hygiene-beaute", created),
                new Category("emballages-jetables", "emballages-jetables", "Emballages & Jetables",
                        "Boîtes et sacs kraft, sacs poubelle : tout pour emballer et livrer.",
                        "Boîtes et sacs kraft, sacs poubelle et jetables", "maison-entretien", created)
        );
        categoryRepository.saveAll(cats);
    }

    private Supplier approved(Instant now, String id, String name, String city, String region, int since,
                              String responseTime, String logoColor, boolean verified, boolean recommended,
                              double rating, int reviewCount, String desc, String contact, String phone,
                              String address, String bizCat, long regDays, long decDays, Long suspDays) {
        Supplier s = new Supplier(id, name, contact, "contact@" + id + ".demo.soukpro.ma", phone, address,
                city, region, desc, bizCat, since, responseTime, logoColor, verified, recommended, rating,
                reviewCount, suspDays != null ? SupplierStatus.SUSPENDED : SupplierStatus.APPROVED, null,
                daysAgo(now, regDays));
        s.addHistory(new StatusHistoryEntry("PENDING", daysAgo(now, regDays), null, null));
        s.addHistory(new StatusHistoryEntry("APPROVED", daysAgo(now, decDays), null, null));
        if (suspDays != null) {
            s.addHistory(new StatusHistoryEntry("SUSPENDED", daysAgo(now, suspDays), null, null));
        }
        return s;
    }

    private List<Supplier> seedSuppliers(Instant now) {
        List<Supplier> list = new ArrayList<>();
        list.add(approved(now, "huilerie-zitoun", "Huilerie Zitoun", "Meknès", "Fès-Meknès", 2009, "< 2 h", "success", true, true, 4.8, 214,
                "Moulin familial de la région de Meknès : huiles d'olive vierges et extra vierges, pressées à froid, en bidons et cartons.",
                "Abdelali Zitouni", "05 35 51 20 10", "Route d’Agourai, km 4", "huiles-condiments", 410, 408, null));
        list.add(approved(now, "comptoir-atay", "Comptoir Atay", "Casablanca", "Casablanca-Settat", 2004, "< 1 h", "primary", true, true, 4.7, 389,
                "Importateur et torréfacteur : thés verts de Chine, cafés en grains et moulus pour épiceries et CHR.",
                "Mounia Benkirane", "05 22 30 41 52", "12, rue de Dixmude, Derb Omar", "the-cafe-sucre", 400, 399, null));
        list.add(approved(now, "epices-bab-ftouh", "Épices Bab Ftouh", "Fès", "Fès-Meknès", 1998, "< 4 h", "accent", true, true, 4.9, 172,
                "Épicier grossiste de la médina de Fès : mélanges traditionnels, épices en vrac, miels et conserves.",
                "Driss Fassi Fihri", "05 35 63 74 85", "Souk Bab Ftouh, local 27", "epices-conserves", 380, 377, null));
        list.add(approved(now, "nadafa-distribution", "Nadafa Distribution", "Tanger", "Tanger-Tétouan-Al Hoceïma", 2018, "< 6 h", "info", false, true, 4.2, 58,
                "Distributeur de produits d'entretien et d'hygiène pour commerces, hôtels et collectivités du Nord.",
                "Samira Akhannouch", "05 39 94 05 16", "Zone franche Gzenaya, lot 8", "entretien-hygiene", 350, 348, null));
        list.add(approved(now, "papeterie-al-qalam", "Papeterie Al Qalam", "Rabat", "Rabat-Salé-Kénitra", 2011, "< 2 h", "primary", true, false, 4.6, 241,
                "Grossiste en fournitures scolaires et de bureau, spécialiste des commandes de rentrée.",
                "Hassan Ouali", "05 37 72 83 94", "45, avenue Hassan II, Agdal", "fournitures-scolaires", 330, 327, null));
        list.add(approved(now, "souss-agro-negoce", "Souss Agro Négoce", "Agadir", "Souss-Massa", 2015, "< 8 h", "success", false, false, 4.1, 37,
                "Négociant en céréales, légumineuses et produits secs pour le Sud du Maroc.",
                "Brahim Aït Lahcen", "05 28 82 93 04", "Parc industriel Tassila, lot 112", "cereales-farines", 300, 298, null));
        list.add(approved(now, "minoterie-du-gharb", "Minoterie du Gharb", "Kénitra", "Rabat-Salé-Kénitra", 1986, "< 4 h", "accent", true, false, 4.5, 126,
                "Minoterie industrielle : farines de blé tendre et blé dur pour boulangeries et grossistes.",
                "Nabil Skalli", "05 37 37 48 59", "Zone industrielle Bir Rami, lot 3", "cereales-farines", 270, 266, null));
        list.add(approved(now, "laiterie-atlas", "Laiterie Atlas", "Marrakech", "Marrakech-Safi", 2007, "< 3 h", "info", true, false, 4.4, 98,
                "Coopérative laitière : lait, lben, yaourts et beurre livrés en camion frigorifique.",
                "Aïcha Bennis", "05 24 43 54 65", "Route de Ouarzazate, km 7", "produits-laitiers", 230, 228, null));
        list.add(approved(now, "oasis-boissons", "Oasis Boissons", "Casablanca", "Casablanca-Settat", 2013, "< 2 h", "primary", true, false, 4.3, 154,
                "Distributeur de boissons : eaux, jus et sodas en packs, livraison sous 48 h dans le Grand Casablanca.",
                "Reda Lamrani", "05 22 66 77 88", "Zone industrielle Sidi Bernoussi, lot 40", "boissons", 180, 177, null));
        list.add(approved(now, "argania-cosmetiques", "Argania Cosmétiques", "Agadir", "Souss-Massa", 2016, "< 4 h", "accent", true, false, 4.7, 133,
                "Fabricant de cosmétiques à l'argan certifiés, en lots pour boutiques et parapharmacies.",
                "Latifa Oubaha", "05 28 21 32 43", "Coopérative Tamount, quartier industriel", "cosmetiques-soins", 140, 136, null));
        list.add(approved(now, "karton-pro", "Karton Pro Emballage", "Oujda", "Oriental", 2019, "< 12 h", "info", false, false, 4.0, 22,
                "Fabricant de cartons, sacs kraft et emballages jetables pour commerces et restauration.",
                "Jamal Berrechid", "05 36 50 61 72", "Technopole de l’Oriental, lot 15", "emballages-jetables", 110, 105, 21L));
        list.add(approved(now, SHOWCASE_SUPPLIER, "Derb Omar Distribution", "Casablanca", "Casablanca-Settat", 2001, "< 1 h", "success", true, false, 4.6, 302,
                "Grossiste multi-produits : épicerie, conserves et entretien, livraison partout au Maroc.",
                "Mustapha Kabbaj", "05 22 44 55 66", "87, rue Ibn Batouta, Derb Omar", "epices-conserves", 95, 93, null));

        // Requests
        Supplier pending1 = new Supplier("confiserie-dar-hilal", "Confiserie Dar Hilal", "Rim Tahiri",
                "contact@confiserie-dar-hilal.demo.soukpro.ma", "05 39 71 82 93", "9, avenue Mohammed V",
                "Tétouan", "Tanger-Tétouan-Al Hoceïma",
                "Confiseries traditionnelles, fruits secs et pâtes de dattes en cartons pour épiceries et pâtisseries.",
                "epices-conserves", 2016, "< 24 h", "accent", false, false, 0, 0, SupplierStatus.PENDING, null, daysAgo(now, 2));
        pending1.addHistory(new StatusHistoryEntry("PENDING", daysAgo(now, 2), null, null));

        Supplier pending2 = new Supplier("nour-hygiene-pro", "Nour Hygiène Pro", "Adil Chafik",
                "contact@nour-hygiene-pro.demo.soukpro.ma", "05 37 84 95 06", "Zone industrielle Hay Rahma, lot 21",
                "Salé", "Rabat-Salé-Kénitra",
                "Produits d’entretien professionnels, essuie-mains et distributeurs pour commerces et cafés.",
                "entretien-hygiene", 2019, "< 24 h", "info", false, false, 0, 0, SupplierStatus.PENDING, null, now);
        pending2.addHistory(new StatusHistoryEntry("PENDING", now, null, null));

        String rejectReason = "Registre de commerce illisible : merci de renvoyer un justificatif valide.";
        Supplier rejected = new Supplier("bazar-express-import", "Bazar Express Import", "Said Ouchen",
                "contact@bazar-express-import.demo.soukpro.ma", "05 36 33 44 55", "Boulevard des FAR, local 4",
                "Nador", "Oriental", "Articles ménagers importés, vendus au carton.",
                "emballages-jetables", 2022, "< 24 h", "danger", false, false, 0, 0, SupplierStatus.REJECTED, rejectReason, daysAgo(now, 34));
        rejected.addHistory(new StatusHistoryEntry("PENDING", daysAgo(now, 34), null, null));
        rejected.addHistory(new StatusHistoryEntry("REJECTED", daysAgo(now, 31), rejectReason, null));

        list.add(pending1);
        list.add(pending2);
        list.add(rejected);
        return supplierRepository.saveAll(list);
    }

    private List<User> seedUsers(Instant now, List<Supplier> suppliers, String demoHash, String adminHash) {
        List<User> users = new ArrayList<>();
        users.add(new User("u-admin", "Salma Idrissi", "admin", "admin@soukpro.ma", adminHash, Role.ADMIN,
                AccountStatus.ACTIVE, null, null, "Casablanca", "05 22 00 00 01", null, null, daysAgo(now, 420)));
        users.add(new User("u-admin-2", "Karim Benjelloun", null, "karim.admin@soukpro.ma", adminHash, Role.ADMIN,
                AccountStatus.ACTIVE, null, null, "Rabat", "05 22 00 00 02", null, null, daysAgo(now, 300)));

        String[][] merchantRows = {
                {"u-m-01", "Yassine Alaoui", "Épicerie Al Baraka", "Épicerie", "Casablanca", "06 12 34 56 78", "240"},
                {"u-m-02", "Fatima Zahra Bennani", "Supérette Nour", "Supérette / Mini-market", "Rabat", "06 21 43 65 87", "228"},
                {"u-m-03", "Hicham Tazi", "Café Al Andalous", "Café / Restaurant", "Fès", "06 61 22 33 44", "215"},
                {"u-m-04", "Nadia El Fassi", "Papeterie Al Mouna", "Papeterie / Librairie", "Marrakech", "06 70 11 22 33", "201"},
                {"u-m-05", "Omar Chraibi", "Droguerie Essalam", "Droguerie / Quincaillerie", "Tanger", "06 55 66 77 88", "190"},
                {"u-m-06", "Imane Berrada", "Boulangerie Dar Lkhobz", "Boulangerie / Pâtisserie", "Meknès", "06 44 55 66 11", "176"},
                {"u-m-07", "Rachid Amrani", "Épicerie Atlas", "Épicerie", "Agadir", "06 33 22 11 00", "160"},
                {"u-m-08", "Khadija Ouazzani", "Parapharmacie Chifa", "Parapharmacie", "Kénitra", "06 98 76 54 32", "151"},
                {"u-m-09", "Mehdi Lahlou", "Mini-market Al Wafa", "Supérette / Mini-market", "Salé", "06 87 65 43 21", "139"},
                {"u-m-10", "Zineb Kettani", "Café Riad Zitoun", "Café / Restaurant", "Marrakech", "06 76 54 32 10", "122"},
                {"u-m-11", "Anas Bouzidi", "Épicerie Bab Doukkala", "Épicerie", "Oujda", "06 65 43 21 09", "104"},
                {"u-m-12", "Sara Mansouri", "Supérette Al Amal", "Supérette / Mini-market", "Mohammedia", "06 54 32 10 98", "92"},
                {"u-m-13", "Youssef Haddad", "Librairie Ibn Khaldoun", "Papeterie / Librairie", "Tétouan", "06 43 21 09 87", "77"},
                {"u-m-14", "Laila Sebti", "Pâtisserie Les Délices", "Boulangerie / Pâtisserie", "Casablanca", "06 32 10 98 76", "63"},
                {"u-m-15", "Ayoub Naciri", "Droguerie Al Fath", "Droguerie / Quincaillerie", "El Jadida", "06 21 09 87 65", "51"},
                {"u-m-16", "Hajar Belkadi", "Épicerie Dar Salam", "Épicerie", "Safi", "06 10 98 76 54", "38"},
                {"u-m-17", "Hamza Ziani", "Café Al Bahia", "Café / Restaurant", "Nador", "06 09 87 65 43", "26"},
                {"u-m-18", "Meryem Alami", "Supérette Al Firdaws", "Supérette / Mini-market", "Laâyoune", "06 98 12 34 56", "17"},
                {"u-m-19", "Soufiane Rami", "Épicerie Assafa", "Épicerie", "Fès", "06 87 23 45 67", "9"},
                {"u-m-20", "Ghita Benmoussa", "Parapharmacie Al Yasmine", "Parapharmacie", "Rabat", "06 76 34 56 78", "4"},
        };
        String[] streets = {
                "boulevard Mohammed V", "rue Ibn Sina", "avenue Hassan II",
                "rue Allal Ben Abdellah", "boulevard Zerktouni", "rue de Fès", "avenue des FAR"
        };
        for (int i = 0; i < merchantRows.length; i++) {
            String[] r = merchantRows[i];
            String id = r[0];
            boolean suspended = "u-m-15".equals(id);
            String email = "u-m-01".equals(id) ? "demo@soukpro.ma" : id.replace("u-m-", "commercant") + "@demo.soukpro.ma";
            String username = "u-m-01".equals(id) ? "demo" : null;
            DeliveryInfo delivery = new DeliveryInfo((12 + i * 7) + " " + streets[i % streets.length], r[4], r[5]);
            User u = new User(id, r[1], username, email, demoHash, Role.MERCHANT,
                    suspended ? AccountStatus.SUSPENDED : AccountStatus.ACTIVE,
                    r[2], r[3], r[4], r[5], null, delivery, daysAgo(now, Long.parseLong(r[6])));
            if (suspended) {
                u.addHistory(new StatusHistoryEntry("SUSPENDED", daysAgo(now, 6), null, null));
            }
            users.add(u);
        }

        for (Supplier s : suppliers) {
            users.add(new User("u-s-" + s.getId(), s.getContactName(), null, s.getEmail(), demoHash,
                    Role.SUPPLIER, AccountStatus.ACTIVE, s.getName(), null, s.getCity(), s.getPhone(),
                    s.getId(), null, s.getCreatedAt()));
        }
        return userRepository.saveAll(users);
    }

    private Product prod(Instant now, String id, String name, String category, String brand, String supplierId,
                         double price, String unit, int minQty, StockLevel stock, double rating, int reviews,
                         int sales, long daysAgo, String photo, String alt, boolean featured, ProductStatus status,
                         String rejectionReason) {
        Instant created = daysAgo(now, daysAgo);
        Product p = new Product(id, supplierId, category, name, brand, "", BigDecimal.valueOf(price),
                unit, TextUtils.pluralUnit(unit), minQty, stock, null, photo, alt, rating, reviews, sales,
                featured, status, rejectionReason, created);
        p.addHistory(new StatusHistoryEntry(status == ProductStatus.PUBLISHED ? "PUBLISHED" : "PENDING", created, null, null));
        if (status == ProductStatus.REJECTED) {
            p.addHistory(new StatusHistoryEntry("REJECTED", daysAgo(now, Math.max(1, daysAgo - 1)), rejectionReason, null));
        }
        p.replacePriceRanges(PriceUtils.buildDefaultTiers(p));
        return p;
    }

    private List<Product> seedProducts(Instant now) {
        List<Product> list = List.of(
                prod(now, "huile-olive-extra-vierge-5l", "Huile d'olive extra vierge – bidon 5 L", "huiles-condiments", "Zitoun", "huilerie-zitoun", 289, "bidon", 10, StockLevel.IN_STOCK, 4.8, 126, 940, 100, "1474979266404-7eaacbcd87c5", "Bouteille d'huile d'olive", true, ProductStatus.PUBLISHED, null),
                prod(now, "huile-olive-vierge-carton-12x1l", "Huile d'olive vierge – carton 12 × 1 L", "huiles-condiments", "Zitoun", "huilerie-zitoun", 648, "carton", 4, StockLevel.LOW, 4.6, 51, 310, 50, "1474979266404-7eaacbcd87c5", "Huile d'olive en bouteille", false, ProductStatus.PUBLISHED, null),
                prod(now, "huile-argan-alimentaire-1l", "Huile d'argan alimentaire – 1 L", "huiles-condiments", "Argania", "argania-cosmetiques", 395, "bouteille", 6, StockLevel.IN_STOCK, 4.9, 44, 120, 65, "1608571423902-eed4a5ad8108", "Flacon d'huile ambrée", false, ProductStatus.PUBLISHED, null),
                prod(now, "jus-citron-concentre-carton-12", "Jus de citron concentré – carton 12 × 1 L", "huiles-condiments", "Saqia", SHOWCASE_SUPPLIER, 156, "carton", 5, StockLevel.IN_STOCK, 4.3, 29, 205, 140, "1546548970-71785318a17b", "Tranches de citrons et oranges", false, ProductStatus.PUBLISHED, null),
                prod(now, "concentre-tomate-carton-24", "Concentré de tomate – carton 24 boîtes", "huiles-condiments", "Al Mizan", SHOWCASE_SUPPLIER, 198, "carton", 10, StockLevel.IN_STOCK, 4.5, 87, 760, 160, "1592924357228-91a4daadcfea", "Tomates fraîches sur leur tige", false, ProductStatus.PUBLISHED, null),
                prod(now, "the-vert-gunpowder-1kg", "Thé vert gunpowder – sac 1 kg", "the-cafe-sucre", "Atay Sahara", "comptoir-atay", 92, "kg", 20, StockLevel.LOW, 4.7, 203, 1480, 180, "1564890369478-c89ca6d9cde9", "Théière en céramique et tasse de thé", true, ProductStatus.PUBLISHED, null),
                prod(now, "cafe-grains-torrefie-1kg", "Café en grains torréfié – 1 kg", "the-cafe-sucre", "Café Rif", "comptoir-atay", 145, "paquet", 10, StockLevel.IN_STOCK, 4.6, 118, 820, 88, "1559056199-641a0ac8b55e", "Sachet de café en grains", true, ProductStatus.PUBLISHED, null),
                prod(now, "cafe-moulu-arabica-carton-20", "Café moulu arabica – carton 20 × 250 g", "the-cafe-sucre", "Café Rif", "comptoir-atay", 520, "carton", 3, StockLevel.IN_STOCK, 4.5, 64, 290, 38, "1447933601403-0c6688de566e", "Grains de café torréfiés", false, ProductStatus.PUBLISHED, null),
                prod(now, "the-vert-sachets-boite-100", "Thé vert en sachets – boîte de 100", "the-cafe-sucre", "Atay Sahara", "comptoir-atay", 38, "boîte", 24, StockLevel.IN_STOCK, 4.4, 92, 1100, 210, "1576092768241-dec231879fc3", "Tasse de thé et sachets", false, ProductStatus.PUBLISHED, null),
                prod(now, "the-noir-ceylan-500g", "Thé noir Ceylan – 500 g", "the-cafe-sucre", "Atay Sahara", SHOWCASE_SUPPLIER, 64, "paquet", 12, StockLevel.OUT, 4.2, 23, 140, 240, "1594631252845-29fc4cc8cde9", "Tasse de thé chaud et bougies", false, ProductStatus.PUBLISHED, null),
                prod(now, "cafe-expresso-chr-1kg", "Café expresso CHR – 1 kg", "the-cafe-sucre", "Café Rif", "comptoir-atay", 168, "paquet", 6, StockLevel.IN_STOCK, 4.8, 76, 430, 25, "1495474472287-4d71bcdd2085", "Deux cappuccinos avec motif en mousse", false, ProductStatus.PUBLISHED, null),
                prod(now, "ras-el-hanout-500g", "Ras el hanout traditionnel – 500 g", "epices-conserves", "Bab Ftouh", "epices-bab-ftouh", 68, "sachet", 25, StockLevel.IN_STOCK, 4.9, 156, 990, 120, "1596040033229-a9821ebd058d", "Épices variées disposées sur une table", true, ProductStatus.PUBLISHED, null),
                prod(now, "cumin-moulu-1kg", "Cumin moulu – 1 kg", "epices-conserves", "Bab Ftouh", "epices-bab-ftouh", 84, "kg", 10, StockLevel.IN_STOCK, 4.7, 61, 540, 82, "1506368249639-73a05d6f6488", "Cuillères remplies d'épices moulues", false, ProductStatus.PUBLISHED, null),
                prod(now, "pois-chiches-conserve-carton-24", "Pois chiches en conserve – carton 24 × 400 g", "epices-conserves", "Al Mizan", SHOWCASE_SUPPLIER, 172, "carton", 8, StockLevel.IN_STOCK, 4.3, 48, 380, 200, "1515543904379-3d757afe72e4", "Bol de pois chiches", false, ProductStatus.PUBLISHED, null),
                prod(now, "conserves-legumes-carton-24", "Légumes en conserve assortis – carton 24", "epices-conserves", "Al Mizan", SHOWCASE_SUPPLIER, 214, "carton", 6, StockLevel.IN_STOCK, 4.1, 19, 160, 250, "1584263347416-85a696b4eda7", "Rayon de conserves en épicerie", false, ProductStatus.PUBLISHED, null),
                prod(now, "miel-euphorbe-1kg", "Miel d'euphorbe – pot 1 kg", "epices-conserves", "Bab Ftouh", "epices-bab-ftouh", 240, "pot", 6, StockLevel.LOW, 4.9, 71, 210, 56, "1558642452-9d2a7deb7f62", "Cuillère à miel au-dessus d’un pot", false, ProductStatus.PUBLISHED, null),
                prod(now, "riz-long-grain-25kg", "Riz long grain – sac 25 kg", "cereales-farines", "Souss Agro", "souss-agro-negoce", 340, "sac", 5, StockLevel.IN_STOCK, 4.2, 40, 610, 155, "1586201375761-83865001e31c", "Grains de riz long", true, ProductStatus.PUBLISHED, null),
                prod(now, "farine-ble-tendre-25kg", "Farine de blé tendre – sac 25 kg", "cereales-farines", "Gharb", "minoterie-du-gharb", 210, "sac", 10, StockLevel.OUT, 4.6, 132, 1250, 215, "1610725664285-7c57e6eeac3f", "Sac de farine et tamis", true, ProductStatus.PUBLISHED, null),
                prod(now, "ble-dur-50kg", "Blé dur – sac 50 kg", "cereales-farines", "Gharb", "minoterie-du-gharb", 290, "sac", 10, StockLevel.IN_STOCK, 4.4, 27, 300, 112, "1574323347407-f5e1ad6d020b", "Grains de blé", false, ProductStatus.PUBLISHED, null),
                prod(now, "spaghetti-carton-20", "Spaghetti – carton 20 × 500 g", "cereales-farines", "Dalia", SHOWCASE_SUPPLIER, 118, "carton", 10, StockLevel.IN_STOCK, 4.3, 58, 870, 44, "1551462147-ff29053bfc14", "Spaghetti et pâtes sèches", false, ProductStatus.PUBLISHED, null),
                prod(now, "eau-minerale-1-5l-pack-6", "Eau minérale naturelle – pack 6 × 1,5 L", "boissons", "Oasis", "oasis-boissons", 21, "pack", 50, StockLevel.IN_STOCK, 4.5, 210, 2400, 170, "1523362628745-0c100150b504", "Bouteille d'eau minérale", false, ProductStatus.PUBLISHED, null),
                prod(now, "jus-orange-carton-12", "Jus d'orange 100 % – carton 12 × 1 L", "boissons", "Oasis", "oasis-boissons", 168, "carton", 5, StockLevel.IN_STOCK, 4.4, 67, 520, 74, "1600271886742-f049cd451bba", "Verre de jus d'orange", false, ProductStatus.PUBLISHED, null),
                prod(now, "lait-uht-entier-pack-6", "Lait UHT entier – pack 6 × 1 L", "produits-laitiers", "Lben Dar", "laiterie-atlas", 45, "pack", 20, StockLevel.IN_STOCK, 4.5, 97, 1600, 115, "1550583724-b2692b85b150", "Lait versé dans un verre", false, ProductStatus.PUBLISHED, null),
                prod(now, "oeufs-frais-plateau-30", "Œufs frais calibre M – plateau 30", "produits-laitiers", "Ferme Tadla", SHOWCASE_SUPPLIER, 42, "plateau", 20, StockLevel.IN_STOCK, 4.5, 74, 1900, 106, "1506976785307-8732e854ad03", "Plateau d'œufs frais", false, ProductStatus.PUBLISHED, null),
                prod(now, "nettoyant-multi-surfaces-5l", "Nettoyant multi-surfaces – bidon 5 L", "entretien-hygiene", "Nadafa", "nadafa-distribution", 75, "bidon", 12, StockLevel.LOW, 4.1, 39, 410, 185, "1563453392212-326f5e854473", "Pulvérisateur de nettoyant jaune", true, ProductStatus.PUBLISHED, null),
                prod(now, "savon-marseille-lot-48", "Savon de Marseille – lot de 48", "entretien-hygiene", "Nadafa", SHOWCASE_SUPPLIER, 216, "lot", 3, StockLevel.IN_STOCK, 4.6, 63, 280, 212, "1584305574647-0cc949a2bb9f", "Pains de savon artisanaux", false, ProductStatus.PUBLISHED, null),
                prod(now, "gants-nitrile-boite-100", "Gants nitrile bleus – boîte de 100", "entretien-hygiene", "Nadafa", SHOWCASE_SUPPLIER, 54, "boîte", 20, StockLevel.LOW, 4.4, 47, 830, 48, "1585421514738-01798e348b17", "Mains en gants nitrile bleus", false, ProductStatus.PUBLISHED, null),
                prod(now, "huile-argan-cosmetique-carton-24", "Huile d'argan cosmétique – carton 24 × 100 ml", "cosmetiques-soins", "Argania", "argania-cosmetiques", 1150, "carton", 1, StockLevel.IN_STOCK, 4.8, 58, 85, 96, "1612817288484-6f916006741a", "Flacons de soins et pierres", false, ProductStatus.PUBLISHED, null),
                prod(now, "cahiers-96-pages-lot-50", "Cahiers 96 pages – lot de 50", "fournitures-scolaires", "Al Qalam", "papeterie-al-qalam", 180, "lot", 5, StockLevel.IN_STOCK, 4.6, 144, 1020, 122, "1531346878377-a5be20888e57", "Cahier à spirale ouvert et stylo", true, ProductStatus.PUBLISHED, null),
                prod(now, "stylos-bille-bleus-boite-50", "Stylos bille bleus – boîte de 50", "fournitures-scolaires", "Al Qalam", "papeterie-al-qalam", 62, "boîte", 10, StockLevel.IN_STOCK, 4.4, 96, 1500, 148, "1585336261022-680e295ce3fe", "Stylo bille sur fond bleu", false, ProductStatus.PUBLISHED, null),
                prod(now, "boites-kraft-lot-100", "Boîtes kraft pliables – lot de 100", "emballages-jetables", "Karton Pro", "karton-pro", 240, "lot", 3, StockLevel.IN_STOCK, 4.1, 17, 140, 58, "1607166452427-7e4477079cb9", "Boîte en carton kraft", false, ProductStatus.PUBLISHED, null),
                prod(now, "sacs-poubelle-100l-carton-200", "Sacs poubelle 100 L – carton de 200", "emballages-jetables", "Nadafa", "nadafa-distribution", 145, "carton", 5, StockLevel.LOW, 4.0, 34, 520, 195, "1605600659908-0ef719419d41", "Poubelle noire en extérieur", false, ProductStatus.PUBLISHED, null)
        );
        return productRepository.saveAll(list);
    }

    private void seedSubmittedProducts(Instant now) {
        List<Product> subs = List.of(
                prod(now, "huile-argan-alimentaire-carton-6", "Huile d’argan alimentaire – carton 6 × 250 ml", "huiles-condiments", "Argania", "argania-cosmetiques", 540, "carton", 2, StockLevel.IN_STOCK, 0, 0, 0, 1, "1608571423902-eed4a5ad8108", "Flacon d’huile ambrée", false, ProductStatus.PENDING, null),
                prod(now, "cafe-moulu-espresso-carton-20", "Café moulu espresso – carton 20 × 250 g", "the-cafe-sucre", "Café Rif", "comptoir-atay", 620, "carton", 2, StockLevel.IN_STOCK, 0, 0, 0, 2, "1559056199-641a0ac8b55e", "Sachet de café moulu", false, ProductStatus.PENDING, null),
                prod(now, "cahier-96-pages-lot-50", "Cahier 96 pages grands carreaux – lot de 50", "fournitures-scolaires", "Al Qalam", "papeterie-al-qalam", 210, "lot", 3, StockLevel.LOW, 0, 0, 0, 4, "1531346878377-a5be20888e57", "Cahier ouvert sur un bureau", false, ProductStatus.PENDING, null),
                prod(now, "jus-orange-frais-pack-12", "Jus d’orange « 100 % pur » – pack 12 × 1 L", "boissons", "Oasis", "oasis-boissons", 156, "pack", 5, StockLevel.IN_STOCK, 0, 0, 0, 9, "1600271886742-f049cd451bba", "Verre de jus d’orange", false, ProductStatus.REJECTED,
                        "La mention « 100 % pur » doit être justifiée : ajoutez la fiche technique du produit.")
        );
        productRepository.saveAll(subs);
    }

    private List<Order> seedOrders(Instant now, List<Supplier> suppliers, List<User> users, List<Product> products) {
        Random random = new Random(2026);
        List<User> merchants = users.stream().filter(u -> u.getRole() == Role.MERCHANT).toList();
        List<Supplier> sellers = suppliers.stream()
                .filter(s -> products.stream().anyMatch(p -> p.getSupplierId().equals(s.getId())))
                .toList();
        Instant start = now.minus(Duration.ofDays(175));
        long spanMillis = Duration.between(start, now).toMillis();

        List<Order> created = new ArrayList<>();
        for (int i = 0; i < 40; i++) {
            double fraction = Math.pow(random.nextDouble(), 0.75);
            Instant createdAt = start.plusMillis((long) (spanMillis * fraction));
            Supplier supplier = sellers.get(random.nextInt(sellers.size()));
            User merchant = merchants.get(random.nextInt(merchants.size()));
            List<Product> offers = products.stream().filter(p -> p.getSupplierId().equals(supplier.getId())).toList();
            if (offers.isEmpty()) continue;

            YearMonth ym = YearMonth.from(createdAt.atZone(ZoneOffset.UTC));
            String orderId = String.format("CMD-%02d%02d-%04d", ym.getYear() % 100, ym.getMonthValue(), i + 1);
            OrderStatus status = pickStatus(random, Duration.between(createdAt, now).toDays());
            PaymentMethod payment = i % 3 == 0 ? PaymentMethod.TRANSFER : PaymentMethod.ON_DELIVERY;

            Order order = new Order(orderId, merchant.getId(), supplier.getId(), merchant.getCity(),
                    merchant.getDelivery(), payment, "", BigDecimal.ZERO, status, createdAt);
            Product p = offers.get(random.nextInt(offers.size()));
            int qty = p.getMinQuantity() * (1 + random.nextInt(4));
            BigDecimal unitPrice = PriceUtils.unitPriceFor(p, qty);
            BigDecimal lineTotal = PriceUtils.round2(unitPrice.multiply(BigDecimal.valueOf(qty)));
            order.addLine(new OrderItem(order, p.getId(), p.getName(), p.getUnit(), qty, unitPrice, lineTotal));
            order.setTotal(lineTotal);

            addPathHistory(order, createdAt, status, now);
            created.add(order);
        }

        // Showcase orders for the demo supplier (Derb Omar Distribution)
        List<Product> derbOffers = products.stream().filter(p -> SHOWCASE_SUPPLIER.equals(p.getSupplierId())).toList();
        Object[][] showcaseSpecs = {
                {3L, OrderStatus.PENDING, "u-m-01", 0, "Livraison le matin avant 11 h si possible."},
                {20L, OrderStatus.PENDING, "u-m-04", 1, ""},
                {30L, OrderStatus.ACCEPTED, "u-m-07", 2, ""}
        };
        int seq = created.size() + 1;
        for (Object[] spec : showcaseSpecs) {
            Instant createdAt = now.minus(Duration.ofHours((Long) spec[0]));
            OrderStatus status = (OrderStatus) spec[1];
            String merchantId = (String) spec[2];
            int offerIdx = (Integer) spec[3];
            String note = (String) spec[4];
            User merchant = users.stream().filter(u -> merchantId.equals(u.getId())).findFirst().orElse(merchants.get(0));
            YearMonth ym = YearMonth.from(createdAt.atZone(ZoneOffset.UTC));
            String orderId = String.format("CMD-%02d%02d-%04d", ym.getYear() % 100, ym.getMonthValue(), seq++);
            Order order = new Order(orderId, merchant.getId(), SHOWCASE_SUPPLIER, merchant.getCity(),
                    merchant.getDelivery(), PaymentMethod.ON_DELIVERY, note, BigDecimal.ZERO, status, createdAt);
            Product p = derbOffers.get(offerIdx % derbOffers.size());
            int qty = p.getMinQuantity() * 2;
            BigDecimal unitPrice = PriceUtils.unitPriceFor(p, qty);
            BigDecimal lineTotal = PriceUtils.round2(unitPrice.multiply(BigDecimal.valueOf(qty)));
            order.addLine(new OrderItem(order, p.getId(), p.getName(), p.getUnit(), qty, unitPrice, lineTotal));
            order.setTotal(lineTotal);
            addPathHistory(order, createdAt, status, now);
            created.add(order);
        }

        return orderRepository.saveAll(created);
    }

    private OrderStatus pickStatus(Random random, long ageDays) {
        int r = random.nextInt(100);
        if (ageDays < 5) {
            if (r < 50) return OrderStatus.PENDING;
            if (r < 80) return OrderStatus.ACCEPTED;
            return OrderStatus.PREPARING;
        }
        if (ageDays < 15) {
            if (r < 30) return OrderStatus.SHIPPED;
            if (r < 80) return OrderStatus.DELIVERED;
            return r < 90 ? OrderStatus.REFUSED : OrderStatus.CANCELLED;
        }
        if (r < 82) return OrderStatus.DELIVERED;
        if (r < 91) return OrderStatus.REFUSED;
        return OrderStatus.CANCELLED;
    }

    private void addPathHistory(Order order, Instant createdAt, OrderStatus finalStatus, Instant now) {
        List<OrderStatus> path = switch (finalStatus) {
            case PENDING -> List.of(OrderStatus.PENDING);
            case ACCEPTED -> List.of(OrderStatus.PENDING, OrderStatus.ACCEPTED);
            case PREPARING -> List.of(OrderStatus.PENDING, OrderStatus.ACCEPTED, OrderStatus.PREPARING);
            case SHIPPED -> List.of(OrderStatus.PENDING, OrderStatus.ACCEPTED, OrderStatus.PREPARING, OrderStatus.SHIPPED);
            case DELIVERED -> List.of(OrderStatus.PENDING, OrderStatus.ACCEPTED, OrderStatus.PREPARING, OrderStatus.SHIPPED, OrderStatus.DELIVERED);
            case REFUSED -> List.of(OrderStatus.PENDING, OrderStatus.REFUSED);
            case CANCELLED -> List.of(OrderStatus.PENDING, OrderStatus.ACCEPTED, OrderStatus.CANCELLED);
        };
        Instant at = createdAt;
        for (int i = 0; i < path.size(); i++) {
            if (i > 0) {
                Instant next = at.plus(Duration.ofHours(10));
                at = next.isAfter(now) ? now.minusSeconds(60) : next;
            }
            order.addHistory(new StatusHistoryEntry(path.get(i).name(), at, null, null));
        }
    }

    private void seedNotifications(Instant now, List<Supplier> suppliers, List<User> users) {
        List<Notification> notifs = new ArrayList<>();
        for (Supplier s : suppliers) {
            if (s.getStatus() == SupplierStatus.PENDING) {
                notifs.add(new Notification("n-req-" + s.getId(), NotificationService.ADMIN_INBOX,
                        NotificationType.SUPPLIER_REQUEST, "Nouvelle demande fournisseur",
                        s.getName() + " (" + s.getCity() + ") demande à vendre sur SoukPro.",
                        false, s.getId(), null, null, null, s.getCreatedAt()));
            }
        }
        notifs.add(new Notification("n-prod-argan", NotificationService.ADMIN_INBOX,
                NotificationType.PRODUCT_REVIEW, "Nouveau produit à valider",
                "Argania Cosmétiques propose « Huile d’argan alimentaire – carton 6 × 250 ml ».",
                false, null, "huile-argan-alimentaire-carton-6", null, null, daysAgo(now, 1)));
        notificationRepository.saveAll(notifs);
    }

    private void seedConversations(Instant now, List<Order> orders, List<Product> products, List<User> users) {
        List<Order> derbOrders = orders.stream()
                .filter(o -> SHOWCASE_SUPPLIER.equals(o.getSupplierId()) && o.getStatus() == OrderStatus.PENDING)
                .toList();
        if (derbOrders.isEmpty()) return;
        Order newOrder = derbOrders.get(0);
        Instant t1 = now.minus(Duration.ofHours(2));
        Conversation conv1 = new Conversation("conv-demo-order-new", ConversationType.ORDER, newOrder.getId(),
                SHOWCASE_SUPPLIER, newOrder.getMerchantId(), null, t1);
        conv1.addMessage(new Message("conv-demo-order-new-m1", conv1, MessageSenderType.MERCHANT,
                newOrder.getMerchantId(), "Bonjour, pouvez-vous livrer avant jeudi ? Notre stock est presque vide. Merci !", t1));
        conv1.setLastReadMerchantAt(t1);
        conversationRepository.save(conv1);

        notificationRepository.save(new Notification("n-conv-demo-order-new", "u-s-" + SHOWCASE_SUPPLIER,
                NotificationType.MESSAGE, "Message d’Épicerie Al Baraka",
                "Bonjour, pouvez-vous livrer avant jeudi ? Notre stock est presque vide. Merci !",
                false, null, null, newOrder.getId(), conv1.getId(), t1));

        Product firstDerbProduct = products.stream()
                .filter(p -> SHOWCASE_SUPPLIER.equals(p.getSupplierId()))
                .findFirst().orElse(null);
        if (firstDerbProduct != null) {
            Instant t2 = now.minus(Duration.ofHours(30));
            Conversation conv2 = new Conversation("conv-demo-inquiry", ConversationType.INQUIRY, null,
                    SHOWCASE_SUPPLIER, "u-m-03", firstDerbProduct.getId(), t2);
            conv2.addMessage(new Message("conv-demo-inquiry-m1", conv2, MessageSenderType.MERCHANT,
                    "u-m-03", "Bonjour, quel serait votre meilleur prix pour 50 " + TextUtils.pluralUnit(firstDerbProduct.getUnit())
                            + " ? Livrez-vous à Fès ?", t2));
            conv2.setLastReadMerchantAt(t2);
            conversationRepository.save(conv2);
        }
    }
}
