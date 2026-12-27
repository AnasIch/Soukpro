package ma.soukpro.api.util;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Comparator;
import java.util.List;
import ma.soukpro.api.entity.PriceRange;
import ma.soukpro.api.entity.Product;

/** Degressive volume pricing helpers matching frontend/src/utils/format.js and CDC §4.4. */
public final class PriceUtils {

    private static final BigDecimal TIER_3_FACTOR = new BigDecimal("0.96");
    private static final BigDecimal TIER_10_FACTOR = new BigDecimal("0.92");

    private PriceUtils() {}

    public static BigDecimal round2(BigDecimal value) {
        if (value == null) return BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        return value.setScale(2, RoundingMode.HALF_UP);
    }

    public static double round2Double(BigDecimal value) {
        return round2(value).doubleValue();
    }

    /** Rounds to the nearest 0.50 MAD (matching JS Math.round(value * 2) / 2). */
    public static BigDecimal roundHalfMad(BigDecimal value) {
        BigDecimal doubled = value.multiply(BigDecimal.valueOf(2));
        BigDecimal rounded = doubled.setScale(0, RoundingMode.HALF_UP);
        return rounded.divide(BigDecimal.valueOf(2), 2, RoundingMode.HALF_UP);
    }

    /** Default 3-tier degressive pricing for a product (1× base, 3× -4%, 10× -8%). */
    public static List<PriceRange> buildDefaultTiers(Product product) {
        int minQty = product.getMinQuantity();
        BigDecimal base = round2(product.getPrice());
        BigDecimal tier3Price = roundHalfMad(base.multiply(TIER_3_FACTOR));
        BigDecimal tier10Price = roundHalfMad(base.multiply(TIER_10_FACTOR));

        PriceRange r1 = new PriceRange(product, minQty, minQty * 3 - 1, base);
        PriceRange r2 = new PriceRange(product, minQty * 3, minQty * 10 - 1, tier3Price);
        PriceRange r3 = new PriceRange(product, minQty * 10, null, tier10Price);
        return List.of(r1, r2, r3);
    }

    /** Computes the unit price applicable to `quantity`, using stored non-overlapping price ranges. */
    public static BigDecimal unitPriceFor(Product product, int quantity) {
        List<PriceRange> ranges = product.getPriceRanges();
        if (ranges == null || ranges.isEmpty()) {
            BigDecimal base = round2(product.getPrice());
            int minQty = product.getMinQuantity();
            if (quantity >= minQty * 10) return roundHalfMad(base.multiply(TIER_10_FACTOR));
            if (quantity >= minQty * 3) return roundHalfMad(base.multiply(TIER_3_FACTOR));
            return base;
        }
        return ranges.stream()
                .sorted(Comparator.comparingInt(PriceRange::getMinQuantity))
                .filter(range -> quantity >= range.getMinQuantity()
                        && (range.getMaxQuantity() == null || quantity <= range.getMaxQuantity()))
                .map(PriceRange::getUnitPrice)
                .map(PriceUtils::round2)
                .findFirst()
                .orElseGet(() -> ranges.stream()
                        .sorted(Comparator.comparingInt(PriceRange::getMinQuantity))
                        .filter(range -> quantity >= range.getMinQuantity())
                        .reduce((first, second) -> second)
                        .map(PriceRange::getUnitPrice)
                        .map(PriceUtils::round2)
                        .orElse(round2(product.getPrice())));
    }
}
