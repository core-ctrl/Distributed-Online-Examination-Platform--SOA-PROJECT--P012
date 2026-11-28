package com.soa.notification.config;

import jakarta.servlet.*;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import java.io.IOException;

@Component
@Order(Ordered.HIGHEST_PRECEDENCE)
public class InstanceInfoFilter implements Filter {

    @Value("${server.port:8087}")
    private String serverPort;

    @Value("${spring.application.name:NOTIFICATION-SERVICE}")
    private String applicationName;

    @Override
    public void doFilter(ServletRequest request, ServletResponse response, FilterChain chain)
            throws IOException, ServletException {
        if (response instanceof HttpServletResponse httpResponse) {
            httpResponse.setHeader("X-Served-By-Port", serverPort);
            httpResponse.setHeader("X-Served-By-Instance", applicationName + ":" + serverPort);
            httpResponse.setHeader("X-Load-Balancer", "Spring-Cloud-LoadBalancer");
        }
        chain.doFilter(request, response);
    }
}
