// ====================================================================
// VERIFICATION CODE GENERATOR - MODIFIED FOR TESTING
// Returns static code "666666" for easy testing without WhatsApp
// ====================================================================

export const generateVerificationCode = () => {
    // For production with WhatsApp enabled, use random code:
    // return Math.floor(100000 + Math.random() * 900000).toString();
    
    // For testing without WhatsApp, use static code:
    return "666666";
};