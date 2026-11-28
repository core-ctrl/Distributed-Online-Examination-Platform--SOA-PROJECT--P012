package com.soa.auth.config;

import com.soa.auth.model.Role;
import com.soa.auth.model.User;
import com.soa.auth.model.UserStatus;
import com.soa.auth.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Autowired
    public DataInitializer(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        try {
            // Seed Admin if not exists
            if (!userRepository.existsByEmail("admin@soa.com")) {
                User admin = User.builder()
                        .fullName("System Administrator")
                        .collegeId("ADM001")
                        .email("admin@soa.com")
                        .passwordHash(passwordEncoder.encode("admin123"))
                        .role(Role.ROLE_ADMIN)
                        .status(UserStatus.ACTIVE)
                        .department("Administration")
                        .createdAt(LocalDateTime.now())
                        .build();
                userRepository.save(admin);
                log.info(">>> Seeded default Admin user: admin@soa.com / admin123");
            }

            // Seed Demo Student if not exists
            if (!userRepository.existsByEmail("student@soa.com")) {
                User student = User.builder()
                        .fullName("Demo Student")
                        .collegeId("STU001")
                        .email("student@soa.com")
                        .passwordHash(passwordEncoder.encode("student123"))
                        .role(Role.ROLE_STUDENT)
                        .status(UserStatus.ACTIVE)
                        .department("CSE")
                        .year(3)
                        .section("A")
                        .createdAt(LocalDateTime.now())
                        .build();
                userRepository.save(student);
                log.info(">>> Seeded default Student user: student@soa.com / student123");
            }
        } catch (Exception e) {
            log.warn("Database initialization skipped or DB not reachable during startup: {}", e.getMessage());
        }
    }
}
