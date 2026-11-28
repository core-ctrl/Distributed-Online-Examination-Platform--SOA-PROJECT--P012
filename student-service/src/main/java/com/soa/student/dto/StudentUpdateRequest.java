package com.soa.student.dto;

public class StudentUpdateRequest {
    private String fullName;
    private String department;
    private Integer year;
    private String section;
    private String status;

    public StudentUpdateRequest() {
    }

    public StudentUpdateRequest(String fullName, String department, Integer year, String section, String status) {
        this.fullName = fullName;
        this.department = department;
        this.year = year;
        this.section = section;
        this.status = status;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getDepartment() {
        return department;
    }

    public void setDepartment(String department) {
        this.department = department;
    }

    public Integer getYear() {
        return year;
    }

    public void setYear(Integer year) {
        this.year = year;
    }

    public String getSection() {
        return section;
    }

    public void setSection(String section) {
        this.section = section;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
