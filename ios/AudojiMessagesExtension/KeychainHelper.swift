import Foundation
import Security

class KeychainHelper {
    private static let service = "audoji_auth_token"
    private static let accessGroup = "com.audoji.audoji"
    
    static func getToken() -> String? {
        print("🔑 [KeychainHelper] Attempting to get token...")
        print("🔑 [KeychainHelper] Service: \(service)")
        print("🔑 [KeychainHelper] AccessGroup: \(accessGroup)")
        
        // First, try with accessGroup (for shared keychain with main app)
        var query: [String: Any] = [
            kSecClass as String: kSecClassInternetPassword,
            kSecAttrServer as String: service,
            kSecAttrAccount as String: service,
            kSecAttrAccessGroup as String: accessGroup,
            kSecReturnData as String: true,
            kSecMatchLimit as String: kSecMatchLimitOne
        ]
        
        var result: AnyObject?
        var status = SecItemCopyMatching(query as CFDictionary, &result)
        
        print("🔑 [KeychainHelper] First attempt status: \(status) (\(keychainErrorMessage(status)))")
        
        // If accessGroup fails due to missing entitlement, try without it
        if status == errSecMissingEntitlement || status == errSecNoAccessForItem {
            print("🔑 [KeychainHelper] Keychain Sharing entitlement not available, trying default keychain")
            // Remove accessGroup and try again
            query.removeValue(forKey: kSecAttrAccessGroup as String)
            result = nil
            status = SecItemCopyMatching(query as CFDictionary, &result)
            print("🔑 [KeychainHelper] Second attempt (no accessGroup) status: \(status) (\(keychainErrorMessage(status)))")
        }
        
        guard status == errSecSuccess,
              let data = result as? Data,
              let token = String(data: data, encoding: .utf8) else {
            if status == errSecItemNotFound {
                print("🔑 [KeychainHelper] Token not found in keychain - user may not be logged in to main app")
            } else {
                print("🔑 [KeychainHelper] Keychain read error: \(status) (\(keychainErrorMessage(status)))")
            }
            return nil
        }
        
        print("🔑 [KeychainHelper] Successfully retrieved token (length: \(token.count))")
        return token
    }
    
    static func hasToken() -> Bool {
        let hasIt = getToken() != nil
        print("🔑 [KeychainHelper] hasToken: \(hasIt)")
        return hasIt
    }
    
    static func clearToken() -> Bool {
        print("🔑 [KeychainHelper] Attempting to clear token...")
        
        // First, try with accessGroup (for shared keychain with main app)
        var query: [String: Any] = [
            kSecClass as String: kSecClassInternetPassword,
            kSecAttrServer as String: service,
            kSecAttrAccount as String: service,
            kSecAttrAccessGroup as String: accessGroup
        ]
        
        var status = SecItemDelete(query as CFDictionary)
        print("🔑 [KeychainHelper] First attempt (with accessGroup) status: \(status) (\(keychainErrorMessage(status)))")
        
        // If accessGroup fails due to missing entitlement, try without it
        if status == errSecMissingEntitlement || status == errSecNoAccessForItem {
            print("🔑 [KeychainHelper] Keychain Sharing entitlement not available, trying default keychain")
            query.removeValue(forKey: kSecAttrAccessGroup as String)
            status = SecItemDelete(query as CFDictionary)
            print("🔑 [KeychainHelper] Second attempt (no accessGroup) status: \(status) (\(keychainErrorMessage(status)))")
        }
        
        // Success or item not found (already cleared) both mean token is cleared
        let success = status == errSecSuccess || status == errSecItemNotFound
        if success {
            print("🔑 [KeychainHelper] Token successfully cleared")
        } else {
            print("🔑 [KeychainHelper] Failed to clear token: \(status) (\(keychainErrorMessage(status)))")
        }
        
        return success
    }
    
    private static func keychainErrorMessage(_ status: OSStatus) -> String {
        switch status {
        case errSecSuccess: return "Success"
        case errSecItemNotFound: return "Item not found"
        case errSecAuthFailed: return "Auth failed"
        case errSecMissingEntitlement: return "Missing entitlement"
        case errSecNoAccessForItem: return "No access for item"
        case errSecInteractionNotAllowed: return "Interaction not allowed"
        case errSecDuplicateItem: return "Duplicate item"
        case -34018: return "Keychain unavailable (app not signed or entitlement issue)"
        default: return "Unknown error"
        }
    }
}

