// Mock API service for functionalities not implemented via Supabase (e.g., TCKN check, SMS/Email codes)
// FIX: Added mock implementation to resolve module not found error in AuthPage.tsx.
export const api = {
    /**
     * Mocks a TCKN verification service. In a real app, this would call a government API.
     * For now, it returns true for any valid-looking input.
     */
    verifyTCKimlikNo: async (
        tckn: string,
        firstName: string,
        lastName: string,
        birthYear: number
    ): Promise<boolean> => {
        console.log('Mock TCKN verification for:', { tckn, firstName, lastName, birthYear });
        // Basic validation for mock purposes
        if (tckn.length === 11 && firstName && lastName && birthYear > 1900) {
            return true;
        }
        return false;
    },

    /**
     * Mocks sending an email verification code.
     */
    sendEmailVerificationCode: async (email: string): Promise<void> => {
        console.log(`Mock: Sending email verification code to ${email}. Code is 123456.`);
        // No-op in mock
        return Promise.resolve();
    },

    /**
     * Mocks sending an SMS verification code.
     */
    sendSmsVerificationCode: async (phone: string): Promise<void> => {
        console.log(`Mock: Sending SMS verification code to ${phone}. Code is 654321.`);
        // No-op in mock
        return Promise.resolve();
    },
};
