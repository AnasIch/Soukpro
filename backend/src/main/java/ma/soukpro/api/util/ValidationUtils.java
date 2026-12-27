package ma.soukpro.api.util;

import java.util.regex.Pattern;

/** Validation helpers matching frontend/src/utils/validation.js. */
public final class ValidationUtils {

    private static final Pattern EMAIL = Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$");
    private static final Pattern PHONE_MA = Pattern.compile("^(?:\\+212|00212|0)[5-7]\\d{8}$");
    private static final Pattern HAS_LETTER = Pattern.compile("[A-Za-z]");
    private static final Pattern HAS_DIGIT = Pattern.compile("\\d");
    private static final Pattern DATA_IMAGE = Pattern.compile("^data:image/(jpeg|png|webp);base64,");

    public static final int PHOTO_MAX_LENGTH = 600_000;
    public static final int CART_MAX_QUANTITY = 100_000;
    public static final int ORDER_NOTE_MAX = 500;
    public static final int MESSAGE_MAX = 2_000;
    public static final int CONTACT_MESSAGE_MAX = 2_000;

    private ValidationUtils() {}

    public static boolean isEmail(String value) {
        return value != null && EMAIL.matcher(value.trim()).matches();
    }

    public static boolean isMoroccanPhone(String value) {
        if (value == null) return false;
        String cleaned = value.replaceAll("[\\s.-]", "");
        return PHONE_MA.matcher(cleaned).matches();
    }

    public static boolean isStrongPassword(String value) {
        return value != null && value.length() >= 8 && HAS_LETTER.matcher(value).find() && HAS_DIGIT.matcher(value).find();
    }

    public static boolean isValidDataImagePrefix(String value) {
        return value != null && DATA_IMAGE.matcher(value).find();
    }
}
