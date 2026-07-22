/**
 * Format provider name as "FirstName L." (e.g., "John D.")
 */
export function formatProviderName(fullName: string | null | undefined): string {
  if (!fullName) return "Provider";
  
  const parts = fullName.trim().split(/\s+/);
  if (parts.length === 0) return "Provider";
  
  const firstName = parts[0];
  const lastNameInitial = parts.length > 1 ? parts[parts.length - 1][0].toUpperCase() : "";
  
  return lastNameInitial ? `${firstName} ${lastNameInitial}.` : firstName;
}
