import Foundation

// MARK: - API Constants
struct AppConstants {
    #if DEBUG
    // Local development
    static let baseURL = "http://10.0.0.208:3001/v1"
    static let siteURL = "http://10.0.0.208:3000"
    #elseif STAGING
    // TestFlight / Staging
    static let baseURL = "https://api-staging.audoji.app/v1"
    static let siteURL = "https://staging.audojiapp.com"
    #else
    // Production (App Store)
    static let baseURL = "https://api.audoji.app/v1"
    static let siteURL = "https://www.audojiapp.com"
    #endif
}

// MARK: - API Response Models

struct APIResponse<T: Codable>: Codable {
    let status: String
    let message: String
    let code: Int?
    let data: T
}

// MARK: - Audoji Models

struct Audoji: Codable, Identifiable {
    let id: String
    let title: String?
    let artist: String?
    let coverImage: String?
    let audojiUrl: String?  // Made optional - backend might return null
    let lyric: String?
    let link: String?
    let mood: [String]?
    let spotifyUrl: String?
    let personalMessage: String?
    let owner: Owner?
    let createdAt: String?
    let updatedAt: String?
    
    enum CodingKeys: String, CodingKey {
        case id = "_id"
        case title
        case artist
        case coverImage
        case audojiUrl
        case lyric
        case link
        case mood
        case spotifyUrl
        case personalMessage
        case owner
        case createdAt
        case updatedAt
    }
    
    // Safe accessor for audio URL
    var safeAudojiUrl: String {
        return audojiUrl ?? ""
    }
}

struct Owner: Codable {
    let id: String?
    let name: String?
    let email: String?
    
    enum CodingKeys: String, CodingKey {
        case id = "_id"
        case name
        case email
    }
}

// MARK: - Favorites Models

struct Favorite: Codable {
    let id: String
    let audoji: Audoji?  // Made optional - audoji might be deleted/null
    let user: String
    let createdAt: String?
    let updatedAt: String?
    
    enum CodingKeys: String, CodingKey {
        case id = "_id"
        case audoji
        case user
        case createdAt
        case updatedAt
    }
}

// MARK: - Search Response Models

struct AudojiSearchResponse: Codable {
    let data: [Audoji]
    let count: Int
    let totalCount: Int
    let pagination: Pagination
}

struct Pagination: Codable {
    let next: PaginationInfo?
    let prev: PaginationInfo?
}

struct PaginationInfo: Codable {
    let page: Int
    let limit: Int
}

