import sharp from "sharp";

/**
 * Supported file types for document uploads
 */
export const SUPPORTED_FILE_TYPES = {
  PDF: "application/pdf",
  JPG: "image/jpeg",
  PNG: "image/png",
};

/**
 * File type extensions
 */
export const SUPPORTED_EXTENSIONS = [".pdf", ".jpg", ".jpeg", ".png"];

/**
 * Maximum file size: 10MB
 */
export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

/**
 * Maximum compressed image size: 5MB
 */
export const MAX_COMPRESSED_SIZE = 5 * 1024 * 1024; // 5MB

/**
 * Validate file type
 */
export function validateFileType(
  mimeType: string,
  fileName: string
): { valid: boolean; error?: string } {
  // Check MIME type
  const validMimeTypes = Object.values(SUPPORTED_FILE_TYPES);
  if (!validMimeTypes.includes(mimeType)) {
    return {
      valid: false,
      error: `Invalid file type. Supported types: PDF, JPG, PNG`,
    };
  }

  // Check file extension
  const extension = fileName.substring(fileName.lastIndexOf(".")).toLowerCase();
  if (!SUPPORTED_EXTENSIONS.includes(extension)) {
    return {
      valid: false,
      error: `Invalid file extension. Supported: ${SUPPORTED_EXTENSIONS.join(", ")}`,
    };
  }

  return { valid: true };
}

/**
 * Validate file size
 */
export function validateFileSize(
  fileSize: number,
  maxSize: number = MAX_FILE_SIZE
): { valid: boolean; error?: string } {
  if (fileSize > maxSize) {
    const maxSizeMB = maxSize / (1024 * 1024);
    return {
      valid: false,
      error: `File size exceeds maximum of ${maxSizeMB}MB`,
    };
  }

  return { valid: true };
}

/**
 * Compress image file
 * Reduces file size while maintaining quality
 */
export async function compressImage(
  fileBuffer: Buffer,
  mimeType: string
): Promise<{ buffer: Buffer; size: number; error?: string }> {
  try {
    // Only compress image files
    if (mimeType === SUPPORTED_FILE_TYPES.PDF) {
      return { buffer: fileBuffer, size: fileBuffer.length };
    }

    // Compress image using sharp
    let compressed = sharp(fileBuffer);

    // Convert to appropriate format
    if (mimeType === SUPPORTED_FILE_TYPES.JPG) {
      compressed = compressed.jpeg({ quality: 80, progressive: true });
    } else if (mimeType === SUPPORTED_FILE_TYPES.PNG) {
      compressed = compressed.png({ compressionLevel: 9 });
    }

    const compressedBuffer = await compressed.toBuffer();

    // Check if compression was effective
    if (compressedBuffer.length > fileBuffer.length) {
      // If compressed is larger, return original
      return { buffer: fileBuffer, size: fileBuffer.length };
    }

    return { buffer: compressedBuffer, size: compressedBuffer.length };
  } catch (error) {
    return {
      buffer: fileBuffer,
      size: fileBuffer.length,
      error: `Compression failed: ${error instanceof Error ? error.message : "Unknown error"}`,
    };
  }
}

/**
 * Validate and compress file
 * Returns validation result and compressed buffer if image
 */
export async function validateAndCompressFile(
  fileBuffer: Buffer,
  fileName: string,
  mimeType: string
): Promise<{
  valid: boolean;
  error?: string;
  buffer?: Buffer;
  size?: number;
  compressionRatio?: number;
}> {
  // Validate file type
  const typeValidation = validateFileType(mimeType, fileName);
  if (!typeValidation.valid) {
    return { valid: false, error: typeValidation.error };
  }

  // Validate file size
  const sizeValidation = validateFileSize(fileBuffer.length);
  if (!sizeValidation.valid) {
    return { valid: false, error: sizeValidation.error };
  }

  // Compress if image
  const originalSize = fileBuffer.length;
  const compressed = await compressImage(fileBuffer, mimeType);

  if (compressed.error) {
    return {
      valid: false,
      error: compressed.error,
    };
  }

  // Validate compressed size
  const compressedSizeValidation = validateFileSize(
    compressed.size,
    MAX_COMPRESSED_SIZE
  );
  if (!compressedSizeValidation.valid) {
    return { valid: false, error: compressedSizeValidation.error };
  }

  const compressionRatio =
    ((originalSize - compressed.size) / originalSize) * 100;

  return {
    valid: true,
    buffer: compressed.buffer,
    size: compressed.size,
    compressionRatio: Math.round(compressionRatio * 10) / 10,
  };
}

/**
 * Get file size in human-readable format
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 Bytes";

  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
}

/**
 * Get document type from file extension
 */
export function getDocumentType(
  fileName: string
): "id_card" | "license" | "certification" | "other" {
  const lowerName = fileName.toLowerCase();

  if (lowerName.includes("id") || lowerName.includes("identity")) {
    return "id_card";
  }
  if (lowerName.includes("license")) {
    return "license";
  }
  if (
    lowerName.includes("cert") ||
    lowerName.includes("credential") ||
    lowerName.includes("qualification")
  ) {
    return "certification";
  }

  return "other";
}
