import { describe, it, expect } from "vitest";
import { validateFileType, validateFileSize } from "./fileUtils";

describe("Document Upload Tests", () => {
  it("should validate PDF files", () => {
    const result = validateFileType("application/pdf", "document.pdf");
    expect(result.valid).toBe(true);
  });

  it("should validate JPG files", () => {
    const result = validateFileType("image/jpeg", "photo.jpg");
    expect(result.valid).toBe(true);
  });

  it("should validate PNG files", () => {
    const result = validateFileType("image/png", "image.png");
    expect(result.valid).toBe(true);
  });

  it("should reject unsupported file types", () => {
    const result = validateFileType("application/exe", "file.exe");
    expect(result.valid).toBe(false);
  });

  it("should validate file size under 10MB", () => {
    const fileSize = 5 * 1024 * 1024; // 5MB
    const result = validateFileSize(fileSize);
    expect(result.valid).toBe(true);
  });

  it("should reject files over 10MB", () => {
    const fileSize = 15 * 1024 * 1024; // 15MB
    const result = validateFileSize(fileSize);
    expect(result.valid).toBe(false);
  });

  it("should accept files exactly at 10MB limit", () => {
    const fileSize = 10 * 1024 * 1024; // 10MB
    const result = validateFileSize(fileSize);
    expect(result.valid).toBe(true);
  });

  it("should validate combined file type and size", () => {
    const typeValid = validateFileType("application/pdf", "document.pdf").valid;
    const sizeValid = validateFileSize(5 * 1024 * 1024).valid; // 5MB
    expect(typeValid && sizeValid).toBe(true);
  });

  it("should reject invalid type even with valid size", () => {
    const typeValid = validateFileType("application/exe", "file.exe").valid;
    const sizeValid = validateFileSize(1 * 1024 * 1024).valid; // 1MB
    expect(typeValid && sizeValid).toBe(false);
  });

  it("should reject valid type with oversized file", () => {
    const typeValid = validateFileType("application/pdf", "document.pdf").valid;
    const sizeValid = validateFileSize(15 * 1024 * 1024).valid; // 15MB
    expect(typeValid && sizeValid).toBe(false);
  });
});
