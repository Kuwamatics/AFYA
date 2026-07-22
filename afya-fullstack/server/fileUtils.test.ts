import { describe, it, expect } from "vitest";
import {
  validateFileType,
  validateFileSize,
  formatFileSize,
  getDocumentType,
  SUPPORTED_FILE_TYPES,
  MAX_FILE_SIZE,
} from "./fileUtils";

describe("File Utilities", () => {
  describe("validateFileType", () => {
    it("should accept PDF files", () => {
      const result = validateFileType(SUPPORTED_FILE_TYPES.PDF, "document.pdf");
      expect(result.valid).toBe(true);
    });

    it("should accept JPG files", () => {
      const result = validateFileType(SUPPORTED_FILE_TYPES.JPG, "photo.jpg");
      expect(result.valid).toBe(true);
    });

    it("should accept PNG files", () => {
      const result = validateFileType(SUPPORTED_FILE_TYPES.PNG, "image.png");
      expect(result.valid).toBe(true);
    });

    it("should reject invalid MIME types", () => {
      const result = validateFileType("application/zip", "file.zip");
      expect(result.valid).toBe(false);
      expect(result.error).toBeDefined();
    });

    it("should reject invalid extensions", () => {
      const result = validateFileType(SUPPORTED_FILE_TYPES.PDF, "document.doc");
      expect(result.valid).toBe(false);
      expect(result.error).toBeDefined();
    });

    it("should handle case-insensitive extensions", () => {
      const result = validateFileType(SUPPORTED_FILE_TYPES.JPG, "photo.JPG");
      expect(result.valid).toBe(true);
    });
  });

  describe("validateFileSize", () => {
    it("should accept files under max size", () => {
      const result = validateFileSize(5 * 1024 * 1024); // 5MB
      expect(result.valid).toBe(true);
    });

    it("should reject files over max size", () => {
      const result = validateFileSize(15 * 1024 * 1024); // 15MB
      expect(result.valid).toBe(false);
      expect(result.error).toBeDefined();
    });

    it("should accept files at max size", () => {
      const result = validateFileSize(MAX_FILE_SIZE);
      expect(result.valid).toBe(true);
    });

    it("should accept empty files", () => {
      const result = validateFileSize(0);
      expect(result.valid).toBe(true);
    });

    it("should support custom max size", () => {
      const customMax = 5 * 1024 * 1024; // 5MB
      const result = validateFileSize(6 * 1024 * 1024, customMax);
      expect(result.valid).toBe(false);
    });
  });

  describe("formatFileSize", () => {
    it("should format bytes correctly", () => {
      expect(formatFileSize(0)).toBe("0 Bytes");
      expect(formatFileSize(1024)).toBe("1 KB");
      expect(formatFileSize(1024 * 1024)).toBe("1 MB");
    });

    it("should handle large files", () => {
      const result = formatFileSize(5 * 1024 * 1024);
      expect(result).toContain("MB");
    });

    it("should round to 2 decimal places", () => {
      const result = formatFileSize(1536); // 1.5 KB
      expect(result).toMatch(/1\.5 KB/);
    });
  });

  describe("getDocumentType", () => {
    it("should identify ID card documents", () => {
      expect(getDocumentType("id_card.pdf")).toBe("id_card");
      expect(getDocumentType("identity_verification.jpg")).toBe("id_card");
    });

    it("should identify license documents", () => {
      expect(getDocumentType("license.pdf")).toBe("license");
      expect(getDocumentType("medical_license.png")).toBe("license");
    });

    it("should identify certification documents", () => {
      expect(getDocumentType("certification.pdf")).toBe("certification");
      expect(getDocumentType("credentials.jpg")).toBe("certification");
      expect(getDocumentType("qualification.png")).toBe("certification");
    });

    it("should default to other for unknown types", () => {
      expect(getDocumentType("document.pdf")).toBe("other");
      expect(getDocumentType("file.jpg")).toBe("other");
    });

    it("should be case-insensitive", () => {
      expect(getDocumentType("ID_CARD.pdf")).toBe("id_card");
      expect(getDocumentType("LICENSE.jpg")).toBe("license");
    });
  });

  describe("Supported file types", () => {
    it("should have PDF MIME type", () => {
      expect(SUPPORTED_FILE_TYPES.PDF).toBe("application/pdf");
    });

    it("should have JPG MIME type", () => {
      expect(SUPPORTED_FILE_TYPES.JPG).toBe("image/jpeg");
    });

    it("should have PNG MIME type", () => {
      expect(SUPPORTED_FILE_TYPES.PNG).toBe("image/png");
    });
  });
});
