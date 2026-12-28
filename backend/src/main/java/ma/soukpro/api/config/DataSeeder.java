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
                new Category("vetements-mode", "vetements-mode", "Vêtements & Mode",
                        "Vestes, chemises, t-shirts et sweats en lots pour boutiques de prêt-à-porter.",
                        "Vestes, chemises, t-shirts et sweats en lots", "mode-accessoires", created),
                new Category("electronique-informatique", "electronique-informatique", "Électronique & Informatique",
                        "Ordinateurs portables, claviers, souris et casques pour revendeurs et entreprises.",
                        "Ordinateurs, claviers, souris et casques", "high-tech", created),
                new Category("telephonie-accessoires", "telephonie-accessoires", "Téléphonie & Accessoires",
                        "Smartphones, coques, chargeurs, écouteurs et montres connectées pour boutiques de téléphonie.",
                        "Smartphones, coques, chargeurs et écouteurs", "high-tech", created),
                new Category("maison-deco", "maison-deco", "Maison & Déco",
                        "Tapis, luminaires, vases, bougies et petit mobilier pour magasins de décoration.",
                        "Tapis, luminaires, vases, bougies et mobilier", "maison-beaute", created),
                new Category("beaute-soins", "beaute-soins", "Beauté & Soins",
                        "Huile d'argan, savons, shampooings, crèmes et maquillage, dont des fabricants marocains.",
                        "Huile d'argan, savons, crèmes et maquillage", "maison-beaute", created),
                new Category("accessoires-divers", "accessoires-divers", "Accessoires & Divers",
                        "Maroquinerie, montres, bijoux, casquettes et sacs pour boutiques et bazars.",
                        "Maroquinerie, montres, bijoux et sacs", "mode-accessoires", created),
                new Category("fournitures-professionnelles", "fournitures-professionnelles", "Fournitures Professionnelles",
                        "Mobilier et fournitures de bureau, emballages et entretien pour les professionnels.",
                        "Bureau, emballages et entretien pour les pros", "professionnel", created)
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
        list.add(approved(now, "modepro-maroc", "ModePro Maroc", "Marrakech", "Marrakech-Safi", 2009, "< 2 h", "accent", true, true, 4.8, 120,
                "Grossiste en prêt-à-porter homme et femme : vestes, chemises et sweats en lots pour boutiques.",
                "Abdelali Zitouni", "05 24 51 20 10", "Quartier industriel Sidi Ghanem, lot 84", "vetements-mode", 410, 408, null));
        list.add(approved(now, "techworld", "TechWorld", "Casablanca", "Casablanca-Settat", 2004, "< 1 h", "primary", true, true, 4.7, 98,
                "Importateur de matériel informatique et audio pour revendeurs, écoles et entreprises.",
                "Mounia Benkirane", "05 22 30 41 52", "12, rue de Dixmude, Derb Ghallef", "electronique-informatique", 400, 399, null));
        list.add(approved(now, "decomaison", "DécoMaison", "Rabat", "Rabat-Salé-Kénitra", 1998, "< 4 h", "success", true, true, 4.9, 75,
                "Tapis, vases, bougies et objets de décoration sélectionnés auprès d’artisans marocains.",
                "Driss Fassi Fihri", "05 37 63 74 85", "27, avenue Al Atlas, Agdal", "maison-deco", 380, 377, null));
        list.add(approved(now, "phonezone-distribution", "PhoneZone Distribution", "Tanger", "Tanger-Tétouan-Al Hoceïma", 2018, "< 6 h", "info", false, false, 4.2, 58,
                "Distributeur d’accessoires de téléphonie et d’objets connectés pour les boutiques du Nord.",
                "Samira Akhannouch", "05 39 94 05 16", "Zone franche Gzenaya, lot 8", "telephonie-accessoires", 350, 348, null));
        list.add(approved(now, "papeterie-al-qalam", "Papeterie Al Qalam", "Rabat", "Rabat-Salé-Kénitra", 2011, "< 2 h", "primary", true, false, 4.6, 241,
                "Grossiste en mobilier, fournitures de bureau et consommables pour les professionnels.",
                "Hassan Ouali", "05 37 72 83 94", "45, avenue Hassan II, Agdal", "fournitures-professionnelles", 330, 327, null));
        list.add(approved(now, "souss-textile", "Souss Textile", "Agadir", "Souss-Massa", 2015, "< 8 h", "success", false, false, 4.1, 37,
                "Atelier textile : t-shirts, sweats et mailles unis, en lots, pour boutiques et marquage.",
                "Brahim Aït Lahcen", "05 28 82 93 04", "Parc industriel Tassila, lot 112", "vetements-mode", 300, 298, null));
        list.add(approved(now, "atelier-du-gharb", "Atelier du Gharb", "Kénitra", "Rabat-Salé-Kénitra", 1986, "< 4 h", "accent", true, false, 4.5, 126,
                "Fabricant de petit mobilier, luminaires et linge de maison pour magasins et hôtels.",
                "Nabil Skalli", "05 37 37 48 59", "Zone industrielle Bir Rami, lot 3", "maison-deco", 270, 266, null));
        list.add(approved(now, "maroquinerie-bab-ftouh", "Maroquinerie Bab Ftouh", "Fès", "Fès-Meknès", 2007, "< 3 h", "info", true, false, 4.4, 172,
                "Maroquinerie de la médina de Fès : ceintures, portefeuilles, montres et bijoux fantaisie.",
                "Aïcha Bennis", "05 35 43 54 65", "Souk Bab Ftouh, local 27", "accessoires-divers", 230, 228, null));
        list.add(approved(now, "oasis-mobile", "Oasis Mobile", "Casablanca", "Casablanca-Settat", 2013, "< 2 h", "primary", true, false, 4.3, 154,
                "Smartphones, coques et écouteurs en gros, livraison sous 48 h dans le Grand Casablanca.",
                "Reda Lamrani", "05 22 66 77 88", "Zone industrielle Sidi Bernoussi, lot 40", "telephonie-accessoires", 180, 177, null));
        list.add(approved(now, "argania-cosmetiques", "Argania Cosmétiques", "Agadir", "Souss-Massa", 2016, "< 4 h", "accent", true, true, 4.7, 133,
                "Fabricant de cosmétiques à l'argan, en lots pour boutiques et parapharmacies.",
                "Latifa Oubaha", "05 28 21 32 43", "Coopérative Tamount, quartier industriel", "beaute-soins", 140, 136, null));
        list.add(approved(now, "karton-pro", "Karton Pro Emballage", "Oujda", "Oriental", 2019, "< 12 h", "info", false, false, 4.0, 22,
                "Fabricant de cartons, sacs kraft et emballages pour commerces et vente en ligne.",
                "Jamal Berrechid", "05 36 50 61 72", "Technopole de l’Oriental, lot 15", "fournitures-professionnelles", 110, 105, 21L));
        list.add(approved(now, SHOWCASE_SUPPLIER, "Derb Omar Distribution", "Casablanca", "Casablanca-Settat", 2001, "< 1 h", "success", true, false, 4.6, 302,
                "Grossiste multi-produits : mode, téléphonie, déco et accessoires, livraison partout au Maroc.",
                "Mustapha Kabbaj", "05 22 44 55 66", "87, rue Ibn Batouta, Derb Omar", "accessoires-divers", 95, 93, null));

        // Requests
        Supplier pending1 = new Supplier("bijoux-dar-hilal", "Bijoux Dar Hilal", "Rim Tahiri",
                "contact@bijoux-dar-hilal.demo.soukpro.ma", "05 39 71 82 93", "9, avenue Mohammed V",
                "Tétouan", "Tanger-Tétouan-Al Hoceïma",
                "Bijoux fantaisie, bracelets et boucles d’oreilles en lots pour boutiques et bazars.",
                "accessoires-divers", 2016, "< 24 h", "accent", false, false, 0, 0, SupplierStatus.PENDING, null, daysAgo(now, 2));
        pending1.addHistory(new StatusHistoryEntry("PENDING", daysAgo(now, 2), null, null));

        Supplier pending2 = new Supplier("nour-bureau-pro", "Nour Bureau Pro", "Adil Chafik",
                "contact@nour-bureau-pro.demo.soukpro.ma", "05 37 84 95 06", "Zone industrielle Hay Rahma, lot 21",
                "Salé", "Rabat-Salé-Kénitra",
                "Mobilier et fournitures de bureau pour commerces et petites entreprises.",
                "fournitures-professionnelles", 2019, "< 24 h", "info", false, false, 0, 0, SupplierStatus.PENDING, null, now);
        pending2.addHistory(new StatusHistoryEntry("PENDING", now, null, null));

        String rejectReason = "Registre de commerce illisible : merci de renvoyer un justificatif valide.";
        Supplier rejected = new Supplier("bazar-express-import", "Bazar Express Import", "Said Ouchen",
                "contact@bazar-express-import.demo.soukpro.ma", "05 36 33 44 55", "Boulevard des FAR, local 4",
                "Nador", "Oriental", "Objets de décoration importés, vendus au carton.",
                "maison-deco", 2022, "< 24 h", "danger", false, false, 0, 0, SupplierStatus.REJECTED, rejectReason, daysAgo(now, 34));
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
                prod(now, "veste-simili-cuir-femme", "Veste simili cuir femme – tailles S à XL", "vetements-mode", "ModePro", "modepro-maroc", 289, "pièce", 10, StockLevel.IN_STOCK, 4.8, 126, 940, 105, "1551028719-00167b16eac5", "Veste noire en simili cuir", true, ProductStatus.PUBLISHED, null),
                prod(now, "veste-bomber-terracotta", "Veste bomber légère – coloris terracotta", "vetements-mode", "ModePro", "modepro-maroc", 195, "pièce", 12, StockLevel.LOW, 4.6, 51, 310, 56, "1591047139829-d91aecb6caea", "Veste bomber terracotta sur cintre", false, ProductStatus.PUBLISHED, null),
                prod(now, "chemises-homme-lot-6", "Chemises homme – lot de 6", "vetements-mode", "ModePro", "modepro-maroc", 540, "lot", 4, StockLevel.IN_STOCK, 4.7, 64, 290, 68, "1602810318383-e386cc2a3ccf", "Trois chemises pliées sur un plateau en bois", false, ProductStatus.PUBLISHED, null),
                prod(now, "sweat-capuche-gris-lot-10", "Sweat à capuche gris – lot de 10", "vetements-mode", "ModePro", "modepro-maroc", 980, "lot", 2, StockLevel.IN_STOCK, 4.5, 39, 170, 40, "1556821840-3a63f95609a7", "Sweat à capuche gris porté de dos", false, ProductStatus.PUBLISHED, null),
                prod(now, "tshirts-unis-lot-20", "T-shirts unis coton – lot de 20", "vetements-mode", "Souss Textile", "souss-textile", 620, "lot", 3, StockLevel.IN_STOCK, 4.2, 58, 610, 147, "1562157873-818bc0726f68", "T-shirts unis pliés de plusieurs couleurs", false, ProductStatus.PUBLISHED, null),
                prod(now, "sweat-blanc-lot-10", "Sweat col rond blanc – lot de 10", "vetements-mode", "Souss Textile", "souss-textile", 750, "lot", 2, StockLevel.LOW, 4.0, 14, 240, 24, "1620799140408-edc6dcb6d633", "Sweat blanc à col rond posé à plat", false, ProductStatus.PUBLISHED, null),
                prod(now, "poncho-maille-ecru", "Poncho en maille écru – taille unique", "vetements-mode", "Souss Textile", "souss-textile", 110, "pièce", 10, StockLevel.IN_STOCK, 4.3, 22, 190, 84, "1434389677669-e08b4cac3105", "Poncho en maille écru sur cintre", false, ProductStatus.PUBLISHED, null),
                prod(now, "chemise-jean-pois", "Chemise en jean à pois – tailles S à L", "vetements-mode", "Derb Omar", SHOWCASE_SUPPLIER, 128, "pièce", 12, StockLevel.IN_STOCK, 4.3, 29, 205, 128, "1596755094514-f87e34085b2c", "Chemise en jean à petits pois", false, ProductStatus.PUBLISHED, null),
                prod(now, "tshirts-blancs-lot-50", "T-shirts blancs – lot de 50", "vetements-mode", "Derb Omar", SHOWCASE_SUPPLIER, 1250, "lot", 1, StockLevel.IN_STOCK, 4.5, 87, 760, 170, "1521572163474-6864f9cf17ab", "T-shirt blanc porté", false, ProductStatus.PUBLISHED, null),
                prod(now, "souris-sans-fil", "Souris sans fil – 2,4 GHz", "electronique-informatique", "TechWorld", "techworld", 92, "pièce", 20, StockLevel.LOW, 4.7, 203, 1480, 209, "1527864550417-7fd91fc51a46", "Souris sans fil grise", true, ProductStatus.PUBLISHED, null),
                prod(now, "casque-bluetooth-noir", "Casque Bluetooth pliable – noir", "electronique-informatique", "TechWorld", "techworld", 245, "pièce", 10, StockLevel.IN_STOCK, 4.6, 118, 820, 91, "1505740420928-5e560c06d30e", "Casque audio noir sur fond jaune", true, ProductStatus.PUBLISHED, null),
                prod(now, "ordinateur-portable-14", "Ordinateur portable 14 pouces – 8 Go / 256 Go", "electronique-informatique", "TechWorld", "techworld", 3890, "pièce", 3, StockLevel.IN_STOCK, 4.5, 64, 85, 33, "1496181133206-80ce9b88a853", "Ordinateur portable ouvert sur un bureau", false, ProductStatus.PUBLISHED, null),
                prod(now, "clavier-sans-fil-blanc", "Clavier sans fil compact – blanc", "electronique-informatique", "TechWorld", "techworld", 138, "pièce", 10, StockLevel.IN_STOCK, 4.4, 92, 540, 227, "1587829741301-dc798b83add3", "Clavier blanc sur un bureau en bois", false, ProductStatus.PUBLISHED, null),
                prod(now, "clavier-mecanique-retro", "Clavier mécanique rétro – format compact", "electronique-informatique", "TechWorld", "techworld", 420, "pièce", 5, StockLevel.IN_STOCK, 4.8, 33, 95, 27, "1625948515291-69613efd103f", "Clavier mécanique beige", false, ProductStatus.PUBLISHED, null),
                prod(now, "smartphone-6-5-pouces", "Smartphone 6,5 pouces – 128 Go double SIM", "telephonie-accessoires", "Oasis Mobile", "oasis-mobile", 1490, "pièce", 5, StockLevel.IN_STOCK, 4.4, 67, 520, 77, "1585060544812-6b45742d762f", "Smartphone à écran clair sur une table", false, ProductStatus.PUBLISHED, null),
                prod(now, "coque-carbone-lot-20", "Coque effet carbone – lot de 20", "telephonie-accessoires", "Oasis Mobile", "oasis-mobile", 360, "lot", 5, StockLevel.IN_STOCK, 4.1, 88, 1340, 245, "1601593346740-925612772716", "Téléphone dans une coque effet carbone", false, ProductStatus.PUBLISHED, null),
                prod(now, "coque-simili-cuir-lot-20", "Coque simili cuir – lot de 20", "telephonie-accessoires", "Oasis Mobile", "oasis-mobile", 440, "lot", 4, StockLevel.LOW, 4.3, 31, 260, 29, "1603313011101-320f26a4f6f6", "Coque noire en simili cuir texturé", false, ProductStatus.PUBLISHED, null),
                prod(now, "ecouteurs-sans-fil-lot-10", "Écouteurs sans fil avec boîtier – lot de 10", "telephonie-accessoires", "Oasis Mobile", "oasis-mobile", 890, "lot", 2, StockLevel.IN_STOCK, 4.5, 210, 2400, 187, "1590658268037-6bf12165a8df", "Trois paires d’écouteurs sans fil dans leur boîtier", true, ProductStatus.PUBLISHED, null),
                prod(now, "montre-connectee-blanche", "Montre connectée – bracelet blanc", "telephonie-accessoires", "PhoneZone", "phonezone-distribution", 265, "pièce", 10, StockLevel.IN_STOCK, 4.2, 48, 380, 65, "1523275335684-37898b6baf30", "Montre connectée à bracelet blanc", false, ProductStatus.PUBLISHED, null),
                prod(now, "chargeur-secteur-lot-20", "Chargeur secteur avec câble – lot de 20", "telephonie-accessoires", "PhoneZone", "phonezone-distribution", 780, "lot", 2, StockLevel.OUT, 3.9, 11, 70, 18, "1583863788434-e58a36330cf0", "Chargeur secteur blanc et son câble", false, ProductStatus.PUBLISHED, null),
                prod(now, "chargeurs-universels-carton-50", "Chargeurs universels – carton de 50", "telephonie-accessoires", "Derb Omar", SHOWCASE_SUPPLIER, 1650, "carton", 1, StockLevel.IN_STOCK, 4.4, 47, 830, 52, "1583863788434-e58a36330cf0", "Chargeur blanc avec câble enroulé", false, ProductStatus.PUBLISHED, null),
                prod(now, "tapis-traditionnel-160x230", "Tapis traditionnel – 160 × 230 cm", "maison-deco", "DécoMaison", "decomaison", 690, "pièce", 3, StockLevel.IN_STOCK, 4.9, 156, 390, 125, "1600166898405-da9535204843", "Tapis à motifs traditionnels roulé", true, ProductStatus.PUBLISHED, null),
                prod(now, "bougie-parfumee-carton-12", "Bougie parfumée en verre – carton de 12", "maison-deco", "DécoMaison", "decomaison", 420, "carton", 3, StockLevel.IN_STOCK, 4.7, 61, 540, 72, "1602874801007-bd458bb1b8b6", "Bougie allumée dans un verre", false, ProductStatus.PUBLISHED, null),
                prod(now, "vases-ceramique-lot-6", "Vases en céramique – lot de 6", "maison-deco", "DécoMaison", "decomaison", 510, "lot", 2, StockLevel.IN_STOCK, 4.8, 71, 210, 59, "1565193566173-7a0ee3dbe261", "Trois vases en céramique grise", false, ProductStatus.PUBLISHED, null),
                prod(now, "cadres-photo-assortis-lot-12", "Cadres photo assortis – lot de 12", "maison-deco", "DécoMaison", "decomaison", 360, "lot", 4, StockLevel.LOW, 4.4, 36, 300, 38, "1513519245088-0e12902e5a38", "Mur couvert de cadres assortis", false, ProductStatus.PUBLISHED, null),
                prod(now, "fauteuil-scandinave-jaune", "Fauteuil scandinave – tissu jaune", "maison-deco", "Atelier du Gharb", "atelier-du-gharb", 1290, "pièce", 2, StockLevel.OUT, 4.6, 132, 125, 234, "1586023492125-27b2c045efd7", "Fauteuil jaune dans un salon clair", true, ProductStatus.PUBLISHED, null),
                prod(now, "lampe-metal-grise", "Lampe en métal orientable – gris", "maison-deco", "Atelier du Gharb", "atelier-du-gharb", 215, "pièce", 6, StockLevel.IN_STOCK, 4.4, 27, 300, 117, "1507473885765-e6ed057f782c", "Lampe grise orientable", false, ProductStatus.PUBLISHED, null),
                prod(now, "oreiller-confort-lot-10", "Oreiller confort 50 × 70 cm – lot de 10", "maison-deco", "Atelier du Gharb", "atelier-du-gharb", 580, "lot", 2, StockLevel.IN_STOCK, 4.3, 40, 450, 162, "1584100936595-c0654b55a2e2", "Oreiller blanc sur fond jaune", false, ProductStatus.PUBLISHED, null),
                prod(now, "plante-pot-lot-12", "Plante grasse en pot – lot de 12", "maison-deco", "Derb Omar", SHOWCASE_SUPPLIER, 336, "lot", 2, StockLevel.OUT, 4.2, 23, 140, 263, "1485955900006-10f4d324d411", "Plante grasse dans un pot vert d’eau", false, ProductStatus.PUBLISHED, null),
                prod(now, "huile-argan-cosmetique-carton-24", "Huile d'argan cosmétique – carton 24 × 100 ml", "beaute-soins", "Argania", "argania-cosmetiques", 1150, "carton", 1, StockLevel.IN_STOCK, 4.8, 58, 85, 100, "1608571423902-eed4a5ad8108", "Flacon d'huile ambrée", true, ProductStatus.PUBLISHED, null),
                prod(now, "coffret-soins-naturels-lot-6", "Coffret de soins naturels – lot de 6", "beaute-soins", "Argania", "argania-cosmetiques", 870, "lot", 2, StockLevel.IN_STOCK, 4.7, 44, 120, 154, "1612817288484-6f916006741a", "Flacons de soins et galets", false, ProductStatus.PUBLISHED, null),
                prod(now, "shampooing-carton-12", "Shampooing doux – carton 12 × 1 L", "beaute-soins", "Argania", "argania-cosmetiques", 264, "carton", 3, StockLevel.LOW, 4.3, 18, 110, 44, "1631729371254-42c2892f0e6e", "Flacons blancs de shampooing", false, ProductStatus.PUBLISHED, null),
                prod(now, "creme-hydratante-carton-24", "Crème hydratante – carton 24 × 250 ml", "beaute-soins", "Argania", "argania-cosmetiques", 456, "carton", 2, StockLevel.IN_STOCK, 4.5, 24, 75, 26, "1620916566398-39f1143ab7be", "Tube de crème sur un drap blanc", false, ProductStatus.PUBLISHED, null),
                prod(now, "savons-artisanaux-lot-48", "Savons artisanaux à la lavande – lot de 48", "beaute-soins", "Derb Omar", SHOWCASE_SUPPLIER, 432, "lot", 2, StockLevel.IN_STOCK, 4.6, 63, 280, 221, "1600857544200-b2f666a9a2ec", "Savons artisanaux et lavande", false, ProductStatus.PUBLISHED, null),
                prod(now, "kit-maquillage-lot-12", "Kit maquillage complet – lot de 12", "beaute-soins", "Derb Omar", SHOWCASE_SUPPLIER, 960, "lot", 1, StockLevel.LOW, 4.1, 19, 160, 314, "1596462502278-27bfdc403348", "Pinceaux, rouge à lèvres et poudres", false, ProductStatus.PUBLISHED, null),
                prod(now, "ceinture-cuir-marron", "Ceinture en cuir – marron", "accessoires-divers", "Bab Ftouh", "maroquinerie-bab-ftouh", 85, "pièce", 10, StockLevel.IN_STOCK, 4.6, 97, 700, 120, "1624222247344-550fb60583dc", "Ceinture en cuir marron", false, ProductStatus.PUBLISHED, null),
                prod(now, "portefeuille-cuir-homme", "Portefeuille en cuir homme – marron", "accessoires-divers", "Bab Ftouh", "maroquinerie-bab-ftouh", 120, "pièce", 10, StockLevel.IN_STOCK, 4.9, 74, 450, 110, "1627123424574-724758594e93", "Portefeuille en cuir marron", true, ProductStatus.PUBLISHED, null),
                prod(now, "montre-bracelet-cuir", "Montre à bracelet cuir – cadran blanc", "accessoires-divers", "Bab Ftouh", "maroquinerie-bab-ftouh", 175, "pièce", 8, StockLevel.LOW, 4.5, 41, 260, 36, "1524592094714-0f0654e20314", "Montre à cadran blanc tenue en main", false, ProductStatus.PUBLISHED, null),
                prod(now, "collier-perles-lot-10", "Collier de perles fantaisie – lot de 10", "accessoires-divers", "Bab Ftouh", "maroquinerie-bab-ftouh", 390, "lot", 2, StockLevel.IN_STOCK, 4.4, 28, 150, 179, "1515562141207-7a88fb7ce338", "Collier de perles dans son écrin", false, ProductStatus.PUBLISHED, null),
                prod(now, "casquettes-grises-lot-24", "Casquettes en coton gris – lot de 24", "accessoires-divers", "Derb Omar", SHOWCASE_SUPPLIER, 600, "lot", 2, StockLevel.IN_STOCK, 4.3, 45, 680, 289, "1521369909029-2afed882baee", "Casquette grise en coton", false, ProductStatus.PUBLISHED, null),
                prod(now, "sac-dos-bleu-marine", "Sac à dos bleu marine – 20 L", "accessoires-divers", "Derb Omar", SHOWCASE_SUPPLIER, 145, "pièce", 10, StockLevel.IN_STOCK, 4.2, 34, 480, 146, "1553062407-98eeb64c6a62", "Sac à dos bleu marine", false, ProductStatus.PUBLISHED, null),
                prod(now, "chaise-bureau-pivotante", "Chaise de bureau pivotante – tissu beige", "fournitures-professionnelles", "Al Qalam", "papeterie-al-qalam", 740, "pièce", 2, StockLevel.IN_STOCK, 4.5, 57, 130, 113, "1580480055273-228ff5388ef8", "Chaise de bureau beige", false, ProductStatus.PUBLISHED, null),
                prod(now, "cahiers-96-pages-lot-50", "Cahiers 96 pages – lot de 50", "fournitures-professionnelles", "Al Qalam", "papeterie-al-qalam", 180, "lot", 5, StockLevel.IN_STOCK, 4.6, 144, 1020, 132, "1531346878377-a5be20888e57", "Cahier à spirale ouvert et stylo", false, ProductStatus.PUBLISHED, null),
                prod(now, "stylos-bille-bleus-boite-50", "Stylos bille bleus – boîte de 50", "fournitures-professionnelles", "Al Qalam", "papeterie-al-qalam", 62, "boîte", 10, StockLevel.IN_STOCK, 4.4, 96, 1500, 151, "1585336261022-680e295ce3fe", "Stylo bille sur fond bleu", false, ProductStatus.PUBLISHED, null),
                prod(now, "crayons-couleur-boite-12-lot-24", "Crayons de couleur – 24 boîtes de 12", "fournitures-professionnelles", "Al Qalam", "papeterie-al-qalam", 210, "lot", 4, StockLevel.IN_STOCK, 4.5, 21, 220, 195, "1513542789411-b6a5d4f31634", "Crayons de couleur alignés", false, ProductStatus.PUBLISHED, null),
                prod(now, "boites-kraft-lot-100", "Boîtes kraft pliables – lot de 100", "fournitures-professionnelles", "Karton Pro", "karton-pro", 240, "lot", 3, StockLevel.IN_STOCK, 4.1, 17, 140, 62, "1607166452427-7e4477079cb9", "Boîte en carton kraft", false, ProductStatus.PUBLISHED, null),
                prod(now, "sacs-kraft-anses-lot-250", "Sacs kraft avec anses – lot de 250", "fournitures-professionnelles", "Karton Pro", "karton-pro", 315, "lot", 2, StockLevel.IN_STOCK, 4.2, 23, 190, 36, "1544816155-12df9643f363", "Sac en papier kraft avec anses", false, ProductStatus.PUBLISHED, null),
                prod(now, "gants-nitrile-boite-100", "Gants nitrile bleus – boîte de 100", "fournitures-professionnelles", "Derb Omar", SHOWCASE_SUPPLIER, 54, "boîte", 20, StockLevel.LOW, 4.4, 80, 830, 138, "1585421514738-01798e348b17", "Mains en gants nitrile bleus", false, ProductStatus.PUBLISHED, null),
                prod(now, "nettoyant-multi-surfaces-5l", "Nettoyant multi-surfaces – bidon 5 L", "fournitures-professionnelles", "Al Qalam", "papeterie-al-qalam", 75, "bidon", 12, StockLevel.LOW, 4.1, 39, 410, 81, "1563453392212-326f5e854473", "Pulvérisateur de nettoyant jaune", false, ProductStatus.PUBLISHED, null)
        );
        return productRepository.saveAll(list);
    }

    private void seedSubmittedProducts(Instant now) {
        List<Product> subs = List.of(
                prod(now, "huile-argan-visage-carton-6", "Huile d’argan visage – carton 6 × 250 ml", "beaute-soins", "Argania", "argania-cosmetiques", 540, "carton", 2, StockLevel.IN_STOCK, 0, 0, 0, 1, "1608571423902-eed4a5ad8108", "Flacon d’huile ambrée", false, ProductStatus.PENDING, null),
                prod(now, "clavier-bluetooth-compact", "Clavier Bluetooth compact – multi-appareils", "electronique-informatique", "TechWorld", "techworld", 165, "pièce", 10, StockLevel.IN_STOCK, 0, 0, 0, 2, "1587829741301-dc798b83add3", "Clavier blanc sur un bureau", false, ProductStatus.PENDING, null),
                prod(now, "cahier-96-pages-lot-50", "Cahier 96 pages grands carreaux – lot de 50", "fournitures-professionnelles", "Al Qalam", "papeterie-al-qalam", 210, "lot", 3, StockLevel.LOW, 0, 0, 0, 4, "1531346878377-a5be20888e57", "Cahier ouvert sur un bureau", false, ProductStatus.PENDING, null),
                prod(now, "coque-antichoc-lot-20", "Coque « certifiée antichoc » – lot de 20", "telephonie-accessoires", "Oasis Mobile", "oasis-mobile", 480, "lot", 3, StockLevel.IN_STOCK, 0, 0, 0, 9, "1603313011101-320f26a4f6f6", "Coque noire texturée", false, ProductStatus.REJECTED, 
                        "La mention « certifiée antichoc » doit être justifiée : ajoutez le certificat du produit.")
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
                "Argania Cosmétiques propose « Huile d’argan visage – carton 6 × 250 ml ».",
                false, null, "huile-argan-visage-carton-6", null, null, daysAgo(now, 1)));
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
