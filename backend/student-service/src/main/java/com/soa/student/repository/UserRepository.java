package com.soa.student.repository;

import com.soa.student.model.User;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface UserRepository extends MongoRepository<User, String> {
    List<User> findByStatus(String status);
    List<User> findByRole(String role);
}
