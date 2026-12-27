package ma.soukpro.api.config;

import org.springframework.context.annotation.Configuration;

/**
 * Web MVC configuration placeholder.
 * CORS is centralized in {@link ma.soukpro.api.security.SecurityConfig} so Spring Security
 * handles preflight OPTIONS requests consistently with credentials enabled.
 */
@Configuration
public class WebConfig {}
