package ma.soukpro.api;

import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

@SpringBootTest
@ActiveProfiles("test")
class SoukProApplicationTests {

    @Autowired
    private WebApplicationContext context;

    private MockMvc mvc;

    @BeforeEach
    void setUp() {
        mvc = MockMvcBuilders.webAppContextSetup(context)
                .apply(springSecurity())
                .build();
    }

    private MockHttpSession loginAs(String identifier, String password) throws Exception {
        MvcResult result = mvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"identifier\":\"" + identifier + "\",\"password\":\"" + password + "\"}"))
                .andExpect(status().isOk())
                .andReturn();
        return (MockHttpSession) result.getRequest().getSession(false);
    }

    @Test
    void healthAndCorsWork() throws Exception {
        mvc.perform(get("/api/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"));

        mvc.perform(options("/api/health")
                        .header("Origin", "http://localhost:3000")
                        .header("Access-Control-Request-Method", "GET"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:3000"));
    }

    @Test
    void publicCatalogueHidesPendingProductsAndSuspendedSuppliers() throws Exception {
        mvc.perform(get("/api/products"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.id == 'huile-olive-extra-vierge-5l')]").exists())
                // Pending product must NOT be public
                .andExpect(jsonPath("$[?(@.id == 'huile-argan-alimentaire-carton-6')]").isEmpty())
                // Suspended supplier's product must NOT be public
                .andExpect(jsonPath("$[?(@.id == 'boites-kraft-lot-100')]").isEmpty());
    }

    @Test
    void roleAccessControlsAreEnforcedServerSide() throws Exception {
        mvc.perform(get("/api/admin/users"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("unauthorized"));

        MockHttpSession merchantSession = loginAs("demo@soukpro.ma", "Demo2026!");
        mvc.perform(get("/api/admin/users").session(merchantSession))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("forbidden"));
        mvc.perform(get("/api/supplier/products").session(merchantSession))
                .andExpect(status().isForbidden());

        MockHttpSession adminSession = loginAs("admin@soukpro.ma", "Admin2026!");
        mvc.perform(get("/api/admin/stats/dashboard").session(adminSession))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.kpis.suppliers.value").isNumber());
        // Admin has no access to supplier/merchant messaging
        mvc.perform(get("/api/messages/conversations").session(adminSession))
                .andExpect(status().isForbidden());
    }

    @Test
    void suspendedMerchantCannotLogin() throws Exception {
        mvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"identifier\":\"commercant15@demo.soukpro.ma\",\"password\":\"Demo2026!\"}"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("account_suspended"));
    }

    @Test
    void multiSupplierCheckoutSplitsOrdersAndRecalculatesDegressivePrice() throws Exception {
        MockHttpSession merchantSession = loginAs("demo@soukpro.ma", "Demo2026!");

        // Product 1: huilerie-zitoun, price 289, minQty 10 -> qty 30 (3x min) => -4% = 277.50 MAD
        // Product 2: comptoir-atay, price 92, minQty 20 -> qty 20 (1x min) => 92.00 MAD
        String payload = """
                {
                  "items": [
                    { "productId": "huile-olive-extra-vierge-5l", "quantity": 30 },
                    { "productId": "the-vert-gunpowder-1kg", "quantity": 20 }
                  ],
                  "delivery": {
                    "address": "42 boulevard d'Anfa",
                    "city": "Casablanca",
                    "phone": "06 12 34 56 78"
                  },
                  "payment": "ON_DELIVERY",
                  "note": "Test multi-fournisseurs"
                }
                """;

        mvc.perform(post("/api/orders/checkout")
                        .session(merchantSession)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.orders.length()").value(2))
                // 30 * 277.50 + 20 * 92.00 = 8325 + 1840 = 10165.0
                .andExpect(jsonPath("$.total").value(10165.0));
    }

    @Test
    void supplierCannotEditAnotherSuppliersProduct() throws Exception {
        MockHttpSession supplierSession = loginAs("contact@derb-omar-distribution.demo.soukpro.ma", "Demo2026!");
        String updateBody = """
                {
                  "name": "Tentative modification",
                  "category": "huiles-condiments",
                  "brand": "Test",
                  "unit": "bidon",
                  "price": 10,
                  "minQuantity": 1,
                  "stock": "in_stock",
                  "photo": "1474979266404-7eaacbcd87c5"
                }
                """;
        mvc.perform(put("/api/supplier/products/huile-olive-extra-vierge-5l")
                        .session(supplierSession)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(updateBody))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("not_found"));
    }

    @Test
    void supplierRegistrationApprovalAndProductWorkflow() throws Exception {
        String registerPayload = """
                {
                  "role": "fournisseur",
                  "values": {
                    "companyName": "Atlas Test SARL",
                    "contactName": "Amine Test",
                    "email": "atlas.test@soukpro.ma",
                    "phone": "05 22 99 88 77",
                    "address": "Zone industrielle 10",
                    "city": "Casablanca",
                    "businessCategory": "boissons",
                    "description": "Grossiste test",
                    "password": "Password123!"
                  }
                }
                """;
        mvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(registerPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.user.supplierStatus").value("PENDING"));

        // Pending supplier cannot create products yet (RG02)
        MockHttpSession newSupplierSession = loginAs("atlas.test@soukpro.ma", "Password123!");
        String productPayload = """
                {
                  "name": "Eau Test 1L",
                  "category": "boissons",
                  "brand": "Atlas",
                  "unit": "pack",
                  "price": 25,
                  "minQuantity": 5,
                  "stock": "in_stock",
                  "photo": "1523362628745-0c100150b504"
                }
                """;
        mvc.perform(post("/api/supplier/products")
                        .session(newSupplierSession)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(productPayload))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("supplier_not_approved"));

        // Admin approves supplier
        MockHttpSession adminSession = loginAs("admin@soukpro.ma", "Admin2026!");
        mvc.perform(patch("/api/admin/suppliers/atlas-test-sarl/approve").session(adminSession))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("APPROVED"));

        // Now supplier can propose product (starts PENDING)
        mvc.perform(post("/api/supplier/products")
                        .session(newSupplierSession)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(productPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("PENDING"));

        // Admin approves product -> now visible on public catalogue
        mvc.perform(patch("/api/admin/products/eau-test-1l/approve").session(adminSession))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("PUBLISHED"))
                .andExpect(jsonPath("$.visible").value(true));

        mvc.perform(get("/api/products/eau-test-1l"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Eau Test 1L"));
    }

    @Test
    void categoryRulesAndDuplicateCheck() throws Exception {
        MockHttpSession adminSession = loginAs("admin@soukpro.ma", "Admin2026!");
        mvc.perform(post("/api/admin/categories")
                        .session(adminSession)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"epices & conserves\",\"description\":\"Doublon\",\"groupe\":\"alimentation\"}"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("duplicate_name"));

        mvc.perform(delete("/api/admin/categories/boissons").session(adminSession))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("category_has_products"));
    }
}
