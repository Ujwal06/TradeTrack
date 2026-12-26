
package com.tradetrack.service;

import com.tradetrack.dto.AuthResponse;
import com.tradetrack.dto.LoginRequest;
import com.tradetrack.dto.RegisterRequest;
import com.tradetrack.entity.TradingAccount;
import com.tradetrack.entity.User;
import com.tradetrack.repository.UserRepository;
import com.tradetrack.repository.TradingAccountRepository;
import com.tradetrack.security.JwtService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.tradetrack.exception.DuplicateEmailException;
import com.tradetrack.exception.InvalidCredentialsException;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final TradingAccountRepository tradingAccountRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
            UserRepository userRepository,
            TradingAccountRepository tradingAccountRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {

        this.userRepository = userRepository;
        this.tradingAccountRepository = tradingAccountRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {

        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new DuplicateEmailException("Email already registered");
        }

        User user = new User();

        user.setName(request.getName());
        user.setEmail(request.getEmail());

        String hashedPassword =
                passwordEncoder.encode(request.getPassword());

        user.setPasswordHash(hashedPassword);

        // Save the new user
        User savedUser = userRepository.save(user);

        // Automatically create the default trading account
        TradingAccount defaultAccount = new TradingAccount();

        defaultAccount.setUser(savedUser);
        defaultAccount.setBrokerName("INDmoney");
        defaultAccount.setAccountName("Primary Trading Account");

        // Start with zero capital
        // These are also the entity's default values.
        defaultAccount.setIntradayCapital(java.math.BigDecimal.ZERO);
        defaultAccount.setSwingCapital(java.math.BigDecimal.ZERO);

        defaultAccount.setActive(true);

        tradingAccountRepository.save(defaultAccount);

        // Generate authentication token
        String token = jwtService.generateToken(
                savedUser.getId(),
                savedUser.getEmail()
        );

        return new AuthResponse(
                savedUser.getId(),
                savedUser.getName(),
                savedUser.getEmail(),
                token
        );
    }

    public AuthResponse login(LoginRequest request) {

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() ->
                        new InvalidCredentialsException(
                                "Invalid email or password"
                        ));

        if (!passwordEncoder.matches(
                request.getPassword(),
                user.getPasswordHash())) {

            throw new InvalidCredentialsException(
                    "Invalid email or password"
            );
        }

        if (!user.isActive()) {
            throw new IllegalArgumentException(
                    "User account is inactive"
            );
        }

        String token = jwtService.generateToken(
                user.getId(),
                user.getEmail()
        );

        return new AuthResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                token
        );
    }
}
