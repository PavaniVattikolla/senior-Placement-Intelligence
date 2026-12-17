import re

class PIIRedactor:
    """
    Automatic Redactor for Personal Identifiable Information (PII)
    Masks sensitive personal data such as phone numbers, emails, addresses, and personal contact links.
    """
    
    # Regex patterns for sensitive PII
    EMAIL_PATTERN = r'[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}'
    PHONE_PATTERN = r'(\+?\d{1,3}[-.\s]?)?(\(?\d{2,4}\)?[-.\s]?)?\d{3,4}[-.\s]?\d{3,4}'
    URL_PERSONAL_PATTERN = r'(https?://)?(www\.)?(linkedin\.com/in/[a-zA-Z0-9_-]+|github\.com/[a-zA-Z0-9_-]+)'
    ADDRESS_PATTERN = r'\b(\d{1,5}\s+[A-Za-z0-9\s,.]+?(Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Drive|Dr|Lane|Ln|Pin|Zip|Apartment|Apt|Flat|Sector)\b|\d{6}\b)'

    @classmethod
    def redact_text(cls, text: str, keep_college_email: bool = False) -> str:
        if not text:
            return ""
        
        redacted = text

        # 1. Mask Phone Numbers
        redacted = re.sub(cls.PHONE_PATTERN, '[REDACTED PHONE NUMBER]', redacted)

        # 2. Mask Emails
        def mask_email(match):
            email = match.group(0)
            if keep_college_email and (email.endswith('.edu') or 'college' in email):
                return email
            return '[REDACTED EMAIL]'

        redacted = re.sub(cls.EMAIL_PATTERN, mask_email, redacted)

        # 3. Mask Postal Addresses
        redacted = re.sub(cls.ADDRESS_PATTERN, '[REDACTED ADDRESS]', redacted, flags=re.IGNORECASE)

        return redacted

    @classmethod
    def sanitize_resume_dict(cls, data: dict) -> dict:
        """Sanitizes parsed resume output dictionary."""
        sanitized = data.copy()
        if "email" in sanitized:
            sanitized["email"] = "[REDACTED EMAIL]"
        if "phone" in sanitized:
            sanitized["phone"] = "[REDACTED PHONE]"
        if "address" in sanitized:
            sanitized["address"] = "[REDACTED ADDRESS]"
        if "raw_text" in sanitized:
            sanitized["raw_text"] = cls.redact_text(sanitized["raw_text"])
        return sanitized
